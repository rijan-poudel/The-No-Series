import Decimal from "decimal.js-light";

export type MinimumDueInput = {
  balanceNpr: number;
  monthlyRatePercent: number;
  minDuePercent?: number;
  minDueFloorNpr?: number;
  monthsWindow?: number;
  fixedPayoffMonths?: number;
};

export type MinimumDueResult = {
  balanceNpr: string;
  monthlyRatePercent: number;
  annualNominalPercent: number;
  minDuePercent: number;
  monthsWindow: number;
  fixedPayoffMonths: number;
  minDueSnapshot: {
    interestPaidNpr: string;
    totalPaidNpr: string;
    endingBalanceNpr: string;
    monthsToClearFull: number | null;
    lifetimeInterestNpr: string;
  };
  fixedPayoff: {
    monthlyPaymentNpr: string;
    interestPaidNpr: string;
    totalPaidNpr: string;
  };
  interestSavedOverLifetimeNpr: string | null;
};

function assertFiniteRange(
  value: number,
  min: number,
  max: number,
  label: string,
): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${label} must be between ${min} and ${max}.`);
  }
}

function fixedInstallment(
  principal: Decimal,
  monthlyRate: Decimal,
  months: number,
): Decimal {
  if (monthlyRate.eq(0)) return principal.div(months);
  const onePlusR = new Decimal(1).plus(monthlyRate);
  let factor = new Decimal(1);
  for (let i = 0; i < months; i++) factor = factor.times(onePlusR);
  return principal.times(monthlyRate).times(factor).div(factor.minus(1));
}

/**
 * Compares carrying a Nepali credit card balance via minimum-due payments
 * against clearing the same balance with fixed monthly installments.
 */
export function simulateMinimumDue(input: MinimumDueInput): MinimumDueResult {
  const minDuePercent = input.minDuePercent ?? 10;
  const minDueFloorNpr = input.minDueFloorNpr ?? 1000;
  const monthsWindow = input.monthsWindow ?? 12;
  const fixedPayoffMonths = input.fixedPayoffMonths ?? 6;

  assertFiniteRange(input.balanceNpr, 1000, 5_000_000, "balanceNpr");
  assertFiniteRange(input.monthlyRatePercent, 0.5, 5, "monthlyRatePercent");
  assertFiniteRange(minDuePercent, 5, 50, "minDuePercent");
  assertFiniteRange(minDueFloorNpr, 0, 50_000, "minDueFloorNpr");
  assertFiniteRange(monthsWindow, 1, 60, "monthsWindow");
  assertFiniteRange(fixedPayoffMonths, 2, 36, "fixedPayoffMonths");

  const startBalance = new Decimal(input.balanceNpr);
  const rate = new Decimal(input.monthlyRatePercent).div(100);
  const minFrac = new Decimal(minDuePercent).div(100);
  const floor = new Decimal(minDueFloorNpr);

  let bal = startBalance;
  let totalInterest = new Decimal(0);
  let totalPaid = new Decimal(0);
  let windowInterest = new Decimal(0);
  let windowPaid = new Decimal(0);
  let windowEnding = new Decimal(0);
  let monthsToClearFull: number | null = null;

  for (let month = 1; month <= 180; month++) {
    if (bal.lte("0.01")) {
      if (monthsToClearFull === null) monthsToClearFull = month - 1;
      break;
    }
    const interest = bal.times(rate);
    const accrued = bal.plus(interest);
    let payment = accrued.times(minFrac);
    if (payment.lt(floor)) payment = floor;
    if (payment.gt(accrued)) payment = accrued;

    bal = accrued.minus(payment);
    totalInterest = totalInterest.plus(interest);
    totalPaid = totalPaid.plus(payment);

    if (month <= monthsWindow) {
      windowInterest = totalInterest;
      windowPaid = totalPaid;
      windowEnding = bal;
    }
    if (bal.lte("0.01") && monthsToClearFull === null) {
      monthsToClearFull = month;
      break;
    }
  }

  const fixedPmt = fixedInstallment(startBalance, rate, fixedPayoffMonths);
  const fixedTotal = fixedPmt.times(fixedPayoffMonths);
  const fixedInterest = fixedTotal.minus(startBalance);

  return {
    balanceNpr: startBalance.toFixed(2),
    monthlyRatePercent: input.monthlyRatePercent,
    annualNominalPercent: Number((input.monthlyRatePercent * 12).toFixed(2)),
    minDuePercent,
    monthsWindow,
    fixedPayoffMonths,
    minDueSnapshot: {
      interestPaidNpr: windowInterest.toFixed(2),
      totalPaidNpr: windowPaid.toFixed(2),
      endingBalanceNpr: windowEnding.toFixed(2),
      monthsToClearFull,
      lifetimeInterestNpr: totalInterest.toFixed(2),
    },
    fixedPayoff: {
      monthlyPaymentNpr: fixedPmt.toFixed(2),
      interestPaidNpr: fixedInterest.toFixed(2),
      totalPaidNpr: fixedTotal.toFixed(2),
    },
    interestSavedOverLifetimeNpr:
      monthsToClearFull !== null
        ? totalInterest.minus(fixedInterest).toFixed(2)
        : null,
  };
}

export type LoanSwapInput = {
  principalNpr: number;
  currentRatePercent: number;
  newRatePercent: number;
  yearsElapsed: number;
  fixedRateLoan?: boolean;
  originalAdminFeePercent?: number;
  newBankAdminFeePercent?: number;
  reason?: "swap" | "prepay" | "rate_change";
};

export type LoanSwapResult = {
  principalNpr: string;
  currentRatePercent: number;
  newRatePercent: number;
  yearsElapsed: number;
  fixedRateLoan: boolean;
  reason: "swap" | "prepay" | "rate_change";
  nrbPrepaymentExempt: boolean;
  exitPenaltyPercent: number;
  newBankAdminFeePercent: number;
  exitPenaltyNpr: string;
  newBankAdminFeeNpr: string;
  totalSwitchCostNpr: string;
  annualInterestDifferenceNpr: string;
  monthlyInterestSavedNpr: string;
  breakEvenMonths: number | null;
  netOneYearGainNpr: string;
};

/**
 * Evaluates loan swap or prepayment fees using NRB's <= NPR 5M prepayment
 * exemption and standard 100% / 50% / 20% of original admin fee tenure tiers.
 */
export function evaluateLoanSwap(input: LoanSwapInput): LoanSwapResult {
  const fixedRateLoan = input.fixedRateLoan ?? false;
  const reason = input.reason ?? "swap";
  const originalAdminFeePercent = input.originalAdminFeePercent ?? 0.75;
  const newBankAdminFeePercent = input.newBankAdminFeePercent ?? 0.75;

  assertFiniteRange(input.principalNpr, 50_000, 500_000_000, "principalNpr");
  assertFiniteRange(input.currentRatePercent, 1, 30, "currentRatePercent");
  assertFiniteRange(input.newRatePercent, 0, 30, "newRatePercent");
  assertFiniteRange(input.yearsElapsed, 0, 40, "yearsElapsed");
  assertFiniteRange(originalAdminFeePercent, 0, 3, "originalAdminFeePercent");
  assertFiniteRange(newBankAdminFeePercent, 0, 3, "newBankAdminFeePercent");

  const principal = new Decimal(input.principalNpr);
  const nrbPrepaymentExempt =
    reason === "rate_change" ||
    (reason === "prepay" && input.principalNpr <= 5_000_000);

  let exitShare = new Decimal(0);
  if (!nrbPrepaymentExempt) {
    if (fixedRateLoan || input.yearsElapsed <= 2) {
      exitShare = new Decimal(1);
    } else if (input.yearsElapsed <= 5) {
      exitShare = new Decimal("0.5");
    } else {
      exitShare = new Decimal("0.2");
    }
  }
  const exitPenaltyPercentDecimal = new Decimal(originalAdminFeePercent).times(
    exitShare,
  );
  const exitPenaltyPercent = Number(exitPenaltyPercentDecimal.toFixed(4));

  const effectiveNewAdmin = reason === "swap" ? newBankAdminFeePercent : 0;
  const exitPenalty = principal.times(exitPenaltyPercentDecimal).div(100);
  const newAdminFee = principal.times(effectiveNewAdmin).div(100);
  const totalSwitchCost = exitPenalty.plus(newAdminFee);

  // Only a swap or a rate change replaces one rate with another. A prepayment
  // closes the loan, so it has no rate saving or break-even to report.
  const comparable = reason !== "prepay";
  const rateDiff = new Decimal(input.currentRatePercent).minus(
    input.newRatePercent,
  );
  const annualSaving = comparable
    ? principal.times(rateDiff).div(100)
    : new Decimal(0);
  const monthlySaving = annualSaving.div(12);

  let breakEvenMonths: number | null = null;
  if (comparable && monthlySaving.gt(0)) {
    breakEvenMonths = totalSwitchCost.eq(0)
      ? 0
      : Math.ceil(Number(totalSwitchCost.div(monthlySaving).toFixed(4)));
  }

  return {
    principalNpr: principal.toFixed(2),
    currentRatePercent: input.currentRatePercent,
    newRatePercent: input.newRatePercent,
    yearsElapsed: input.yearsElapsed,
    fixedRateLoan,
    reason,
    nrbPrepaymentExempt,
    exitPenaltyPercent,
    newBankAdminFeePercent: effectiveNewAdmin,
    exitPenaltyNpr: exitPenalty.toFixed(2),
    newBankAdminFeeNpr: newAdminFee.toFixed(2),
    totalSwitchCostNpr: totalSwitchCost.toFixed(2),
    annualInterestDifferenceNpr: annualSaving.toFixed(2),
    monthlyInterestSavedNpr: monthlySaving.toFixed(2),
    breakEvenMonths,
    netOneYearGainNpr: comparable
      ? annualSaving.minus(totalSwitchCost).toFixed(2)
      : "0.00",
  };
}

export type LoanUpfrontInput = {
  loanAmountNpr: number;
  collateralValueNpr: number;
  adminFeePercent: number;
};

export type LoanUpfrontResult = {
  loanAmountNpr: string;
  collateralValueNpr: string;
  adminFeePercent: number;
  adminFeeNpr: string;
  adblValuationTierLabel: "flat_4000" | "0.15_pct" | "0.10_pct" | "0.08_pct";
  adblValuationFeeNpr: string;
  totalAdminPlusValuationNpr: string;
};

/**
 * Estimates upfront loan administration fees alongside ADBL's published
 * listed-valuator collateral valuation schedule (Shrawan 2082 tariff).
 */
export function estimateLoanUpfrontCost(
  input: LoanUpfrontInput,
): LoanUpfrontResult {
  assertFiniteRange(input.loanAmountNpr, 50_000, 500_000_000, "loanAmountNpr");
  assertFiniteRange(
    input.collateralValueNpr,
    50_000,
    1_000_000_000,
    "collateralValueNpr",
  );
  assertFiniteRange(input.adminFeePercent, 0, 3, "adminFeePercent");

  const loan = new Decimal(input.loanAmountNpr);
  const collateral = new Decimal(input.collateralValueNpr);
  const adminFee = loan.times(input.adminFeePercent).div(100);

  let valuation: Decimal;
  let tier: LoanUpfrontResult["adblValuationTierLabel"];
  if (collateral.lte(2_500_000)) {
    valuation = new Decimal(4000);
    tier = "flat_4000";
  } else if (collateral.lte(10_000_000)) {
    valuation = collateral.times("0.0015");
    tier = "0.15_pct";
  } else if (collateral.lte(50_000_000)) {
    valuation = collateral.times("0.001");
    tier = "0.10_pct";
  } else {
    const raw = collateral.times("0.0008");
    valuation = raw.gt(100_000) ? new Decimal(100_000) : raw;
    tier = "0.08_pct";
  }

  return {
    loanAmountNpr: loan.toFixed(2),
    collateralValueNpr: collateral.toFixed(2),
    adminFeePercent: input.adminFeePercent,
    adminFeeNpr: adminFee.toFixed(2),
    adblValuationTierLabel: tier,
    adblValuationFeeNpr: valuation.toFixed(2),
    totalAdminPlusValuationNpr: adminFee.plus(valuation).toFixed(2),
  };
}
