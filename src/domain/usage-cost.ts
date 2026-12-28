import { readingsForBank } from "../data/tariffs.ts";
import {
  everydayTariffs,
  type EverydayTariff,
} from "../data/everyday-tariffs.ts";

// Published fee for a domestic debit card at another bank's ATM in Nepal.
const atmFee: Readonly<Record<string, number>> = {
  everest: 15,
  "nepal-sbi": 15,
};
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
  const mobile = readingsForBank(bank).find(
    (reading) => reading.subject === "mobile-banking",
  );
  const annual = mobile?.charges.find((c) => c.unit === "NPR" && c.annualBasis);
  const fee =
    atmFee[bank] ??
    everydayTariffs[bank as keyof typeof everydayTariffs]?.atmNepalNpr ??
    null;
  const atm =
    withdrawals === 0
      ? 0
      : fee === null
        ? null
        : withdrawals * fee;
  const renewal = includeMobile ? (annual ? Number(annual.value) : null) : 0;
  return {
    atm,
    renewal,
    total: atm === null || renewal === null ? null : atm + renewal,
    source: mobile?.source,
  };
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
  const atm =
    withdrawals === 0
      ? 0
      : tariff?.atmNepalNpr == null
        ? null
        : withdrawals * tariff.atmNepalNpr;
  const indiaAtm =
    indiaWithdrawals === 0
      ? 0
      : tariff?.atmIndiaNpr == null
        ? null
        : indiaWithdrawals * tariff.atmIndiaNpr;
  const renewal = includeMobile ? (tariff?.mobileAnnualNpr ?? null) : 0;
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

  return { atm, indiaAtm, renewal, debit, ecom, pinReset, total, tariff };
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
