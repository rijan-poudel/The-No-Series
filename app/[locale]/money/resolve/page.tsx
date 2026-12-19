import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import type {
  BankCatchRule,
  BankGrievanceSource,
} from "../../../../src/data/bank-catches";
import {
  estimateLoanUpfrontCost,
  evaluateLoanSwap,
  simulateMinimumDue,
} from "../../../../src/domain/debt-math";
import { digits } from "../../../../src/domain/model";
import type { McpBankSummary } from "../../../../src/ui/mcp-types";
import {
  amountText,
  isLocale,
  local,
  moneyPath,
  numberText,
  t,
  type Locale,
} from "../../../../src/ui/copy";
import { Editorial } from "../../../../src/ui/editorial";
import { Fold } from "../../../../src/ui/fold";
import { pageMetadata } from "../../../../src/ui/page-metadata";

type Params = Promise<{ locale: string }>;
export async function generateMetadata({ params }: { params: Params }) {
  return pageMetadata((await params).locale, "resolveTitle", "resolveIntro");
}

const checklists = [
  {
    id: "atm-no-cash",
    title: {
      en: "ATM debited your account but did not dispense cash",
      ne: "एटीएमबाट पैसा ननिस्की खाताबाट रकम काटियो",
    },
    steps: {
      en: [
        "Keep the ATM slip (or screenshot of the SMS debit alert), note the exact time, ATM terminal ID/location, and whether it was your bank's ATM or another bank's ATM.",
        "File a dispute with your card-issuing bank immediately (branch or official complaint email/portal) and record the ticket or reference number.",
        "Reconciliation across interbank ATM switches usually takes a few working days; if unresolved, escalate to NRB Gunaso with the bank's reference number.",
      ],
      ne: [
        "एटीएम रसिद वा एसएमएस कटौतीको स्क्रिनसट, समय, एटीएम मेसिनको स्थान र आफ्नै वा अन्य बैंकको एटीएम हो भन्ने विवरण सुरक्षित राख्नुहोस्।",
        "तुरुन्तै कार्ड जारी गर्ने बैंकको शाखा वा आधिकारिक गुनासो इमेल/पोर्टलमा उजुरी दर्ता गरी दर्ता नम्बर लिनुहोस्।",
        "अन्तर-बैंक एटीएम मिलान हुन केही कार्यदिन लाग्न सक्छ; समाधान नभए बैंकको दर्ता नम्बरसहित राष्ट्र बैंक गुनासो पोर्टलमा पठाउनुहोस्।",
      ],
    },
  },
  {
    id: "wallet-transfer-stuck",
    title: {
      en: "Money deducted during eSewa, Khalti, connectIPS or QR transfer",
      ne: "ईसेवा, खल्ती, कनेक्टआईपीएस वा क्यूआर गर्दा रकम अड्कियो",
    },
    steps: {
      en: [
        "Do not immediately retry the exact same payment multiple times before checking your bank statement—duplicate attempts can debit twice.",
        "Save the bank transaction reference ID, timestamp, and receiver/merchant details. Report the failed debit to your bank first (and share the reference ID with the wallet support).",
        "If the amount is not auto-reversed within the settlement window, request a written status update from your bank before escalating to NRB.",
      ],
      ne: [
        "स्टेटमेन्ट नजाँची तुरुन्तै दोहोर्‍याएर भुक्तानी नगर्नुहोस्, नत्र रकम दुई पटक काटिन सक्छ।",
        "बैंकको कारोबार सन्दर्भ नम्बर, समय र प्रापक विवरण सुरक्षित राखी पहिले बैंक र त्यसपछि वालेट सहायता केन्द्रमा पठाउनुहोस्।",
        "निर्धारित मिलान अवधिमा रकम फिर्ता नभए बैंकबाट लिखित स्थिति लिएर राष्ट्र बैंकमा उजुरी दिनुहोस्।",
      ],
    },
  },
  {
    id: "unexpected-fee",
    title: {
      en: "Unexpected annual, SMS, card or PIN reset fee deducted",
      ne: "जानकारीबिना वार्षिक, एसएमएस, कार्ड वा पिन रिसेट शुल्क काटियो",
    },
    steps: {
      en: [
        "Check the bank's official Standard Tariff of Charges (linked on each bank profile and in the Everyday Fees estimator) to confirm whether the charge matches your account plan.",
        "Confirm whether the deduction is an annual installment for a 4- or 5-year debit card, an e-commerce activation/annual fee, or an optional SMS bundle.",
        "If a fee was charged for an unrequested service or exceeds the published schedule, ask the branch or Grievance Officer for a reversal citing the tariff section.",
      ],
      ne: [
        "बैंकको आधिकारिक शुल्क सूची (हरेक बैंकको प्रोफाइल र दैनिक शुल्क अनुमान पृष्ठमा रहेको) सँग काटिएको रकम मेल खान्छ कि जाँच्नुहोस्।",
        "डेबिट कार्डको ४–५ वर्षे वार्षिक किस्ता, इ-कमर्स वार्षिक शुल्क वा एसएमएस प्याकेजमध्ये कुन शुल्क हो भनी यकिन गर्नुहोस्।",
        "माग नगरेको सेवा वा सूचीभन्दा बढी शुल्क काटिएमा शुल्क सूचीको दफा उल्लेख गर्दै बैंकको गुनासो अधिकारीसँग फिर्ता माग गर्नुहोस्।",
      ],
    },
  },
  {
    id: "account-freeze-kyc",
    title: {
      en: "Account frozen or debit-restricted (Cyber inquiry or KYC hold)",
      ne: "खाता रोक्का भयो वा डेबिट रोकियो (साइबर जाँच वा केवाईसी कारण)",
    },
    steps: {
      en: [
        "Ask the bank in writing whether the restriction is a routine KYC/dormancy hold or a law-enforcement/Cyber Bureau freeze, and request the reference letter or case number.",
        "For KYC or dormancy holds, verify via official channels only (never click SMS/Viber links asking for passwords or OTPs). Some banks publish NPR 0 dormant-activation and closure fees.",
        "For P2P/third-party transfer freezes, gather bank statements, invoices, or chat proof showing the source of funds before visiting the bank or investigating office.",
      ],
      ne: [
        "खाता रोक्का केवाईसी/निष्क्रियता कारणले हो वा प्रहरी/साइबर ब्युरोको पत्रका कारणले हो भनी बैंकसँग लिखित वा आधिकारिक जानकारी र पत्र नम्बर माग्नुहोस्।",
        "केवाईसी वा निष्क्रिय खाता खुलाउँदा आधिकारिक शाखा वा एप मात्र प्रयोग गर्नुहोस्—एसएमएस/भाइबरका लिङ्कमा ओटीपी वा पासवर्ड नराख्नुहोस्।",
        "तेस्रो पक्ष वा पीटुपी कारोबारका कारण रोक्का भए आम्दानी र कारोबार प्रमाणित गर्ने स्टेटमेन्ट तथा बिल तयार पारेर सम्बन्धित निकायमा पेश गर्नुहोस्।",
      ],
    },
  },
  {
    id: "otp-abroad",
    title: {
      en: "Using mobile banking & receiving bank OTPs while abroad",
      ne: "विदेशमा बस्दा नेपाली मोबाइल बैंकिङ र ओटीपी चलाउने उपाय",
    },
    steps: {
      en: [
        "Before leaving Nepal, activate international roaming on your registered NTC or Ncell SIM and log in to your mobile banking and connectIPS apps while still in Nepal.",
        "Incoming SMS (including OTPs) is normally free on active international roaming once your phone connects to a foreign partner network, but keep the SIM topped up periodically so it is never deactivated or recycled.",
        "Some banks explicitly publish international-number mobile banking options—for example, NIC Asia lists registration and annual maintenance via an international number at NPR 1,500 in section 4.6.",
      ],
      ne: [
        "नेपाल छोड्नुअघि नै दर्ता भएको एनटीसी वा एनसेल सिममा अन्तर्राष्ट्रिय रोमिङ सक्रिय गरी मोबाइल बैंकिङ र कनेक्टआईपीएस एप लग-इन गर्नुहोस्।",
        "रोमिङ सक्रिय हुँदा विदेशमा आउने एसएमएस (ओटीपी) प्रायः निःशुल्क हुन्छ, तर सिम निष्क्रिय वा बन्द हुन नदिन समय-समयमा सानो रिचार्ज गरिरहनुहोस्।",
        "केही बैंकले विदेशी नम्बरबाटै मोबाइल बैंकिङ चलाउने शुल्क खुलाएका छन्—जस्तै एनआईसी एसियाको दफा ४.६ मा विदेशी नम्बर दर्ता र वार्षिक शुल्क रु १,५०० उल्लेख छ।",
      ],
    },
  },
  {
    id: "cheque-bounce-minor",
    title: {
      en: "Cheque dishonoured (bounced) or depositing a cheque for a minor",
      ne: "चेक बाउन्स हुँदा वा नाबालकको नामको चेक साट्दा",
    },
    steps: {
      en: [
        "If a cheque bounces for insufficient funds, keep the official Cheque Return Memo / slip from the bank each time it is presented before initiating blacklisting or legal steps.",
        "Paying accounts also face published insufficient-balance return penalties (for example NPR 200 at Everest, NPR 250–500 at Nepal Bank, and NPR 500 at Global IME and Siddhartha).",
        "If a refund cheque is issued in a minor's name (account-payee), another person's bank cannot normally deposit it directly into their own account—check whether a minor savings account with guardian KYC is needed or whether the issuer can reissue in the guardian's name.",
      ],
      ne: [
        "खातामा पैसा नपुगेर चेक बाउन्स भएमा कालोसूची वा कानुनी प्रक्रियाका लागि हरेक पटक बैंकले दिने आधिकारिक चेक फिर्ता पुर्जी सुरक्षित राख्नुहोस्।",
        "चेक काट्ने खातामा पनि बैंकले शुल्क काट्छन् (जस्तै एभरेष्टमा रु २००, नेपाल बैंकमा रु २५०–५०० र ग्लोबल आईएमई तथा सिद्धार्थमा रु ५००)।",
        "नाबालकको नामको एकाउन्ट-पेयी चेक सिधै अभिभावकको खातामा जम्मा नहुन सक्छ—अभिभावकसहित नाबालक खाता खोल्ने वा चेक जारी गर्ने संस्थाबाट पुनः जारी गर्ने विकल्प बुझ्नुहोस्।",
      ],
    },
  },
  {
    id: "remittance-wise-tds",
    title: {
      en: "Foreign freelance income, Wise/Payoneer, Nostro deductions & 5% TDS",
      ne: "विदेशी आय, वाइज/पियोनियर, नोस्ट्रो कटौती र ५% कर (TDS)",
    },
    steps: {
      en: [
        "Even when your Nepali bank lists inward credit as Free/Nil, SWIFT transfers marked SHA or BEN in field 71a allow intermediary and bank handling deductions (for instance, Siddhartha and NIC Asia publish currency slabs for SHA/BEN inward credits).",
        "For Nepali IT/software export income, check how your transfer arrives: local NPR payouts via remittance partners may not be flagged as foreign-currency export earnings for automatic 5% TDS deduction the way direct foreign-currency SWIFT credits are.",
        "Keep client contracts, invoices, and bank credit advices / SWIFT copies together so your bank and tax records match.",
      ],
      ne: [
        "नेपाली बैंकले खातामा जम्मा गर्न निःशुल्क लेखे पनि ७१क मा SHA वा BEN राखेको स्विफ्टमा मध्यस्थकर्ता वा बैंकको स्ल्याबअनुसार शुल्क कटिन सक्छ (सिद्धार्थ र एनआईसी एसियाले यसको दर खुलाएका छन्)।",
        "विदेशी आईटी सेवा निर्यातको ५% कर (TDS) प्रमाणका लागि वाइजको स्थानीय रुपैयाँ भुक्तानी र प्रत्यक्ष विदेशी मुद्रा स्विफ्ट क्रेडिटमा बैंकको अभिलेख फरक पर्न सक्छ।",
        "बैंक र कर अभिलेख मिलाउन सम्झौता, बीजक र बैंकको स्विफ्ट/क्रेडिट रसिद सँगै राख्नुहोस्।",
      ],
    },
  },
] as const;

function RuleList({
  id,
  title,
  intro,
  rules,
  bankNames,
  locale,
}: {
  id: string;
  title: string;
  intro: string;
  rules: readonly BankCatchRule[];
  bankNames: Map<string, string>;
  locale: Locale;
}) {
  const base = moneyPath(locale);
  // The bank-by-bank table stays folded until the reader asks for it
  const banks = new Set(rules.map((rule) => rule.bankId)).size;
  return (
    <section className="panel-card" id={id} aria-labelledby={id + "-heading"}>
      <h2 id={id + "-heading"}>{title}</h2>
      <Fold label={`${numberText(locale, banks)} ${t(locale, "banksUnit")}`}>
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
                    {local(locale, rule.edition)} · {rule.section}
                  </a>
                </small>
              </dt>
              <dd>{local(locale, rule.summary)}</dd>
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
  // Only a plain decimal counts: Number("") is 0 and Number("0x10") is 16
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return fallback;
  const n = Number(text);
  return n >= min && n <= max ? n : fallback;
}

export const dynamic = "force-dynamic";

export default async function Resolve({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const fields = await searchParams;
  const base = moneyPath(locale);
  // Each calculator shows its result only after it has been run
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
      locale={locale}
      title={t(locale, "resolveTitle")}
      actions={
        <nav className="mode-tabs" aria-label={t(locale, "branchesAndHelp")}>
          <Link href={base + "/branches"} className="mode-tab">
            {t(locale, "helpTabBranches")}
          </Link>
          <Link
            href={base + "/resolve"}
            className="mode-tab"
            aria-current="page"
          >
            {t(locale, "helpTabProblems")}
          </Link>
        </nav>
      }
    >
      <section
        className="panel-card"
        id="checklists"
        aria-labelledby="checklists-heading"
      >
        <h2 id="checklists-heading">{t(locale, "resolveProblemsHeading")}</h2>
        <div className="decoded-card-list">
          {checklists.map((item) => (
            <details key={item.id} id={item.id}>
              <summary>
                {local(locale, item.title)}{" "}
                <ChevronDown size={16} aria-hidden />
              </summary>
              <ul className="checklist-list">
                {item.steps[locale].map((step, idx) => (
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
        <h2 id="debt-checks-heading">{t(locale, "debtChecksTitle")}</h2>

        {/* Each check is its own block; a result appears beside the form once run */}
        <div
          className="calc-block"
          role="group"
          aria-labelledby="cc-sim-heading"
        >
          <div className="calc-body">
            <div>
              <h3 id="cc-sim-heading">{t(locale, "ccSimTitle")}</h3>
              <form
                className="pair-form"
                action={base + "/resolve#cc-sim-heading"}
              >
                <label>
                  {t(locale, "ccSimBalance")}
                  <input
                    name="cc_bal"
                    inputMode="numeric"
                    defaultValue={String(ccBal)}
                  />
                </label>
                <label>
                  {t(locale, "ccSimRate")}
                  <select name="cc_rate" defaultValue={String(ccRate)}>
                    <option value="2">
                      {numberText(locale, 2, 1)}% ({numberText(locale, 24)}%
                      p.a.)
                    </option>
                    <option value="2.5">
                      {numberText(locale, 2.5, 1)}% ({numberText(locale, 30)}%
                      p.a.)
                    </option>
                    <option value="3">
                      {numberText(locale, 3, 1)}% ({numberText(locale, 36)}%
                      p.a.)
                    </option>
                  </select>
                </label>
                <label>
                  {t(locale, "ccSimMonths")}
                  <input
                    name="cc_months"
                    inputMode="numeric"
                    defaultValue={String(ccMonths)}
                  />
                </label>
                <button>{t(locale, "ccSimSubmit")}</button>
              </form>
            </div>

            {submitted("cc_bal", "cc_rate", "cc_months") && (
              <dl className="line-list">
                <div>
                  <dt>
                    {t(locale, "ccInterestLabel")} ·{" "}
                    {t(locale, "ccMinDueShort")} ({numberText(locale, 12)}{" "}
                    {t(locale, "monthsUnit")})
                  </dt>
                  <dd>
                    {amountText(locale, ccSim.minDueSnapshot.interestPaidNpr)}
                  </dd>
                </div>
                <div>
                  <dt>{t(locale, "ccEndingBalance")}</dt>
                  <dd>
                    {amountText(locale, ccSim.minDueSnapshot.endingBalanceNpr)}
                  </dd>
                </div>
                <div>
                  <dt>{t(locale, "ccMonthsToClear")}</dt>
                  <dd>
                    {ccSim.minDueSnapshot.monthsToClearFull === null
                      ? t(locale, "ccOver180Months")
                      : numberText(
                          locale,
                          ccSim.minDueSnapshot.monthsToClearFull,
                        ) +
                        " " +
                        t(locale, "monthsUnit")}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t(locale, "ccLifetimeInterest")} ·{" "}
                    {t(locale, "ccMinDueShort")}
                  </dt>
                  <dd>
                    {amountText(
                      locale,
                      ccSim.minDueSnapshot.lifetimeInterestNpr,
                    )}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t(locale, "ccMonthlyInstallment")} ·{" "}
                    {t(locale, "ccFixedShort")} ({numberText(locale, ccMonths)}{" "}
                    {t(locale, "monthsUnit")})
                  </dt>
                  <dd>
                    {amountText(locale, ccSim.fixedPayoff.monthlyPaymentNpr)}
                  </dd>
                </div>
                <div>
                  <dt>
                    {t(locale, "ccInterestLabel")} · {t(locale, "ccFixedShort")}
                  </dt>
                  <dd>
                    {amountText(locale, ccSim.fixedPayoff.interestPaidNpr)}
                  </dd>
                </div>
                {ccSim.interestSavedOverLifetimeNpr !== null && (
                  <div>
                    <dt>{t(locale, "ccInterestSaved")}</dt>
                    <dd>
                      {amountText(locale, ccSim.interestSavedOverLifetimeNpr)}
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
              <h3 id="loan-swap-heading">{t(locale, "loanSwapTitle")}</h3>
              <form
                className="pair-form"
                action={base + "/resolve#loan-swap-heading"}
              >
                <label>
                  {t(locale, "loanSwapPrincipal")}
                  <input
                    name="loan_amt"
                    inputMode="numeric"
                    defaultValue={String(loanAmt)}
                  />
                </label>
                <label>
                  {t(locale, "loanSwapOldRate")}
                  <input
                    name="loan_old"
                    inputMode="decimal"
                    defaultValue={String(loanOld)}
                  />
                </label>
                <label>
                  {t(locale, "loanSwapNewRate")}
                  <input
                    name="loan_new"
                    inputMode="decimal"
                    defaultValue={String(loanNew)}
                  />
                </label>
                <label>
                  {t(locale, "loanSwapYears")}
                  <input
                    name="loan_yrs"
                    inputMode="decimal"
                    defaultValue={String(loanYrs)}
                  />
                </label>
                <label>
                  {t(locale, "loanSwapMode")}
                  <select name="loan_mode" defaultValue={loanMode}>
                    <option value="swap">
                      {t(locale, "loanSwapModeSwap")}
                    </option>
                    <option value="prepay">
                      {t(locale, "loanSwapModePrepay")}
                    </option>
                    <option value="rate_change">
                      {t(locale, "loanSwapModeRateChange")}
                    </option>
                  </select>
                </label>
                <label>
                  {t(locale, "loanSwapOldAdmin")}
                  <select
                    name="loan_orig_admin"
                    defaultValue={String(loanOrigAdmin)}
                  >
                    <option value="0.5">{t(locale, "adminRateEv")}</option>
                    <option value="0.75">
                      {t(locale, "adminRateCommercial")}
                    </option>
                    <option value="1">{t(locale, "adminRateDev")}</option>
                  </select>
                </label>
                <label>
                  {t(locale, "loanSwapNewAdmin")}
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
                  {t(locale, "loanSwapFixed")}
                </label>
                <button>{t(locale, "loanSwapSubmit")}</button>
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
                  <dt>{t(locale, "loanSwapExitFee")}</dt>
                  <dd>
                    {swapCheck.nrbPrepaymentExempt
                      ? t(locale, "loanSwapExemptBadge")
                      : amountText(locale, swapCheck.exitPenaltyNpr) +
                        " (" +
                        numberText(locale, swapCheck.exitPenaltyPercent, 3) +
                        "%)"}
                  </dd>
                </div>
                <div>
                  <dt>{t(locale, "loanSwapAdminCost")}</dt>
                  <dd>{amountText(locale, swapCheck.newBankAdminFeeNpr)}</dd>
                </div>
                <div>
                  <dt>{t(locale, "loanSwapTotalCost")}</dt>
                  <dd>{amountText(locale, swapCheck.totalSwitchCostNpr)}</dd>
                </div>
                <div>
                  <dt>{t(locale, "loanSwapBreakEven")}</dt>
                  <dd>
                    {swapCheck.breakEvenMonths === null
                      ? t(
                          locale,
                          loanMode === "prepay"
                            ? "loanSwapPrepayNote"
                            : "loanSwapNoSaving",
                        )
                      : numberText(locale, swapCheck.breakEvenMonths) +
                        " " +
                        t(locale, "monthsUnit")}
                  </dd>
                </div>
                {swapCheck.breakEvenMonths !== null && (
                  <>
                    <div>
                      <dt>{t(locale, "loanSwapYearSave")}</dt>
                      <dd>
                        {amountText(
                          locale,
                          swapCheck.annualInterestDifferenceNpr,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>{t(locale, "loanSwapNetYear")}</dt>
                      <dd>{amountText(locale, swapCheck.netOneYearGainNpr)}</dd>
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
              <h3 id="loan-upfront-heading">{t(locale, "loanUpfrontTitle")}</h3>
              <form
                className="pair-form"
                action={base + "/resolve#loan-upfront-heading"}
              >
                <label>
                  {t(locale, "loanSwapPrincipal")}
                  <input
                    name="up_loan"
                    inputMode="numeric"
                    defaultValue={String(upLoan)}
                  />
                </label>
                <label>
                  {t(locale, "loanUpfrontCollateral")}
                  <input
                    name="up_collat"
                    inputMode="numeric"
                    defaultValue={String(upCollat)}
                  />
                </label>
                <label>
                  {t(locale, "loanUpfrontAdminPct")}
                  <select name="up_admin" defaultValue={String(upAdmin)}>
                    <option value="0.5">{t(locale, "adminRateEv")}</option>
                    <option value="0.75">
                      {t(locale, "adminRateCommercial")}
                    </option>
                    <option value="1">{t(locale, "adminRateDev")}</option>
                  </select>
                </label>
                <button>{t(locale, "loanUpfrontSubmit")}</button>
              </form>
            </div>

            {submitted("up_loan", "up_collat", "up_admin") && (
              <div className="calc-result">
                <dl className="line-list">
                  <div>
                    <dt>{t(locale, "loanUpfrontAdminFee")}</dt>
                    <dd>
                      {amountText(locale, upfrontEstimate.adminFeeNpr)} (
                      {numberText(locale, upfrontEstimate.adminFeePercent, 2)}%)
                    </dd>
                  </div>
                  <div>
                    <dt>{t(locale, "loanUpfrontValFee")}</dt>
                    <dd>
                      {amountText(locale, upfrontEstimate.adblValuationFeeNpr)}
                    </dd>
                  </div>
                  <div>
                    <dt>{t(locale, "loanUpfrontTotal")}</dt>
                    <dd>
                      {amountText(
                        locale,
                        upfrontEstimate.totalAdminPlusValuationNpr,
                      )}
                    </dd>
                  </div>
                </dl>
                <p className="editorial-meta">{t(locale, "loanUpfrontNote")}</p>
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
        <h2 id="gunaso-heading">{t(locale, "resolveGunasoHeading")}</h2>
        <ul className="checklist-list">
          <li>{t(locale, "gunasoStep1")}</li>
          <li>{t(locale, "gunasoStep2")}</li>
        </ul>
        <dl className="line-list" style={{ marginTop: 14 }}>
          <div>
            <dt>{t(locale, "officialSources")}</dt>
            <dd>
              <a href={nrbGunaso.portalUrl} rel="noreferrer">
                {nrbGunaso.portalUrl}
              </a>
            </dd>
          </div>
          <div>
            <dt>{local(locale, nrbGunaso.unit)}</dt>
            <dd>
              {nrbGunaso.email} · {nrbGunaso.phones.join(" · ")} ·{" "}
              {nrbGunaso.maxAttachment}
            </dd>
          </div>
        </dl>

        <h3 id="grievance-directory" style={{ marginTop: 18 }}>
          {t(locale, "grievanceDirHeading")}
        </h3>
        <Fold
          label={`${numberText(locale, bankGrievanceSources.length)} ${t(locale, "banksUnit")}`}
        >
          <p className="editorial-meta" style={{ marginBottom: 10 }}>
            {t(locale, "grievanceDirIntro")}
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
                    {t(locale, "grievanceOfficerLink")}{" "}
                  </a>
                  {entry.secondaryUrl && (
                    <>
                      {" · "}
                      <a href={entry.secondaryUrl} rel="noreferrer">
                        {t(locale, "disputePortalLink")}{" "}
                      </a>
                    </>
                  )}
                  {" · "}
                  <span className="editorial-meta">
                    {local(locale, entry.checkedAt)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </Fold>
      </section>

      <RuleList
        id="fd-premature"
        title={t(locale, "fdPrematureTitle")}
        intro={t(locale, "fdPrematureIntro")}
        rules={fdPrematureRules}
        bankNames={bankNames}
        locale={locale}
      />
      <RuleList
        id="inward-remit"
        title={t(locale, "inwardRemitTitle")}
        intro={t(locale, "inwardRemitIntro")}
        rules={inwardRemittanceRules}
        bankNames={bankNames}
        locale={locale}
      />
      <RuleList
        id="cheque-account"
        title={t(locale, "chequeAccountTitle")}
        intro={t(locale, "chequeAccountIntro")}
        rules={chequeAndAccountRules}
        bankNames={bankNames}
        locale={locale}
      />
      <RuleList
        id="credit-card-catches"
        title={t(locale, "creditCardCatchTitle")}
        intro={t(locale, "creditCardCatchIntro")}
        rules={creditCardCatchRules}
        bankNames={bankNames}
        locale={locale}
      />
      <RuleList
        id="loan-catches"
        title={t(locale, "loanAndValTitle")}
        intro={t(locale, "loanAndValIntro")}
        rules={loanAndValuationRules}
        bankNames={bankNames}
        locale={locale}
      />
    </Editorial>
  );
}
