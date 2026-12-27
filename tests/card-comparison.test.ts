import assert from "node:assert/strict";
import { test } from "node:test";
import { banks } from "../src/data/banks.ts";
import {
  dollarCardScenarioTariffs,
  type DollarCardScenarioTariff,
} from "../src/data/dollar-card-scenarios.ts";
import { readingsForBank } from "../src/data/tariffs.ts";
import { orderFlatCardFees } from "../src/domain/card-fee-order.ts";
import {
  confirmedMoney,
  evaluateCardScenario,
  knownCardFees,
  orderCardScenarios,
} from "../src/domain/card-scenario.ts";

const usage = {
  form: "virtual" as const,
  channel: "app" as const,
  reloads: 4,
  payments: 12,
  avgUsd: 15,
};

// NPR 500 to issue and NPR 100 per reload, with free payments.
function card(
  fees: {
    issuance?: DollarCardScenarioTariff["issuance"];
    reload?: DollarCardScenarioTariff["reload"];
    payment?: DollarCardScenarioTariff["payment"];
  } = {},
  bankId: DollarCardScenarioTariff["bankId"] = "nmb",
): DollarCardScenarioTariff {
  return {
    bankId,
    product: "Test card",
    edition: { en: "Test edition", ne: "परीक्षण संस्करण" },
    section: "1",
    source: "https://example.com/tariff",
    issuance: fees.issuance ?? {
      virtual: { amount: 500, unit: "NPR" },
      physical: null,
    },
    reload: fees.reload ?? {
      app: { amount: 100, unit: "NPR" },
      branch: null,
    },
    payment: fees.payment ?? { percent: 0 },
    note: { en: "Test note", ne: "परीक्षण टिप्पणी" },
  };
}

const estimate = (tariff: DollarCardScenarioTariff, input = usage) =>
  evaluateCardScenario(tariff, input);

test("a declared flat NPR payment fee joins the NPR total", () => {
  const flat = evaluateCardScenario(
    card({ payment: { percent: 0, flatNpr: 25 } }),
    usage,
  );
  // 12 payments x NPR 25
  assert.equal(flat.paymentsNpr, 300);
  // NPR 500 + 4 x NPR 100
  assert.equal(flat.flatNpr, 900);
  assert.equal(flat.totalNpr, 1200);
  assert.equal(flat.totalUsd, 0);
  assert.equal(flat.unit, "NPR");
  assert.equal(flat.incomplete, false);
  assert.deepEqual(flat.missing, []);

  const unlisted = evaluateCardScenario(
    card({ payment: { percent: null, flatNpr: 25 } }),
    usage,
  );
  assert.equal(unlisted.paymentsUsd, null);
  assert.equal(unlisted.totalUsd, null);
  assert.equal(unlisted.incomplete, true);
  assert.equal(unlisted.unit, null);
  assert.deepEqual(unlisted.missing, ["payment"]);
  assert.deepEqual(knownCardFees(unlisted), { amount: 1200, currency: "NPR" });
});

test("a free first load stated on issuance applies to the reloads", () => {
  const bundled = card({
    issuance: {
      virtual: { amount: 700, unit: "NPR" },
      physical: null,
      includesFirstLoad: true,
    },
    reload: {
      app: { amount: 400, unit: "NPR" },
      branch: { amount: 400, unit: "NPR" },
    },
  });
  const result = evaluateCardScenario(bundled, {
    ...usage,
    payments: 0,
    avgUsd: 0,
  });
  // Three of four reloads at NPR 400
  assert.equal(result.reloadsNpr, 1200);
  assert.equal(result.totalNpr, 1900);
  assert.equal(
    evaluateCardScenario(bundled, { ...usage, reloads: 0 }).reloadsNpr,
    0,
  );
});

test("the usual usage leaves every card unranked and names each missing fee", () => {
  const results = dollarCardScenarioTariffs.map((tariff) => estimate(tariff));
  const byId = (id: string) => results.find((row) => row.tariff.bankId === id)!;
  const order = orderCardScenarios(results);

  // Complete in NPR, complete in USD, complete in both, then incomplete from
  // the lowest known NPR fee. Nothing is ranked: one estimate is complete in
  // NPR alone, and NPR is never converted to USD.
  assert.deepEqual(
    order.rows.map((row) => row.tariff.bankId),
    [
      "laxmi-sunrise",
      "everest",
      "machhapuchchhre",
      "nmb",
      "nimb",
      "muktinath",
      "siddhartha",
      "prime",
      "garima",
      "sanima",
      "prabhu",
      "citizens",
      "adbl",
      "standard-chartered",
      "kumari",
      "nic-asia",
      "global-ime",
    ],
  );
  assert.equal(order.lead.size, 0);
  assert.ok(order.rows.every((row) => order.rankOf(row) === null));

  // Everest has no NPR fees because it is priced in USD, not because it is free.
  const everest = byId("everest");
  assert.equal(everest.totalNpr, 0);
  assert.equal(everest.pricedIn, "USD");
  assert.equal(everest.unit, "USD");
  assert.deepEqual(knownCardFees(everest), { amount: 18, currency: "USD" });

  const nmb = byId("nmb");
  assert.equal(nmb.incomplete, false);
  assert.equal(nmb.unit, null);
  assert.deepEqual(knownCardFees(nmb), { amount: 2500, currency: "NPR" });

  const muktinath = byId("muktinath");
  assert.equal(muktinath.incomplete, true);
  assert.deepEqual(muktinath.missing, ["payment"]);
  assert.deepEqual(knownCardFees(muktinath), { amount: 800, currency: "NPR" });

  assert.deepEqual(byId("global-ime").missing, ["reload", "payment"]);
  assert.equal(knownCardFees(byId("global-ime")), null);
  // NIC Asia publishes a free payment fee, so only its issuance is unlisted.
  assert.deepEqual(byId("nic-asia").missing, ["issuance"]);
});

test("without payment fees the complete NPR estimates rank lowest first", () => {
  const results = dollarCardScenarioTariffs.map((tariff) =>
    estimate(tariff, { ...usage, payments: 0, avgUsd: 0 }),
  );
  const order = orderCardScenarios(results);
  const npr = order.rows.filter((row) => row.unit === "NPR");

  // Seventeen cards less Global IME's unlisted app reload and NIC Asia's
  // unlisted virtual issuance.
  assert.equal(npr.length, 15 - 2);
  assert.deepEqual(
    npr.slice(0, 7).map((row) => [row.tariff.bankId, row.totalNpr]),
    [
      ["muktinath", 800],
      ["siddhartha", 1250],
      ["prime", 1400],
      ["garima", 1500],
      ["sanima", 1700],
      ["prabhu", 1750],
      ["laxmi-sunrise", 1900],
    ],
  );
  assert.deepEqual([...order.lead], ["muktinath"]);
  assert.equal(order.rankOf(npr[0]), 1);
  assert.equal(order.rankOf(npr[1]), 2);
  assert.deepEqual(
    [npr[12].tariff.bankId, npr[12].totalNpr, order.rankOf(npr[12])],
    ["kumari", 6000, 13],
  );

  const everest = order.rows.find((row) => row.tariff.bankId === "everest")!;
  assert.equal(everest.unit, "USD");
  assert.equal(order.rankOf(everest), null);
});

test("equal estimates share the lead and a lone estimate is not ranked", () => {
  const tied = orderCardScenarios([
    estimate(card({}, "nmb")),
    estimate(card({}, "nic-asia")),
    estimate(
      card(
        {
          issuance: {
            virtual: { amount: 600, unit: "NPR" },
            physical: null,
          },
        },
        "everest",
      ),
    ),
  ]);
  assert.deepEqual([...tied.lead], ["nmb", "nic-asia"]);
  assert.equal(tied.rankOf(tied.rows[0]), 1);
  assert.equal(tied.rankOf(tied.rows[1]), 1);
  assert.equal(tied.rankOf(tied.rows[2]), 3);

  const lone = orderCardScenarios([
    estimate(card({}, "nmb")),
    estimate(
      card(
        {
          issuance: {
            virtual: { amount: 5, unit: "USD" },
            physical: null,
            extraSetupUsd: 1,
          },
          reload: {
            app: { amount: 0, unit: "USD" },
            branch: null,
          },
          payment: { percent: 1.5 },
        },
        "everest",
      ),
    ),
  ]);
  assert.equal(lone.lead.size, 0);
  assert.ok(lone.rows.every((row) => lone.rankOf(row) === null));
  assert.equal(lone.rows[0].tariff.bankId, "nmb");
  assert.equal(lone.rows[1].tariff.bankId, "everest");
});

test("an unconfirmed component never becomes a zero in the other currency", () => {
  assert.equal(confirmedMoney(800, null), null);
  assert.equal(confirmedMoney(null, 0), null);
  assert.deepEqual(confirmedMoney(0, 18), [{ amount: 18, currency: "USD" }]);
  assert.deepEqual(confirmedMoney(2500, 1.8), [
    { amount: 2500, currency: "NPR" },
    { amount: 1.8, currency: "USD" },
  ]);
  assert.deepEqual(confirmedMoney(0, 0), [{ amount: 0, currency: "NPR" }]);
  assert.deepEqual(confirmedMoney(0, 0, "USD"), [
    { amount: 0, currency: "USD" },
  ]);
});

type PublishedFee = { id: string; fee: { unit: string; value: string } };

const published = (id: string, unit: string, value: string): PublishedFee => ({
  id,
  fee: { unit, value },
});
const orderFees = (rows: PublishedFee[], preferUnit?: string) =>
  orderFlatCardFees(
    rows,
    (row) => row.fee,
    (row) => row.id,
    preferUnit,
  );

test("a published zero leads its event and other units are never ranked", () => {
  const rows = [
    published("a", "NPR", "500"),
    published("b", "USD", "5"),
    published("c", "percent", "1.5"),
    published("d", "NPR", "0"),
    published("e", "NPR", "700"),
  ];
  const issuance = orderFees(rows);
  assert.deepEqual(
    issuance.rows.map((row) => row.id),
    ["d", "a", "e", "c", "b"],
  );
  assert.deepEqual([...issuance.lead], ["d"]);
  assert.equal(issuance.rankOf(rows[3]), 1);
  assert.equal(issuance.rankOf(rows[0]), 2);
  assert.equal(issuance.rankOf(rows[4]), 3);
  assert.equal(issuance.rankOf(rows[1]), null);
  assert.equal(issuance.rankOf(rows[2]), null);

  const payment = orderFees(rows, "percent");
  assert.deepEqual(
    payment.rows.map((row) => row.id),
    ["d", "c", "b", "a", "e"],
  );
  assert.deepEqual([...payment.lead], ["d"]);
  assert.equal(payment.rankOf(rows[2]), 2);
  assert.equal(payment.rankOf(rows[0]), null);
});

test("fees compare within one unit only once at least two exist", () => {
  const lone = orderFees(
    [published("c", "percent", "1.5"), published("a", "NPR", "500")],
    "percent",
  );
  assert.equal(lone.lead.size, 0);
  assert.equal(lone.rankOf(lone.rows[0]), null);

  const dollars = orderFees([
    published("x", "USD", "10"),
    published("y", "USD", "5"),
  ]);
  assert.deepEqual(
    dollars.rows.map((row) => row.id),
    ["y", "x"],
  );
  assert.deepEqual([...dollars.lead], ["y"]);
  assert.equal(dollars.rankOf(dollars.rows[1]), 2);

  const tied = orderFees([
    published("a", "NPR", "500"),
    published("b", "NPR", "500"),
    published("c", "NPR", "600"),
  ]);
  assert.deepEqual([...tied.lead], ["a", "b"]);
  assert.equal(tied.rankOf(tied.rows[0]), 1);
  assert.equal(tied.rankOf(tied.rows[1]), 1);
  assert.equal(tied.rankOf(tied.rows[2]), 3);

  const unreadable = orderFees([
    published("a", "NPR", "500"),
    published("b", "NPR", "n/a"),
    published("c", "NPR", "700"),
  ]);
  assert.deepEqual(
    unreadable.rows.map((row) => row.id),
    ["a", "c", "b"],
  );
  assert.deepEqual([...unreadable.lead], ["a"]);
  assert.equal(unreadable.rankOf(unreadable.rows[2]), null);
});

test("the banks that publish a free payment fee lead the payment comparison", () => {
  const payment = banks.flatMap((bank) => {
    const charge = readingsForBank(bank.id)[0]?.charges.find(
      (c) => c.cardFee?.event === "payment",
    );
    return charge ? [{ id: bank.id, fee: charge }] : [];
  });
  const order = orderFlatCardFees(
    payment,
    (row) => row.fee,
    (row) => row.id,
    "percent",
  );

  assert.deepEqual([...order.lead].sort(), [
    "laxmi-sunrise",
    "machhapuchchhre",
    "nic-asia",
  ]);
  assert.equal(order.rankOf(order.rows[0]), 1);
  assert.ok(order.rows.slice(0, 3).every((row) => row.fee.value === "0"));
  // NMB and NIMB both publish 1%, so they follow the catalog and share the
  // fourth rank.
  assert.deepEqual(
    order.rows
      .slice(3, 5)
      .map((row) => row.id)
      .sort(),
    ["nimb", "nmb"],
  );
  assert.equal(order.rankOf(order.rows[3]), 4);
  assert.equal(order.rankOf(order.rows[4]), 4);
  assert.equal(order.rows[5].id, "everest");
  assert.equal(order.rankOf(order.rows[5]), 6);
});
