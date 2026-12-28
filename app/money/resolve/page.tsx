import Link from "next/link";
import { ChevronDown } from "lucide-react";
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
import { HashDisclosureOpener } from "../../../src/ui/hash-disclosure-opener";
import {
  EditorialHeader,
  StitchButton,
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
    title: "ATM debited but no cash dispensed",
    steps: [
      "Save the slip or SMS debit alert with time and ATM ID.",
      "File a dispute with your card-issuing bank and keep the ticket ID.",
      "Escalate to NRB Gunaso if not reconciled within working days.",
    ],
  },
  {
    id: "wallet-transfer-stuck",
    title: "Failed eSewa, Khalti, connectIPS or QR transfer",
    steps: [
      "Do not retry immediately before checking your statement.",
      "Send the transaction reference ID to your bank first.",
      "Ask for a written status update before escalating to NRB.",
    ],
  },
  {
    id: "unexpected-fee",
    title: "Unexpected annual, SMS, card or PIN reset fee",
    steps: [
      "Match the charge against your bank's official tariff schedule.",
      "Check if it is an installment debit card fee or optional bundle.",
      "Request reversal from the Grievance Officer citing the tariff section.",
    ],
  },
  {
    id: "account-freeze-kyc",
    title: "Account frozen or KYC restricted",
    steps: [
      "Ask in writing whether it is a KYC hold or law-enforcement freeze.",
      "Verify only through official branches or numbers—never SMS links.",
      "Prepare statements or invoices showing source of funds if needed.",
    ],
  },
  {
    id: "otp-abroad",
    title: "Mobile banking & OTPs while abroad",
    steps: [
      "Turn on international roaming on your registered SIM before leaving.",
      "Keep the SIM topped up so it stays active for incoming OTP SMS.",
      "Check your bank's international-number fee if switching numbers.",
    ],
  },
  {
    id: "cheque-bounce-minor",
    title: "Bounced cheque or minor account cheque",
    steps: [
      "Collect the official Cheque Return Memo each time a cheque bounces.",
      "Paying accounts may face published insufficient-balance return fees.",
      "Account-payee cheques for minors usually need guardian KYC or reissue.",
    ],
  },
  {
    id: "remittance-wise-tds",
    title: "Foreign freelance income, SWIFT deductions & 5% TDS",
    steps: [
      "SWIFT SHA/BEN transfers allow intermediary fees even when credit is free.",
      "Local NPR partner payouts may not auto-deduct 5% export TDS.",
      "Keep contracts, invoices, and SWIFT credit advices together.",
    ],
  },
] as const;

function RuleRow({
  id,
  title,
  rules,
  bankNames,
}: {
  id: string;
  title: string;
  rules: readonly BankCatchRule[];
  bankNames: Map<string, string>;
}) {
  const base = "/money";
  const today = nepalDate(new Date());
  const banks = new Set(rules.map((rule) => rule.bankId)).size;
  return (
    <details id={id} className="st-acc-item">
      <summary className="st-acc-sum">
        <span className="st-acc-title">
          <span>{title}</span>
          <span className="st-acc-count">
            {numberText(banks)} {t("banksUnit")}
          </span>
        </span>
        <ChevronDown size={16} className="st-acc-chev" aria-hidden="true" />
      </summary>
      <div className="st-acc-body">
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
      </div>
    </details>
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
      unit: string;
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
  const anyCalcSubmitted = submitted(
    "cc_bal",
    "cc_rate",
    "cc_months",
    "loan_amt",
    "loan_old",
    "loan_new",
    "loan_yrs",
    "loan_mode",
    "loan_orig_admin",
    "loan_admin",
    "loan_fixed",
    "up_loan",
    "up_collat",
    "up_admin",
  );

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
  const ccSubmitted = submitted("cc_bal", "cc_rate", "cc_months");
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
  const loanSubmitted = submitted(
    "loan_amt",
    "loan_old",
    "loan_new",
    "loan_yrs",
    "loan_mode",
    "loan_orig_admin",
    "loan_admin",
    "loan_fixed",
  );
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
  const upSubmitted = submitted("up_loan", "up_collat", "up_admin");
  const upfrontEstimate = estimateLoanUpfrontCost({
    loanAmountNpr: upLoan,
    collateralValueNpr: upCollat,
    adminFeePercent: upAdmin,
  });

  return (
    <StitchPage backHref="/money" narrow>
      <HashDisclosureOpener />
      <EditorialHeader
        title="Problems & NRB Gunaso"
        meta={`${nrbGunaso.email} · ${nrbGunaso.phones.join(" · ")}`}
        right={
          <StitchLinkAction
            href={nrbGunaso.portalUrl}
            variant="primary"
            size="sm"
            external
          >
            Open NRB Gunaso
          </StitchLinkAction>
        }
      />

      {/* Crisp 3-step escalation path inside one borderless surface */}
      <StitchStepsSurface
        steps={[
          {
            title: "Written complaint",
            body: "File with your branch or bank email and save the ticket number.",
          },
          {
            title: "Grievance Officer",
            body: "Escalate after 7 days to your bank's Grievance Handling Officer.",
          },
          {
            title: "NRB Gunaso portal",
            body: `Upload proof (${nrbGunaso.maxAttachment} max) directly at gunaso.nrb.org.np.`,
          },
        ]}
      />

      {/* Unified checklists card — zero floating card soup */}
      <section aria-label="Common issues" className="st-acc-group">
        <div className="st-acc-head">
          <h2>Common issues</h2>
          <span className="st-acc-count">{checklists.length} guides</span>
        </div>
        {checklists.map((item) => (
          <details key={item.id} id={item.id} className="st-acc-item">
            <summary className="st-acc-sum">
              <span className="st-acc-title">{item.title}</span>
              <ChevronDown
                size={16}
                className="st-acc-chev"
                aria-hidden="true"
              />
            </summary>
            <div className="st-acc-body">
              <ol className="st-checklist">
                {item.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>
          </details>
        ))}
      </section>

      {/* Unified officers & fee catch rules */}
      <section aria-label="Officers and fee rules" className="st-acc-group">
        <div className="st-acc-head">
          <h2>Officers &amp; fee catches</h2>
          <span className="st-acc-count">6 references</span>
        </div>
        <details id="grievance-directory" className="st-acc-item">
          <summary className="st-acc-sum">
            <span className="st-acc-title">
              <span>Bank Grievance Handling Officers</span>
              <span className="st-acc-count">
                {numberText(bankGrievanceSources.length)} banks
              </span>
            </span>
            <ChevronDown size={16} className="st-acc-chev" aria-hidden="true" />
          </summary>
          <div className="st-acc-body">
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
                  <span
                    className="st-inline-links"
                    style={{ justifyContent: "flex-end" }}
                  >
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
          </div>
        </details>
        <RuleRow
          id="fd-premature"
          title="FD premature withdrawal rules"
          rules={fdPrematureRules}
          bankNames={bankNames}
        />
        <RuleRow
          id="inward-remit"
          title="SWIFT & inward remittance deductions"
          rules={inwardRemittanceRules}
          bankNames={bankNames}
        />
        <RuleRow
          id="cheque-account"
          title="Cheque return & account closure fees"
          rules={chequeAndAccountRules}
          bankNames={bankNames}
        />
        <RuleRow
          id="credit-card-catches"
          title="Credit card interest & cash advances"
          rules={creditCardCatchRules}
          bankNames={bankNames}
        />
        <RuleRow
          id="loan-catches"
          title="Loan admin, valuation & prepayment fees"
          rules={loanAndValuationRules}
          bankNames={bankNames}
        />
      </section>

      {/* Calculators tucked neatly away unless opened or submitted */}
      <StitchDisclosure
        id="debt-checks"
        title="Card & loan cost calculators"
        count="3 tools"
        defaultOpen={anyCalcSubmitted}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            marginTop: 12,
          }}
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
              {loanSubmitted && (
                <>
                  <input type="hidden" name="loan_amt" value={String(loanAmt)} />
                  <input type="hidden" name="loan_old" value={String(loanOld)} />
                  <input type="hidden" name="loan_new" value={String(loanNew)} />
                  <input type="hidden" name="loan_yrs" value={String(loanYrs)} />
                  <input type="hidden" name="loan_mode" value={loanMode} />
                  <input type="hidden" name="loan_orig_admin" value={String(loanOrigAdmin)} />
                  <input type="hidden" name="loan_admin" value={String(loanAdmin)} />
                  {loanFixed && <input type="hidden" name="loan_fixed" value="yes" />}
                </>
              )}
              {upSubmitted && (
                <>
                  <input type="hidden" name="up_loan" value={String(upLoan)} />
                  <input type="hidden" name="up_collat" value={String(upCollat)} />
                  <input type="hidden" name="up_admin" value={String(upAdmin)} />
                </>
              )}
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
                            value: amountText(
                              ccSim.interestSavedOverLifetimeNpr,
                            ),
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
              {ccSubmitted && (
                <>
                  <input type="hidden" name="cc_bal" value={String(ccBal)} />
                  <input type="hidden" name="cc_rate" value={String(ccRate)} />
                  <input type="hidden" name="cc_months" value={String(ccMonths)} />
                </>
              )}
              {upSubmitted && (
                <>
                  <input type="hidden" name="up_loan" value={String(upLoan)} />
                  <input type="hidden" name="up_collat" value={String(upCollat)} />
                  <input type="hidden" name="up_admin" value={String(upAdmin)} />
                </>
              )}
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
              {ccSubmitted && (
                <>
                  <input type="hidden" name="cc_bal" value={String(ccBal)} />
                  <input type="hidden" name="cc_rate" value={String(ccRate)} />
                  <input type="hidden" name="cc_months" value={String(ccMonths)} />
                </>
              )}
              {loanSubmitted && (
                <>
                  <input type="hidden" name="loan_amt" value={String(loanAmt)} />
                  <input type="hidden" name="loan_old" value={String(loanOld)} />
                  <input type="hidden" name="loan_new" value={String(loanNew)} />
                  <input type="hidden" name="loan_yrs" value={String(loanYrs)} />
                  <input type="hidden" name="loan_mode" value={loanMode} />
                  <input type="hidden" name="loan_orig_admin" value={String(loanOrigAdmin)} />
                  <input type="hidden" name="loan_admin" value={String(loanAdmin)} />
                  {loanFixed && <input type="hidden" name="loan_fixed" value="yes" />}
                </>
              )}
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
        </div>
      </StitchDisclosure>
    </StitchPage>
  );
}
