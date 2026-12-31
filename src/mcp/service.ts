import Decimal from "decimal.js-light";
import checks from "../data/fd-bank-checks.json" with { type: "json" };
import {
  compare,
  methodology,
  offerEvidence,
  reviewedOffers,
} from "../domain/engine.ts";
import {
  depositTerms,
  editorialPicks,
  feePriorities,
  type Priority,
} from "../domain/picks.ts";
import {
  nepalDate,
  nepalTimeZone,
  payouts,
  scenarioSchema,
  type Product,
  type Release,
} from "../domain/model.ts";
import { everydayAccountCost, usageCost } from "../domain/usage-cost.ts";
import { evaluateCardScenario } from "../domain/card-scenario.ts";
import {
  verificationFreshness,
  type EvidenceKind,
} from "../domain/freshness.ts";
import { dollarCardScenarioTariffs } from "../data/dollar-card-scenarios.ts";
import {
  bankGrievanceSources,
  chequeAndAccountRules,
  creditCardCatchRules,
  fdPrematureRules,
  inwardRemittanceRules,
  loanAndValuationRules,
  nrbGunaso,
} from "../data/bank-catches.ts";
import { ipsSource, searchBranches } from "../data/branch-search.ts";
import { matchInstitutionsByLocation } from "../data/locations.ts";
import type { BankKind } from "../data/banks.ts";
import { nrbBranchDirectory } from "../data/bank-register-details.ts";
import { noticeBanks } from "../editorial/live-notices.ts";
import {
  allFeeEvents,
  allOfficialSources,
  bankRecordById,
  bankRecords,
  catalogSnapshot,
  catalogVersion,
  costBreakdown,
  coverageLabels,
  coverageMatrix,
  coverageStateLabels,
  findBankRecords,
  marketSummary,
  productKeys,
  registerSource,
  resolveBank,
  savingsChecked,
  savingsEdition,
  tariffCatalog,
  type BankRecord,
  type CoverageProduct,
  type CoverageState,
  type CostBreakdown,
  type NormalizedFee,
} from "../data/market.ts";
import { currentData } from "../data/current.ts";
import { publicRelease } from "../data/release.ts";
import { releaseReadiness } from "../data/readiness.ts";
import { searchBranches as searchBranchRecords } from "../data/branch-search.ts";

export type ToolOutcome<T> = {
  ok: boolean;
  data?: T;
  error?: string;
  hint?: string;
};

export async function loadRelease(options: { demo?: boolean } = {}): Promise<{
  release: Release;
  clock: Date;
  unavailable: boolean;
}> {
  if (
    options.demo &&
    process.env.NODE_ENV !== "production" &&
    !process.env.VERCEL
  ) {
    const { demoClock, demoRelease } = await import("../data/fixtures.ts");
    return { release: demoRelease(), clock: demoClock(), unavailable: false };
  }
  if (options.demo === false) {
    return { release: publicRelease, clock: new Date(), unavailable: false };
  }
  return currentData();
}

function bankSummary(record: BankRecord) {
  return {
    id: record.bank.id,
    name: record.bank.name,
    aliases: record.bank.aliases,
    kind: record.bank.kind,
    office: record.bank.office,
    area: record.bank.area,
    ...(record.mobileApp ? { mobileApp: record.mobileApp } : {}),
    ...(record.serviceCenterNote
      ? { serviceCenterNote: record.serviceCenterNote }
      : {}),
    coverage: {
      savings: record.savings.state,
      fixedDeposits: record.fixedDeposits.state,
      dollarCards: record.dollarCards.state,
      mobileBanking: record.mobileBanking.state,
      branches: record.branches.total,
      officialSchedule: record.schedule.state,
    },
    completeness: record.completeness,
  };
}

export function listBanks(
  input: {
    query?: string;
    kind?: BankKind;
    product?: CoverageProduct;
    hasData?: boolean;
    limit?: number;
  } = {},
) {
  let rows = input.query ? findBankRecords(input.query) : bankRecords;
  if (input.kind) rows = rows.filter((row) => row.bank.kind === input.kind);
  if (input.product)
    rows = rows.filter((row) => {
      const state =
        input.product === "savings"
          ? row.savings.state
          : input.product === "fixed-deposits"
            ? row.fixedDeposits.state
            : input.product === "dollar-cards"
              ? row.dollarCards.state
              : row.mobileBanking.state;
      return input.hasData
        ? state === "decoded" || state === "observed"
        : state !== "not-captured";
    });
  if (input.hasData && !input.product)
    rows = rows.filter((row) => row.completeness.decodedProducts > 0);
  const total = rows.length;
  const limit = Math.min(Math.max(input.limit ?? 100, 1), 250);
  return {
    total,
    returned: Math.min(total, limit),
    banks: rows.slice(0, limit).map(bankSummary),
    coverageLabels,
    registrySource: registerSource,
  };
}

export function getBank(
  input: string,
  options: {} = {},
): ToolOutcome<{
  bank: ReturnType<typeof bankSummary>;
  breakdown: CostBreakdown;
  registrySource: string;
  hasNoticeCheck: boolean;
  noticeBank: { name: string; url: string } | null;
}> {
  const { record, candidates } = resolveBank(input);
  if (!record)
    return {
      ok: false,
      error: "Bank not found.",
      hint:
        candidates.length > 0
          ? "Did you mean: " + candidates.map((row) => row.id).join(", ")
          : "Call money_list_banks to see every registered bank.",
    };
  const breakdown = costBreakdown(record.bank.id)!;
  const noticeEntry = Object.hasOwn(noticeBanks, record.bank.id)
    ? noticeBanks[record.bank.id as keyof typeof noticeBanks]
    : null;
  return {
    ok: true,
    data: {
      bank: bankSummary(record),
      breakdown,
      registrySource: registerSource,
      hasNoticeCheck: noticeEntry !== null,
      noticeBank: noticeEntry,
    },
  };
}

export function getFeeBreakdown(
  bank: string,
  product?: CoverageProduct,
): ToolOutcome<CostBreakdown> {
  const result = getBank(bank);
  if (!result.ok || !result.data) return { ok: false, error: result.error };
  if (!product) return { ok: true, data: result.data.breakdown };
  const breakdown = result.data.breakdown;
  if (product === "savings")
    return {
      ok: true,
      data: {
        ...breakdown,
        fixedDeposits: emptyFixed(),
        dollarCards: emptyCard(),
        mobileBanking: emptyMobile(),
      },
    };
  if (product === "fixed-deposits")
    return {
      ok: true,
      data: {
        ...breakdown,
        savings: emptySavings(),
        dollarCards: emptyCard(),
        mobileBanking: emptyMobile(),
      },
    };
  if (product === "dollar-cards")
    return {
      ok: true,
      data: {
        ...breakdown,
        savings: emptySavings(),
        fixedDeposits: emptyFixed(),
        mobileBanking: emptyMobile(),
      },
    };
  return {
    ok: true,
    data: {
      ...breakdown,
      savings: emptySavings(),
      fixedDeposits: emptyFixed(),
      dollarCards: emptyCard(),
    },
  };
}

function emptySavings(): CostBreakdown["savings"] {
  return {
    state: "not-captured",
    edition: savingsEdition,
    checked: savingsChecked,
    note: "Filtered out of this view.",
  };
}
function emptyFixed(): CostBreakdown["fixedDeposits"] {
  return {
    state: "not-captured",
    scope: "",
    observations: [],
    note: "Filtered out of this view.",
  };
}
function emptyCard(): CostBreakdown["dollarCards"] {
  return { state: "not-captured", readings: [], fees: [] };
}
function emptyMobile(): CostBreakdown["mobileBanking"] {
  return { state: "not-captured", readings: [], fees: [] };
}

export function listFees(
  input: {
    bank?: string;
    product?: "dollar-cards" | "mobile-banking";
    event?: NormalizedFee["event"];
    channel?: string;
    unit?: "NPR" | "USD" | "percent";
    limit?: number;
  } = {},
) {
  let rows = allFeeEvents();
  if (input.bank) {
    const resolved = resolveBank(input.bank);
    if (!resolved.record)
      return {
        total: 0,
        fees: [],
        error: "Bank not found.",
        hint: resolved.candidates.map((row) => row.id).join(", "),
      };
    rows = rows.filter((fee) => fee.bankId === resolved.record!.bank.id);
  }
  if (input.product) rows = rows.filter((fee) => fee.product === input.product);
  if (input.event) rows = rows.filter((fee) => fee.event === input.event);
  if (input.channel) rows = rows.filter((fee) => fee.channel === input.channel);
  if (input.unit) rows = rows.filter((fee) => fee.unit === input.unit);
  const limit = Math.min(Math.max(input.limit ?? 100, 1), 500);
  return {
    total: rows.length,
    returned: Math.min(rows.length, limit),
    fees: rows.slice(0, limit),
    coverage: marketSummary.coverage,
  };
}

export function compareBanks(
  bankIds: readonly string[],
  product?: CoverageProduct,
): ToolOutcome<{
  banks: ReturnType<typeof bankSummary>[];
  product?: CoverageProduct;
  sections: {
    product: CoverageProduct;
    label: string;
    columns: {
      bankId: string;
      state: CoverageState;
      note?: string;
      rows: {
        key: string;
        label?: string;
        value?: string;
        unit?: string;
        basis?: string;
        source?: string;
        edition?: string;
      }[];
    }[];
  }[];
}> {
  const resolved = bankIds.map((id) => resolveBank(id));
  const missing = resolved
    .map((row, index) => ({ row, id: bankIds[index] }))
    .filter(({ row }) => !row.record);
  if (missing.length)
    return {
      ok: false,
      error: "Unknown bank: " + missing.map(({ id }) => id).join(", "),
      hint: "Call money_list_banks for the canonical ids.",
    };
  const records = resolved.map((row) => row.record!);
  const sections = product ? [product] : [...productKeys];
  return {
    ok: true,
    data: {
      banks: records.map(bankSummary),
      ...(product ? { product } : {}),
      sections: sections.map((section) => ({
        product: section,
        label: coverageLabels[section],
        columns: records.map((record) => compareColumn(record, section)),
      })),
    },
  };
}

type CompareRow = {
  key: string;
  label?: string;
  value?: string;
  unit?: string;
  basis?: string;
  source?: string;
  edition?: string;
};

function compareColumn(
  record: BankRecord,
  product: CoverageProduct,
): {
  bankId: string;
  state: CoverageState;
  note?: string;
  rows: CompareRow[];
} {
  if (product === "savings") {
    const reading = record.savings.reading;
    return {
      bankId: record.bank.id,
      state: record.savings.state,
      note: record.savings.note,
      rows: reading
        ? [
            {
              key: "account",
              label: "Account",
              value: reading.account,
            },
            {
              key: "annual-rate",
              label: "Annual rate",
              value: reading.annualPercent,
              unit: "%",
            },
            reading.minimumNpr === null
              ? {
                  key: "minimum-balance",
                  label: "Minimum balance",
                  value: "Not in this reading",
                }
              : {
                  key: "minimum-balance",
                  label: "Minimum balance",
                  value: reading.minimumNpr!,
                  unit: "NPR",
                },
            ...(reading.belowMinimumFeeNpr !== undefined
              ? [
                  {
                    key: "below-minimum-fee",
                    label: "Fee below minimum",
                    value: reading.belowMinimumFeeNpr,
                    unit: "NPR",
                  },
                ]
              : []),
            {
              key: "source",
              label: "Source",
              value: reading.source,
            },
          ]
        : [],
    };
  }
  if (product === "fixed-deposits") {
    const observed = record.fixedDeposits.observations.filter(
      (row) => row.status === "observed",
    );
    return {
      bankId: record.bank.id,
      state: record.fixedDeposits.state,
      note: record.fixedDeposits.note,
      rows: observed.map((row, index) => ({
        key:
          "observation-" + (index + 1) + (row.channel ? "-" + row.channel : ""),
        label:
          (row.channel ? row.channel + " · " : "") + "12-month individual NPR",
        value: row.annualRate,
        unit: "%",
        basis: row.payout ?? "maturity",
        source: row.source,
        edition: row.effectiveLabel,
      })),
    };
  }
  if (product === "dollar-cards" || product === "mobile-banking") {
    const fees = record.fees.filter((fee) => fee.product === product);
    return {
      bankId: record.bank.id,
      state:
        product === "dollar-cards"
          ? record.dollarCards.state
          : record.mobileBanking.state,
      note:
        product === "dollar-cards"
          ? record.dollarCards.note
          : record.mobileBanking.note,
      rows: fees.map((fee) => ({
        key: fee.id,
        label: fee.eventLabel,
        value: fee.value,
        unit: fee.unit,
        ...(fee.basis ? { basis: fee.basis } : {}),
        ...(fee.channel ? { basis: fee.channel } : {}),
        source: fee.reading.source,
        edition: fee.reading.edition + " · " + fee.reading.section,
      })),
    };
  }
  return { bankId: record.bank.id, state: "not-captured", rows: [] };
}

export function compareSavings(
  input: {
    banks?: readonly string[];
    balance?: string;
    filter?: "fits" | "short" | "unknown" | "all";
  } = {},
) {
  const selected = input.banks?.length
    ? input.banks
        .map((id) => resolveBank(id).record)
        .filter((row): row is BankRecord => !!row)
    : bankRecords;
  const balance =
    input.balance && /^(?:0|[1-9]\d{0,10})(?:\.\d{1,2})?$/.test(input.balance)
      ? input.balance
      : undefined;
  const statusFor = (record: BankRecord) => {
    const minimum = record.savings.reading?.minimumNpr;
    if (minimum === null || minimum === undefined) return "unknown" as const;
    if (!balance) return "all" as const;
    return new Decimal(balance).gte(minimum)
      ? ("fits" as const)
      : ("short" as const);
  };
  const rows = selected
    .map((record) => ({
      id: record.bank.id,
      name: record.bank.name,
      state: record.savings.state,
      account: record.savings.reading?.account,
      annualPercent: record.savings.reading?.annualPercent,
      minimumNpr: record.savings.reading?.minimumNpr ?? null,
      belowMinimumFeeNpr: record.savings.reading?.belowMinimumFeeNpr,
      checked: record.savings.checked,
      source: record.savings.reading?.source,
      minimumSource: record.savings.reading?.minimumSource,
      belowMinimumFeeSource: record.savings.reading?.belowMinimumFeeSource,
      // The same per-reading check dates money_get_bank reports, so a reader
      // of this comparison never needs one follow-up call per bank
      minimumChecked: record.savings.reading?.minimumChecked,
      belowMinimumFeeChecked: record.savings.reading?.belowMinimumFeeChecked,
      fitsBalance: balance ? statusFor(record) : undefined,
    }))
    .filter((row) => {
      if (!input.filter || input.filter === "all") return true;
      if (input.filter === "unknown") return row.minimumNpr === null;
      if (!balance) return true;
      return row.fitsBalance === input.filter;
    });
  return {
    scope:
      "One named NPR savings account per bank from the Mangsir 2083 notices.",
    edition: savingsEdition,
    checked: savingsChecked,
    banksConsidered: selected.length,
    withReading: rows.filter((row) => row.state === "decoded").length,
    withoutReading: rows.filter((row) => row.state !== "decoded").length,
    ...(balance ? { balance } : {}),
    rows,
    missing: selected
      .filter((record) => record.savings.state !== "decoded")
      .map((record) => ({
        id: record.bank.id,
        name: record.bank.name,
        state: record.savings.state,
        note: record.savings.note,
        officialRatePage: record.officialSources.find(
          (source) => source.kind === "rates" || source.kind === "deposits",
        )?.url,
      })),
    warning:
      "Published annual rates are point-in-time readings, not a recommendation. Minimum balances and below-minimum fees are separate facts.",
  };
}

export function compareMobile(input: { banks?: readonly string[] } = {}) {
  const selected = input.banks?.length
    ? input.banks
        .map((id) => resolveBank(id).record)
        .filter((row): row is BankRecord => !!row)
    : bankRecords;
  return {
    scope:
      "Registration, annual, PIN reset and other published mobile banking charges.",
    rows: selected.map((record) => ({
      id: record.bank.id,
      name: record.bank.name,
      state: record.mobileBanking.state,
      edition: record.mobileBanking.edition,
      readings: record.mobileBanking.readings,
      fees: record.fees.filter((fee) => fee.product === "mobile-banking"),
      catch: record.mobileBanking.readings[0]?.catch,
      source: record.mobileBanking.source,
    })),
    withFees: selected.filter((row) => row.mobileBanking.state === "decoded")
      .length,
    withoutFees: selected.filter((row) => row.mobileBanking.state !== "decoded")
      .length,
    warning:
      "Only decoded schedules are shown as amounts. 'Not captured' means no decoded schedule, not that the bank charges nothing.",
  };
}

export function compareCards(
  input: {
    banks?: readonly string[];
    form?: "virtual" | "physical";
    channel?: "app" | "branch" | "counter";
    reloads?: number;
    payments?: number;
    avgUsd?: number;
  } = {},
) {
  const selected = input.banks?.length
    ? input.banks
        .map((id) => resolveBank(id).record)
        .filter((row): row is BankRecord => !!row)
    : bankRecords;
  const selectedIds = new Set(selected.map((r) => r.bank.id));
  const scenarioChannel =
    input.channel === "branch" || input.channel === "counter"
      ? "branch"
      : "app";
  const scenarioResults =
    input.reloads !== undefined ||
    input.payments !== undefined ||
    input.avgUsd !== undefined
      ? dollarCardScenarioTariffs
          .filter((tariff) => selectedIds.has(tariff.bankId))
          .map((tariff) =>
            evaluateCardScenario(tariff, {
              form: input.form ?? "virtual",
              channel: scenarioChannel,
              reloads: input.reloads ?? 4,
              payments: input.payments ?? 12,
              avgUsd: input.avgUsd ?? 15,
            }),
          )
      : undefined;
  return {
    scope:
      "Dollar card issuance, reload, payment and renewal charges from decoded schedules.",
    rows: selected.map((record) => ({
      id: record.bank.id,
      name: record.bank.name,
      state: record.dollarCards.state,
      edition: record.dollarCards.edition,
      readings: record.dollarCards.readings,
      fees: record.fees.filter((fee) => fee.product === "dollar-cards"),
      catch: record.dollarCards.readings[0]?.catch,
      source: record.dollarCards.source,
    })),
    ...(scenarioResults ? { scenarioResults } : {}),
    withFees: selected.filter((row) => row.dollarCards.state === "decoded")
      .length,
    withoutFees: selected.filter((row) => row.dollarCards.state !== "decoded")
      .length,
    filters: {
      form: input.form ?? null,
      channel: input.channel ?? null,
    },
    warning:
      "A card with no decoded tariff is a coverage gap, not a free card. Transaction, FX and closure costs may sit outside the decoded lines.",
  };
}

export async function compareFixedDeposits(
  input: {
    amount?: string;
    months?: number;
    payout?: "any" | "maturity" | "quarterly";
    customer?: "individual" | "institutional";
    demo?: boolean;
    includeObserved?: boolean;
  } = {},
) {
  const amount = input.amount ?? "100000";
  const months = input.months ?? 12;
  const payout = input.payout ?? "maturity";
  const scenario = {
    product: "fixed-deposits" as const,
    amount,
    currency: "NPR" as const,
    months,
    payout,
    customer: input.customer ?? ("individual" as const),
  };
  const parsed = scenarioSchema.safeParse(scenario);
  if (!parsed.success)
    return {
      ok: false as const,
      error: "Invalid fixed-deposit scenario.",
      hint: "amount is a positive decimal string, months is 1–120, payout is any|maturity|quarterly, customer is individual|institutional.",
    };
  const { release, clock } = await loadRelease({ demo: input.demo });
  const result = compare(parsed.data, release, clock);
  const observed = bankRecords.flatMap((record) =>
    record.fixedDeposits.observations
      .filter((row) => row.status === "observed" && row.annualRate)
      .filter((row) => {
        const minimum = row.minimumMonths;
        const maximum = row.maximumMonths;
        return (
          (minimum === null || minimum === undefined || months >= minimum) &&
          (maximum === null || maximum === undefined || months <= maximum)
        );
      })
      .map((row) => ({
        bankId: record.bank.id,
        bankName: record.bank.name,
        annualRate: row.annualRate!,
        payout: row.payout ?? "maturity",
        channel: row.channel,
        termBand: {
          minimumMonths: row.minimumMonths ?? null,
          maximumMonths: row.maximumMonths ?? null,
        },
        checkedOn: row.checkedOn,
        effectiveLabel: row.effectiveLabel,
        source: row.source,
        reviewStatus: "observed-pending-review" as const,
      })),
  );
  const uniqueObserved = [
    ...new Map(
      observed.map((row) => [
        row.bankId +
          ":" +
          row.annualRate +
          ":" +
          row.payout +
          ":" +
          (row.channel ?? ""),
        row,
      ]),
    ).values(),
  ].sort((left, right) => new Decimal(right.annualRate).cmp(left.annualRate));
  return {
    ok: true as const,
    scenario: parsed.data,
    release: {
      kind: release.kind,
      revoked: release.revoked,
      offers: release.offers.length,
      status: result.status,
      date: result.date,
    },
    reviewed: result,
    observed: input.includeObserved === false ? undefined : uniqueObserved,
    warning:
      "Reviewed rows are approved offers. Observed rows are dated official-notice readings that await independent review; never describe them as ranked winners.",
  };
}

export function findByLocation(location: string) {
  const result = matchInstitutionsByLocation(location);
  return {
    location: result.location
      ? {
          id: result.location.id,
          label: result.location.label,
          province: result.location.province,
        }
      : null,
    query: result.query,
    total: result.matches.length,
    matches: result.matches.map((m) => ({
      bankId: m.bank.id,
      bankName: m.bank.name,
      kind: m.bank.kind,
      office: m.bank.office,
      area: m.bank.area,
      matchKind: m.matchKind,
      ipsBranchCount: m.ipsBranchCount,
      sampleBranches: m.sampleBranches,
      mobileApp: m.mobileApp ?? null,
      serviceCenterNote: m.serviceCenterNote ?? null,
    })),
    note: "Matches come from NCHL-IPS branch records, head offices, published cooperative/finance service cities, and licensed operating areas. Licensed area alone does not prove a nearby branch.",
  };
}

export function estimateUsage(input: {
  bank: string;
  withdrawals?: number;
  indiaWithdrawals?: number;
  includeMobileRenewal?: boolean;
  includeDebit?: boolean;
  includeEcom?: boolean;
  pinResets?: number;
  everyday?: boolean;
}) {
  const resolved = resolveBank(input.bank);
  if (!resolved.record)
    return {
      ok: false as const,
      error: "Bank not found.",
      hint: "Call money_list_banks for canonical ids.",
    };
  const withdrawals = input.withdrawals ?? 12;
  const useEveryday =
    input.everyday ||
    input.indiaWithdrawals !== undefined ||
    input.includeDebit !== undefined ||
    input.includeEcom !== undefined ||
    input.pinResets !== undefined;
  try {
    if (useEveryday) {
      const breakdown = everydayAccountCost(resolved.record.bank.id, {
        withdrawals,
        indiaWithdrawals: input.indiaWithdrawals ?? 0,
        includeMobile: input.includeMobileRenewal ?? true,
        includeDebit: input.includeDebit ?? false,
        includeEcom: input.includeEcom ?? false,
        pinResets: input.pinResets ?? 0,
      });
      return {
        ok: true as const,
        bank: {
          id: resolved.record.bank.id,
          name: resolved.record.bank.name,
        },
        withdrawals,
        indiaWithdrawals: input.indiaWithdrawals ?? 0,
        mobileRenewalIncluded: input.includeMobileRenewal ?? true,
        debitIncluded: input.includeDebit ?? false,
        ecomIncluded: input.includeEcom ?? false,
        pinResets: input.pinResets ?? 0,
        ...breakdown,
        source: breakdown.tariff?.source,
        // The bank's own published page, after the regulator register, so a
        // caller can link the estimate to the bank without a second call
        publisher: resolved.record.officialSources.find(
          (source) =>
            source.kind === "rates" ||
            source.kind === "deposits" ||
            source.kind === "website",
        )?.url,
        scope:
          "Everyday account fees: Nepal off-us ATM, India ATM, mobile banking renewal, debit annual installment, e-commerce annual fee, and branch PIN resets.",
        warning:
          "A null subtotal means the source reading has no usable amount. It is not zero.",
      };
    }
    const result = usageCost(
      resolved.record.bank.id,
      withdrawals,
      input.includeMobileRenewal ?? false,
    );
    return {
      ok: true as const,
      bank: {
        id: resolved.record.bank.id,
        name: resolved.record.bank.name,
      },
      withdrawals,
      mobileRenewalIncluded: input.includeMobileRenewal ?? false,
      ...result,
      scope:
        "Domestic debit-card withdrawals at another bank's ATM in Nepal. Renewal is one annual mobile banking charge when decoded.",
      warning:
        "A null subtotal means the source reading has no usable amount. It is not zero.",
    };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Invalid request.",
    };
  }
}

export function findBranches(input: {
  bank?: string;
  query?: string;
  page?: number;
  limit?: number;
}) {
  let bankId = "";
  if (input.bank) {
    const resolved = resolveBank(input.bank);
    if (!resolved.record)
      return {
        ok: false as const,
        error: "Bank not found.",
        hint: "Omit bank to search all NCHL-IPS branch records.",
      };
    bankId = resolved.record.bank.id;
  }
  const page = Number.isSafeInteger(input.page) ? Math.max(1, input.page!) : 1;
  const result = searchBranches(bankId, input.query ?? "", page);
  return {
    ok: true as const,
    scope:
      "Branch names and codes from the NCHL-IPS list. A listed branch does not establish opening hours or available services.",
    edition: "NCHL-IPS list · 12 January 2026",
    sources: {
      ips: ipsSource,
      nrbDirectory: nrbBranchDirectory,
    },
    ...result,
    rows: result.rows.map((row) => ({
      bankId: row.bank.id,
      bankName: row.bank.name,
      bankCode: row.bankCode,
      branchCode: row.code,
      branchName: row.name,
    })),
  };
}

export function coverage(
  input: {
    bank?: string;
    product?: CoverageProduct;
  } = {},
) {
  if (input.bank) {
    const result = getBank(input.bank);
    if (!result.ok || !result.data)
      return { ok: false as const, error: result.error };
    const record = bankRecordById.get(result.data.breakdown.bank.id)!;
    return {
      ok: true as const,
      bank: bankSummary(record),
      coverage: {
        savings: record.savings,
        fixedDeposits: record.fixedDeposits,
        dollarCards: record.dollarCards,
        mobileBanking: record.mobileBanking,
        branches: record.branches,
        schedule: record.schedule,
      },
      stateLabels: coverageStateLabels,
    };
  }
  const matrix = coverageMatrix();
  return {
    ok: true as const,
    summary: marketSummary,
    stateLabels: coverageStateLabels,
    products: coverageLabels,
    totalBanks: matrix.length,
    matrix,
    tariffCatalog,
    registrySource: registerSource,
    fdChecks: checks,
  };
}

export async function liveNoticeData(
  input: { bank?: string; term?: number } = {},
) {
  let notices: {
    bank: keyof typeof noticeBanks;
    effective: string;
    rates: { term: number; rate: string }[];
  }[] = [];
  try {
    const mod = await import("../data/live-notices.ts");
    notices = await mod.liveNotices();
  } catch {
    try {
      const mod = await import("../data/live-notices");
      notices = await mod.liveNotices();
    } catch {
      notices = [];
    }
  }
  const filtered = notices.filter((row) =>
    input.bank ? row.bank === input.bank : true,
  );
  return {
    ok: true as const,
    banks: noticeBanks,
    terms: [...depositTerms],
    notices: input.term
      ? filtered.flatMap((row) => {
          const match = row.rates.find((r) => r.term === input.term);
          return match
            ? [{ bank: row.bank, effective: row.effective, rate: match.rate }]
            : [];
        })
      : filtered,
  };
}

export async function sources(
  input: {
    bank?: string;
    product?: Product;
    citationId?: string;
    demo?: boolean;
  } = {},
) {
  if (input.citationId && input.product) {
    const { release, clock } = await loadRelease({ demo: input.demo });
    const productOffers = release.offers.filter(
      (offer) => offer.product === input.product,
    );
    const date = nepalDate(clock);
    const references = reviewedOffers(productOffers, release, date).filter(
      ({ offer }) => offerEvidence(offer).includes(input.citationId!),
    );
    const citation = release.citations.find(
      (entry) => entry.id === input.citationId,
    );
    const source =
      citation &&
      release.sources.find((entry) => entry.id === citation.sourceId);
    if (
      !references.length ||
      !citation ||
      !source ||
      release.revoked ||
      (release.kind === "public" &&
        (source.kind === "fixture" || source.fixture))
    ) {
      return { ok: false as const, error: "Source citation not found." };
    }
    return {
      ok: true as const,
      reviewedSource: {
        release: {
          kind: release.kind,
          revoked: release.revoked,
        },
        references,
        citation,
        source,
        product: input.product,
      },
    };
  }
  if (input.bank) {
    const result = getBank(input.bank);
    if (!result.ok || !result.data)
      return { ok: false as const, error: result.error };
    return {
      ok: true as const,
      bank: result.data.bank,
      sources: result.data.breakdown.officialSources,
    };
  }
  return {
    ok: true as const,
    total: allOfficialSources().length,
    sources: allOfficialSources(),
    note: "A linked source is an entry point. It is not a claim that its edition is current.",
  };
}

export async function findBest(
  input: Priority & { includeObserved?: boolean; demo?: boolean },
) {
  const { release, clock, unavailable } = await loadRelease({
    demo: input.demo,
  });
  const picks = editorialPicks(input, release, clock);
  const observed =
    input.product === "fixed-deposits" && input.includeObserved !== false
      ? bankRecords
          .flatMap((record) =>
            record.fixedDeposits.observations
              .filter(
                (row) =>
                  row.status === "observed" &&
                  row.annualRate &&
                  (row.payout ?? "maturity") === input.payout,
              )
              .filter((row) => {
                const minimum = row.minimumMonths;
                const maximum = row.maximumMonths;
                return (
                  (minimum === null ||
                    minimum === undefined ||
                    input.term >= minimum) &&
                  (maximum === null ||
                    maximum === undefined ||
                    input.term <= maximum)
                );
              })
              .map((row) => ({
                bankId: record.bank.id,
                bankName: record.bank.name,
                annualRate: row.annualRate!,
                checkedOn: row.checkedOn,
                channel: row.channel,
                source: row.source,
                reviewStatus: "observed-pending-review" as const,
              })),
          )
          .sort((left, right) =>
            new Decimal(right.annualRate).cmp(left.annualRate),
          )
      : undefined;
  return {
    choice: input,
    release: {
      kind: release.kind,
      revoked: release.revoked,
      unavailable,
    },
    reviewed: {
      leaders: picks.leaders.map(pick),
      rows: picks.rows.map(pick),
    },
    editorial: {
      leaders: picks.leaders,
      rows: picks.rows,
    },
    ...(observed ? { observed } : {}),
    warning:
      release.offers.length === 0
        ? "No independently approved offers are published in this release. The observed list is evidence awaiting review, not a ranking."
        : "Reviewed leaders share first place on equal figures.",
  };
}

function pick(row: ReturnType<typeof editorialPicks>["rows"][number]) {
  return {
    bankId: row.offer.institutionId,
    bankName: row.institution.name,
    offerId: row.offer.id,
    value: row.value,
    valueUnit: row.offer.product === "fixed-deposits" ? "%" : "NPR",
    verified: row.verified,
    catch: row.offer.catch.value,
    evidence: row.evidence.map((source) => source.id),
  };
}

export async function status(options: { demo?: boolean } = {}) {
  const { release, clock, unavailable } = await loadRelease({
    demo: options.demo,
  });
  const readiness = releaseReadiness(release, clock, unavailable);
  // Each kind of evidence is judged by the window the methodology promises for
  // it, on the same day the reader sees.
  const today = nepalDate(clock);
  const readings = bankRecords.flatMap((record) => [
    ...record.dollarCards.readings,
    ...record.mobileBanking.readings,
  ]);
  const observations = bankRecords.flatMap(
    (record) => record.fixedDeposits.observations,
  );
  const countDue = (
    rows: readonly { checkedOn?: string }[],
    kind: EvidenceKind,
  ) =>
    rows.filter(
      (row) =>
        verificationFreshness(row.checkedOn ?? catalogVersion, kind, today) ===
        "due-for-recheck",
    ).length;
  return {
    freshness: {
      rateWindowDays: methodology.rateMaxDays,
      tariffWindowDays: methodology.tariffMaxDays,
      catalog: verificationFreshness(catalogVersion, "tariff", today),
      savings: verificationFreshness(savingsChecked, "rate", today),
      fixedDepositChecks: verificationFreshness(
        marketSummary.checks.lastChecked,
        "rate",
        today,
      ),
      tariffReadings: {
        total: readings.length,
        dueForRecheck: countDue(readings, "tariff"),
      },
      fixedDepositObservations: {
        total: observations.length,
        dueForRecheck: countDue(observations, "rate"),
      },
    },
    server: "no-series-money",
    catalogVersion,
    dataAsOf: {
      catalog: catalogVersion,
      savings: savingsChecked,
      fixedDepositChecks: marketSummary.checks.lastChecked,
      branchEdition: marketSummary.branches.edition,
      clock: nepalDate(clock),
    },
    summary: marketSummary,
    release: {
      kind: release.kind,
      revoked: release.revoked,
      unavailable,
      approvedOffers: release.offers.length,
      institutions: release.institutions.length,
      readiness,
    },
    warnings: [
      "This server is read-only.",
      "Missing values remain null or explicitly marked, never zero.",
      "Observed fixed-deposit rows await independent review and are not ranked offers.",
    ],
  };
}

export function snapshot() {
  return {
    ...catalogSnapshot(),
    catches: {
      fdPremature: fdPrematureRules,
      inwardRemittance: inwardRemittanceRules,
      chequeAndAccount: chequeAndAccountRules,
      creditCard: creditCardCatchRules,
      loanAndValuation: loanAndValuationRules,
      bankGrievanceSources,
      nrbGunaso,
    },
  };
}

/** What the tool and resource descriptions promise: version, freshness
 *  windows, and the calculation rules the engine enforces. */
export function methodologyDetail() {
  return {
    ...methodology,
    timeZone: nepalTimeZone,
    rounding: "period-half-up",
    yearBasis: "contract-months",
  };
}

export function search(input: { query: string; limit?: number }): ToolOutcome<{
  query: string;
  banks: ReturnType<typeof bankSummary>[];
  fees: NormalizedFee[];
  terms: { bankId: string; bankName: string; subject: string; url: string }[];
}> {
  const query = input.query.trim();
  if (!query) return { ok: false, error: "Query is empty." };
  const needle = query.toLowerCase();
  const matchedBanks = findBankRecords(query);
  const fees = allFeeEvents()
    .filter(
      (fee) =>
        fee.eventLabel.toLowerCase().includes(needle) ||
        (fee.scope ?? "").toLowerCase().includes(needle) ||
        (fee.reading.product + " " + fee.bankName)
          .toLowerCase()
          .includes(needle),
    )
    .slice(0, 50);
  const terms = bankRecords
    .flatMap((record) =>
      record.officialSources.map((source) => ({
        bankId: record.bank.id,
        bankName: record.bank.name,
        subject: source.label,
        url: source.url,
      })),
    )
    .filter((row) => row.subject.toLowerCase().includes(needle))
    .slice(0, 50);
  const limit = Math.min(Math.max(input.limit ?? 20, 1), 100);
  return {
    ok: true,
    data: {
      query,
      banks: matchedBanks.slice(0, limit).map(bankSummary),
      fees: fees.slice(0, limit),
      terms: terms.slice(0, limit),
    },
  };
}
