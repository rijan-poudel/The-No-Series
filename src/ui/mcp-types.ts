import type { BankKind } from "../data/banks";
import type { Copy } from "../domain/model";
import type { CoverageState } from "../data/market";

export type McpBankSummary = {
  id: string;
  name: string;
  aliases: string;
  kind: BankKind;
  office: Copy;
  area: Copy;
  mobileApp?: string;
  serviceCenterNote?: string;
  coverage: {
    savings: CoverageState;
    fixedDeposits: CoverageState;
    dollarCards: CoverageState;
    mobileBanking: CoverageState;
    branches: number;
    officialSchedule: CoverageState;
  };
  completeness: {
    decodedProducts: number;
    observedProducts: number;
    gapProducts: number;
    totalProducts: number;
  };
};

export type McpStatusOutput = {
  server: string;
  catalogVersion: string;
  dataAsOf: {
    catalog: string;
    savings: string;
    fixedDepositChecks?: string;
    branchEdition: string;
    clock: string;
  };
  summary: {
    catalogVersion: string;
    institutions: {
      total: number;
      commercial: number;
      development: number;
      finance: number;
      cooperative: number;
    };
    coverage: {
      savings: number;
      fixedDepositsObserved: number;
      dollarCards: number;
      mobileBanking: number;
      officialSchedules: number;
    };
    branches: { records: number; banks: number; edition: string };
    feeEvents: number;
    savingsEdition: Copy;
    savingsChecked: string;
    fixedDepositScope: string;
    checks: {
      lastChecked?: string;
      states: { observed: number; missing: number; unavailable: number };
    };
  };
  release: {
    kind: "public" | "demo";
    revoked: boolean;
    unavailable: boolean;
    approvedOffers: number;
    institutions: number;
    readiness: string;
  };
  warnings: string[];
};

export type McpListBanksOutput = {
  total: number;
  returned: number;
  banks: McpBankSummary[];
  coverageLabels: Record<string, Copy>;
  registrySource: string;
};

export type McpNoticeBank = {
  name: string;
  url: string;
};

export type McpLiveNoticesOutput = {
  banks: Record<string, McpNoticeBank>;
  terms: number[];
  notices: {
    bank: string;
    effective: string;
    rates?: { term: number; rate: string }[];
    rate?: string;
  }[];
};
