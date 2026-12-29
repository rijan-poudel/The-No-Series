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
import { verificationFreshness } from "../src/domain/freshness.ts";
import { methodology } from "../src/domain/methodology.ts";

test("catalog includes every registered bank and an explicit state for every product", () => {
  assert.equal(bankRecords.length, banks.length);
  assert.equal(bankRecords.length, 59);
  assert.equal(new Set(bankRecords.map((row) => row.bank.id)).size, 59);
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
    assert(record.officialSources.length >= 2, record.bank.id + " sources");
    assert(record.branches.total >= 0);
  }
  assert.equal(coverageMatrix().length, 59);
  assert.equal(marketSummary.institutions.commercial, 20);
  assert.equal(marketSummary.institutions.development, 17);
  assert.equal(marketSummary.institutions.finance, 15);
  assert.equal(marketSummary.institutions.cooperative, 7);
  assert.equal(marketSummary.coverage.fixedDepositsObserved, 27);
  assert.equal(marketSummary.coverage.savings, 29);
  assert.equal(marketSummary.coverage.dollarCards, 18);
  assert.equal(marketSummary.coverage.mobileBanking, 28);
  // The catalog date must be a real calendar day. Its age is reported by
  // money_get_status and flagged for readers rather than pinned to a literal
  // here, which would pass while stale and fail the moment it was updated.
  assert.equal(
    verificationFreshness(catalogVersion, "tariff", catalogVersion),
    "current",
  );
});

test("every decoded fee event carries a unit, edition, section and official source", () => {
  const fees = allFeeEvents();
  assert(fees.length >= 20);
  for (const fee of fees) {
    assert(["NPR", "USD", "percent"].includes(fee.unit), fee.id);
    assert.match(fee.value, /^\d+(?:\.\d+)?$/);
    assert(fee.eventLabel.length > 0);
    assert(fee.reading.edition.length > 0);
    assert(fee.reading.section.length > 0);
    assert(fee.reading.source.startsWith("https://"), fee.id);
  }
  const bankFeeCoverage = new Set(fees.map((fee) => fee.bankId));
  assert.equal(bankFeeCoverage.size, 28);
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
    assert.equal(tools.length, 20);
    assert(tools.every((tool) => tool.name.startsWith("money_")));
    assert(tools.every((tool) => tool.annotations?.readOnlyHint === true));

    const { resources } = await client.listResources();
    assert.equal(resources.length, 66);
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
    assert.equal(listed.total, 59);
    assert.equal(listed.banks.length, 59);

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
  assert.equal(manifest.tools.length, 20);
  assert.equal(manifest.resources.length, 66);
  assert.equal(manifest.prompts.length, 5);

  const liveNotices = await callMcpTool<{
    banks: Record<string, { name: string; url: string }>;
    terms: number[];
  }>("money_get_live_notices");
  assert("nepal" in liveNotices.banks);
  assert(liveNotices.terms.includes(12));

  const status = await callMcpTool<{
    summary: { institutions: { total: number } };
    catalogVersion: string;
    freshness: {
      rateWindowDays: number;
      tariffWindowDays: number;
      catalog: string;
      savings: string;
      tariffReadings: { total: number; dueForRecheck: number };
    };
  }>("money_get_status");
  assert.equal(status.summary.institutions.total, 59);
  // The status reports the catalog's own freshness under the published windows.
  assert.equal(status.catalogVersion, catalogVersion);
  assert.deepEqual(
    [status.freshness.rateWindowDays, status.freshness.tariffWindowDays],
    [methodology.rateMaxDays, methodology.tariffMaxDays],
  );
  assert.equal(
    status.freshness.tariffReadings.total,
    bankRecords.flatMap((row) => [
      ...row.dollarCards.readings,
      ...row.mobileBanking.readings,
    ]).length,
  );
  assert.ok(status.freshness.tariffReadings.total > 0);
  assert.ok(
    status.freshness.tariffReadings.dueForRecheck <=
      status.freshness.tariffReadings.total,
  );
  for (const state of [
    status.freshness.catalog,
    status.freshness.savings,
  ] as const)
    assert.ok(["current", "due-for-recheck"].includes(state), state);

  const everest = await callMcpTool<{
    breakdown: { everydayUsage: { atmOffUsPerWithdrawalNpr: number | null } };
  }>("money_get_bank", { bank: "everest" });
  assert.equal(everest.breakdown.everydayUsage.atmOffUsPerWithdrawalNpr, 15);

  const coverage = await readMcpResource<{ totalBanks: number }>(
    "money://catalog/coverage",
  );
  assert.equal(coverage.totalBanks, 59);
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
