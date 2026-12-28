import Link from "next/link";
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
import { amountText, local, numberText, t } from "../../../src/ui/copy";
import { RecheckNote } from "../../../src/ui/freshness";
import { pageMetadata } from "../../../src/ui/page-metadata";
import {
  EditorialHeader,
  StitchButton,
  StitchCard,
  StitchDisclosure,
  StitchKvList,
  StitchLinkAction,
  StitchPage,
  StitchStepsSurface,
} from "../../../src/ui/stitch-primitives";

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
    title: "ATM debited your account but did not dispense cash",
    steps: [
      "Keep the ATM slip (or SMS debit alert screenshot), note the exact time, ATM terminal ID/location, and whether it was your bank's ATM or another bank's ATM.",
      "File a dispute with your card-issuing bank immediately and record the ticket or reference number.",
      "Reconciliation across interbank ATM switches usually takes a few working days; if unresolved, escalate to NRB Gunaso with the bank's reference number.",
    ],
  },
  {
    id: "wallet-transfer-stuck",
    title: "Money deducted during eSewa, Khalti, connectIPS or QR transfer",
    steps: [
      "Do not immediately retry the exact same payment multiple times before checking your bank statement—duplicate attempts can debit twice.",
      "Save the bank transaction reference ID, timestamp, and receiver details. Report the failed debit to your bank first.",
      "If the amount is not auto-reversed within the settlement window, request a written status update before escalating to NRB.",
    ],
  },
  {
    id: "unexpected-fee",
    title: "Unexpected annual, SMS, card or PIN reset fee deducted",
    steps: [
      "Check the bank's official Standard Tariff of Charges (linked on each bank profile) to confirm whether the charge matches your account plan.",
      "Confirm whether the deduction is an annual installment for a 4- or 5-year debit card, an e-commerce activation fee, or an optional SMS bundle.",
      "If a fee was charged for an unrequested service or exceeds the published schedule, ask the Grievance Officer for a reversal citing the tariff section.",
    ],
  },
  {
    id: "account-freeze-kyc",
    title: "Account frozen or debit-restricted (Cyber inquiry or KYC hold)",
    steps: [
      "Ask the bank in writing whether the restriction is a routine KYC/dormancy hold or a law-enforcement freeze, and request the reference letter or case number.",
      "For KYC or dormancy holds, verify via official channels only—never click SMS/Viber links asking for passwords or OTPs.",
      "For P2P/third-party transfer freezes, gather statements, invoices, or chat proof showing the source of funds before visiting the bank.",
    ],
  },
  {
    id: "otp-abroad",
    title: "Using mobile banking & receiving bank OTPs while abroad",
    steps: [
      "Before leaving Nepal, activate international roaming on your registered NTC or Ncell SIM and log in to your apps while still in Nepal.",
      "Incoming SMS (including OTPs) is normally free on active international roaming, but keep the SIM topped up periodically so it is never recycled.",
      "Some banks publish international-number mobile banking options—check your bank's tariff schedule before departure.",
    ],
  },
  {
    id: "cheque-bounce-minor",
    title: "Cheque dishonoured (bounced) or depositing a cheque for a minor",
    steps: [
      "Keep the official Cheque Return Memo / slip from the bank each time a bounced cheque is presented before initiating formal steps.",
      "Paying accounts also face published insufficient-balance return penalties listed in each bank's tariff schedule.",
      "Account-payee cheques issued in a minor's name generally require a minor savings account with guardian KYC or reissuance.",
    ],
  },
  {
    id: "remittance-wise-tds",
    title: "Foreign freelance income, Wise/Payoneer, Nostro deductions & 5% TDS",
    steps: [
      "Even when inward credit is listed as Free/Nil, SWIFT transfers marked SHA or BEN allow intermediary deductions.",
      "Local NPR payouts via remittance partners may not be flagged as foreign-currency export earnings for automatic 5% TDS deduction the way direct SWIFT credits are.",
      "Keep client contracts, invoices, and SWIFT credit advices together so bank and tax records match.",
    ],
  },
] as const;

function RuleDisclosure({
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
    <StitchDisclosure
      id={id}
      title={title}
      count={`${numberText(banks)} ${t("banksUnit")}`}
    >
      <p className="st-card-meta" style={{ marginTop: 12, marginBottom: 8 }}>
        {intro}
      </p>
      <StitchKvList
        items={rules.map((rule) => ({
          key: rule.bankId + ":" + rule.section,
          label: (
            <Link href={`${base}/banks/${rule.bankId}`}>
              {bankNames.get(rule.bankId) ?? rule.bankId}
            </Link>
          ),
          sub: (
            <>
              <a href={rule.source} rel="noreferrer" className="st-link-blue">
                {local(rule.edition)} · {rule.section}
              </a>
              <RecheckNote
                checkedOn={readingCheckedOn(rule)}
                kind="tariff"
                today={today}
              />
            </>
          ),
          value: local(rule.summary),
        }))}
      />
    </StitchDisclosure>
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
  searchParams,
}: {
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
    <StitchPage backHref="/money">
      <EditorialHeader
        title="Problems & NRB Gunaso"
        meta="Escalation steps, checklists, and fee catches"
        right={
          <StitchLinkAction
            href={nrbGunaso.portalUrl}
            variant="primary"
            size="sm"
            external
          >
            Open NRB Gunaso portal
          </StitchLinkAction>
        }
      />

      {/* Single borderless white divided 3-step escalation path */}
      <StitchStepsSurface
        steps={[
          {
            title: "Written complaint",
            body: "File a complaint with your branch or bank email and keep the ticket number, slip, and timestamp.",
          },
          {
            title: "Grievance Handling Officer",
            body: "If unresolved after 7 days, escalate in writing to your bank's named Grievance Handling Officer.",
          },
          {
            title: "NRB Gunaso portal",
            body: `Attach transaction proof (${nrbGunaso.maxAttachment} max) and file with Nepal Rastra Bank.`,
          },
        ]}
      />

      <StitchCard title="NRB Gunaso contact">
        <StitchKvList
          columns={2}
          items={[
            {
              key: "portal",
              label: "Portal",
              value: (
                <a
                  href={nrbGunaso.portalUrl}
                  rel="noreferrer"
                  className="st-link-blue"
                >
                  {nrbGunaso.portalUrl}
                </a>
              ),
            },
            {
              key: "unit",
              label: local(nrbGunaso.unit.en),
              value: `${nrbGunaso.email} · ${nrbGunaso.phones.join(" · ")}`,
            },
          ]}
        />
      </StitchCard>

      <div className="st-disclosure-stack">
        <StitchDisclosure
          id="grievance-directory"
          title="Bank Grievance Handling Officers"
          count={`${numberText(bankGrievanceSources.length)} banks`}
        >
          <StitchKvList
            items={bankGrievanceSources.map((entry) => ({
              key: entry.bankId,
              label: (
                <Link href={`${base}/banks/${entry.bankId}`}>
                  {bankNames.get(entry.bankId) ?? entry.bankId}
                </Link>
              ),
              sub: local(entry.checkedAt),
              value: (
                <span className="st-inline-links" style={{ justifyContent: "flex-end" }}>
                  <a
                    href={entry.portalUrl}
                    rel="noreferrer"
                    className="st-link-blue"
                  >
                    Officer page
                  </a>
                  {entry.secondaryUrl && (
                    <a
                      href={entry.secondaryUrl}
                      rel="noreferrer"
                      className="st-link-blue"
                    >
                      Dispute portal
                    </a>
                  )}
                </span>
              ),
            }))}
          />
        </StitchDisclosure>

        {checklists.map((item) => (
          <StitchDisclosure key={item.id} id={item.id} title={item.title}>
            <ul className="st-checklist" style={{ marginTop: 12 }}>
              {item.steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ul>
          </StitchDisclosure>
        ))}
      </div>

      <StitchCard
        id="debt-checks"
        headingId="debt-checks-heading"
        title={t("debtChecksTitle")}
      >
        <div
          className="st-calc-block"
          role="group"
          aria-labelledby="cc-sim-heading"
        >
          <h3 id="cc-sim-heading">{t("ccSimTitle")}</h3>
          <form
            className="st-form-grid st-form-grid-4"
            action={base + "/resolve#cc-sim-heading"}
          >
            <label className="st-field">
              <span>{t("ccSimBalance")}</span>
              <input
                name="cc_bal"
                inputMode="numeric"
                defaultValue={String(ccBal)}
              />
            </label>
            <label className="st-field">
              <span>{t("ccSimRate")}</span>
              <select name="cc_rate" defaultValue={String(ccRate)}>
                <option value="2">2.0% (24% p.a.)</option>
                <option value="2.5">2.5% (30% p.a.)</option>
                <option value="3">3.0% (36% p.a.)</option>
              </select>
            </label>
            <label className="st-field">
              <span>{t("ccSimMonths")}</span>
              <input
                name="cc_months"
                inputMode="numeric"
                defaultValue={String(ccMonths)}
              />
            </label>
            <StitchButton variant="primary">{t("ccSimSubmit")}</StitchButton>
          </form>

          {submitted("cc_bal", "cc_rate", "cc_months") && (
            <div className="st-calc-result">
              <StitchKvList
                items={[
                  {
                    key: "cc-int",
                    label: `${t("ccInterestLabel")} · ${t("ccMinDueShort")} (12 ${t("monthsUnit")})`,
                    value: amountText(ccSim.minDueSnapshot.interestPaidNpr),
                  },
                  {
                    key: "cc-end",
                    label: t("ccEndingBalance"),
                    value: amountText(ccSim.minDueSnapshot.endingBalanceNpr),
                  },
                  {
                    key: "cc-fix-m",
                    label: `${t("ccMonthlyInstallment")} · ${t("ccFixedShort")} (${numberText(ccMonths)} ${t("monthsUnit")})`,
                    value: amountText(ccSim.fixedPayoff.monthlyPaymentNpr),
                  },
                  ...(ccSim.interestSavedOverLifetimeNpr !== null
                    ? [
                        {
                          key: "cc-save",
                          label: t("ccInterestSaved"),
                          value: amountText(ccSim.interestSavedOverLifetimeNpr),
                        },
                      ]
                    : []),
                ]}
              />
            </div>
          )}
        </div>

        <div
          className="st-calc-block"
          role="group"
          aria-labelledby="loan-swap-heading"
        >
          <h3 id="loan-swap-heading">{t("loanSwapTitle")}</h3>
          <form
            className="st-form-grid st-form-grid-4"
            action={base + "/resolve#loan-swap-heading"}
          >
            <label className="st-field">
              <span>{t("loanSwapPrincipal")}</span>
              <input
                name="loan_amt"
                inputMode="numeric"
                defaultValue={String(loanAmt)}
              />
            </label>
            <label className="st-field">
              <span>{t("loanSwapOldRate")}</span>
              <input
                name="loan_old"
                inputMode="decimal"
                defaultValue={String(loanOld)}
              />
            </label>
            <label className="st-field">
              <span>{t("loanSwapNewRate")}</span>
              <input
                name="loan_new"
                inputMode="decimal"
                defaultValue={String(loanNew)}
              />
            </label>
            <label className="st-field">
              <span>{t("loanSwapYears")}</span>
              <input
                name="loan_yrs"
                inputMode="decimal"
                defaultValue={String(loanYrs)}
              />
            </label>
            <label className="st-field">
              <span>{t("loanSwapMode")}</span>
              <select name="loan_mode" defaultValue={loanMode}>
                <option value="swap">{t("loanSwapModeSwap")}</option>
                <option value="prepay">{t("loanSwapModePrepay")}</option>
                <option value="rate_change">
                  {t("loanSwapModeRateChange")}
                </option>
              </select>
            </label>
            <label className="st-field">
              <span>{t("loanSwapOldAdmin")}</span>
              <select
                name="loan_orig_admin"
                defaultValue={String(loanOrigAdmin)}
              >
                <option value="0.5">{t("adminRateEv")}</option>
                <option value="0.75">{t("adminRateCommercial")}</option>
                <option value="1">{t("adminRateDev")}</option>
              </select>
            </label>
            <label className="st-field">
              <span>{t("loanSwapNewAdmin")}</span>
              <input
                name="loan_admin"
                inputMode="decimal"
                defaultValue={String(loanAdmin)}
              />
            </label>
            <div
              style={{
                gridColumn: "1 / -1",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                paddingTop: 4,
              }}
            >
              <label className="st-check-row">
                <input
                  type="checkbox"
                  name="loan_fixed"
                  value="yes"
                  defaultChecked={loanFixed}
                />
                <span>{t("loanSwapFixed")}</span>
              </label>
              <StitchButton variant="primary">
                {t("loanSwapSubmit")}
              </StitchButton>
            </div>
          </form>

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
            <div className="st-calc-result">
              <StitchKvList
                items={[
                  {
                    key: "exit",
                    label: t("loanSwapExitFee"),
                    value: swapCheck.nrbPrepaymentExempt
                      ? t("loanSwapExemptBadge")
                      : `${amountText(swapCheck.exitPenaltyNpr)} (${numberText(swapCheck.exitPenaltyPercent, 3)}%)`,
                  },
                  {
                    key: "admin",
                    label: t("loanSwapAdminCost"),
                    value: amountText(swapCheck.newBankAdminFeeNpr),
                  },
                  {
                    key: "total",
                    label: t("loanSwapTotalCost"),
                    value: amountText(swapCheck.totalSwitchCostNpr),
                  },
                  {
                    key: "be",
                    label: t("loanSwapBreakEven"),
                    value:
                      swapCheck.breakEvenMonths === null
                        ? t(
                            loanMode === "prepay"
                              ? "loanSwapPrepayNote"
                              : "loanSwapNoSaving",
                          )
                        : `${numberText(swapCheck.breakEvenMonths)} ${t("monthsUnit")}`,
                  },
                ]}
              />
            </div>
          )}
        </div>

        <div
          className="st-calc-block"
          role="group"
          aria-labelledby="loan-upfront-heading"
        >
          <h3 id="loan-upfront-heading">{t("loanUpfrontTitle")}</h3>
          <form
            className="st-form-grid st-form-grid-4"
            action={base + "/resolve#loan-upfront-heading"}
          >
            <label className="st-field">
              <span>{t("loanSwapPrincipal")}</span>
              <input
                name="up_loan"
                inputMode="numeric"
                defaultValue={String(upLoan)}
              />
            </label>
            <label className="st-field">
              <span>{t("loanUpfrontCollateral")}</span>
              <input
                name="up_collat"
                inputMode="numeric"
                defaultValue={String(upCollat)}
              />
            </label>
            <label className="st-field">
              <span>{t("loanUpfrontAdminPct")}</span>
              <select name="up_admin" defaultValue={String(upAdmin)}>
                <option value="0.5">{t("adminRateEv")}</option>
                <option value="0.75">{t("adminRateCommercial")}</option>
                <option value="1">{t("adminRateDev")}</option>
              </select>
            </label>
            <StitchButton variant="primary">
              {t("loanUpfrontSubmit")}
            </StitchButton>
          </form>

          {submitted("up_loan", "up_collat", "up_admin") && (
            <div className="st-calc-result">
              <StitchKvList
                items={[
                  {
                    key: "up-admin",
                    label: t("loanUpfrontAdminFee"),
                    value: `${amountText(upfrontEstimate.adminFeeNpr)} (${numberText(upfrontEstimate.adminFeePercent, 2)}%)`,
                  },
                  {
                    key: "up-val",
                    label: t("loanUpfrontValFee"),
                    value: amountText(upfrontEstimate.adblValuationFeeNpr),
                  },
                  {
                    key: "up-total",
                    label: t("loanUpfrontTotal"),
                    value: amountText(
                      upfrontEstimate.totalAdminPlusValuationNpr,
                    ),
                  },
                ]}
              />
            </div>
          )}
        </div>
      </StitchCard>

      <div className="st-disclosure-stack">
        <RuleDisclosure
          id="fd-premature"
          title={t("fdPrematureTitle")}
          intro={t("fdPrematureIntro")}
          rules={fdPrematureRules}
          bankNames={bankNames}
        />
        <RuleDisclosure
          id="inward-remit"
          title={t("inwardRemitTitle")}
          intro={t("inwardRemitIntro")}
          rules={inwardRemittanceRules}
          bankNames={bankNames}
        />
        <RuleDisclosure
          id="cheque-account"
          title={t("chequeAccountTitle")}
          intro={t("chequeAccountIntro")}
          rules={chequeAndAccountRules}
          bankNames={bankNames}
        />
        <RuleDisclosure
          id="credit-card-catches"
          title={t("creditCardCatchTitle")}
          intro={t("creditCardCatchIntro")}
          rules={creditCardCatchRules}
          bankNames={bankNames}
        />
        <RuleDisclosure
          id="loan-catches"
          title={t("loanAndValTitle")}
          intro={t("loanAndValIntro")}
          rules={loanAndValuationRules}
          bankNames={bankNames}
        />
      </div>
    </StitchPage>
  );
}
