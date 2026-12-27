import assert from "node:assert/strict";
import { test } from "node:test";
import { banks } from "../src/data/banks.ts";
import {
  bankGrievanceSources,
  chequeAndAccountRules,
  creditCardCatchRules,
  fdPrematureRules,
  grievanceSourceForBank,
  inwardRemittanceRules,
  loanAndValuationRules,
} from "../src/data/bank-catches.ts";
import { dollarCardScenarioTariffs } from "../src/data/dollar-card-scenarios.ts";
import { everydayBankIds } from "../src/data/everyday-tariffs.ts";
import { evaluateCardScenario } from "../src/domain/card-scenario.ts";
import {
  estimateLoanUpfrontCost,
  evaluateLoanSwap,
  simulateMinimumDue,
} from "../src/domain/debt-math.ts";
import {
  curatedMobileAnnual,
  everydayAccountCost,
  orderEverydayCosts,
  usageCost,
} from "../src/domain/usage-cost.ts";
import { everydayTariffs } from "../src/data/everyday-tariffs.ts";

test("everydayAccountCost calculates multi-fee annual totals and propagates unknowns", () => {
  assert.equal(everydayBankIds.length, 26);

  const sbi = everydayAccountCost("nepal-sbi", {
    withdrawals: 12,
    includeMobile: true,
    includeDebit: true,
    pinResets: 1,
  });
  assert.equal(sbi.total, 780);

  const laxmi = everydayAccountCost("laxmi-sunrise", {
    withdrawals: 12,
    includeMobile: true,
    includeDebit: true,
    includeEcom: true,
    pinResets: 1,
  });
  assert.equal(laxmi.ecom, 0);
  assert.equal(laxmi.total, 830);

  const nicIndia = everydayAccountCost("nic-asia", {
    withdrawals: 0,
    indiaWithdrawals: 2,
    includeMobile: false,
  });
  assert.equal(nicIndia.indiaAtm, null);
  assert.equal(nicIndia.total, null);

  const giblPin = everydayAccountCost("global-ime", {
    withdrawals: 0,
    includeMobile: false,
    pinResets: 1,
  });
  assert.equal(giblPin.pinReset, null);
  assert.equal(giblPin.total, null);

  assert.throws(() =>
    everydayAccountCost("nepal", {
      withdrawals: 0,
      indiaWithdrawals: 51,
      includeMobile: false,
    }),
  );
  assert.throws(() =>
    everydayAccountCost("nepal", {
      withdrawals: 0,
      pinResets: 11,
      includeMobile: false,
    }),
  );
});

test("everydayAccountCost covers Citizens, ADBL, and Prabhu verified schedules", () => {
  const citizensIndia = everydayAccountCost("citizens", {
    withdrawals: 12,
    indiaWithdrawals: 1,
    includeMobile: true,
    includeDebit: true,
    includeEcom: true,
  });
  assert.equal(citizensIndia.atm, 180);
  assert.equal(citizensIndia.indiaAtm, null);
  assert.equal(citizensIndia.ecom, 0);
  assert.equal(citizensIndia.total, null);

  const adbl = everydayAccountCost("adbl", {
    withdrawals: 12,
    indiaWithdrawals: 2,
    includeMobile: true,
    includeDebit: true,
    pinResets: 1,
  });
  assert.equal(adbl.indiaAtm, 500);
  assert.equal(adbl.pinReset, 25);
  assert.equal(adbl.total, 1205);

  const prabhu = everydayAccountCost("prabhu", {
    withdrawals: 12,
    includeMobile: true,
    includeDebit: true,
  });
  assert.equal(prabhu.renewal, 399);
  assert.equal(prabhu.debit, 375);
  assert.equal(prabhu.total, 954);
});

test("everyday estimates read the curated tariff before the decoded schedule", () => {
  // Nepal Bank's published NPR 15 comes from its curated tariff.
  assert.equal(usageCost("nepal", 12, false).atm, 180);
  // Without a curated tariff, the decoded schedule answers for what it lists.
  const narayani = everydayAccountCost("narayani", {
    withdrawals: 0,
    includeMobile: true,
  });
  assert.equal(narayani.renewal, 300);
  assert.equal(narayani.tariff, undefined);
  assert.equal(narayani.source, "https://ndbl.com.np/charges/");
  assert.equal(usageCost("narayani", 1, false).atm, null);
  assert.equal(
    everydayAccountCost("karnali", { withdrawals: 1, includeMobile: true })
      .total,
    null,
  );
});

test("everyday estimates list the lowest complete cost first and keep the rest after", () => {
  const estimate = (id: string, total: number | null) => ({
    bank: { id },
    estimate: { total },
  });
  const ordered = orderEverydayCosts([
    estimate("a", 500),
    estimate("b", null),
    estimate("c", 300),
    estimate("d", 500),
    estimate("e", null),
  ]);
  // Equal costs keep the order they arrived in.
  assert.deepEqual(
    ordered.map((item) => [item.bank.id, item.estimate.total]),
    [
      ["c", 300],
      ["a", 500],
      ["d", 500],
      ["b", null],
      ["e", null],
    ],
  );
});

test("the curated annual charge answers only where the schedule tags none", () => {
  // Everest's schedule lists the bundle without an annual-basis tag.
  assert.deepEqual(curatedMobileAnnual("everest"), {
    amount: 300,
    tariff: everydayTariffs.everest,
  });
  // Narayani has no curated tariff, and Nepal SBI's schedule tags its charge.
  assert.equal(curatedMobileAnnual("narayani"), null);
  assert.equal(curatedMobileAnnual("nepal-sbi"), null);
  assert.equal(curatedMobileAnnual("karnali"), null);
});

test("evaluateCardScenario distinguishes reload structures, minimums, and unconfirmed fees", () => {
  const byId = new Map(dollarCardScenarioTariffs.map((t) => [t.bankId, t]));
  assert.equal(byId.size, 17);

  const everest = evaluateCardScenario(byId.get("everest")!, {
    form: "virtual",
    channel: "app",
    reloads: 4,
    payments: 12,
    avgUsd: 15,
  });
  assert.equal(everest.issuanceUsd, 6);
  assert.equal(everest.paymentsUsd, 12);
  assert.equal(everest.totalUsd, 18);
  assert.equal(everest.incomplete, false);

  const laxmi = evaluateCardScenario(byId.get("laxmi-sunrise")!, {
    form: "virtual",
    channel: "app",
    reloads: 4,
    payments: 12,
    avgUsd: 15,
  });
  assert.equal(laxmi.reloadsNpr, 1200);
  assert.equal(laxmi.paymentsUsd, 0);
  assert.equal(laxmi.totalNpr, 1900);
  assert.equal(laxmi.incomplete, false);

  const giblApp = evaluateCardScenario(byId.get("global-ime")!, {
    form: "virtual",
    channel: "app",
    reloads: 4,
    payments: 12,
    avgUsd: 15,
  });
  assert.equal(giblApp.reloadsNpr, null);
  assert.equal(giblApp.incomplete, true);

  const giblBranch = evaluateCardScenario(byId.get("global-ime")!, {
    form: "virtual",
    channel: "branch",
    reloads: 4,
    payments: 0,
    avgUsd: 0,
  });
  assert.equal(giblBranch.totalNpr, 900);
  assert.equal(giblBranch.incomplete, false);

  const nicVirtual = evaluateCardScenario(byId.get("nic-asia")!, {
    form: "virtual",
    channel: "app",
    reloads: 2,
    payments: 5,
    avgUsd: 20,
  });
  assert.equal(nicVirtual.issuanceNpr, null);
  assert.equal(nicVirtual.incomplete, true);

  const sanimaApp = evaluateCardScenario(byId.get("sanima")!, {
    form: "virtual",
    channel: "app",
    reloads: 4,
    payments: 0,
    avgUsd: 0,
  });
  const sanimaBranch = evaluateCardScenario(byId.get("sanima")!, {
    form: "virtual",
    channel: "branch",
    reloads: 4,
    payments: 0,
    avgUsd: 0,
  });
  assert.equal(sanimaApp.totalNpr, 1700);
  assert.equal(sanimaBranch.totalNpr, 2500);

  const prabhu = evaluateCardScenario(byId.get("prabhu")!, {
    form: "virtual",
    channel: "app",
    reloads: 4,
    payments: 0,
    avgUsd: 0,
  });
  assert.equal(prabhu.issuanceNpr, 1000);
  assert.equal(prabhu.reloadsNpr, 750);
  assert.equal(prabhu.totalNpr, 1750);

  const citizens = evaluateCardScenario(byId.get("citizens")!, {
    form: "virtual",
    channel: "app",
    reloads: 2,
    payments: 0,
    avgUsd: 0,
  });
  assert.equal(citizens.totalNpr, 1500);

  const adbl = evaluateCardScenario(byId.get("adbl")!, {
    form: "virtual",
    channel: "app",
    reloads: 2,
    payments: 0,
    avgUsd: 0,
  });
  assert.equal(adbl.totalNpr, 1500);
});

test("card payment fees round half-up to the cent, like the deposit engine", () => {
  const nmb = dollarCardScenarioTariffs.find((t) => t.bankId === "nmb")!;
  const input = {
    form: "virtual" as const,
    channel: "app" as const,
    reloads: 0,
    avgUsd: 1.5,
    payments: 1,
  };
  // 1% of USD 1.50 is exactly 1.5 cents; float toFixed(2) reported USD 0.01
  assert.equal(evaluateCardScenario(nmb, input).paymentsUsd, 0.02);
  // 1% of USD 4.50 across 12 payments: 0.045 × 12
  assert.equal(
    evaluateCardScenario(nmb, { ...input, avgUsd: 4.5, payments: 12 })
      .paymentsUsd,
    0.54,
  );
  // Reload counts multiply exactly: the first load is free, then NPR 400 each
  const laxmi = dollarCardScenarioTariffs.find(
    (t) => t.bankId === "laxmi-sunrise",
  )!;
  assert.equal(
    evaluateCardScenario(laxmi, { ...input, reloads: 3 }).reloadsNpr,
    800,
  );
});

test("bank-catches rules reference valid banks, official HTTPS sources, and bilingual copy", () => {
  const bankIds = new Set(banks.map((b) => b.id));
  for (const list of [
    fdPrematureRules,
    inwardRemittanceRules,
    chequeAndAccountRules,
    creditCardCatchRules,
    loanAndValuationRules,
  ]) {
    assert(list.length >= 5);
    for (const rule of list) {
      assert(bankIds.has(rule.bankId), rule.bankId);
      assert(rule.source.startsWith("https://"), rule.source);
      assert(rule.summary.en.length > 10 && rule.summary.ne.length > 10);
    }
  }
  assert(bankGrievanceSources.length >= 14);
  for (const item of bankGrievanceSources) {
    assert(bankIds.has(item.bankId), item.bankId);
    assert(item.portalUrl.startsWith("https://"), item.portalUrl);
    if (item.secondaryUrl) {
      assert(item.secondaryUrl.startsWith("https://"), item.secondaryUrl);
    }
  }
  assert.equal(
    grievanceSourceForBank("citizens")?.portalUrl,
    "https://www.ctznbank.com/grievance-handling",
  );
});

test("simulateMinimumDue and evaluateLoanSwap compute exact compounding and NRB fee tiers", () => {
  const cc = simulateMinimumDue({
    balanceNpr: 50_000,
    monthlyRatePercent: 2,
    monthsWindow: 12,
    fixedPayoffMonths: 6,
  });
  assert.equal(cc.annualNominalPercent, 24);
  assert(
    Number(cc.minDueSnapshot.interestPaidNpr) >
      Number(cc.fixedPayoff.interestPaidNpr),
  );
  assert(
    cc.minDueSnapshot.monthsToClearFull !== null &&
      cc.minDueSnapshot.monthsToClearFull > 24,
  );
  assert(Number(cc.interestSavedOverLifetimeNpr) > 5000);

  const exemptPrepay = evaluateLoanSwap({
    principalNpr: 4_500_000,
    currentRatePercent: 11,
    newRatePercent: 9,
    yearsElapsed: 1,
    reason: "prepay",
  });
  assert.equal(exemptPrepay.nrbPrepaymentExempt, true);
  assert.equal(exemptPrepay.exitPenaltyPercent, 0);
  assert.equal(exemptPrepay.totalSwitchCostNpr, "0.00");
  // A prepayment closes the loan: no replacement rate means nothing to compare.
  // It used to report the swap's rate saving and a one-month break-even.
  assert.equal(exemptPrepay.breakEvenMonths, null);
  assert.equal(exemptPrepay.annualInterestDifferenceNpr, "0.00");
  assert.equal(exemptPrepay.netOneYearGainNpr, "0.00");

  const rateHikeExit = evaluateLoanSwap({
    principalNpr: 12_000_000,
    currentRatePercent: 12,
    newRatePercent: 9.5,
    yearsElapsed: 0.5,
    reason: "rate_change",
  });
  assert.equal(rateHikeExit.nrbPrepaymentExempt, true);
  assert.equal(rateHikeExit.exitPenaltyNpr, "0.00");

  const midTierSwap = evaluateLoanSwap({
    principalNpr: 8_000_000,
    currentRatePercent: 11,
    newRatePercent: 9,
    yearsElapsed: 3,
    newBankAdminFeePercent: 0.75,
    reason: "swap",
  });
  assert.equal(midTierSwap.nrbPrepaymentExempt, false);
  assert.equal(midTierSwap.exitPenaltyPercent, 0.375);
  assert.equal(midTierSwap.exitPenaltyNpr, "30000.00");
  assert.equal(midTierSwap.newBankAdminFeeNpr, "60000.00");
  assert.equal(midTierSwap.totalSwitchCostNpr, "90000.00");
  assert.equal(midTierSwap.breakEvenMonths, 7);

  const fixedSwap = evaluateLoanSwap({
    principalNpr: 8_000_000,
    currentRatePercent: 10,
    newRatePercent: 10.5,
    yearsElapsed: 6,
    fixedRateLoan: true,
    reason: "swap",
  });
  assert.equal(fixedSwap.exitPenaltyPercent, 0.75);
  assert.equal(fixedSwap.breakEvenMonths, null);

  const bClassSwap = evaluateLoanSwap({
    principalNpr: 10_000_000,
    currentRatePercent: 11.5,
    newRatePercent: 9.5,
    yearsElapsed: 3,
    originalAdminFeePercent: 1,
    newBankAdminFeePercent: 0.75,
    reason: "swap",
  });
  assert.equal(bClassSwap.exitPenaltyPercent, 0.5);
  assert.equal(bClassSwap.exitPenaltyNpr, "50000.00");
  assert.equal(bClassSwap.newBankAdminFeeNpr, "75000.00");
  assert.equal(bClassSwap.totalSwitchCostNpr, "125000.00");

  const sangrila = everydayAccountCost("sangrila", {
    withdrawals: 12,
    indiaWithdrawals: 1,
    includeMobile: true,
    includeDebit: true,
  });
  assert.equal(sangrila.total, 1080);

  const saptakoshi = everydayAccountCost("saptakoshi", {
    withdrawals: 12,
    indiaWithdrawals: 1,
    includeMobile: true,
    includeDebit: true,
    pinResets: 1,
  });
  assert.equal(saptakoshi.total, 1355);
});

test("estimateLoanUpfrontCost models admin fee and ADBL listed-valuator tiers", () => {
  const small = estimateLoanUpfrontCost({
    loanAmountNpr: 1_500_000,
    collateralValueNpr: 2_500_000,
    adminFeePercent: 1,
  });
  assert.equal(small.adminFeeNpr, "15000.00");
  assert.equal(small.adblValuationTierLabel, "flat_4000");
  assert.equal(small.adblValuationFeeNpr, "4000.00");
  assert.equal(small.totalAdminPlusValuationNpr, "19000.00");

  const mid = estimateLoanUpfrontCost({
    loanAmountNpr: 6_000_000,
    collateralValueNpr: 8_000_000,
    adminFeePercent: 0.75,
  });
  assert.equal(mid.adblValuationTierLabel, "0.15_pct");
  assert.equal(mid.adblValuationFeeNpr, "12000.00");

  const large = estimateLoanUpfrontCost({
    loanAmountNpr: 20_000_000,
    collateralValueNpr: 30_000_000,
    adminFeePercent: 0.75,
  });
  assert.equal(large.adblValuationTierLabel, "0.10_pct");
  assert.equal(large.adblValuationFeeNpr, "30000.00");

  const capped = estimateLoanUpfrontCost({
    loanAmountNpr: 100_000_000,
    collateralValueNpr: 200_000_000,
    adminFeePercent: 0.5,
  });
  assert.equal(capped.adblValuationTierLabel, "0.08_pct");
  assert.equal(capped.adblValuationFeeNpr, "100000.00");
});
