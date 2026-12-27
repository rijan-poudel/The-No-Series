import { readingsForBank } from "../data/tariffs.ts";
import {
  everydayTariffs,
  type EverydayTariff,
} from "../data/everyday-tariffs.ts";

// Published fee for a domestic debit card at another bank's ATM in Nepal, for
// the banks decoded before the everyday tariffs were curated.
const atmFee: Readonly<Partial<Record<string, number>>> = {
  everest: 15,
  "nepal-sbi": 15,
};

// The published value of an everyday fee. A bank's curated tariff answers
// first. Without one, its decoded mobile-banking schedule and the earlier ATM
// list do. Every estimate reads its fees from here, so the bank profile, the
// default estimate and the itemized estimate cannot disagree.
function publishedFees(bank: string) {
  const tariff = everydayTariffs[bank as keyof typeof everydayTariffs];
  if (tariff) {
    return {
      atmNepal: tariff.atmNepalNpr,
      mobileAnnual: tariff.mobileAnnualNpr,
      source: tariff.source,
    };
  }
  const mobile = readingsForBank(bank).find(
    (reading) => reading.subject === "mobile-banking",
  );
  const annual = mobile?.charges.find(
    (charge) => charge.unit === "NPR" && charge.annualBasis,
  );
  return {
    atmNepal: atmFee[bank] ?? null,
    mobileAnnual: annual ? Number(annual.value) : null,
    source: mobile?.source,
  };
}

export function usageCost(
  bank: string,
  withdrawals: number,
  includeMobile: boolean,
) {
  if (
    !Number.isSafeInteger(withdrawals) ||
    withdrawals < 0 ||
    withdrawals > 365
  )
    throw new RangeError("Invalid withdrawal count");
  const fees = publishedFees(bank);
  const atm =
    withdrawals === 0
      ? 0
      : fees.atmNepal === null
        ? null
        : withdrawals * fees.atmNepal;
  const renewal = includeMobile ? fees.mobileAnnual : 0;
  return {
    atm,
    renewal,
    total: atm === null || renewal === null ? null : atm + renewal,
    source: fees.source,
  };
}

// The annual mobile-banking charge that only the curated tariff publishes:
// the bank has one, and its decoded schedule tags no annual charge. A page
// that lists charges from the schedule uses this in their place.
export function curatedMobileAnnual(bank: string) {
  const tariff = everydayTariffs[bank as keyof typeof everydayTariffs];
  if (!tariff || tariff.mobileAnnualNpr === null) return null;
  const tagged = readingsForBank(bank).some((reading) =>
    reading.charges.some(
      (charge) => charge.unit === "NPR" && charge.annualBasis,
    ),
  );
  return tagged ? null : { amount: tariff.mobileAnnualNpr, tariff };
}

export type EverydayCostInput = {
  withdrawals: number;
  indiaWithdrawals?: number;
  includeMobile: boolean;
  includeDebit?: boolean;
  includeEcom?: boolean;
  pinResets?: number;
};

export type EverydayCostBreakdown = {
  atm: number | null;
  indiaAtm: number | null;
  renewal: number | null;
  debit: number | null;
  ecom: number | null;
  pinReset: number | null;
  total: number | null;
  tariff?: EverydayTariff;
  // The publication behind the ATM and mobile fees when no curated tariff
  // exists for the bank.
  source?: string;
};

export function everydayAccountCost(
  bank: string,
  input: EverydayCostInput,
): EverydayCostBreakdown {
  const {
    withdrawals,
    indiaWithdrawals = 0,
    includeMobile,
    includeDebit = false,
    includeEcom = false,
    pinResets = 0,
  } = input;
  if (
    !Number.isSafeInteger(withdrawals) ||
    withdrawals < 0 ||
    withdrawals > 365
  )
    throw new RangeError("Invalid withdrawal count");
  if (
    !Number.isSafeInteger(indiaWithdrawals) ||
    indiaWithdrawals < 0 ||
    indiaWithdrawals > 50
  )
    throw new RangeError("Invalid India withdrawal count");
  if (!Number.isSafeInteger(pinResets) || pinResets < 0 || pinResets > 10)
    throw new RangeError("Invalid PIN reset count");

  const tariff = everydayTariffs[bank as keyof typeof everydayTariffs];
  const fees = publishedFees(bank);
  const atm =
    withdrawals === 0
      ? 0
      : fees.atmNepal === null
        ? null
        : withdrawals * fees.atmNepal;
  const indiaAtm =
    indiaWithdrawals === 0
      ? 0
      : tariff?.atmIndiaNpr == null
        ? null
        : indiaWithdrawals * tariff.atmIndiaNpr;
  const renewal = includeMobile ? fees.mobileAnnual : 0;
  const debit = includeDebit ? (tariff?.debitAnnualNpr ?? null) : 0;
  const ecom = includeEcom ? (tariff?.ecomAnnualNpr ?? null) : 0;
  const pinReset =
    pinResets === 0
      ? 0
      : tariff?.pinResetBranchNpr == null
        ? null
        : pinResets * tariff.pinResetBranchNpr;

  const parts = [atm, indiaAtm, renewal, debit, ecom, pinReset];
  const total = parts.some((part) => part === null)
    ? null
    : parts.reduce<number>((sum, part) => sum + (part ?? 0), 0);

  return {
    atm,
    indiaAtm,
    renewal,
    debit,
    ecom,
    pinReset,
    total,
    ...(tariff ? { tariff } : fees.source ? { source: fees.source } : {}),
  };
}

export function completeByCost<
  T extends { estimate: { total: number | null } },
>(items: T[]) {
  return items
    .filter(
      (item): item is T & { estimate: { total: number } } =>
        item.estimate.total !== null,
    )
    .sort((a, b) => a.estimate.total - b.estimate.total);
}

// Every estimate in list order: the lowest complete cost first, then the
// incomplete ones in the order they arrived.
export function orderEverydayCosts<
  T extends { estimate: { total: number | null } },
>(items: T[]) {
  const complete = completeByCost(items);
  const compared = new Set<unknown>(complete);
  return [...complete, ...items.filter((item) => !compared.has(item))];
}
