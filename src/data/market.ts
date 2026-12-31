import { coverageStateLabels } from "./coverage-labels.ts";
import { catalogVersion } from "./catalog-version.ts";
import { readingCheckedOn } from "./checked-on.ts";
import type { Copy } from "../domain/model.ts";
import {
  banks,
  findBanks,
  normalizeBankText,
  registrySource,
  type BankEntry,
  type BankKind,
} from "./banks.ts";
import { institutionMeta } from "./institution-meta.ts";
import autoObservationsJson from "./auto-observations.json" with { type: "json" };
import autoSyncStatusJson from "./auto-sync-status.json" with { type: "json" };
import type {
  AutoBankObservation,
  AutoObservationsFile,
  AutoSyncStatus,
} from "../editorial/auto-extract.ts";

const autoObservationsData = autoObservationsJson as AutoObservationsFile;
export const autoSyncStatus = autoSyncStatusJson as AutoSyncStatus;
import { bankCardSources } from "./bank-card-sources.ts";
import { bankPublishers } from "./bank-publishers.ts";
import {
  registerDetails,
  nrbBranchDirectory,
} from "./bank-register-details.ts";
import { searchBranches, ipsSource } from "./branch-search.ts";
import checks from "./fd-bank-checks.json" with { type: "json" };
import {
  fixedDepositObservations,
  fixedDepositScope,
  type FixedDepositObservation,
} from "./fd-observations.ts";
import { savingsChecked, savingsEdition, savingsReadings } from "./savings.ts";
import { serviceTerms, type ServiceTerm } from "./service-terms.ts";
import { tariffCatalog, supplementalTariffs } from "./tariff-catalog.ts";
import {
  decodedCardTariffs,
  decodedMobileTariffs,
  readingsForBank,
  type TariffReading,
} from "./tariffs.ts";
import { noticeBanks } from "../editorial/live-notices.ts";
import { everydayAccountCost, usageCost } from "../domain/usage-cost.ts";
import { everydayTariffs, type EverydayTariff } from "./everyday-tariffs.ts";
import {
  dollarCardScenarioTariffs,
  type DollarCardScenarioTariff,
} from "./dollar-card-scenarios.ts";
import {
  chequeAndAccountRules,
  creditCardCatchRules,
  fdPrematureRules,
  inwardRemittanceRules,
  type BankCatchRule,
} from "./bank-catches.ts";

export { catalogVersion };

export const productKeys = [
  "savings",
  "fixed-deposits",
  "dollar-cards",
  "mobile-banking",
] as const;
export type CoverageProduct = (typeof productKeys)[number];

export const coverageLabels: Record<CoverageProduct, Copy> = {
  savings: "Savings accounts",
  "fixed-deposits": "Individual 12-month fixed deposit",
  "dollar-cards": "Dollar card fees",
  "mobile-banking": "Mobile banking fees",
};

export type CoverageState =
  | "decoded"
  | "observed"
  | "missing"
  | "unavailable"
  | "not-captured"
  | "listed";

export type CoverageEntry = {
  product: CoverageProduct;
  state: CoverageState;
  checked?: string;
  edition?: Copy;
  source?: string;
  note?: Copy;
};

export { coverageStateLabels };
export type FeeEventKey =
  | "issuance"
  | "reload"
  | "payment"
  | "renewal"
  | "registration"
  | "annual"
  | "pin-reset"
  | "scheduled"
  | "other";

export type NormalizedFee = {
  id: string;
  bankId: string;
  bankName: string;
  product: "dollar-cards" | "mobile-banking";
  event: FeeEventKey;
  eventLabel: Copy;
  scope?: string;
  channel?: string;
  value: string;
  unit: "NPR" | "USD" | "percent";
  minimumUsd?: string;
  basis?: "per-account" | "standard";
  reading: {
    edition: Copy;
    section: string;
    product: string;
    source: string;
    /** The day this reading was last checked against its source. */
    checkedOn: string;
  };
  catch: Copy;
};

export type OfficialSource = {
  kind:
    | "register"
    | "rates"
    | "deposits"
    | "website"
    | "tariff"
    | "card"
    | "notice"
    | "branches"
    | "savings-rate"
    | "savings-terms"
    | "service-term"
    | "supplemental";
  label: Copy;
  url: string;
};

export type BankCoverage = {
  bank: BankEntry;
  savings: CoverageEntry & {
    reading?: (typeof savingsReadings)[keyof typeof savingsReadings];
  };
  fixedDeposits: CoverageEntry & {
    observations: readonly FixedDepositObservation[];
  };
  dollarCards: CoverageEntry & { readings: readonly CheckedReading[] };
  mobileBanking: CoverageEntry & { readings: readonly CheckedReading[] };
  branches: { total: number; state: "listed" | "not-captured" };
  schedule: CoverageEntry;
};

export type BankRecord = BankCoverage & {
  register: {
    operationDate: string | null;
    jointOperation: boolean;
    paidUpCrore: string | null;
    branchUrl?: string;
  };
  mobileApp?: string;
  fonepayQr?: boolean;
  serviceCenterNote?: string;
  regulator?: string;
  autoObservation?: AutoBankObservation;
  officialSources: readonly OfficialSource[];
  fees: readonly NormalizedFee[];
  otherTerms: readonly ServiceTerm[];
  completeness: {
    decodedProducts: number;
    observedProducts: number;
    gapProducts: number;
    totalProducts: number;
  };
};

const sourceCopy = (en: string, _ne: string): Copy => en;

/** A reading with the day it was last checked resolved. */
export type CheckedReading = TariffReading & { checkedOn: string };

/** Attach the day each reading was last checked, resolved once at load time. */
const withCheckedOn = (reading: TariffReading): CheckedReading => ({
  ...reading,
  checkedOn: readingCheckedOn(reading),
});

// A bank's coverage carries the oldest check among its readings, matching the
// rule that a figure's verification date is the oldest one among its citations.
const oldestCheck = (readings: readonly TariffReading[]) =>
  readings.length
    ? readings
        .map((reading) => readingCheckedOn(reading))
        .sort()
        .at(0)
    : undefined;

function eventFor(
  reading: TariffReading,
  charge: TariffReading["charges"][number],
) {
  if (charge.cardFee) return charge.cardFee.event as FeeEventKey;
  if (charge.registrationBasis) return "registration" as const;
  if (charge.annualBasis) return "annual" as const;
  if (charge.pinResetChannel) return "pin-reset" as const;
  if (/scheduled/i.test(charge.event)) return "scheduled" as const;
  return "other" as const;
}

function bankFees(bank: BankEntry): NormalizedFee[] {
  return readingsForBank(bank.id).flatMap((reading) =>
    reading.charges.map((charge, index) => ({
      id: [bank.id, reading.subject ?? "dollar-cards", reading.section, index]
        .join(":")
        .replace(/[^a-z0-9:-]+/gi, "-"),
      bankId: bank.id,
      bankName: bank.name,
      product:
        reading.subject === "mobile-banking"
          ? ("mobile-banking" as const)
          : ("dollar-cards" as const),
      event: eventFor(reading, charge),
      eventLabel: charge.event,
      ...(charge.cardFee?.scope ? { scope: charge.cardFee.scope } : {}),
      ...(charge.cardFee?.scope === "counter" ? { channel: "counter" } : {}),
      ...(charge.pinResetChannel ? { channel: charge.pinResetChannel } : {}),
      ...(charge.registrationBasis || charge.annualBasis
        ? { basis: charge.registrationBasis ?? charge.annualBasis }
        : {}),
      value: charge.value,
      unit: charge.unit,
      ...(charge.minimumUsd ? { minimumUsd: charge.minimumUsd } : {}),
      reading: {
        edition: reading.edition,
        section: reading.section,
        product: reading.product,
        source: reading.source,
        checkedOn: readingCheckedOn(reading),
      },
      catch: reading.catch,
    })),
  );
}

function officialSources(bank: BankEntry): OfficialSource[] {
  const publisher = bankPublishers[bank.id];
  const sources: OfficialSource[] = [
    ...(bank.kind === "commercial" || bank.kind === "development"
      ? [
          {
            kind: "register" as const,
            label: sourceCopy(
              "Nepal Rastra Bank register",
              "नेपाल राष्ट्र बैंकको सूची",
            ),
            url: registrySource,
          },
        ]
      : []),
    {
      kind: publisher.kind === "rates" ? "rates" : publisher.kind,
      label:
        publisher.kind === "rates"
          ? sourceCopy("Bank interest notices", "बैंकका ब्याजदर सूचना")
          : publisher.kind === "deposits"
            ? sourceCopy("Bank deposit products", "बैंकका निक्षेप योजना")
            : sourceCopy("Official website", "आधिकारिक वेबसाइट"),
      url: publisher.url,
    },
  ];
  if (tariffCatalog[bank.id])
    sources.push({
      kind: "tariff",
      label: sourceCopy(
        "Bank's published fee schedule",
        "बैंकले प्रकाशित गरेको शुल्क सूची",
      ),
      url: tariffCatalog[bank.id]!,
    });
  if (supplementalTariffs[bank.id as keyof typeof supplementalTariffs])
    sources.push({
      kind: "supplemental",
      label: sourceCopy(
        "Additional official tariff document",
        "थप आधिकारिक शुल्क सूची",
      ),
      url: supplementalTariffs[bank.id as keyof typeof supplementalTariffs],
    });
  if (bankCardSources[bank.id as keyof typeof bankCardSources])
    sources.push({
      kind: "card",
      label: sourceCopy(
        "Official dollar card terms",
        "डलर कार्डका आधिकारिक सर्त",
      ),
      url: bankCardSources[bank.id as keyof typeof bankCardSources][1],
    });
  if (Object.hasOwn(noticeBanks, bank.id))
    sources.push({
      kind: "notice",
      label: sourceCopy("Tracked rate notice", "अनुगमन गरिएको ब्याजदर सूचना"),
      url: noticeBanks[bank.id as keyof typeof noticeBanks].url,
    });
  const check = checks[bank.id as keyof typeof checks];
  if (check?.url && !sources.some((source) => source.url === check.url))
    sources.push({
      kind: "notice",
      label: sourceCopy(
        "Dated fixed-deposit notice",
        "मिति खुलेको मुद्दती निक्षेप सूचना",
      ),
      url: check.url,
    });
  const saving = savingsReadings[bank.id];
  if (saving?.source)
    sources.push({
      kind: "savings-rate",
      label: sourceCopy("Savings rate notice", "बचत ब्याजदर सूचना"),
      url: saving.source,
    });
  if (saving?.minimumSource)
    sources.push({
      kind: "savings-terms",
      label: sourceCopy("Savings account terms", "बचत खाताका सर्त"),
      url: saving.minimumSource,
    });
  if (saving?.belowMinimumFeeSource)
    sources.push({
      kind: "savings-terms",
      label: sourceCopy("Below-minimum fee schedule", "न्यूनतमभन्दा कम शुल्क सूची"),
      url: saving.belowMinimumFeeSource,
    });
  for (const reading of readingsForBank(bank.id))
    sources.push({
      kind: "tariff",
      label: sourceCopy(reading.product, reading.product),
      url: reading.source,
    });
  for (const term of serviceTerms[bank.id] ?? [])
    sources.push({
      kind: "service-term",
      label: term.subject,
      url: term.url,
    });
  if (bank.id === "nepal")
    sources.push({
      kind: "savings-terms",
      label: sourceCopy(
        "Normal Saving opening checklist",
        "सामान्य बचत खाता खोल्ने सूची",
      ),
      url: "https://nepalbank.com.np/personal/products/saving-account/normal-saving-account",
    });
  const everyday = everydayTariffs[bank.id];
  if (everyday)
    sources.push({
      kind: "tariff",
      label: sourceCopy("Everyday account tariff", "दैनिक खाता शुल्क सूची"),
      url: everyday.source,
    });
  const cardScenario = dollarCardScenarioTariffs.find(
    (entry) => entry.bankId === bank.id,
  );
  if (cardScenario)
    sources.push({
      kind: "card",
      label: sourceCopy(cardScenario.product, cardScenario.product),
      url: cardScenario.source,
    });
  for (const ruleList of [
    fdPrematureRules,
    inwardRemittanceRules,
    chequeAndAccountRules,
    creditCardCatchRules,
  ]) {
    for (const rule of ruleList) {
      if (rule.bankId === bank.id)
        sources.push({
          kind: "tariff",
          label: sourceCopy(rule.section, rule.section),
          url: rule.source,
        });
    }
  }
  sources.push({
    kind: "branches",
    label: sourceCopy("NCHL-IPS branch records", "NCHL-IPS शाखा विवरण"),
    url: ipsSource,
  });
  if (registerDetails[bank.id]?.branchUrl)
    sources.push({
      kind: "branches",
      label: sourceCopy("Bank's branch directory", "बैंकको शाखा सूची"),
      url: registerDetails[bank.id].branchUrl!,
    });
  else
    sources.push({
      kind: "branches",
      label: sourceCopy("NRB branch directory", "राष्ट्र बैंकको शाखा सूची"),
      url: nrbBranchDirectory,
    });
  const seen = new Set<string>();
  return sources.filter((source) => {
    if (seen.has(source.url)) return false;
    seen.add(source.url);
    return true;
  });
}

function coverageFor(bank: BankEntry): BankCoverage {
  const saving = savingsReadings[bank.id];
  const check = checks[bank.id as keyof typeof checks];
  const observations = fixedDepositObservations[bank.id] ?? [];
  const cardReadings = readingsForBank(bank.id)
    .filter((reading) => reading.subject !== "mobile-banking")
    .map(withCheckedOn);
  const mobileReadings = readingsForBank(bank.id)
    .filter((reading) => reading.subject === "mobile-banking")
    .map(withCheckedOn);
  const branchTotal = searchBranches(bank.id, "", 1).total;
  const schedule = tariffCatalog[bank.id];
  const fixedState: CoverageState =
    check?.status === "observed"
      ? "observed"
      : check?.status === "missing"
        ? "missing"
        : check?.status === "unavailable"
          ? "unavailable"
          : "not-captured";
  return {
    bank,
    savings: {
      product: "savings",
      state: saving ? "decoded" : "not-captured",
      ...(saving
        ? { checked: savingsChecked, source: saving.source }
        : { source: bankPublishers[bank.id].url }),
      edition: savingsEdition,
      ...(saving
        ? {}
        : {
            note: sourceCopy(
              "No named savings account from this edition has been read yet.",
              "यस संस्करणको कुनै नामित बचत खाता अझै पढिएको छैन।",
            ),
          }),
      ...(saving ? { reading: saving } : {}),
    },
    fixedDeposits: {
      product: "fixed-deposits",
      state: fixedState,
      checked: check?.date,
      source: check?.url,
      ...(observations[0]?.effectiveLabel
        ? {
            edition: sourceCopy(
              observations[0].effectiveLabel,
              observations[0].effectiveLabel,
            ),
          }
        : {}),
      note:
        fixedState === "observed"
          ? sourceCopy(
              "Rate row read from the dated notice. It awaits independent review before it can be ranked.",
              "मिति खुलेको सूचनाबाट दरको हरफ पढिएको छ। वरीयतामा राख्नुअघि स्वतन्त्र समीक्षा बाँकी छ।",
            )
          : fixedState === "missing"
            ? sourceCopy(
                "The dated notice did not expose an unambiguous 12-month row.",
                "मिति खुलेको सूचनामा १२ महिनाको स्पष्ट हरफ भेटिएन।",
              )
            : fixedState === "unavailable"
              ? sourceCopy(
                  "The official rate page was unavailable on recheck.",
                  "पुनः जाँचमा आधिकारिक ब्याजदर पृष्ठ उपलब्ध भएन।",
                )
              : sourceCopy(
                  "No dated fixed-deposit notice has been read yet.",
                  "मिति खुलेको मुद्दती निक्षेप सूचना अझै पढिएको छैन।",
                ),
      observations,
    },
    dollarCards: {
      product: "dollar-cards",
      state: cardReadings.length ? "decoded" : "not-captured",
      checked: oldestCheck(cardReadings),
      ...(cardReadings[0]
        ? { edition: cardReadings[0].edition, source: cardReadings[0].source }
        : {
            note: sourceCopy(
              "This bank’s card fee schedule has not been read yet. The official schedule is linked below.",
              "यस बैंकको डलर कार्ड शुल्क सूची अझै पढिएको छैन। आधिकारिक सूची तल जोडिएको छ।",
            ),
          }),
      readings: cardReadings,
    },
    mobileBanking: {
      product: "mobile-banking",
      state: mobileReadings.length ? "decoded" : "not-captured",
      checked: oldestCheck(mobileReadings),
      ...(mobileReadings[0]
        ? {
            edition: mobileReadings[0].edition,
            source: mobileReadings[0].source,
          }
        : {
            note: sourceCopy(
              "This bank’s mobile banking fee schedule has not been read yet. The official schedule is linked below.",
              "यस बैंकको मोबाइल बैंकिङ शुल्क सूची अझै पढिएको छैन। आधिकारिक सूची तल जोडिएको छ।",
            ),
          }),
      readings: mobileReadings,
    },
    branches: {
      total: branchTotal,
      state: branchTotal > 0 ? "listed" : "not-captured",
    },
    schedule: {
      product: "dollar-cards",
      state: schedule ? "listed" : "not-captured",
      ...(schedule ? { source: schedule } : {}),
      note: schedule
        ? sourceCopy(
            "An official fee schedule is linked. A link is not a claim that its edition is current.",
            "आधिकारिक शुल्क सूची जोडिएको छ। लिङ्क हुनु त्यसको संस्करण हालैको हो भन्ने दाबी होइन।",
          )
        : sourceCopy(
            "No official fee schedule link has been recorded.",
            "आधिकारिक शुल्क सूचीको लिङ्क रेकर्ड भएको छैन।",
          ),
    },
  };
}

const records: BankRecord[] = banks.map((bank) => {
  const coverage = coverageFor(bank);
  const extra = institutionMeta[bank.id];
  const autoObs = autoObservationsData.observations[bank.id];
  const decodedProducts = [
    coverage.savings.state === "decoded",
    coverage.dollarCards.state === "decoded",
    coverage.mobileBanking.state === "decoded",
  ].filter(Boolean).length;
  const observedProducts = coverage.fixedDeposits.state === "observed" ? 1 : 0;
  return {
    ...coverage,
    register: {
      operationDate: registerDetails[bank.id].operationDate,
      jointOperation: registerDetails[bank.id].jointOperation,
      paidUpCrore: registerDetails[bank.id].paidUpCrore,
      ...(registerDetails[bank.id].branchUrl
        ? { branchUrl: registerDetails[bank.id].branchUrl! }
        : {}),
    },
    ...(extra?.mobileApp ? { mobileApp: extra.mobileApp } : {}),
    ...(extra?.fonepayQr ? { fonepayQr: extra.fonepayQr } : {}),
    ...(extra?.serviceCenterNote
      ? { serviceCenterNote: extra.serviceCenterNote }
      : {}),
    ...(extra?.regulator ? { regulator: extra.regulator } : {}),
    ...(autoObs ? { autoObservation: autoObs } : {}),
    officialSources: officialSources(bank),
    fees: bankFees(bank),
    otherTerms: serviceTerms[bank.id] ?? [],
    completeness: {
      decodedProducts,
      observedProducts,
      gapProducts: 4 - decodedProducts - observedProducts,
      totalProducts: 4,
    },
  };
});

export const bankRecords = records;
export const bankRecordById = new Map<string, BankRecord>(
  records.map((record) => [record.bank.id, record]),
);

export function findBankRecords(input: string) {
  return findBanks(input)
    .map((bank) => bankRecordById.get(bank.id))
    .filter((record): record is BankRecord => !!record);
}

export function resolveBank(input: string) {
  const id = input.trim().toLowerCase();
  const needle = normalizeBankText(input);
  // An acronym or short name counts only when the whole input is one. Matching
  // it as a substring resolved "ne" to whichever bank listed "shine" first.
  const exact = records.find(
    (record) =>
      record.bank.id === id ||
      normalizeBankText(record.bank.name) === needle ||
      normalizeBankText(record.bank.aliases).split(" ").includes(needle),
  );
  const matches = exact
    ? [exact]
    : findBankRecords(input).filter((record) =>
        (record.bank.id + " " + record.bank.name + " " + record.bank.aliases)
          .toLowerCase()
          .includes(needle),
      );
  if (matches.length === 1) return { record: matches[0], candidates: [] };
  return {
    record: undefined,
    candidates: (matches.length ? matches : findBankRecords(input)).map(
      (record) => ({ id: record.bank.id, name: record.bank.name }),
    ),
  };
}

export const marketSummary = {
  catalogVersion,
  institutions: {
    total: records.length,
    commercial: records.filter((record) => record.bank.kind === "commercial")
      .length,
    development: records.filter((record) => record.bank.kind === "development")
      .length,
    finance: records.filter((record) => record.bank.kind === "finance").length,
    cooperative: records.filter((record) => record.bank.kind === "cooperative")
      .length,
  },
  coverage: {
    savings: records.filter((record) => record.savings.state === "decoded")
      .length,
    fixedDepositsObserved: records.filter(
      (record) => record.fixedDeposits.state === "observed",
    ).length,
    dollarCards: records.filter(
      (record) => record.dollarCards.state === "decoded",
    ).length,
    mobileBanking: records.filter(
      (record) => record.mobileBanking.state === "decoded",
    ).length,
    officialSchedules: records.filter(
      (record) => !!tariffCatalog[record.bank.id],
    ).length,
  },
  branches: {
    records: records.reduce(
      (total, record) => total + record.branches.total,
      0,
    ),
    banks: records.filter((record) => record.branches.total > 0).length,
    edition: "NCHL-IPS list · 12 January 2026",
  },
  feeEvents: records.reduce((total, record) => total + record.fees.length, 0),
  savingsEdition,
  savingsChecked,
  fixedDepositScope,
  checks: {
    lastChecked: Object.values(checks)
      .map((check) => check.date)
      .sort()
      .at(-1),
    states: {
      observed: Object.values(checks).filter(
        (check) => check.status === "observed",
      ).length,
      missing: Object.values(checks).filter(
        (check) => check.status === "missing",
      ).length,
      unavailable: Object.values(checks).filter(
        (check) => check.status === "unavailable",
      ).length,
    },
  },
} as const;

export type CostBreakdown = {
  bank: {
    id: string;
    name: string;
    kind: BankKind;
    office: Copy;
    area: Copy;
    aliases: string;
    operationDate: string | null;
    jointOperation: boolean;
    paidUpCrore: string | null;
    mobileApp?: string;
    fonepayQr?: boolean;
    serviceCenterNote?: string;
    regulator?: string;
  };
  autoObservation?: AutoBankObservation;
  coverage: {
    savings: BankRecord["savings"];
    fixedDeposits: BankRecord["fixedDeposits"];
    dollarCards: BankRecord["dollarCards"];
    mobileBanking: BankRecord["mobileBanking"];
    branches: BankRecord["branches"];
    schedule: BankRecord["schedule"];
  };
  savings: {
    state: CoverageState;
    account?: string;
    annualPercent?: string;
    minimumNpr?: string | null;
    belowMinimumFeeNpr?: string;
    checked?: string;
    edition: Copy;
    source?: string;
    minimumSource?: string;
    minimumChecked?: string;
    belowMinimumFeeSource?: string;
    belowMinimumFeeChecked?: string;
    note?: Copy;
  };
  fixedDeposits: {
    state: CoverageState;
    scope: string;
    observations: readonly FixedDepositObservation[];
    reason?: string;
    note?: Copy;
  };
  dollarCards: {
    state: CoverageState;
    readings: readonly TariffReading[];
    fees: readonly NormalizedFee[];
    scenarioTariff?: DollarCardScenarioTariff;
    catch?: Copy;
    source?: string;
  };
  mobileBanking: {
    state: CoverageState;
    readings: readonly TariffReading[];
    fees: readonly NormalizedFee[];
    catch?: Copy;
    source?: string;
  };
  otherTerms: readonly ServiceTerm[];
  everydayUsage: {
    atmOffUsPerWithdrawalNpr: number | null;
    mobileAnnualRenewalNpr: number | null;
    tariff?: EverydayTariff;
    source?: string;
  };
  catches: {
    fdPremature: readonly BankCatchRule[];
    inwardRemittance: readonly BankCatchRule[];
    chequeAndAccount: readonly BankCatchRule[];
    creditCard: readonly BankCatchRule[];
  };
  officialSources: readonly OfficialSource[];
  gaps: readonly {
    product: CoverageProduct;
    state: CoverageState;
    note: Copy;
  }[];
};

export function costBreakdown(bank: string): CostBreakdown | undefined {
  const record =
    bankRecordById.get(bank) ?? resolveBank(bank).record ?? undefined;
  if (!record) return undefined;
  const savings = record.savings.reading;
  const cardFees = record.fees.filter((fee) => fee.product === "dollar-cards");
  const mobileFees = record.fees.filter(
    (fee) => fee.product === "mobile-banking",
  );
  const gap = (product: CoverageProduct, state: CoverageState, note: Copy) => ({
    product,
    state,
    note,
  });
  const gaps: { product: CoverageProduct; state: CoverageState; note: Copy }[] =
    [];
  for (const product of productKeys) {
    if (product === "savings" && record.savings.state !== "decoded")
      gaps.push(
        gap(
          product,
          record.savings.state,
          record.savings.note ?? coverageStateLabels[record.savings.state],
        ),
      );
    if (
      product === "fixed-deposits" &&
      record.fixedDeposits.state !== "observed"
    )
      gaps.push(
        gap(
          product,
          record.fixedDeposits.state,
          record.fixedDeposits.note ??
            coverageStateLabels[record.fixedDeposits.state],
        ),
      );
    if (product === "dollar-cards" && record.dollarCards.state !== "decoded")
      gaps.push(
        gap(
          product,
          record.dollarCards.state,
          record.dollarCards.note ??
            coverageStateLabels[record.dollarCards.state],
        ),
      );
    if (
      product === "mobile-banking" &&
      record.mobileBanking.state !== "decoded"
    )
      gaps.push(
        gap(
          product,
          record.mobileBanking.state,
          record.mobileBanking.note ??
            coverageStateLabels[record.mobileBanking.state],
        ),
      );
  }
  const atmSample = usageCost(record.bank.id, 1, true);
  const everyday = everydayAccountCost(record.bank.id, {
    withdrawals: 1,
    includeMobile: true,
  });
  const cardScenario = dollarCardScenarioTariffs.find(
    (entry) => entry.bankId === record.bank.id,
  );
  return {
    bank: {
      id: record.bank.id,
      name: record.bank.name,
      kind: record.bank.kind,
      office: record.bank.office,
      area: record.bank.area,
      aliases: record.bank.aliases,
      ...record.register,
      ...(record.mobileApp ? { mobileApp: record.mobileApp } : {}),
      ...(record.fonepayQr ? { fonepayQr: record.fonepayQr } : {}),
      ...(record.serviceCenterNote
        ? { serviceCenterNote: record.serviceCenterNote }
        : {}),
      ...(record.regulator ? { regulator: record.regulator } : {}),
    },
    ...(record.autoObservation?.effectiveLabel
      ? { autoObservation: record.autoObservation }
      : {}),
    coverage: {
      savings: record.savings,
      fixedDeposits: record.fixedDeposits,
      dollarCards: record.dollarCards,
      mobileBanking: record.mobileBanking,
      branches: record.branches,
      schedule: record.schedule,
    },
    savings: {
      state: record.savings.state,
      edition: savingsEdition,
      checked: savingsChecked,
      ...(savings
        ? {
            account: savings.account,
            annualPercent: savings.annualPercent,
            minimumNpr: savings.minimumNpr,
            ...(savings.minimumSource
              ? { minimumSource: savings.minimumSource }
              : {}),
            ...(savings.minimumChecked
              ? { minimumChecked: savings.minimumChecked }
              : {}),
            ...(savings.belowMinimumFeeNpr !== undefined
              ? { belowMinimumFeeNpr: savings.belowMinimumFeeNpr }
              : {}),
            ...(savings.belowMinimumFeeSource
              ? { belowMinimumFeeSource: savings.belowMinimumFeeSource }
              : {}),
            ...(savings.belowMinimumFeeChecked
              ? { belowMinimumFeeChecked: savings.belowMinimumFeeChecked }
              : {}),
            source: savings.source,
          }
        : {
            ...(record.savings.source ? { source: record.savings.source } : {}),
            note:
              record.savings.note ?? coverageStateLabels[record.savings.state],
          }),
    },
    fixedDeposits: {
      state: record.fixedDeposits.state,
      scope: fixedDepositScope,
      observations: record.fixedDeposits.observations,
      ...(record.fixedDeposits.observations.find((row) => row.reason)?.reason
        ? {
            reason: record.fixedDeposits.observations.find((row) => row.reason)!
              .reason!,
          }
        : {}),
      ...(record.fixedDeposits.note ? { note: record.fixedDeposits.note } : {}),
    },
    dollarCards: {
      state: record.dollarCards.state,
      readings: record.dollarCards.readings,
      fees: cardFees,
      ...(cardScenario ? { scenarioTariff: cardScenario } : {}),
      ...(record.dollarCards.readings[0]
        ? { catch: record.dollarCards.readings[0].catch }
        : {}),
      ...(record.dollarCards.source
        ? { source: record.dollarCards.source }
        : {}),
    },
    mobileBanking: {
      state: record.mobileBanking.state,
      readings: record.mobileBanking.readings,
      fees: mobileFees,
      ...(record.mobileBanking.readings[0]
        ? { catch: record.mobileBanking.readings[0].catch }
        : {}),
      ...(record.mobileBanking.source
        ? { source: record.mobileBanking.source }
        : {}),
    },
    otherTerms: record.otherTerms,
    everydayUsage: {
      atmOffUsPerWithdrawalNpr: everyday.tariff?.atmNepalNpr ?? atmSample.atm,
      mobileAnnualRenewalNpr:
        everyday.tariff?.mobileAnnualNpr ?? atmSample.renewal,
      ...(everyday.tariff ? { tariff: everyday.tariff } : {}),
      ...((everyday.tariff?.source ?? atmSample.source)
        ? { source: everyday.tariff?.source ?? atmSample.source }
        : {}),
    },
    catches: {
      fdPremature: fdPrematureRules.filter((r) => r.bankId === record.bank.id),
      inwardRemittance: inwardRemittanceRules.filter(
        (r) => r.bankId === record.bank.id,
      ),
      chequeAndAccount: chequeAndAccountRules.filter(
        (r) => r.bankId === record.bank.id,
      ),
      creditCard: creditCardCatchRules.filter(
        (r) => r.bankId === record.bank.id,
      ),
    },
    officialSources: record.officialSources,
    gaps,
  };
}

export function coverageMatrix() {
  return records.map((record) => ({
    id: record.bank.id,
    name: record.bank.name,
    kind: record.bank.kind,
    savings: record.savings.state,
    fixedDeposits: record.fixedDeposits.state,
    dollarCards: record.dollarCards.state,
    mobileBanking: record.mobileBanking.state,
    branches: record.branches.total,
    schedule: record.schedule.state,
    completeness: record.completeness,
  }));
}

export function allFeeEvents() {
  return records.flatMap((record) => record.fees);
}

export function allOfficialSources() {
  return records.flatMap((record) =>
    record.officialSources.map((source) => ({
      bankId: record.bank.id,
      bankName: record.bank.name,
      ...source,
    })),
  );
}

export function catalogSnapshot() {
  return {
    summary: marketSummary,
    coverage: coverageMatrix(),
    banks: records.map((record) => ({
      id: record.bank.id,
      name: record.bank.name,
      aliases: record.bank.aliases,
      kind: record.bank.kind,
      office: record.bank.office,
      area: record.bank.area,
      register: record.register,
      coverage: {
        savings: record.savings.state,
        fixedDeposits: record.fixedDeposits.state,
        dollarCards: record.dollarCards.state,
        mobileBanking: record.mobileBanking.state,
        branches: record.branches,
        schedule: record.schedule.state,
      },
      officialSources: record.officialSources,
    })),
    fees: allFeeEvents(),
    sources: allOfficialSources(),
  };
}

export {
  banks,
  bankPublishers,
  tariffCatalog,
  savingsReadings,
  savingsEdition,
  savingsChecked,
  fixedDepositObservations,
  decodedCardTariffs,
  decodedMobileTariffs,
  registrySource as registerSource,
};
