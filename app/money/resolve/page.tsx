import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../src/mcp/client";
import type {
  BankCatchRule,
  BankGrievanceSource,
} from "../../../src/data/bank-catches";
import {
  estimateLoanUpfrontCost,
  evaluateLoanSwap,
  simulateMinimumDue,
} from "../../../src/domain/debt-math";
import { digits, nepalDate } from "../../../src/domain/model";
import { readingCheckedOn } from "../../../src/data/checked-on";
import type { McpBankSummary } from "../../../src/ui/mcp-types";
import {
  amountText,
  local,
  moneyPath,
  numberText,
  t,
} from "../../../src/ui/copy";
import { Editorial } from "../../../src/ui/editorial";
import { Fold } from "../../../src/ui/fold";
import { RecheckNote } from "../../../src/ui/freshness";
import { pageMetadata } from "../../../src/ui/page-metadata";

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/resolve",
    title: "resolveTitle",
    description: "resolveIntro",
  });
}

const checklists = [
  {
    id: "atm-no-cash",
    title:
      "ATM debited your account but did not dispense cash",
    steps: [
      "Keep the ATM slip (or screenshot of the SMS debit alert), note the exact time, ATM terminal ID/location, and whether it was your bank's ATM or another bank's ATM.",
      "File a dispute with your card-issuing bank immediately (branch or official complaint email/portal) and record the ticket or reference number.",
      "Reconciliation across interbank ATM switches usually takes a few working days; if unresolved, escalate to NRB Gunaso with the bank's reference number.",
    ],
  },
  {
    id: "wallet-transfer-stuck",
    title:
      "Money deducted during eSewa, Khalti, connectIPS or QR transfer",
    steps: [
      "Do not immediately retry the exact same payment multiple times before checking your bank statement—duplicate attempts can debit twice.",
      "Save the bank transaction reference ID, timestamp, and receiver/merchant details. Report the failed debit to your bank first (and share the reference ID with the wallet support).",
      "If the amount is not auto-reversed within the settlement window, request a written status update from your bank before escalating to NRB.",
    ],
  },
  {
    id: "unexpected-fee",
    title:
      "Unexpected annual, SMS, card or PIN reset fee deducted",
    steps: [
      "Check the bank's official Standard Tariff of Charges (linked on each bank profile and in the Everyday Fees estimator) to confirm whether the charge matches your account plan.",
      "Confirm whether the deduction is an annual installment for a 4- or 5-year debit card, an e-commerce activation/annual fee, or an optional SMS bundle.",
      "If a fee was charged for an unrequested service or exceeds the published schedule, ask the branch or Grievance Officer for a reversal citing the tariff section.",
    ],
  },
  {
    id: "account-freeze-kyc",
    title:
      "Account frozen or debit-restricted (Cyber inquiry or KYC hold)",
    steps: [
      "Ask the bank in writing whether the restriction is a routine KYC/dormancy hold or a law-enforcement/Cyber Bureau freeze, and request the reference letter or case number.",
      "For KYC or dormancy holds, verify via official channels only (never click SMS/Viber links asking for passwords or OTPs). Some banks publish NPR 0 dormant-activation and closure fees.",
      "For P2P/third-party transfer freezes, gather bank statements, invoices, or chat proof showing the source of funds before visiting the bank or investigating office.",
    ],
  },
  {
    id: "otp-abroad",
    title:
      "Using mobile banking & receiving bank OTPs while abroad",
    steps: [
      "Before leaving Nepal, activate international roaming on your registered NTC or Ncell SIM and log in to your mobile banking and connectIPS apps while still in Nepal.",
      "Incoming SMS (including OTPs) is normally free on active international roaming once your phone connects to a foreign partner network, but keep the SIM topped up periodically so it is never deactivated or recycled.",
      "Some banks explicitly publish international-number mobile banking options—for example, NIC Asia lists registration and annual maintenance via an international number at NPR 1,500 in section 4.6.",
    ],
  },
  {
    id: "cheque-bounce-minor",
    title:
      "Cheque dishonoured (bounced) or depositing a cheque for a minor",
    steps: [
      "If a cheque bounces for insufficient funds, keep the official Cheque Return Memo / slip from the bank each time it is presented before initiating blacklisting or legal steps.",
      "Paying accounts also face published insufficient-balance return penalties (for example NPR 200 at Everest, NPR 250–500 at Nepal Bank, and NPR 500 at Global IME and Siddhartha).",
      "If a refund cheque is issued in a minor's name (account-payee), another person's bank cannot normally deposit it directly into their own account—check whether a minor savings account with guardian KYC is needed or whether the issuer can reissue in the guardian's name.",
    ],
  },
  {
    id: "remittance-wise-tds",
    title:
      "Foreign freelance income, Wise/Payoneer, Nostro deductions & 5% TDS",
    steps: [
      "Even when your Nepali bank lists inward credit as Free/Nil, SWIFT transfers marked SHA or BEN in field 71a allow intermediary and bank handling deductions (for instance, Siddhartha and NIC Asia publish currency slabs for SHA/BEN inward credits).",
      "For Nepali IT/software export income, check how your transfer arrives: local NPR payouts via remittance partners may not be flagged as foreign-currency export earnings for automatic 5% TDS deduction the way direct foreign-currency SWIFT credits are.",
      "Keep client contracts, invoices, and bank credit advices / SWIFT copies together so your bank and tax records match.",
    ],
  },
] as const;

function RuleList({
  id,
  title,
  intro,
  rules,
  bankNames,
}: {
  id: string;
  title: string;
  intro: string;
  rules: readonly BankCatchRule[];
  bankNames: Map<string, string>;
}) {
  const base = "/money";
  const today = nepalDate(new Date());
  const banks = new Set(rules.map((rule) => rule.bankId)).size;
  return (
    <section className="panel-card" id={id} aria-labelledby={id + "-heading"}>
      <h2 id={id + "-heading"}>{title}</h2>
      <Fold label={`${numberText(banks)} ${t("banksUnit")}`}>
        <p className="editorial-meta" style={{ marginBottom: 14 }}>
          {intro}
        </p>
        <dl className="line-list">
          {rules.map((rule) => (
            <div key={rule.bankId + ":" + rule.section}>
              <dt>
                <Link href={base + "/banks/" + rule.bankId}>
                  {bankNames.get(rule.bankId) ?? rule.bankId}
                </Link>
                <small>
                  <a href={rule.source} rel="noreferrer">
                    {local(rule.edition)} · {rule.section}
                  </a>
                  <RecheckNote
                    checkedOn={readingCheckedOn(rule)}
                    kind="tariff"
                    today={today}
                  />
                </small>
              </dt>
              <dd>{local(rule.summary)}</dd>
            </div>
          ))}
        </dl>
      </Fold>
    </section>
  );
}

type CatalogCatchesOutput = {
  banks: McpBankSummary[];
  catches: {
    fdPremature: BankCatchRule[];
    inwardRemittance: BankCatchRule[];
    chequeAndAccount: BankCatchRule[];
    creditCard: BankCatchRule[];
    loanAndValuation: BankCatchRule[];
    bankGrievanceSources: BankGrievanceSource[];
    nrbGunaso: {
      portalUrl: string;
      email: string;
      phones: string[];
      unit: { en: string; ne: string };
      maxAttachment: string;
    };
  };
};

function parseNumParam(
  raw: string | string[] | undefined,
  fallback: number,
  min: number,
  max: number,
) {
  if (typeof raw !== "string") return fallback;
  const text = digits(raw.trim());
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return fallback;
  const n = Number(text);
  return n >= min && n <= max ? n : fallback;
}

export const dynamic = "force-dynamic";

export default async function Resolve({
  params,
  searchParams,
}: {
  params: Promise<{}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const fields = await searchParams;
  const base = "/money";
  const submitted = (...names: string[]) =>
    names.some((name) => fields[name] !== undefined);
  const catalog = await callMcpTool<CatalogCatchesOutput>("money_get_catalog");
  const bankNames = new Map<string, string>(
    catalog.banks.map((b) => [b.id, b.name]),
  );
  const {
    fdPremature: fdPrematureRules,
    inwardRemittance: inwardRemittanceRules,
    chequeAndAccount: chequeAndAccountRules,
    creditCard: creditCardCatchRules,
    loanAndValuation: loanAndValuationRules,
    bankGrievanceSources,
    nrbGunaso,
  } = catalog.catches;

  const ccBal = parseNumParam(fields.cc_bal, 50000, 1000, 5_000_000);
  const ccRate = parseNumParam(fields.cc_rate, 2, 0.5, 5);
  const ccMonths = Math.round(parseNumParam(fields.cc_months, 6, 2, 36));
  const ccSim = simulateMinimumDue({
    balanceNpr: ccBal,
    monthlyRatePercent: ccRate,
    monthsWindow: 12,
    fixedPayoffMonths: ccMonths,
  });

  const loanAmt = parseNumParam(fields.loan_amt, 8000000, 50_000, 500_000_000);
  const loanOld = parseNumParam(fields.loan_old, 11, 1, 30);
  const loanNew = parseNumParam(fields.loan_new, 9.25, 0, 30);
  const loanYrs = parseNumParam(fields.loan_yrs, 1.5, 0, 40);
  const loanOrigAdmin = parseNumParam(fields.loan_orig_admin, 0.75, 0, 3);
  const loanAdmin = parseNumParam(fields.loan_admin, 0.75, 0, 3);
  const loanMode =
    fields.loan_mode === "prepay" || fields.loan_mode === "rate_change"
      ? fields.loan_mode
      : "swap";
  const loanFixed = fields.loan_fixed === "yes";
  const swapCheck = evaluateLoanSwap({
    principalNpr: loanAmt,
    currentRatePercent: loanOld,
    newRatePercent: loanNew,
    yearsElapsed: loanYrs,
    fixedRateLoan: loanFixed,
    originalAdminFeePercent: loanOrigAdmin,
    newBankAdminFeePercent: loanAdmin,
    reason: loanMode,
  });

  const upLoan = parseNumParam(fields.up_loan, 8000000, 50_000, 500_000_000);
  const upCollat = parseNumParam(
    fields.up_collat,
    12_000_000,
    50_000,
    1_000_000_000,
  );
  const upAdmin = parseNumParam(fields.up_admin, 0.75, 0, 3);
  const upfrontEstimate = estimateLoanUpfrontCost({
    loanAmountNpr: upLoan,
    collateralValueNpr: upCollat,
    adminFeePercent: upAdmin,
  });

  return (
    <Editorial
      title={t("resolveTitle")}
      actions={
        <nav className="mode-tabs" aria-label={t("branchesAndHelp")}>
          <Link href={base + "/branches"} className="mode-tab">
            {t("helpTabBranches")}
          </Link>
          <Link
            href={base + "/resolve"}
            className="mode-tab"
            aria-current="page"
          >
            {t("helpTabProblems")}
          </Link>
        </nav>
      }
    >
      <section
        className="panel-card"
        id="checklists"
        aria-labelledby="checklists-heading"
      >
        <h2 id="checklists-heading">{t("resolveProblemsHeading")}</h2>
        <div className="decoded-card-list">
          {checklists.map((item) => (
            <details key={item.id} id={item.id}>
              <summary>
                {item.title}
                <ChevronDown size={16} aria-hidden />
              </summary>
              <ul className="checklist-list">
                {item.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>

      <section
        className="panel-card"
        id="debt-checks"
        aria-labelledby="debt-checks-heading"
      >
        <h2 id="debt-checks-heading">{t("debtChecksTitle")}</h2>

        <div
          className="calc-block"
          role="group"
          aria-labelledby="cc-sim-heading"
        >
          <div className="calc-body">
            <div>
              <h3 id="cc-sim-heading">{t("ccSimTitle")}</h3>
              <form
                className="pair-form"
                action={base + "/resolve#cc-sim-heading"}
              >
                <label>
                  {t("ccSimBalance")}
                  <input
                    name="cc_bal"
                    inputMode="numeric"
                    defaultValue={String(ccBal)}
                  />
                </label>
                <label>
                  {t("ccSimRate")}
                  <select name="cc_rate" defaultValue={String(ccRate)}>
                    <option value="2">
                      {numberText(2, 1)}% ({numberText(24)}%
                      p.a.)
                    </option>
                    <option value="2.5">
                      {numberText(2.5, 1)}% ({numberText(30)}%
                      p.a.)
                    </option>
                    <option value="3">
                      {numberText(3, 1)}% ({numberText(36)}%
                      p.a.)
                    </option>
                  </select>
                </label>
                <label>
                  {t("ccSimMonths")}
                  <input
                    name="cc_months"
                    inputMode="numeric"
                    defaultValue={String(ccMonths)}
                  />
                </label>
                <button>{t("ccSimSubmit")}</button>
              </form>
            </div>

            {submitted("cc_bal", "cc_rate", "cc_months") && (
              <dl className="line-list">
                <div>
                  <dt>
                    {t("ccInterestLabel")} ·{" "}
                    {t("ccMinDueShort")} ({numberText(12)}{" "}
                    {t("monthsUnit")})
                  </dt>
                  <dd>
                    {amountText(ccSim.minDueSnapshot.interestPaidNpr)}
                  </dd>
                </div>
                <div>
                  <dt>{t("ccEndingBalance")}</dt>
                  <dd>
                    {amountText(ccSim.minDueSnapshot.endingBalanceNpr)}
                  </dd>
                </div>
                <div>
                  <dt>{t("ccMonthsToClear")}</dt>
                  <dd>
                    {ccSim.minDueSnapshot.monthsToClearFull === null
                      ? t("ccOver180Months")
                      : numberText(
                          ccSim.minDueSnapshot.monthsToClearFull,
                        ) +
                        " " +
                        t("monthsUnit")}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t("ccLifetimeInterest")} ·{" "}
                    {t("ccMinDueShort")}
                  </dt>
                  <dd>
                    {amountText(
                      ccSim.minDueSnapshot.lifetimeInterestNpr,
                    )}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t("ccMonthlyInstallment")} ·{" "}
                    {t("ccFixedShort")} ({numberText(ccMonths)}{" "}
                    {t("monthsUnit")})
                  </dt>
                  <dd>
                    {amountText(ccSim.fixedPayoff.monthlyPaymentNpr)}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t("ccInterestLabel")} · {t("ccFixedShort")}
                  </dt>
                  <dd>
                    {amountText(ccSim.fixedPayoff.interestPaidNpr)}
                  </dd>
                </div>
                {ccSim.interestSavedOverLifetimeNpr !== null && (
                  <div>
                    <dt>{t("ccInterestSaved")}</dt>
                    <dd>
                      {amountText(ccSim.interestSavedOverLifetimeNpr)}
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </div>
        </div>

        <div
          className="calc-block"
          role="group"
          aria-labelledby="loan-swap-heading"
        >
          <div className="calc-body">
            <div>
              <h3 id="loan-swap-heading">{t("loanSwapTitle")}</h3>
              <form
                className="pair-form"
                action={base + "/resolve#loan-swap-heading"}
              >
                <label>
                  {t("loanSwapPrincipal")}
                  <input
                    name="loan_amt"
                    inputMode="numeric"
                    defaultValue={String(loanAmt)}
                  />
                </label>
                <label>
                  {t("loanSwapOldRate")}
                  <input
                    name="loan_old"
                    inputMode="decimal"
                    defaultValue={String(loanOld)}
                  />
                </label>
                <label>
                  {t("loanSwapNewRate")}
                  <input
                    name="loan_new"
                    inputMode="decimal"
                    defaultValue={String(loanNew)}
                  />
                </label>
                <label>
                  {t("loanSwapYears")}
                  <input
                    name="loan_yrs"
                    inputMode="decimal"
                    defaultValue={String(loanYrs)}
                  />
                </label>
                <label>
                  {t("loanSwapMode")}
                  <select name="loan_mode" defaultValue={loanMode}>
                    <option value="swap">
                      {t("loanSwapModeSwap")}
                    </option>
                    <option value="prepay">
                      {t("loanSwapModePrepay")}
                    </option>
                    <option value="rate_change">
                      {t("loanSwapModeRateChange")}
                    </option>
                  </select>
                </label>
                <label>
                  {t("loanSwapOldAdmin")}
                  <select
                    name="loan_orig_admin"
                    defaultValue={String(loanOrigAdmin)}
                  >
                    <option value="0.5">{t("adminRateEv")}</option>
                    <option value="0.75">
                      {t("adminRateCommercial")}
                    </option>
                    <option value="1">{t("adminRateDev")}</option>
                  </select>
                </label>
                <label>
                  {t("loanSwapNewAdmin")}
                  <input
                    name="loan_admin"
                    inputMode="decimal"
                    defaultValue={String(loanAdmin)}
                  />
                </label>
                <label className="check-row">
                  <input
                    type="checkbox"
                    name="loan_fixed"
                    value="yes"
                    defaultChecked={loanFixed}
                  />{" "}
                  {t("loanSwapFixed")}
                </label>
                <button>{t("loanSwapSubmit")}</button>
              </form>
            </div>

            {submitted(
              "loan_amt",
              "loan_old",
              "loan_new",
              "loan_yrs",
              "loan_mode",
              "loan_orig_admin",
              "loan_admin",
              "loan_fixed",
            ) && (
              <dl className="line-list">
                <div>
                  <dt>{t("loanSwapExitFee")}</dt>
                  <dd>
                    {swapCheck.nrbPrepaymentExempt
                      ? t("loanSwapExemptBadge")
                      : amountText(swapCheck.exitPenaltyNpr) +
                        " (" +
                        numberText(swapCheck.exitPenaltyPercent, 3) +
                        "%)"}
                  </dd>
                </div>
                <div>
                  <dt>{t("loanSwapAdminCost")}</dt>
                  <dd>{amountText(swapCheck.newBankAdminFeeNpr)}</dd>
                </div>
                <div>
                  <dt>{t("loanSwapTotalCost")}</dt>
                  <dd>{amountText(swapCheck.totalSwitchCostNpr)}</dd>
                </div>
                <div>
                  <dt>{t("loanSwapBreakEven")}</dt>
                  <dd>
                    {swapCheck.breakEvenMonths === null
                      ? t(
                          loanMode === "prepay"
                            ? "loanSwapPrepayNote"
                            : "loanSwapNoSaving",
                        )
                      : numberText(swapCheck.breakEvenMonths) +
                        " " +
                        t("monthsUnit")}
                  </dd>
                </div>
                {swapCheck.breakEvenMonths !== null && (
                  <>
                    <div>
                      <dt>{t("loanSwapYearSave")}</dt>
                      <dd>
                        {amountText(
                          swapCheck.annualInterestDifferenceNpr,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>{t("loanSwapNetYear")}</dt>
                      <dd>{amountText(swapCheck.netOneYearGainNpr)}</dd>
                    </div>
                  </>
                )}
              </dl>
            )}
          </div>
        </div>

        <div
          className="calc-block"
          role="group"
          aria-labelledby="loan-upfront-heading"
        >
          <div className="calc-body">
            <div>
              <h3 id="loan-upfront-heading">{t("loanUpfrontTitle")}</h3>
              <form
                className="pair-form"
                action={base + "/resolve#loan-upfront-heading"}
              >
                <label>
                  {t("loanSwapPrincipal")}
                  <input
                    name="up_loan"
                    inputMode="numeric"
                    defaultValue={String(upLoan)}
                  />
                </label>
                <label>
                  {t("loanUpfrontCollateral")}
                  <input
                    name="up_collat"
                    inputMode="numeric"
                    defaultValue={String(upCollat)}
                  />
                </label>
                <label>
                  {t("loanUpfrontAdminPct")}
                  <select name="up_admin" defaultValue={String(upAdmin)}>
                    <option value="0.5">{t("adminRateEv")}</option>
                    <option value="0.75">
                      {t("adminRateCommercial")}
                    </option>
                    <option value="1">{t("adminRateDev")}</option>
                  </select>
                </label>
                <button>{t("loanUpfrontSubmit")}</button>
              </form>
            </div>

            {submitted("up_loan", "up_collat", "up_admin") && (
              <div className="calc-result">
                <dl className="line-list">
                  <div>
                    <dt>{t("loanUpfrontAdminFee")}</dt>
                    <dd>
                      {amountText(upfrontEstimate.adminFeeNpr)} (
                      {numberText(upfrontEstimate.adminFeePercent, 2)}%)
                    </dd>
                  </div>
                  <div>
                    <dt>{t("loanUpfrontValFee")}</dt>
                    <dd>
                      {amountText(upfrontEstimate.adblValuationFeeNpr)}
                    </dd>
                  </div>
                  <div>
                    <dt>{t("loanUpfrontTotal")}</dt>
                    <dd>
                      {amountText(
                        upfrontEstimate.totalAdminPlusValuationNpr,
                      )}
                    </dd>
                  </div>
                </dl>
                <p className="editorial-meta">{t("loanUpfrontNote")}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        className="panel-card"
        id="gunaso"
        aria-labelledby="gunaso-heading"
      >
        <h2 id="gunaso-heading">{t("resolveGunasoHeading")}</h2>
        <ul className="checklist-list">
          <li>{t("gunasoStep1")}</li>
          <li>{t("gunasoStep2")}</li>
        </ul>
        <dl className="line-list" style={{ marginTop: 14 }}>
          <div>
            <dt>{t("officialSources")}</dt>
            <dd>
              <a href={nrbGunaso.portalUrl} rel="noreferrer">
                {nrbGunaso.portalUrl}
              </a>
            </dd>
          </div>
          <div>
            <dt>{local(nrbGunaso.unit.en)}</dt>
            <dd>
              {nrbGunaso.email} · {nrbGunaso.phones.join(" · ")} ·{" "}
              {nrbGunaso.maxAttachment}
            </dd>
          </div>
        </dl>

        <h3 id="grievance-directory" style={{ marginTop: 18 }}>
          {t("grievanceDirHeading")}
        </h3>
        <Fold
          label={`${numberText(bankGrievanceSources.length)} ${t("banksUnit")}`}
        >
          <p className="editorial-meta" style={{ marginBottom: 10 }}>
            {t("grievanceDirIntro")}
          </p>
          <dl className="line-list">
            {bankGrievanceSources.map((entry) => (
              <div key={entry.bankId}>
                <dt>
                  <Link href={base + "/banks/" + entry.bankId}>
                    {bankNames.get(entry.bankId) ?? entry.bankId}
                  </Link>
                </dt>
                <dd>
                  <a href={entry.portalUrl} rel="noreferrer">
                    {t("grievanceOfficerLink")}{" "}
                  </a>
                  {entry.secondaryUrl && (
                    <>
                      {" · "}
                      <a href={entry.secondaryUrl} rel="noreferrer">
                        {t("disputePortalLink")}{" "}
                      </a>
                    </>
                  )}
                  {" · "}
                  <span className="editorial-meta">
                    {local(entry.checkedAt)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </Fold>
      </section>

      <RuleList
        id="fd-premature"
        title={t("fdPrematureTitle")}
        intro={t("fdPrematureIntro")}
        rules={fdPrematureRules}
        bankNames={bankNames}
      />
      <RuleList
        id="inward-remit"
        title={t("inwardRemitTitle")}
        intro={t("inwardRemitIntro")}
        rules={inwardRemittanceRules}
        bankNames={bankNames}
      />
      <RuleList
        id="cheque-account"
        title={t("chequeAccountTitle")}
        intro={t("chequeAccountIntro")}
        rules={chequeAndAccountRules}
        bankNames={bankNames}
      />
      <RuleList
        id="credit-card-catches"
        title={t("creditCardCatchTitle")}
        intro={t("creditCardCatchIntro")}
        rules={creditCardCatchRules}
        bankNames={bankNames}
      />
      <RuleList
        id="loan-catches"
        title={t("loanAndValTitle")}
        intro={t("loanAndValIntro")}
        rules={loanAndValuationRules}
        bankNames={bankNames}
      />
    </Editorial>
  );
}
