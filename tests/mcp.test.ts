import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createMoneyServer } from "../src/mcp/server.ts";
import {
  callMcpTool,
  listMcpManifest,
  readMcpResource,
} from "../src/mcp/client.ts";
import {
  allFeeEvents,
  allOfficialSources,
  bankRecords,
  bankRecordById,
  catalogVersion,
  costBreakdown,
  coverageMatrix,
  marketSummary,
  productKeys,
} from "../src/data/market.ts";
import { banks } from "../src/data/banks.ts";
import { compareBanks, compareCards } from "../src/mcp/service.ts";

test("catalog includes every registered bank and an explicit state for every product", () => {
  assert.equal(bankRecords.length, banks.length);
  assert.equal(bankRecords.length, 37);
  assert.equal(new Set(bankRecords.map((row) => row.bank.id)).size, 37);
  const states = new Set([
    "decoded",
    "observed",
    "missing",
    "unavailable",
    "not-captured",
    "listed",
  ]);
  for (const record of bankRecords) {
    for (const product of productKeys) {
      const state =
        product === "savings"
          ? record.savings.state
          : product === "fixed-deposits"
            ? record.fixedDeposits.state
            : product === "dollar-cards"
              ? record.dollarCards.state
              : record.mobileBanking.state;
      assert(states.has(state), record.bank.id + " " + product + " " + state);
    }
    assert(record.officialSources.length >= 3, record.bank.id + " sources");
    assert(record.branches.total >= 0);
  }
  assert.equal(coverageMatrix().length, 37);
  assert.equal(marketSummary.institutions.commercial, 20);
  assert.equal(marketSummary.institutions.development, 17);
  assert.equal(marketSummary.coverage.fixedDepositsObserved, 27);
  assert.equal(marketSummary.coverage.savings, 29);
  assert.equal(marketSummary.coverage.dollarCards, 17);
  assert.equal(marketSummary.coverage.mobileBanking, 27);
  assert.equal(catalogVersion, "2026-11-28");
});

test("every decoded fee event carries a unit, edition, section and official source", () => {
  const fees = allFeeEvents();
  assert(fees.length >= 20);
  for (const fee of fees) {
    assert(["NPR", "USD", "percent"].includes(fee.unit), fee.id);
    assert.match(fee.value, /^\d+(?:\.\d+)?$/);
    assert(fee.eventLabel.en.length > 0);
    assert(fee.reading.edition.en.length > 0);
    assert(fee.reading.section.length > 0);
    assert(fee.reading.source.startsWith("https://"), fee.id);
  }
  const bankFeeCoverage = new Set(fees.map((fee) => fee.bankId));
  assert.equal(bankFeeCoverage.size, 27);
  for (const url of allOfficialSources().map((source) => source.url))
    assert(url.startsWith("https://"), url);
});

test("cost breakdown keeps gaps and separates observed fixed-deposit rows", () => {
  const everest = costBreakdown("everest");
  assert(everest);
  assert.equal(everest.bank.name, "Everest Bank");
  assert.equal(everest.savings.state, "decoded");
  assert.equal(everest.fixedDeposits.state, "observed");
  assert(everest.fixedDeposits.observations.some((row) => row.annualRate));
  assert(everest.dollarCards.fees.length > 0);
  assert(everest.mobileBanking.fees.length > 0);
  assert.equal(everest.gaps.length, 0);

  const karnali = costBreakdown("karnali");
  assert(karnali);
  assert.equal(karnali.fixedDeposits.state, "unavailable");
  assert(karnali.gaps.length >= 3);
  assert.equal(karnali.savings.state, "not-captured");
  assert.equal(karnali.dollarCards.fees.length, 0);
});

test("MCP protocol exposes tools, resources, prompts and working calls", async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const server = createMoneyServer();
  const client = new Client(
    { name: "money-mcp-test", version: "1.0.0" },
    { capabilities: {} },
  );
  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
  try {
    const { tools } = await client.listTools();
    assert.equal(tools.length, 19);
    assert(tools.every((tool) => tool.name.startsWith("money_")));
    assert(tools.every((tool) => tool.annotations?.readOnlyHint === true));

    const { resources } = await client.listResources();
    assert.equal(resources.length, 44);
    assert(
      resources.some((resource) => resource.uri === "money://catalog/coverage"),
    );
    assert(
      resources.some((resource) => resource.uri === "money://bank/everest"),
    );

    const { prompts } = await client.listPrompts();
    assert.equal(prompts.length, 5);

    const list = await client.callTool({
      name: "money_list_banks",
      arguments: {},
    });
    const listed = list.structuredContent as {
      total: number;
      banks: { id: string }[];
    };
    assert.equal(listed.total, 37);
    assert.equal(listed.banks.length, 37);

    const bank = await client.callTool({
      name: "money_get_bank",
      arguments: { bank: "nmb" },
    });
    const bankData = bank.structuredContent as {
      breakdown: {
        bank: { id: string };
        coverage: Record<string, { state: string }>;
      };
    };
    assert.equal(bankData.breakdown.bank.id, "nmb");
    assert.equal(bankData.breakdown.coverage.dollarCards.state, "decoded");

    const savings = await client.callTool({
      name: "money_compare_savings",
      arguments: { balance: "1000", filter: "fits" },
    });
    const savingsData = savings.structuredContent as {
      withReading: number;
      missing: unknown[];
      rows: { minimumNpr: string | null }[];
    };
    assert(savingsData.withReading > 0);
    assert(savingsData.missing.length > 0);
    assert(savingsData.rows.every((row) => row.minimumNpr !== null));

    const fixed = await client.callTool({
      name: "money_compare_fixed_deposits",
      arguments: { amount: "100000", months: 12, payout: "maturity" },
    });
    const fixedData = fixed.structuredContent as {
      observed: unknown[];
      reviewed: { status: string };
    };
    assert(fixedData.observed.length > 0);
    assert.equal(fixedData.reviewed.status, "unavailable");

    const demo = await client.callTool({
      name: "money_compare_fixed_deposits",
      arguments: { amount: "100000", months: 12, demo: true },
    });
    const demoData = demo.structuredContent as {
      reviewed: { status: string; groups: unknown[] };
    };
    assert.equal(demoData.reviewed.status, "ready");
    assert(demoData.reviewed.groups.length > 0);

    const unknown = await client.callTool({
      name: "money_get_bank",
      arguments: { bank: "not-a-bank" },
    });
    assert.equal(unknown.isError, true);
  } finally {
    await client.close();
    await server.close();
  }
});

test("the catalog is read-only and never invents a zero for an unconfirmed fee", () => {
  const karnali = bankRecordById.get("karnali");
  assert(karnali);
  assert.equal(karnali.dollarCards.state, "not-captured");
  assert.deepEqual(karnali.fees, []);
  const savings = costBreakdown("siddhartha");
  assert(savings);
  assert.equal(savings.savings.minimumNpr, null);
  assert.equal(savings.savings.belowMinimumFeeNpr, undefined);
});

test("in-process MCP client bridge exposes every bank and tool for the UI", async () => {
  const manifest = await listMcpManifest();
  assert.equal(manifest.tools.length, 19);
  assert.equal(manifest.resources.length, 44);
  assert.equal(manifest.prompts.length, 5);

  const liveNotices = await callMcpTool<{
    banks: Record<string, { name: string; url: string }>;
    terms: number[];
  }>("money_get_live_notices");
  assert("nepal" in liveNotices.banks);
  assert(liveNotices.terms.includes(12));

  const status = await callMcpTool<{
    summary: { institutions: { total: number } };
  }>("money_get_status");
  assert.equal(status.summary.institutions.total, 37);

  const everest = await callMcpTool<{
    breakdown: { everydayUsage: { atmOffUsPerWithdrawalNpr: number | null } };
  }>("money_get_bank", { bank: "everest" });
  assert.equal(everest.breakdown.everydayUsage.atmOffUsPerWithdrawalNpr, 15);

  const coverage = await readMcpResource<{ totalBanks: number }>(
    "money://catalog/coverage",
  );
  assert.equal(coverage.totalBanks, 37);
});

test("methodology tool and resource state the freshness and rules the engine enforces", async () => {
  const methodology = await callMcpTool<Record<string, unknown>>(
    "money_get_methodology",
  );
  assert.equal(methodology.version, "1.0");
  assert.equal(methodology.rateMaxDays, 31);
  assert.equal(methodology.tariffMaxDays, 90);
  assert.equal(methodology.timeZone, "Asia/Kathmandu");
  assert.equal(methodology.rounding, "period-half-up");
  assert.equal(methodology.yearBasis, "contract-months");
  assert.deepEqual(
    await readMcpResource("money://catalog/methodology"),
    methodology,
  );
});

test("a short alias fragment is ambiguous instead of resolving to the first bank that contains it", async () => {
  // The tool fails cleanly and names the candidates
  const vague = await callMcpTool<{ candidates: { id: string }[] }>(
    "money_get_bank",
    { bank: "ne" },
  ).catch((error: Error) => error);
  assert.ok(vague instanceof Error, "ne should not resolve to a bank");
  const whole = await callMcpTool<{ bank: { id: string } }>("money_get_bank", {
    bank: "shine",
  });
  assert.equal(whole.bank.id, "shine-resunga");
});

test("a two-bank fee row keeps its billing basis apart from its channel", () => {
  const result = compareBanks(["everest", "adbl"], "mobile-banking");
  assert(result.ok);
  const rows = result.data!.sections[0].columns.flatMap(
    (column) => column.rows,
  );
  // A channel says where a fee applies; it is not a billing basis.
  const own = rows.find((row) => row.label?.en === "Reset your own PIN")!;
  assert.deepEqual(
    { value: own.value, channel: own.channel, basis: own.basis },
    { value: "0", channel: "self-service", basis: undefined },
  );
  const branch = rows.find(
    (row) => row.label?.en === "Reset your PIN at a branch",
  )!;
  assert.equal(branch.channel, "branch");
  assert.equal(branch.basis, undefined);
  const annual = rows.find(
    (row) => row.label?.en === "Mobile banking each year",
  )!;
  assert.equal(annual.basis, "standard");
  assert.equal(annual.channel, undefined);
});

test("the card estimator names an unlisted fee instead of returning a zero", () => {
  const result = compareCards({
    banks: ["muktinath", "everest"],
    reloads: 4,
    payments: 12,
    avgUsd: 15,
  });
  const byBank = new Map(
    result.scenarioResults!.map((row) => [row.tariff.bankId, row]),
  );
  const muktinath = byBank.get("muktinath")!;
  const everest = byBank.get("everest")!;
  // NPR 500 + 3 x NPR 100; the payment fee is not listed
  assert.equal(muktinath.totalNpr, 800);
  assert.equal(muktinath.totalUsd, null);
  assert.equal(muktinath.incomplete, true);
  assert.deepEqual(muktinath.missing, ["payment"]);
  assert.equal(muktinath.unit, null);
  // USD 5 + USD 1 setup and 12 x USD 1.50
  assert.equal(everest.totalNpr, 0);
  assert.equal(everest.totalUsd, 18);
  assert.equal(everest.pricedIn, "USD");
  assert.equal(everest.unit, "USD");
  assert.deepEqual(everest.missing, []);
  assert.match(result.warning, /not converted or ranked/);
});

test("a comparison row states the date its reading rests on and how old it is", async () => {
  type Evidence = {
    basis: string;
    state: string;
    asOf?: string;
    precision?: string;
    earliestDay?: string;
    ageDays?: number;
  };
  type Row = {
    id: string;
    readings: { publishedOn?: string; checkedOn?: string }[];
    evidence?: Evidence;
  };
  const check = (rows: Row[]) => {
    for (const { readings, evidence } of rows) {
      assert.ok(evidence, "each row reports evidence");
      const reading = readings[0];
      if (!reading?.publishedOn && !reading?.checkedOn) {
        assert.equal(evidence.state, "undated");
        continue;
      }
      // The date is the one the reading itself states, at its own precision.
      assert.equal(evidence.asOf, reading.checkedOn ?? reading.publishedOn);
      assert.equal(evidence.basis, reading.checkedOn ? "checked" : "published");
      assert.equal(typeof evidence.ageDays, "number");
      assert.ok(evidence.ageDays! >= 0);
      // A stated day is its own earliest day; a stated month starts on the first.
      const stated = reading.checkedOn ?? reading.publishedOn!;
      if (/^\d{4}-\d{2}-\d{2}$/.test(stated))
        assert.equal(evidence.earliestDay, stated);
      else if (/^\d{4}-\d{2}$/.test(stated))
        assert.equal(evidence.earliestDay, stated + "-01");
      else assert.equal(evidence.precision, "month");
    }
  };

  const mobile = await callMcpTool<{ asOf: string; rows: Row[] }>(
    "money_compare_mobile_banking",
  );
  assert.match(mobile.asOf, /^\d{4}-\d{2}-\d{2}$/);
  check(mobile.rows);
  // ADBL's schedule is dated Shrawan 2082 and has no recorded check.
  const adbl = mobile.rows.find((row) => row.id === "adbl")!;
  assert.equal(adbl.readings[0].publishedOn, "bs:2082-04");
  assert.equal(adbl.evidence!.precision, "month");
  assert.equal(adbl.evidence!.earliestDay, "2025-07-17");
  assert.equal(adbl.evidence!.state, "aged");

  const cards = await callMcpTool<{ asOf: string; rows: Row[] }>(
    "money_compare_dollar_cards",
    { banks: ["nic-asia", "everest"] },
  );
  assert.equal(cards.asOf, mobile.asOf);
  check(cards.rows);
  const byId = new Map(cards.rows.map((row) => [row.id, row]));
  assert.equal(byId.get("nic-asia")!.evidence!.asOf, "2026-09");
  assert.equal(byId.get("everest")!.evidence!.basis, "checked");

  // A fee event carries the dates of the reading it was read from.
  const fees = await callMcpTool<{
    fees: { bankId: string; reading: { checkedOn?: string } }[];
  }>("money_list_fees", { bank: "nepal", product: "mobile-banking" });
  assert.ok(fees.fees.length > 0);
  for (const fee of fees.fees)
    assert.equal(fee.reading.checkedOn, "2026-11-24");
});
