import { methodology } from "../domain/methodology";
import type { Copy, Product } from "../domain/model";

export type Locale = "en" | "ne";
export const isLocale = (input: string): input is Locale =>
  input === "en" || input === "ne";
export const intlLocale = (locale: Locale) =>
  locale === "ne" ? "ne-NP-u-nu-deva" : "en-IN";
const words = {
  allAccounts: ["All accounts", "सबै खाता"],
  balanceFilters: [
    "Filter by minimum balance",
    "न्यूनतम मौज्दातअनुसार छान्नुहोस्",
  ],
  emptyBalanceGroup: [
    "No account in this group for your balance.",
    "तपाईंको मौज्दातका लागि यस समूहमा कुनै खाता छैन।",
  ],
  compareWithBank: ["Compare with", "यो बैंकसँग तुलना गर्नुहोस्"],
  compareSavings: [
    "Compare two savings accounts",
    "दुई बचत खाताको तुलना गर्नुहोस्",
  ],
  fdMarket: ["One-year deposit coverage", "एक वर्षको मुद्दती निक्षेपको विवरण"],
  termUnconfirmed: [
    "One-year terms unconfirmed",
    "एक वर्षको सर्त पुष्टि हुन बाँकी",
  ],
  noticeUnavailable: [
    "Dated notice unavailable",
    "मिति खुलेको सूचना उपलब्ध भएन",
  ],
  rbbBoundary: [
    "The published bands overlap at exactly one year and quote different rates. This comparison awaits clarification.",
    "प्रकाशित दुई अवधि ठीक एक वर्षमा जुध्छन् र ब्याजदर फरक छन्। बैंकको स्पष्टीकरण आउन बाँकी छ।",
  ],
  fdMarketIntro: [
    "Select a group to see the latest check for each bank. Each check covers an ordinary individual NPR deposit for exactly 12 months.",
    "प्रत्येक बैंकको पछिल्लो जाँच हेर्न समूह छान्नुहोस्। जाँचले ठीक १२ महिनाको व्यक्तिगत साधारण रुपैयाँ मुद्दती निक्षेप समेट्छ।",
  ],
  otherBankTerms: ["Other published terms", "अन्य प्रकाशित सर्तहरू"],
  balanceGoal: [
    "Find accounts for my balance",
    "मेरो मौज्दातअनुसार खाता खोज्नुहोस्",
  ],
  myBalance: [
    "Planned balance in NPR (optional)",
    "राख्ने मौज्दात, रुपैयाँमा (ऐच्छिक)",
  ],
  balanceFits: ["Meets the listed minimum", "न्यूनतम मौज्दात पुग्छ"],
  balanceShort: ["Below the listed minimum", "न्यूनतम मौज्दात पुग्दैन"],
  balanceUnknown: ["Minimum unconfirmed", "न्यूनतम मौज्दात पुष्टि हुन बाँकी"],
  balanceStatus: ["Your balance", "तपाईंको मौज्दात"],
  balanceInvalid: [
    "Enter zero or a positive NPR amount with up to two decimal places.",
    "शून्य वा धनात्मक रकम लेख्नुहोस्। दशमलवपछि दुई अङ्कसम्म राख्न सकिन्छ।",
  ],
  bankProductCoverage: ["Product coverage", "सेवाको विवरण उपलब्धता"],
  oneYearDeposit: [
    "Individual 12-month fixed deposit",
    "व्यक्तिगत १२ महिने मुद्दती निक्षेप",
  ],
  termsPending: [
    "Details pending · check bank",
    "विवरण पुष्टि हुन बाँकी · बैंकमा हेर्नुहोस्",
  ],
  pendingReview: [
    "Notice captured · awaiting review",
    "सूचना संकलित · समीक्षा बाँकी",
  ],
  everydayTools: ["Everyday banking", "दैनिक बैंकिङ"],
  usageCost: ["Estimate everyday fees", "दैनिक बैंकिङ शुल्कको अनुमान"],
  usageScope: [
    "Estimate a year of cash withdrawals at other banks’ ATMs in Nepal, with optional mobile banking renewal for one existing account. The subtotal covers only these selected charges.",
    "नेपालमा अन्य बैंकका एटीएमबाट वर्षभरि नगद झिक्दाको शुल्क हेर्नुहोस्। चाहनुहुन्छ भने एउटा चालु खाताको मोबाइल बैंकिङ नवीकरण पनि जोड्नुहोस्। जम्मामा छानिएका शुल्क मात्र समावेश हुन्छन्।",
  ],
  domesticWithdrawals: [
    "Withdrawals in one year (0–365)",
    "एक वर्षमा नगद झिक्ने पटक (०–३६५)",
  ],
  includeRenewal: [
    "Include annual mobile banking renewal",
    "मोबाइल बैंकिङको वार्षिक नवीकरण जोड्नुहोस्",
  ],
  calculateCost: ["Calculate fees", "शुल्क गणना गर्नुहोस्"],
  costBanks: [
    "Banks with relevant fee details",
    "सम्बन्धित शुल्क विवरण भएका बैंक",
  ],
  selectedCosts: [
    "Annual fees for your selections",
    "तपाईंले छानेका सेवाको वार्षिक शुल्क",
  ],
  costTotal: ["Subtotal", "जम्मा"],
  costIncomplete: ["Incomplete", "अपूरो"],
  withdrawalError: [
    "Enter a whole number from 0 to 365.",
    "० देखि ३६५ सम्मको पूर्ण सङ्ख्या लेख्नुहोस्।",
  ],
  savingsAccounts: ["Savings accounts", "बचत खाता"],
  savingsGoal: [
    "Compare published annual rates and minimum balances for named NPR accounts.",
    "रुपैयाँका बचत खाताको प्रकाशित वार्षिक ब्याजदर र न्यूनतम मौज्दात तुलना गर्नुहोस्।",
  ],
  savingsStart: [
    "Choose a bank if you already have one in mind, or enter a planned balance to narrow the accounts before seeing bank names.",
    "पहिले नै कुनै बैंक सोच्नुभएको छ भने छान्नुहोस्, वा बैंकका नाम हेर्नुअघि खाता साँघुरो बनाउन योजना गरेको मौज्दात लेख्नुहोस्।",
  ],
  balanceFilterIntro: [
    "Choose what you want to check. No does not rank accounts for you.",
    "तपाईंले जाँच्न चाहेको कुरा छान्नुहोस्। No ले तपाईंका लागि खाताको श्रेणीकरण गर्दैन।",
  ],
  balanceFilterPrompt: [
    "Choose one group above to see only those accounts.",
    "ती खातामात्र हेर्न माथिको एउटा समूह छान्नुहोस्।",
  ],
  savingsCoverage: [
    "Banks with a captured notice in this edition",
    "यस संस्करणमा सूचना संकलन भएका बैंक",
  ],
  availableAccounts: [
    "All accounts with a captured notice",
    "सूचना संकलन भएका सबै खाता",
  ],
  showAccounts: ["Show accounts", "खाता देखाउनुहोस्"],
  savingsChecked: ["Sources checked", "स्रोत जाँचिएको मिति"],
  accountTerms: ["Published savings terms", "प्रकाशित बचत सर्तहरू"],
  yearlyRate: ["Annual interest", "वार्षिक ब्याजदर"],
  savingsMinimum: ["Minimum balance", "न्यूनतम मौज्दात"],
  belowMinimumFee: ["Fee below minimum", "न्यूनतम मौज्दातभन्दा कम हुँदा शुल्क"],
  rateNotice: ["Bank notice", "बैंकको सूचना"],
  noSavingsReading: [
    "Savings terms await verification.",
    "बचत खाताका सर्तको पुष्टि बाँकी छ।",
  ],
  openingDocs: ["Opening this account", "यो खाता खोल्न"],
  nepalOpening: [
    "Bring your National ID, another accepted ID and recent passport-size photos. The bank also lists additional KYC evidence and a nominee declaration with the nominee’s ID and photo.",
    "राष्ट्रिय परिचयपत्र, अर्को मान्य परिचयपत्र र हालसालैका पासपोर्ट साइजका फोटो चाहिन्छ। बैंकले थप ग्राहक पहिचान प्रमाण र इच्छाइएको व्यक्तिको परिचयपत्र तथा फोटोसहितको घोषणा पनि मागेको छ।",
  ],
  accountRequirements: [
    "Bank’s account-opening checklist",
    "बैंकको खाता खोल्ने कागजात सूची",
  ],
  availableBreakdowns: [
    "Which banks have fee details?",
    "कुन बैंकका शुल्क विवरण उपलब्ध छन्?",
  ],
  coverageBreakdownIntro: [
    "Choose a bank below to start a comparison. Each product lists the edition used for its fee details.",
    "तुलना सुरु गर्न तल बैंक छान्नुहोस्। प्रत्येक सेवाको शुल्क कुन सूचीबाट लिइएको हो भन्ने पनि देखाइएको छ।",
  ],
  copyComparison: ["Copy comparison link", "तुलनाको लिङ्क कपी गर्नुहोस्"],
  linkCopied: ["Link copied", "लिङ्क कपी भयो"],
  copyManually: ["Select and copy this link", "यो लिङ्क छानेर कपी गर्नुहोस्"],
  filterFeeRows: ["Filter fee categories", "शुल्कका प्रकार छान्नुहोस्"],
  allFeeRows: ["All fees", "सबै शुल्क"],
  bothFeeRows: ["Listed by both banks", "दुवै बैंकको विवरण छ"],
  gapFeeRows: ["Missing details", "विवरण अपूरो छ"],
  noSharedFeeRows: [
    "No fee category here has published figures for both banks.",
    "यी शुल्कमध्ये कुनैमा पनि दुवै बैंकका प्रकाशित रकम उपलब्ध छैनन्।",
  ],
  noGapFeeRows: [
    "Both banks have published figures in every fee category shown.",
    "यहाँका सबै शुल्कका प्रकारमा दुवै बैंकका प्रकाशित रकम उपलब्ध छन्।",
  ],
  focusProduct: ["What do you want to compare?", "के तुलना गर्न चाहनुहुन्छ?"],
  withCoverage: ["Banks with comparison data", "तुलना विवरण भएका बैंक"],
  trackedNotices: [
    "Banks with tracked rate notices",
    "ब्याजदर सूचना अनुगमन गरिएका बैंक",
  ],
  otherBanks: ["Other listed banks", "सूचीका अन्य बैंक"],
  allProducts: ["All covered products", "समेटिएका सबै सेवा"],
  officialSources: ["Official bank sources", "बैंकका आधिकारिक स्रोत"],
  branchFinder: ["Find a bank branch", "बैंकको शाखा खोज्नुहोस्"],
  branchScope: [
    "Search branch names and codes listed for NCHL-IPS payments. Check opening hours and available services with the bank.",
    "NCHL-IPS भुक्तानी सूचीमा भएका शाखाको नाम र कोड खोज्नुहोस्। खुल्ने समय र उपलब्ध सेवा बैंकसँग पुष्टि गर्नुहोस्।",
  ],
  branchEdition: ["NCHL list · 12 January 2026", "NCHL सूची · १२ जनवरी २०२६"],
  anyBank: ["All banks", "सबै बैंक"],
  branchSearch: [
    "Bank, branch name (English) or code",
    "बैंक, शाखाको नाम (अङ्ग्रेजीमा) वा कोड",
  ],
  findBranches: ["Search branches", "शाखा खोज्नुहोस्"],
  branchResults: ["Matching branches", "खोजसँग मिल्ने शाखा"],
  bankBranches: ["Bank’s branch directory", "बैंकको शाखा सूची"],
  nrbBranches: ["NRB branch directory", "राष्ट्र बैंकको शाखा सूची"],
  ipsBranches: ["NCHL-IPS branch records", "NCHL-IPS शाखा विवरण"],
  branchName: ["Branch", "शाखा"],
  branchCode: ["Branch code", "शाखा कोड"],
  ipsBankCode: ["Bank code", "बैंक कोड"],
  noBranchRows: [
    "No matching entry in this edition. Try another search or check the official directory.",
    "यस संस्करणमा मिल्ने विवरण भेटिएन। अर्को नामले खोज्नुहोस् वा आधिकारिक सूची हेर्नुहोस्।",
  ],
  resultPages: ["Results pages", "नतिजाका पृष्ठ"],
  previousPage: ["Previous", "अघिल्लो"],
  nextPage: ["Next", "अर्को"],
  operationDate: ["Operation date", "सञ्चालन मिति"],
  jointOperationDate: [
    "Joint operation after merger or acquisition",
    "गाभिएपछि वा प्राप्तिपछि संयुक्त सञ्चालन",
  ],
  paidUp: ["Paid-up capital (NPR crore)", "चुक्ता पुँजी (रु करोड)"],
  allBanks: ["Bank directory", "बैंक सूची"],
  headOffice: ["Head office", "प्रधान कार्यालय"],
  workingArea: ["Licensed service area", "इजाजतप्राप्त कार्यक्षेत्र"],
  registryEdition: ["As of mid-October 2026", "२०८३ असोज मसान्तसम्म"],
  officialSchedule: [
    "Bank’s published fee schedule",
    "बैंकले प्रकाशित गरेको शुल्क सूची",
  ],
  directoryIntro: [
    "Browse Nepal’s commercial and development banks by licence class.",
    "इजाजतको वर्गअनुसार नेपालका वाणिज्य र विकास बैंकहरू हेर्नुहोस्।",
  ],
  pairIntro: [
    "Choose two banks to compare their service areas and published product charges.",
    "कार्यक्षेत्र र प्रकाशित सेवा शुल्क तुलना गर्न दुई बैंक छान्नुहोस्।",
  ],
  firstBank: ["First bank", "पहिलो बैंक"],
  secondBank: ["Second bank", "दोस्रो बैंक"],
  differentBanks: ["Choose two different banks.", "दुई फरक बैंक छान्नुहोस्।"],
  depositGoal: [
    "Find a rate for your deposit term",
    "आफ्नो अवधिअनुसार ब्याजदर खोज्नुहोस्",
  ],
  cardGoal: [
    "Compare the cost to issue or reload a card",
    "कार्ड जारी गर्दा वा रकम थप्दा लाग्ने शुल्क हेर्नुहोस्",
  ],
  mobileGoal: [
    "Check registration, renewal and PIN reset fees",
    "दर्ता, नवीकरण र पिन रिसेट शुल्क हेर्नुहोस्",
  ],
  feeContext: [
    "Amounts come from the linked editions. Check the applicable product and billing period.",
    "रकम सम्बन्धित शुल्क सूचीको संस्करणबाट लिइएको हो। लागू हुने सेवा र शुल्क अवधि हेर्नुहोस्।",
  ],
  publisherRates: ["Bank’s interest notices", "बैंकका ब्याजदर सूचना"],
  publisherDeposits: ["Bank’s deposit products", "बैंकका निक्षेप योजना"],
  publisherSite: ["Visit the bank website", "बैंकको वेबसाइट हेर्नुहोस्"],
  bestFor: ["Best by use", "प्रयोजनअनुसार छनोट"],
  bestForIntro: [
    "Find the highest reviewed deposit rate or the lowest reviewed card fee for a specific use. Banks with equal figures share first place.",
    "आफ्नो प्रयोजनअनुसार समीक्षा भएको उच्चतम निक्षेप ब्याजदर वा न्यूनतम कार्ड शुल्क हेर्नुहोस्। समान दर वा शुल्क भएका बैंकले संयुक्त पहिलो स्थान पाउँछन्।",
  ],
  noRankedGoals: [
    "Rankings are awaiting approved offers. You can still compare published notices and fee schedules below.",
    "वरीयताका लागि प्रस्ताव स्वीकृत हुन बाँकी छ। तल प्रकाशित ब्याजदर र शुल्क सूची तुलना गर्न सक्नुहुन्छ।",
  ],
  oneYearMaturity: [
    "Save for a year and collect interest at maturity",
    "एक वर्ष बचत गरेर अन्त्यमा ब्याज लिने",
  ],
  oneYearQuarterly: [
    "Save for a year and receive interest quarterly",
    "एक वर्ष बचत गरेर हरेक तीन महिनामा ब्याज लिने",
  ],
  openVirtual: ["Get a virtual dollar card", "भर्चुअल डलर कार्ड लिने"],
  reloadVirtualApp: [
    "Reload a virtual card through the app",
    "एपबाट भर्चुअल कार्डमा रकम थप्ने",
  ],
  reloadVirtualBranch: [
    "Reload a virtual card at a branch",
    "शाखाबाट भर्चुअल कार्डमा रकम थप्ने",
  ],
  bankFeesTitle: ["Bank fees", "बैंक शुल्क"],
  homeTitle: ["Bank rates and fees in Nepal", "नेपालका बैंकको ब्याजदर र शुल्क"],
  fdTitle: [
    "Fixed deposit comparison in Nepal",
    "नेपालका मुद्दती निक्षेपको तुलना",
  ],
  fdDescription: [
    "Compare advertised annual rates by deposit term and interest payout schedule.",
    "निक्षेप अवधि र ब्याज भुक्तानी तालिकाअनुसार प्रकाशित वार्षिक ब्याजदर तुलना गर्नुहोस्।",
  ],
  cardFeeTitle: [
    "Dollar card fee comparison in Nepal",
    "नेपालका डलर कार्डको शुल्क तुलना",
  ],
  coverageDescription: [
    "See which products and sources are covered and the status of reviewed offers.",
    "समेटिएका सेवा, स्रोत र समीक्षा भएका प्रस्तावको अवस्था हेर्नुहोस्।",
  ],
  methodDescription: [
    "How we verify rates, compare fees and handle tied offers.",
    "हामी ब्याजदर कसरी पुष्टि गर्छौँ र बराबरीका प्रस्ताव तथा शुल्कको तुलना कसरी गर्छौँ भन्ने जान्नुहोस्।",
  ],
  reviewTitle: ["Source review walkthrough", "स्रोत समीक्षा अभ्यास"],
  reviewDescription: [
    "Follow a fictional bank notice through review and publication.",
    "एउटा काल्पनिक बैंक सूचनाको समीक्षा र प्रकाशन प्रक्रिया हेर्नुहोस्।",
  ],
  sourceDescription: [
    "View the cited passage, publication details and verification date.",
    "उद्धृत अंश, प्रकाशन विवरण र पुष्टि गरिएको मिति हेर्नुहोस्।",
  ],

  compareMobileFees: ["Compare fees", "शुल्क तुलना गर्नुहोस्"],
  mobileSignupFee: ["Sign-up", "दर्ता"],
  mobileAnnualFee: ["Annual", "वार्षिक"],
  mobileFeeBank: ["Bank", "बैंक"],
  feePerAccount: ["per account", "प्रति खाता"],
  comparePinReset: [
    "Compare PIN reset fees",
    "पिन रिसेट शुल्क तुलना गर्नुहोस्",
  ],
  pinResetChannelUnknown: [
    "Method unspecified",
    "रिसेट गर्ने तरिका खुलाइएको छैन",
  ],
  mobileFeeUnknown: ["Unconfirmed", "पुष्टि भएको छैन"],
  mobileBankingFees: ["Mobile banking fees", "मोबाइल बैंकिङ शुल्क"],

  compareCardCharges: ["Compare charges", "शुल्क तुलना गर्नुहोस्"],
  reload: ["Reload", "रकम थप्दा"],
  payment: ["Payment", "भुक्तानी"],
  cardRenewal: ["Renewal", "नवीकरण"],
  counter: ["Counter only", "काउन्टरमा मात्र"],
  firstLoad: ["Includes the first load", "पहिलो पटक रकम थप्दा पनि"],
  crossBorder: ["Cross-border transactions", "सीमापार कारोबार"],
  virtualReplacement: [
    "Virtual · renewal or replacement",
    "भर्चुअल · नवीकरण वा प्रतिस्थापन",
  ],
  physicalReplacement: [
    "Physical · renewal or replacement",
    "भौतिक · नवीकरण वा प्रतिस्थापन",
  ],
  renewalTiming: [
    "A renewal fee applies when the card is renewed. Check the bank’s validity and terms below.",
    "कार्ड नवीकरण गर्दा नवीकरण शुल्क लाग्छ। बैंकको मान्य अवधि र सर्तहरू तल हेर्नुहोस्।",
  ],
  decodedCardFees: ["Dollar card fees by bank", "बैंकअनुसार डलर कार्ड शुल्क"],
  feeMinimum: ["Minimum", "न्यूनतम"],

  publishedRates: ["Published annual rates", "प्रकाशित वार्षिक ब्याजदर"],
  publishedRatesScope: [
    "The notices give the rate for this term. Check the payout schedule and early withdrawal terms with the bank.",
    "सूचनामा यो अवधिको दर दिइएको छ। भुक्तानी तालिका र समयअघि रकम निकाल्ने सर्त बैंकसँग बुझ्नुहोस्।",
  ],

  exploreFeatures: ["Explore by feature", "सुविधाअनुसार हेर्नुहोस्"],
  dollarCardFees: ["Dollar card fees", "डलर कार्डको शुल्क"],

  decodeTariff: ["Rates & fees", "ब्याज र शुल्क"],
  tariffUnavailable: [
    "A plain-language tariff for this bank is still being prepared.",
    "यस बैंकको शुल्क सूचीको सरल व्याख्या तयार हुन बाँकी छ।",
  ],

  bankingChoices: ["What are you looking for?", "के खोज्दै हुनुहुन्छ?"],
  intentCompare: ["Compare banks", "बैंक तुलना"],
  intentExisting: ["Use my bank", "आफ्नो बैंक"],
  intentFeature: ["Find a feature", "सुविधा खोज्नुहोस्"],
  searchBanks: ["Bank name or acronym", "बैंकको नाम वा छोटकरी नाम"],
  bankSearchAction: ["Find bank", "बैंक खोज्नुहोस्"],
  homeIntro: [
    "The No Series is an independent guide to fixed deposits, dollar cards and mobile banking in Nepal.",
    "द नो सिरिज नेपालका मुद्दती निक्षेप, डलर कार्ड र मोबाइल बैंकिङबारे स्वतन्त्र जानकारी दिने गाइड हो।",
  ],
  searchHint: [
    "Choose a bank to see its available fee breakdowns.",
    "उपलब्ध शुल्क विवरण हेर्न बैंक छान्नुहोस्।",
  ],
  searchExample: ["Try NMB or Nabil", "जस्तै एनएमबी वा नबिल"],
  independence: [
    "The No Series is independent of the banks it compares.",
    "द नो सिरिजले स्वतन्त्र रूपमा बैंकहरूको तुलना गर्छ।",
  ],
  rankedRateAge: [
    `Only rates verified within the past ${numberText("en", methodology.rateMaxDays)} days qualify for a ranked pick.`,
    `पछिल्ला ${numberText("ne", methodology.rateMaxDays)} दिनभित्र पुष्टि भएका ब्याजदर मात्र वरीयतामा पर्छन्।`,
  ],
  methodMobile: ["Mobile banking fees", "मोबाइल बैंकिङ शुल्क"],
  methodMobileText: [
    "We show sign-up, annual and PIN reset charges separately. Each breakdown names the bank’s fee schedule. An unconfirmed fee stays marked as such, even when another bank lists the same service as free.",
    "दर्ता, वार्षिक सेवा र पिन रिसेटको शुल्क छुट्टाछुट्टै देखाउँछौँ। प्रत्येक विवरणमा बैंकको शुल्क सूचीको स्रोत दिइएको छ। अर्को बैंकले त्यही सेवा निःशुल्क दिए पनि पुष्टि हुन बाँकी शुल्कलाई शून्य मान्दैनौँ।",
  ],
  verifySource: ["Check the source", "स्रोत जाँच्छौँ"],
  matchChoice: ["Match your choices", "छनोटसँग मिलाउँछौँ"],
  orderPicks: [
    "Rank matching offers. Equal values share a place",
    "मिल्ने प्रस्ताव क्रमबद्ध गर्छौँ। बराबर भए एउटै स्थान दिन्छौँ",
  ],
  noBanksFound: [
    "No matching bank. Try its full name or acronym.",
    "बैंक भेटिएन। पूरा वा छोटकरी नाम खोज्नुहोस्।",
  ],
  registry: ["Nepal Rastra Bank register", "नेपाल राष्ट्र बैंकको सूची"],
  commercialBank: ["Commercial bank", "वाणिज्य बैंक"],
  developmentBank: ["Development bank", "विकास बैंक"],
  directoryOnly: [
    "Listed in the register. Product sources are yet to be added.",
    "राष्ट्र बैंकको सूचीमा छ। उत्पादनका स्रोत थप्न बाँकी छ।",
  ],
  chooseBank: ["Choose your bank", "आफ्नो बैंक छान्नुहोस्"],
  bankRates: ["Check deposit rates", "निक्षेपका ब्याजदर हेर्नुहोस्"],
  cardTerms: ["Official dollar card terms", "डलर कार्डका आधिकारिक सर्तहरू"],
  cardFees: ["Check dollar card fees", "डलर कार्ड शुल्क हेर्नुहोस्"],
  quarterlyInterest: ["Quarterly interest", "त्रैमासिक ब्याज"],
  virtualCardFeature: ["Virtual dollar card", "भर्चुअल डलर कार्ड"],
  nmbPublishedFees: [
    "Bank FAQ lists NPR 500 to issue and NPR 500 per reload.",
    "बैंकको प्रश्नोत्तरमा जारी गर्न रु ५०० र हरेक पटक रकम थप्न रु ५०० उल्लेख छ।",
  ],
  nmbTariff: ["NMB tariff archive", "एनएमबीको शुल्क सूची"],
  officialCardSources: [
    "Bank fee schedules and card terms",
    "बैंकका शुल्क र कार्डका सर्तहरू",
  ],
  guideOptions: ["Options", "विकल्पहरू"],

  bankNotices: ["Published bank notices", "बैंकका प्रकाशित सूचनाहरू"],
  noticeScope: [
    "Advertised annual rates in official notices for personal NPR deposits. Payout and withdrawal terms still need separate confirmation.",
    "व्यक्तिगत नेपाली रुपैयाँ निक्षेपका लागि आधिकारिक सूचनामा प्रकाशित वार्षिक ब्याजदर। भुक्तानी र रकम निकाल्ने सर्त छुट्टै पुष्टि गर्नुपर्छ।",
  ],
  noBankNotices: [
    "Current notices are unavailable. Check back later.",
    "हालका सूचना उपलब्ध छैनन्। पछि फेरि हेर्नुहोस्।",
  ],

  methodEditorialDeposit: ["Fixed deposit picks", "मुद्दती निक्षेपका विकल्प"],
  methodEditorialDepositText: [
    "We order verified advertised annual rates for the selected term and payout schedule. Each option lists its eligible deposit range.",
    "छानिएको अवधि र भुक्तानी तालिकाका लागि पुष्टि भएका प्रकाशित वार्षिक ब्याजदर क्रमबद्ध गर्छौँ। हरेक विकल्पमा योग्य निक्षेप रकमको दायरा देखाइन्छ।",
  ],
  methodEditorialCard: ["Dollar card picks", "डलर कार्डका विकल्प"],
  methodEditorialCardText: [
    "We order the selected flat NPR fee for the same card type. Other fees and amount-dependent charges can affect the cost of using the card.",
    "उही प्रकारका कार्डका लागि छानिएको निश्चित नेपाली रुपैयाँको शुल्क क्रमबद्ध गर्छौँ। अन्य शुल्क र रकमअनुसार लाग्ने शुल्कले कार्ड चलाउने खर्च बदल्न सक्छ।",
  ],

  beforeChoose: ["Know before you choose.", "छान्नुअघि थाहा पाउनुहोस्।"],
  pickCategory: ["What are you looking into?", "केबारे बुझ्न चाहनुहुन्छ?"],
  categories: ["Categories", "विषयहरू"],
  depositCatchLead: [
    "Withdrawing early can reduce the interest you receive.",
    "समयअघि रकम निकाल्दा पाउने ब्याज घट्न सक्छ।",
  ],
  cardCatchLead: [
    "A low issuance fee can hide costly reloads. App and branch fees can differ.",
    "कार्ड जारी गर्ने शुल्क कम भए पनि रकम थप्न महँगो पर्न सक्छ। एप र शाखाको शुल्क फरक हुन सक्छ।",
  ],
  choosePriority: ["What matters to you?", "तपाईंलाई कुन कुरा महत्त्वपूर्ण छ?"],
  changePriority: ["Change your choice", "आफ्नो छनोट बदल्नुहोस्"],
  chooseFee: ["Fee to compare", "तुलना गर्ने शुल्क"],
  appFee: ["App reload fee", "एपबाट रकम थप्ने शुल्क"],
  branchFee: ["Branch reload fee", "शाखाबाट रकम थप्ने शुल्क"],
  cardFormat: ["Card type", "कार्डको प्रकार"],
  compareDeposits: [
    "Compare deposit rates",
    "निक्षेपका ब्याजदर तुलना गर्नुहोस्",
  ],
  compareCardFees: ["Compare card fees", "कार्ड शुल्क तुलना गर्नुहोस्"],
  highestRate: ["Highest advertised rate", "सबैभन्दा उच्च प्रकाशित ब्याजदर"],
  lowestFee: ["Lowest verified fee", "सबैभन्दा कम पुष्टि भएको शुल्क"],
  noVerifiedPicks: [
    "We haven’t verified an option for this choice yet.",
    "यो छनोटका लागि कुनै विकल्प अझै पुष्टि भएको छैन।",
  ],
  unavailablePicks: [
    "We couldn’t load the options. Try refreshing this page.",
    "विकल्पहरू लोड गर्न सकिएन। पृष्ठ फेरि खोल्नुहोस्।",
  ],
  yourOptions: ["Options for your choice", "तपाईंको छनोटका विकल्पहरू"],
  otherOptions: ["Other verified options", "अन्य पुष्टि भएका विकल्पहरू"],
  otherSources: ["Other terms and sources", "अन्य सर्त र स्रोतहरू"],
  viewEvidence: ["See sources", "स्रोत हेर्नुहोस्"],
  depositFrom: ["Deposit from", "निक्षेप कम्तीमा"],
  depositAbove: ["Deposit above", "निक्षेप यो रकमभन्दा बढी"],
  depositUpTo: ["Up to", "बढीमा"],
  depositUnder: ["Under", "यो रकमभन्दा कम"],
  accountNeeded: ["Requires an account at the bank.", "बैंकमा खाता आवश्यक छ।"],

  series: ["THE NO SERIES", "द नो सिरिज"],
  money: ["Money", "पैसा"],
  skip: ["Skip to content", "मुख्य सामग्रीमा जानुहोस्"],
  home: ["Home", "गृहपृष्ठ"],
  methodology: ["Methodology", "गणना विधि"],
  coverage: ["Coverage", "उपलब्ध विवरण"],
  menu: ["Menu", "मेनु"],
  fixed: ["Fixed deposits", "मुद्दती निक्षेप"],
  cards: ["Dollar cards", "डलर कार्ड"],
  fixedTitle: [
    "Compare fixed deposits in Nepal.",
    "नेपालका मुद्दती निक्षेप तुलना गर्नुहोस्।",
  ],
  fixedIntro: [
    "See estimated interest and check the terms before you deposit.",
    "रकम राख्नुअघि अनुमानित ब्याज र लागू हुने सर्तहरू हेर्नुहोस्।",
  ],
  fixedAction: ["Compare fixed deposits", "मुद्दती निक्षेप तुलना गर्नुहोस्"],
  cardTitle: [
    "Compare dollar cards in Nepal.",
    "नेपालका डलर कार्ड तुलना गर्नुहोस्।",
  ],
  cardIntro: [
    "Check what a dollar card could cost based on how you top it up and how long you keep it.",
    "रकम थप्ने तरिका र प्रयोग अवधिअनुसार डलर कार्डको अनुमानित खर्च हेर्नुहोस्।",
  ],
  cardAction: ["Compare dollar cards", "डलर कार्ड तुलना गर्नुहोस्"],
  independent: ["Independent banking comparison", "स्वतन्त्र बैंकिङ तुलना"],
  choose: ["What do you want to compare?", "के तुलना गर्न चाहनुहुन्छ?"],
  fixedShort: [
    "Interest, payment timing and early withdrawal.",
    "ब्याज, भुक्तानीको समय र समयअघिको निकासी।",
  ],
  cardShort: [
    "Issuance, annual charges and top-up fees.",
    "कार्ड जारी गर्ने, वार्षिक र रकम थप्ने शुल्क।",
  ],
  certificate: ["Fixed deposit", "मुद्दती निक्षेप"],
  comparisonGuide: ["Calculation guide", "गणना मार्गदर्शिका"],
  deposit: ["Deposit amount", "निक्षेप रकम"],
  interest: ["Interest payments", "ब्याज भुक्तानी"],
  maturityPayment: ["Maturity payment", "अवधि सकिँदा पाउने रकम"],
  depositsWhat: ["What you put in", "सुरुमा राख्ने रकम"],
  interestWhat: ["What you earn", "पाउने ब्याज"],
  maturityWhat: ["What you receive at the end", "अन्त्यमा पाउने रकम"],
  issuance: ["Issuance", "कार्ड जारी शुल्क"],
  renewal: ["Annual charge", "वार्षिक शुल्क"],
  topUp: ["Top-up fees", "रकम थप्ने शुल्क"],
  issueWhat: ["What you pay to start", "सुरुमा तिर्ने रकम"],
  renewalWhat: ["What repeats each year", "हरेक वर्ष लाग्ने शुल्क"],
  topUpWhat: ["What each reload costs", "हरेक पटक रकम थप्दा लाग्ने शुल्क"],
  catch: ["The Catch", "ध्यान दिनुपर्ने सर्त"],
  catchHero: [
    "Check what changes if you withdraw early.",
    "समयअघि निकाल्दा के बदलिन्छ हेर्नुहोस्।",
  ],
  cardCatch: [
    "Check whether app and branch reloads cost different amounts.",
    "एप र शाखाबाट रकम थप्दा शुल्क फरक पर्छ कि हेर्नुहोस्।",
  ],
  trust: [
    "Explore our sources and coverage.",
    "हाम्रा स्रोत र उपलब्ध विवरण हेर्नुहोस्।",
  ],
  back: ["Back", "पछाडि"],
  setup: ["Your scenario", "तपाईंको विवरण"],
  outcome: ["Comparison", "तुलना"],
  fdSetup: ["Set up your deposit.", "निक्षेपको विवरण छान्नुहोस्।"],
  cardSetup: ["How will you use the card?", "कार्ड कसरी प्रयोग गर्नुहुन्छ?"],
  setupIntro: [
    "Enter the terms you want to compare.",
    "तुलना गर्न चाहेका सर्तहरू छान्नुहोस्।",
  ],
  fdDetails: ["Deposit details", "निक्षेपको विवरण"],
  cardDetails: ["Card use", "कार्डको प्रयोग"],
  currency: ["Currency", "मुद्रा"],
  commonTerms: ["Common deposit terms", "प्रचलित निक्षेप अवधि"],
  term: ["Term in months", "अवधि (महिना)"],
  payout: ["Interest payout", "ब्याज भुक्तानी"],
  anyPayout: [
    "Any verified payout schedule",
    "जुनसुकै पुष्टि भएको भुक्तानी तालिका",
  ],
  maturity: ["At maturity", "अवधि सकिँदा"],
  quarterly: ["Every three months", "हरेक तीन महिनामा"],
  customer: ["Account holder", "खातावाला"],
  individual: ["Individual", "व्यक्तिगत"],
  institutional: ["Institutional", "संस्थागत"],
  assumptions: ["Date and assumptions", "मिति र गणनाका आधार"],
  asOf: ["Comparison date in Nepal (AD)", "नेपालको तुलना मिति (ईस्वी)"],
  depositAssumptions: [
    "We match the exact amount, term and payout schedule. Net interest depends on verified fees and tax.",
    "हामी ठ्याक्कै मिल्ने रकम, अवधि र भुक्तानी तालिका हेर्छौँ। खुद ब्याज पुष्टि भएका शुल्क र करमा निर्भर हुन्छ।",
  ],
  cardAssumptions: [
    "We use your selected reload channel. The estimate covers issuance, annual charges and reloads in NPR.",
    "तपाईंले छानेको माध्यमअनुसार गणना हुन्छ। अनुमानमा जारी शुल्क, वार्षिक शुल्क र रकम थप्ने शुल्क नेपाली रुपैयाँमा समावेश हुन्छ।",
  ],
  reset: ["Reset", "फेरि सुरु गर्नुहोस्"],
  seeResults: ["See comparison", "तुलना हेर्नुहोस्"],
  checking: ["Checking coverage…", "उपलब्ध विवरण जाँचिँदै छ…"],
  channel: ["How do you reload?", "रकम कसरी थप्नुहुन्छ?"],
  app: ["Mobile app", "मोबाइल एप"],
  branch: ["Bank branch", "बैंक शाखा"],
  form: ["Card format", "कार्डको प्रकार"],
  any: ["Any format", "जुनसुकै प्रकार"],
  virtual: ["Virtual", "भर्चुअल"],
  physical: ["Physical", "भौतिक"],
  account: [
    "Do you already have an account with the issuer?",
    "कार्ड जारी गर्ने संस्थामा तपाईंको खाता छ?",
  ],
  yes: ["Yes", "छ"],
  no: ["No", "छैन"],
  reloads: ["Reloads per year", "वर्षमा रकम थप्ने पटक"],
  years: ["Comparison period", "तुलना अवधि"],
  oneYear: ["1 year", "१ वर्ष"],
  twoYears: ["2 years", "२ वर्ष"],
  invalid: ["Check the highlighted input.", "देखाइएको विवरण जाँच्नुहोस्।"],
  amountError: [
    "Enter a positive amount with up to two decimal places.",
    "शून्यभन्दा बढी रकम बढीमा दुई दशमलव स्थानसहित लेख्नुहोस्।",
  ],
  termError: [
    "Enter a whole number from 1 to 120.",
    "१ देखि १२० सम्मको पूर्ण सङ्ख्या लेख्नुहोस्।",
  ],
  reloadError: [
    "Enter a whole number from 0 to 120.",
    "० देखि १२० सम्मको पूर्ण सङ्ख्या लेख्नुहोस्।",
  ],
  offline: [
    "You’re offline. Your answers are still here. Reconnect and try again.",
    "इन्टरनेट जडान छैन। तपाईंको विवरण सुरक्षित छ। जडान भएपछि फेरि प्रयास गर्नुहोस्।",
  ],
  failure: [
    "We couldn’t check the comparison. Your answers are still here. Try again.",
    "तुलना जाँच्न सकिएन। तपाईंको विवरण सुरक्षित छ। फेरि प्रयास गर्नुहोस्।",
  ],
  edit: ["Edit scenario", "विवरण बदल्नुहोस्"],
  results: ["Your comparison.", "तपाईंको तुलना।"],
  months: ["months", "महिना"],
  perYear: ["per year", "प्रतिवर्ष"],
  offers: ["Eligible offers", "योग्य प्रस्ताव"],
  reviewed: ["Institutions reviewed", "समीक्षा गरिएका संस्था"],
  missing: ["Incomplete evidence", "अपूर्ण प्रमाण"],
  ineligible: ["Outside scenario", "विवरणसँग नमिल्ने"],
  stale: ["Verification expired", "पुष्टि अवधि सकिएको"],
  expired: ["Offer expired", "प्रस्तावको अवधि सकिएको"],
  future: ["Future offer", "पछि लागू हुने प्रस्ताव"],
  changed: ["Source changed", "स्रोत बदलिएको"],
  disputed: ["Conflicting evidence", "विरोधाभासी प्रमाण"],
  pending: ["Awaiting review", "समीक्षा बाँकी"],
  suppressed: ["Withheld from comparison", "तुलनाबाट हटाइएको"],
  overlap: ["Overlapping offers", "सर्त जुधेका प्रस्ताव"],
  unavailable: [
    "Verified offers aren’t available yet.",
    "पुष्टि भएका प्रस्ताव अझै उपलब्ध छैनन्।",
  ],
  unavailableBody: [
    "We’ll list offers after their applicable terms and sources have been reviewed.",
    "लागू हुने सर्त र स्रोतको समीक्षा भएपछि प्रस्तावहरू यहाँ देखिनेछन्।",
  ],
  unsupported: [
    "This scenario is outside current coverage.",
    "यो विवरण हालको तुलनामा समावेश छैन।",
  ],
  unsupportedBody: [
    "The pilot covers individual users. Fixed-deposit comparisons use NPR.",
    "हाल व्यक्तिगत प्रयोगकर्ता समेटिन्छन्। मुद्दती निक्षेपको तुलना नेपाली रुपैयाँमा हुन्छ।",
  ],
  "no-match": [
    "No verified offer matches this scenario.",
    "यो विवरणसँग मिल्ने पुष्टि भएको प्रस्ताव भेटिएन।",
  ],
  "no-matchBody": [
    "Check the exclusions or change your scenario.",
    "हटाइएका प्रस्तावका कारण हेर्नुहोस् वा आफ्नो विवरण बदल्नुहोस्।",
  ],
  revoked: ["This release has been withdrawn.", "यो प्रकाशन फिर्ता लिइएको छ।"],
  revokedBody: [
    "Check coverage for updates before comparing again.",
    "फेरि तुलना गर्नुअघि उपलब्ध विवरण हेर्नुहोस्।",
  ],
  cardVirtual: ["Virtual cards", "भर्चुअल कार्ड"],
  cardPhysical: ["Physical cards", "भौतिक कार्ड"],
  unranked: ["Eligible with incomplete estimates", "योग्य तर अनुमान अपूर्ण"],
  card: [
    "Dollar cards are grouped by format.",
    "डलर कार्डलाई प्रकारअनुसार समूह बनाइएको छ।",
  ],
  netSort: [
    "Fixed deposits are grouped by payout schedule.",
    "मुद्दती निक्षेपलाई भुक्तानी तालिकाअनुसार समूह बनाइएको छ।",
  ],
  sort: ["Sort within each group", "हरेक समूहभित्र क्रम मिलाउनुहोस्"],
  sortEstimate: ["By estimate", "अनुमानअनुसार"],
  sortInstitution: ["By institution name", "संस्थाको नामअनुसार"],
  unknown: ["Unknown", "खुलेको छैन"],
  annualRate: ["Annual rate", "वार्षिक दर"],
  net: ["Estimated net interest", "अनुमानित खुद ब्याज"],
  gross: ["Gross interest", "कुल ब्याज"],
  tax: ["Tax withheld", "कटाइएको कर"],
  fees: ["Opening fee", "खोल्ने शुल्क"],
  receipts: ["Total received", "जम्मा प्राप्त रकम"],
  firstYear: ["First-year total", "पहिलो वर्षको कुल"],
  laterTopUp: ["Later top-ups", "पछिल्लो वर्ष रकम थप्ने शुल्क"],
  laterRenewal: ["Later annual charge", "पछिल्लो वर्षको वार्षिक शुल्क"],
  knownSubtotal: ["Known subtotal", "पुष्टि भएको उपकुल"],
  totalCost: ["Estimated total cost", "अनुमानित कुल खर्च"],
  breakdown: ["See breakdown and evidence", "हिसाब र प्रमाण हेर्नुहोस्"],
  payoutSchedule: ["Payment schedule", "भुक्तानी तालिका"],
  date: ["Date (AD)", "मिति (ईस्वी)"],
  paid: ["Interest paid", "भुक्तानी भएको ब्याज"],
  withdrawal: ["Early withdrawal", "समयअघिको निकासी"],
  withdrawalUnknown: [
    "There isn’t enough evidence to estimate an early withdrawal.",
    "समयअघिको निकासीको अनुमान गर्न पर्याप्त प्रमाण छैन।",
  ],
  evidence: ["Evidence", "प्रमाण"],
  official: [
    "Visit official institution site",
    "संस्थाको आधिकारिक वेबसाइट खोल्नुहोस्",
  ],
  officialSource: ["Open official source", "आधिकारिक स्रोत खोल्नुहोस्"],
  report: ["Report a discrepancy", "फरक विवरणबारे जानकारी दिनुहोस्"],
  pin: ["Pin to compare", "तुलनाका लागि छान्नुहोस्"],
  remove: ["Remove from comparison", "तुलनाबाट हटाउनुहोस्"],
  pinned: ["Pinned comparison", "छानिएका प्रस्तावको तुलना"],
  pinnedLimit: [
    "Compare up to three offers side by side.",
    "बढीमा तीन प्रस्ताव सँगसँगै तुलना गर्नुहोस्।",
  ],
  demoShort: ["Fictional data", "काल्पनिक तथ्याङ्क"],
  dateBasis: [
    "Nepali result cards show verification dates in Bikram Sambat when available. Source records and freshness checks use Gregorian dates (AD).",
    "नेपाली नतिजामा सम्भव भएसम्म पुष्टि मिति विक्रम संवत्‌मा देखाइन्छ। स्रोत अभिलेख र पुष्टि अवधि जाँच्न इस्वी संवत् प्रयोग गरिन्छ।",
  ],
  demo: [
    "Fictional data · demonstration only",
    "काल्पनिक तथ्याङ्क · प्रदर्शनका लागि मात्र",
  ],
  fictional: ["Fictional institution", "काल्पनिक संस्था"],
  referenceOnly: [
    "Reference only. This evidence is outside the current comparison.",
    "सन्दर्भका लागि मात्र। यो प्रमाण हालको तुलनामा पर्दैन।",
  ],
  publisher: ["Publisher", "प्रकाशक"],
  locator: ["Evidence location", "प्रमाणको स्थान"],
  effective: ["Effective date (AD)", "लागू मिति (ईस्वी)"],
  verifiedOn: ["Verified", "पुष्टि मिति"],
  moreOptions: ["More verified options", "थप पुष्टि भएका विकल्प"],
  verified: ["Last verified (AD)", "पछिल्लो पुष्टि (ईस्वी)"],
  banks: [
    "Nepal Rastra Bank institution register",
    "नेपाल राष्ट्र बैंकको संस्था सूची",
  ],
  scope: ["Comparison scope", "तुलनाको दायरा"],
  coverageOffline: [
    "We couldn’t load the current coverage.",
    "हालको उपलब्ध विवरण लोड गर्न सकिएन।",
  ],
  approvedScope: [
    "This release contains reviewed offers. Each comparison checks eligibility and source freshness.",
    "यस प्रकाशनमा समीक्षा भएका प्रस्ताव छन्। प्रत्येक तुलनाले योग्यता र स्रोत अद्यावधिक भए नभएको जाँच्छ।",
  ],
  publicScope: [
    "This release has no independently approved bank offers.",
    "यस प्रकाशनमा स्वतन्त्र रूपमा अनुमोदित बैंक प्रस्ताव छैनन्।",
  ],
  demoScope: [
    "This local release uses a dated fictional dataset.",
    "यस स्थानीय प्रकाशनमा निश्चित मितिको काल्पनिक तथ्याङ्क प्रयोग भएको छ।",
  ],
  sourcePolicy: [
    "We use official bank notices, tariffs and product terms for offer facts. The central bank register is used for institution identity.",
    "प्रस्तावका लागि बैंकका आधिकारिक सूचना, शुल्क सूची र उत्पादनका सर्त प्रयोग हुन्छन्। संस्था पहिचानका लागि केन्द्रीय बैंकको सूची प्रयोग हुन्छ।",
  ],
  methodTitle: ["How we compare.", "तुलना कसरी हुन्छ।"],
  coverageTitle: ["What we cover.", "के समेटिएको छ।"],
  methodMatch: ["Matching offers", "मिल्ने प्रस्ताव"],
  methodMatchText: [
    "We match currency, holder type, amount, duration and payout terms. Effective dates follow Nepal time and the expiry date is excluded.",
    "मुद्रा, खातावाला, रकम, अवधि र भुक्तानी सर्त मिलाइन्छ। लागू मिति नेपालको समयअनुसार हुन्छ र समाप्ति मिति समावेश हुँदैन।",
  ],
  methodMath: ["Fixed-deposit estimates", "मुद्दती निक्षेपको अनुमान"],
  methodMathText: [
    "For supported contracts, interest is the balance × annual rate × period months ÷ 12. We model capitalization and withholding at the stated events. Each interest and withholding event rounds half up to two decimal places. Total received means all incoming payments including principal. Net interest subtracts withholding and opening fees.",
    "समर्थित सर्तमा ब्याज बाँकी मूलधन × वार्षिक दर × अवधिका महिना ÷ १२ बाट गणना हुन्छ। तोकिएको समयमा ब्याज जोडिन्छ र कर काटिन्छ। प्रत्येक रकम दुई दशमलवमा मिलाइन्छ। जम्मा प्राप्त रकममा मूलधनसहित सबै भुक्तानी पर्छन्। खुद ब्याजबाट कर र खाता खोल्ने शुल्क कटाइन्छ।",
  ],
  methodCard: ["Dollar-card estimates", "डलर कार्डको अनुमान"],
  methodCardText: [
    "We add issuance, annual charges and reload fees for the selected period and channel. Other transaction, FX and closure costs are outside this estimate. An unknown applicable fee keeps the result out of the ranking.",
    "छानिएको अवधि र माध्यमअनुसार जारी शुल्क, वार्षिक शुल्क र रकम थप्ने शुल्क जोडिन्छ। अन्य कारोबार, मुद्रा सटही र बन्द गर्ने शुल्क यस अनुमानमा पर्दैन। लागू हुने कुनै शुल्क नखुले प्रस्ताव क्रमबद्ध हुँदैन।",
  ],
  methodFresh: ["Review and freshness", "समीक्षा र अद्यावधिक स्थिति"],
  methodFreshText: [
    `Rate verification is valid for up to ${numberText("en", methodology.rateMaxDays)} days and tariff or term verification for up to ${numberText("en", methodology.tariffMaxDays)} days. A change, dispute or earlier expiry can remove an offer sooner. Ties use stable institution and offer identifiers.`,
    `ब्याजदरको पुष्टि बढीमा ${numberText("ne", methodology.rateMaxDays)} दिन र शुल्क वा सर्तको पुष्टि बढीमा ${numberText("ne", methodology.tariffMaxDays)} दिन मान्य हुन्छ। परिवर्तन, विवाद वा पहिल्यै अवधि सकिए प्रस्ताव छिटै हट्न सक्छ। बराबरीमा संस्था र प्रस्तावको स्थिर पहिचान क्रम प्रयोग हुन्छ।`,
  ],
  methodPrivacy: ["Privacy and independence", "गोपनीयता र स्वतन्त्रता"],
  methodPrivacyText: [
    "Comparison inputs are kept in the current browser visit. We don’t ask for account numbers or documents. The No Series is independent of the banks it compares.",
    "तुलनाका विवरण यही ब्राउजर भ्रमणमा रहन्छन्। हामी खाता नम्बर वा कागजात माग्दैनौँ। द नो सिरिज तुलना गरिएका बैंकबाट स्वतन्त्र छ।",
  ],
  reportBody: [
    "Note the affected term and the official notice, page or row that supports the correction. Keep account details and other personal information out of the report.",
    "सच्याउनुपर्ने सर्त र त्यसलाई पुष्टि गर्ने आधिकारिक सूचना, पृष्ठ वा हरफ लेख्नुहोस्। खाता विवरण र अन्य व्यक्तिगत जानकारी नराख्नुहोस्।",
  ],
  reportStatus: [
    "Online submissions are currently unavailable.",
    "अनलाइन विवरण पठाउने सुविधा हाल उपलब्ध छैन।",
  ],
  unsupportedEstimate: [
    "A full estimate is unavailable for these terms.",
    "यी सर्तका लागि पूर्ण अनुमान उपलब्ध छैन।",
  ],
  furtherScope: [
    "Institutional and foreign-currency deposits, debit cards and bank accounts are outside current coverage.",
    "संस्थागत र विदेशी मुद्राका निक्षेप, डेबिट कार्ड र बैंक खाता अहिले समेटिएका छैनन्।",
  ],
  rankedCount: ["Eligible offers", "योग्य प्रस्ताव"],
  correction: ["Correction", "सुधार"],
  dataChecked: ["Data checked 28 Nov 2026", "तथ्याङ्क जाँच २८ नोभेम्बर २०२६"],
  independentGuide: ["Independent guide · Nepal", "स्वतन्त्र गाइड · नेपाल"],
  agentApi: ["Agent API", "एजेन्ट एपीआई"],
  banksNav: ["Banks", "बैंक"],
  savingsNav: ["Savings", "बचत"],
  compareNav: ["Compare", "तुलना"],
  homeEyebrow: [
    "Nepal retail banking · Mangsir 2083",
    "नेपाली खुद्रा बैंकिङ · मंसिर २०८३",
  ],
  homeLede: [
    "A reading room for the numbers banks publish: savings rates, fixed-deposit notices, dollar-card fees and mobile-banking charges. Every figure carries its source; every gap stays visible.",
    "बैंकहरूले प्रकाशित गर्ने अङ्क पढ्ने कोठा: बचत ब्याजदर, मुद्दती निक्षेप सूचना, डलर कार्ड शुल्क र मोबाइल बैंकिङ शुल्क। हरेक अङ्कसँग स्रोत जोडिएको छ; हरेक अपूरो विवरण देखिन्छ।",
  ],
  searchEverything: ["Search banks and fees", "बैंक र शुल्क खोज्नुहोस्"],
  marketLedger: ["Market ledger", "बजार विवरण"],
  ledgerUpdated: ["Mangsir 2083 editions", "मंसिर २०८३ का संस्करण"],
  institutionsLabel: ["Institutions in the register", "सूचीमा संस्था"],
  savingsReadings: ["Savings accounts read", "पढिएका बचत खाता"],
  depositChecks: ["12-month deposit notices", "१२ महिने निक्षेप सूचना"],
  cardTariffs: ["Decoded card schedules", "व्याख्या गरिएका कार्ड सूची"],
  mobileTariffs: ["Decoded mobile schedules", "व्याख्या गरिएका मोबाइल सूची"],
  branchRecords: ["Branch records", "शाखा विवरण"],
  openCoverage: ["Open the coverage ledger", "उपलब्धता विवरण खोल्नुहोस्"],
  productIndexEyebrow: ["What you can check", "के जाँच्न सकिन्छ"],
  productIndexTitle: ["Four ways into the market.", "बजारमा चार बाटा।"],
  productIndexLede: [
    "Start from a task, not an institution. Each route ends at a dated official source, not a guess.",
    "संस्थाबाट होइन, कामबाट सुरु गर्नुहोस्। हरेक बाटो मिति खुलेको आधिकारिक स्रोतमा पुग्छ, अनुमानमा होइन।",
  ],
  savingsMeta: [
    "22 of 37 banks · Mangsir 2083",
    "३७ मध्ये २२ बैंक · मंसिर २०८३",
  ],
  fdMeta: [
    "23 banks checked · 0 approved offers",
    "२३ बैंक जाँचिए · ० स्वीकृत प्रस्ताव",
  ],
  cardMeta: [
    "4 of 37 banks decoded · Sep 2026 tariffs",
    "३७ मध्ये ४ बैंक व्याख्या · सेप्टेम्बर २०२६",
  ],
  mobileMeta: ["3 of 37 banks decoded", "३७ मध्ये ३ बैंक व्याख्या"],
  howItWorks: ["How No reads a fee", "No ले शुल्क कसरी पढ्छ"],
  howItWorksTitle: [
    "Source first. Then the catch.",
    "पहिले स्रोत। त्यसपछि सर्त।",
  ],
  stepSource: ["Read the official schedule", "आधिकारिक सूची पढ्छौँ"],
  stepSourceText: [
    "A figure enters the index only from a dated bank notice, tariff or product page. The source is attached to the line, not hidden behind it.",
    "कुनै अङ्क मिति खुलेको बैंक सूचना, शुल्क सूची वा उत्पादन पृष्ठबाट मात्र सूचीमा पर्छ। स्रोत हरफसँगै जोडिन्छ, लुकाइँदैन।",
  ],
  stepScope: ["Keep the scope attached", "लागू हुने दायरा सँगै राख्छौँ"],
  stepScopeText: [
    "A fee is not just a number. It has a channel, a card type, a billing basis and a condition. We keep those next to the amount.",
    "शुल्क केवल अङ्क होइन। यसको माध्यम, कार्डको प्रकार, शुल्क लाग्ने आधार र सर्त हुन्छ। ती रकमसँगै राख्छौँ।",
  ],
  stepGap: ["Leave the gap visible", "अपूरो विवरण देखाउँछौँ"],
  stepGapText: [
    "Missing is not zero. An unread schedule, a withdrawn row or a conflicting notice stays labelled until a person reviews it.",
    "नभएको शून्य होइन। नपढिएको सूची, हटाइएको हरफ वा विरोधाभासी सूचना समीक्षा नहुँदासम्म लेबलसहित देखिन्छ।",
  ],
  coverageBandEyebrow: ["Open by default", "सुरुदेखि खुला"],
  coverageBandTitle: [
    "We show what we don't know.",
    "नजानेको कुरा पनि देखाउँछौँ।",
  ],
  coverageBandText: [
    "Coverage is a first-class part of the product. See exactly which of the 37 banks have been read, which notices await review and which schedules are still gaps.",
    "उपलब्धता हाम्रो उत्पादनको मुख्य हिस्सा हो। ३७ बैंकमध्ये कुन पढिए, कुन सूचना समीक्षाको प्रतीक्षामा छन् र कुन सूची अझै अपूरो छ भन्ने ठ्याक्कै देख्नुहोस्।",
  ],
  agentEyebrow: ["For AI agents", "एआई एजेन्टका लागि"],
  agentTitle: [
    "Every number has an endpoint.",
    "हरेक अङ्कको एउटा एन्डपोइन्ट छ।",
  ],
  agentText: [
    "The same catalog is available over MCP: 37 banks, every decoded fee, coverage states, official sources and the reviewed calculation engine. Read-only by design.",
    "उही सूची MCP मार्फत पनि उपलब्ध छ: ३७ बैंक, हरेक व्याख्या गरिएको शुल्क, उपलब्धताको अवस्था, आधिकारिक स्रोत र समीक्षा गरिएको गणना इन्जिन। डिजाइनदेखि नै पढ्ने-मात्र।",
  ],
  agentCta: ["Open the agent guide", "एजेन्ट गाइड खोल्नुहोस्"],
  bankIndexEyebrow: ["The bank index", "बैंक सूची"],
  bankIndexTitle: [
    "All 37 institutions, one shelf.",
    "सबै ३७ संस्था, एउटै दराजमा।",
  ],
  bankIndexLede: [
    "Search by name, acronym or the product you need. Coverage labels say what has actually been read, not what we wish were true.",
    "नाम, छोटकरी वा आवश्यक सेवाअनुसार खोज्नुहोस्। उपलब्धताका लेबलले वास्तवमा के पढिएको छ भन्ने देखाउँछन्।",
  ],
  allFilter: ["All", "सबै"],
  commercialFilter: ["Commercial", "वाणिज्य"],
  developmentFilter: ["Development", "विकास"],
  withDataFilter: ["With data", "विवरण भएका"],
  searchDirectory: ["Search name or acronym", "नाम वा छोटकरी खोज्नुहोस्"],
  showingBanks: ["banks shown", "बैंक देखाइएको"],
  noBankMatch: [
    "No bank matches that search. Try the full name or the acronym.",
    "खोजसँग मिल्ने बैंक भेटिएन। पूरा नाम वा छोटकरी नाम प्रयास गर्नुहोस्।",
  ],
  branchesLabel: ["branches", "शाखा"],
  dataDepth: ["Data depth", "विवरणको गहिराइ"],
  onThisPage: ["On this page", "यो पृष्ठमा"],
  atAGlance: ["At a glance", "एक नजरमा"],
  costLedger: ["Cost ledger", "शुल्क विवरण"],
  officialLinks: ["Official links", "आधिकारिक लिङ्क"],
  minimumLabel: ["Minimum balance", "न्यूनतम मौज्दात"],
  accountLabel: ["Account", "खाता"],
  checkedLabel: ["Checked", "जाँचिएको"],
  notRanked: [
    "Observed notice · not a ranked offer",
    "संकलित सूचना · वरीयतामा नपरेको",
  ],
  decodeGap: ["Coverage gap", "विवरण अपूरो"],
  noDecodedTariff: [
    "No decoded fee schedule for this bank yet.",
    "यस बैंकको शुल्क सूची अझै व्याख्या भएको छैन।",
  ],
  sourceCount: ["sources", "स्रोत"],
  reading: ["Reading", "पढाइ"],
  compareDesk: ["Comparison desk", "तुलना डेस्क"],
  chooseTwo: [
    "Choose two banks. Keep the scope.",
    "दुई बैंक छान्नुहोस्। दायरा सँगै राख्नुहोस्।",
  ],
  agentsTitle: ["Agent access", "एजेन्ट पहुँच"],
  agentsLede: [
    "The No Series Money catalog is a read-only MCP server. Use it to answer bank-cost questions without scraping pages or inventing figures.",
    "द नो सिरिज मनी सूची पढ्ने-मात्र MCP सर्भर हो। पृष्ठ स्क्र्याप नगरी वा अङ्क अनुमान नगरी बैंक शुल्कका प्रश्नको उत्तर दिन प्रयोग गर्नुहोस्।",
  ],
  endpointLabel: ["Hosted MCP endpoint", "होस्ट गरिएको MCP एन्डपोइन्ट"],
  stdioLabel: ["Local stdio server", "स्थानीय stdio सर्भर"],
  toolCatalogLabel: ["Tool catalog", "उपकरण सूची"],
  resourcesLabel: ["Resources", "स्रोत"],
  promptsLabel: ["Prompts", "प्रॉम्प्ट"],
  connectGuide: ["Connect an agent", "एजेन्ट जोड्नुहोस्"],
  copy: ["Copy", "कपी"],
  copied: ["Copied", "कपी भयो"],
  close: ["Close", "बन्द"],
  openTheGuide: ["Read the guide", "गाइड पढ्नुहोस्"],
  marketSnapshot: ["Market snapshot", "बजारको झलक"],
  sourceLedger: ["Source ledger", "स्रोत विवरण"],
  statusNote: [
    "Decoded means a published schedule has been read. Observed means a dated notice awaits review. A gap is not zero.",
    "व्याख्या भन्नाले प्रकाशित सूची पढिएको हो। संकलित भन्नाले मिति खुलेको सूचना समीक्षाको प्रतीक्षामा छ। अपूरो विवरण शून्य होइन।",
  ],
  agentSearch: ["Ask the catalog", "सूचीलाई सोध्नुहोस्"],
  openAgent: ["Open in an agent", "एजेन्टमा खोल्नुहोस्"],
  coverageSummary: ["Coverage summary", "उपलब्धताको सार"],
  everyBank: ["Every bank, including the gaps", "हरेक बैंक, अपूरो विवरणसहित"],
  officialScheduleShort: ["Official schedule", "आधिकारिक सूची"],
  noSources: [
    "No official link recorded yet.",
    "आधिकारिक लिङ्क अझै रेकर्ड भएको छैन।",
  ],
  readTheCatch: ["The catch", "ध्यान दिनुपर्ने सर्त"],
  navBranches: ["Branches", "शाखा"],
  navCoverage: ["Coverage", "उपलब्धता"],
  navMcp: ["MCP & Agents", "MCP र एजेन्ट"],
  atmOffUsFee: ["Other bank ATM fee", "अन्य बैंकको एटीएम शुल्क"],
  perWithdrawal: ["per withdrawal", "प्रति निकासी"],
  observedRatesTitle: [
    "Dated notice observations (pending review)",
    "मिति खुलेका सूचना संकलन (समीक्षा बाँकी)",
  ],
  observedRatesNote: [
    "Captured from dated official bank notices and awaiting independent review. Never treat observed rows as ranked winners.",
    "यी दर मिति खुलेका आधिकारिक बैंक सूचनाबाट संकलित हुन् र स्वतन्त्र समीक्षाको प्रतीक्षामा छन्। यिनलाई वरीयताको विजेता नमान्नुहोस्।",
  ],
  playgroundTitle: ["Live MCP tool preview", "प्रत्यक्ष MCP उपकरण परीक्षण"],
  playgroundSubtitle: [
    "Send a real JSON-RPC tools/call request to /api/mcp and inspect the exact output returned to AI agents.",
    "/api/mcp मा वास्तविक JSON-RPC tools/call अनुरोध पठाएर एआई एजेन्टले पाउने ठ्याक्कै नतिजा हेर्नुहोस्।",
  ],
  runTool: ["Run MCP tool", "MCP उपकरण चलाउनुहोस्"],
  runningTool: ["Running…", "चल्दैछ…"],
  toolLabel: ["Tool", "उपकरण"],
  argumentsLabel: ["JSON arguments", "JSON आर्ग्युमेन्ट"],
  responseLabel: ["Structured response", "संरचित नतिजा"],
  quickBankCheck: [
    "Browse every bank's cost breakdown",
    "हरेक बैंकको शुल्क विवरण हेर्नुहोस्",
  ],
  allProductsStrip: ["Calculators & Tools", "क्यालकुलेटर र उपकरण"],
  missingBanksTitle: ["Banks awaiting capture", "संकलन प्रतीक्षामा रहेका बैंक"],
  everydayUsageTitle: ["Everyday ATM & renewal", "दैनिक एटीएम र नवीकरण"],
  all37BanksLabel: ["All 37 banks", "सबै ३७ बैंक"],
  noGapsRecorded: [
    "All 4 retail categories have captured schedules or notices.",
    "चारै खुद्रा श्रेणीका सूची वा सूचना संकलित छन्।",
  ],
  gapsRecorded: ["Explicit coverage gaps", "स्पष्ट अपूरो विवरण"],
  commercialCountLabel: ["20 commercial", "२० वाणिज्य"],
  developmentCountLabel: ["17 development", "१७ विकास"],
  browseDirectoryCta: ["Open full bank directory", "पूरा बैंक सूची खोल्नुहोस्"],
  mcpServedNote: [
    "Every page and figure is served through the read-only MCP catalog.",
    "हरेक पृष्ठ र अङ्क पढ्ने-मात्र MCP सूचीमार्फत उपलब्ध छ।",
  ],
  quickPresets: ["Quick comparisons", "छिटो तुलना"],
  includeDebit: [
    "Include debit card annual fee or installment",
    "डेबिट कार्डको वार्षिक वा किस्ता शुल्क जोड्नुहोस्",
  ],
  includeEcom: [
    "Include debit card e-commerce annual fee",
    "डेबिट कार्ड इ-कमर्सको वार्षिक शुल्क जोड्नुहोस्",
  ],
  indiaWithdrawals: [
    "India ATM withdrawals in one year (0–50)",
    "एक वर्षमा भारतको एटीएमबाट नगद झिक्ने पटक (०–५०)",
  ],
  branchPinResets: [
    "Branch PIN resets in one year (0–10)",
    "एक वर्षमा शाखाबाट पिन रिसेट गर्ने पटक (०–१०)",
  ],
  debitAnnualFee: ["Debit card", "डेबिट कार्ड"],
  ecomAnnualFee: ["E-com annual", "इ-कमर्स वार्षिक"],
  indiaAtmLabel: ["India ATM", "भारत एटीएम"],
  branchPinLabel: ["PIN reset", "पिन रिसेट"],
  indiaAtmError: [
    "Enter a whole number from 0 to 50 for India ATM withdrawals.",
    "भारतको एटीएम निकासीका लागि ० देखि ५० सम्मको पूर्ण सङ्ख्या लेख्नुहोस्।",
  ],
  pinResetError: [
    "Enter a whole number from 0 to 10 for PIN resets.",
    "पिन रिसेटको लागि ० देखि १० सम्मको पूर्ण सङ्ख्या लेख्नुहोस्।",
  ],
  everydayGuideNote: [
    "Amounts come from each bank's published fee schedule. When a selected fee is unconfirmed or depends on withdrawal size, the subtotal stays incomplete.",
    "रकम प्रत्येक बैंकको प्रकाशित शुल्क सूचीबाट लिइएको हो। छानिएको कुनै शुल्क पुष्टि नभएमा वा कारोबार रकममा निर्भर भएमा जम्मा अपूरो नै रहन्छ।",
  ],
  cardScenarioTitle: [
    "Estimate your yearly dollar card cost",
    "आफ्नो प्रयोगअनुसार डलर कार्डको वार्षिक खर्च अनुमान",
  ],
  cardScenarioIntro: [
    "Issuance, reloads and per-payment charges vary sharply across banks. Enter your expected pattern to compare Year 1 fees in native NPR and USD without guessing FX rates.",
    "कार्ड जारी, रकम थप्ने र प्रति कारोबार शुल्क बैंकअनुसार धेरै फरक पर्छ। विनिमय दर अनुमान नगरी पहिलो वर्षको शुल्क नेपाली रुपैयाँ र अमेरिकी डलरमा तुलना गर्नुहोस्।",
  ],
  cardScenarioPayments: [
    "Payments per year (0–500)",
    "वर्षमा गर्ने भुक्तानी सङ्ख्या (०–५००)",
  ],
  cardScenarioAvgUsd: [
    "Average payment in USD (0–500)",
    "औसत भुक्तानी रकम डलरमा (०–५००)",
  ],
  calculateScenario: ["Estimate card costs", "कार्ड खर्च अनुमान गर्नुहोस्"],
  cardScenarioError: [
    "Enter valid whole counts and a USD payment amount from 0 to 500.",
    "मान्य सङ्ख्या र ० देखि ५०० डलरसम्मको भुक्तानी रकम लेख्नुहोस्।",
  ],
  cardScenarioIssuance: ["Issuance + setup", "जारी र दर्ता"],
  cardScenarioReloadsTotal: ["Reload fees", "रकम थप्ने शुल्क"],
  cardScenarioPaymentsTotal: ["Payment fees", "भुक्तानी शुल्क"],
  cardScenarioTotalLabel: [
    "Known Year 1 fees",
    "पहिलो वर्षको पुष्टि भएको शुल्क",
  ],
  nrbCardRulesTitle: [
    "NRB rules, switching banks & payments above USD 500",
    "राष्ट्र बैंकका नियम, बैंक फेर्ने र ५०० डलरभन्दा बढी भुक्तानी",
  ],
  nrbOneCardRule: [
    "One prepaid dollar card per PAN (USD 500/year): NRB rules allow one prepaid e-commerce card per Permanent Account Number across all banks in Nepal.",
    "प्रति प्यान एउटा मात्र प्रिपेड डलर कार्ड (वार्षिक ५०० डलर): नेपाल राष्ट्र बैंकको नियमअनुसार सबै बैंकमा गरी एउटा प्यानमा एउटा मात्र कार्ड लिन पाइन्छ।",
  ],
  nrbSwitchCardRule: [
    "Switching banks: If you already hold an unused or old dollar card at another bank, ask that bank to close the card and issue closure/NOC confirmation before applying elsewhere.",
    "बैंक फेर्दा: अर्को बैंकमा पुरानो वा प्रयोग नभएको डलर कार्ड छ भने पहिले त्यो कार्ड बन्द गराएर बन्द भएको प्रमाण लिएपछि मात्र नयाँ बैंकमा आवेदन दिनुहोस्।",
  ],
  nrbEducationRule: [
    "Payments above USD 500 (college applications, exams, tuition): Do not try to split across multiple cards. Use a bank branch's Telegraphic Transfer (TT) or Demand Draft education FX facility with an official invoice/offer letter.",
    "५०० डलरभन्दा बढी भुक्तानी (कलेज आवेदन, परीक्षा, शुल्क): फरक कार्डबाट तिर्ने प्रयास नगर्नुहोस्। आधिकारिक बिल वा पत्रसहित बैंकको शाखाबाट TT वा ड्राफ्टमार्फत शिक्षा विदेशी विनिमय सुविधा प्रयोग गर्नुहोस्।",
  ],
  resolveTitle: [
    "Banking problems & NRB Gunaso guide",
    "बैंकिङ समस्या र राष्ट्र बैंक गुनासो गाइड",
  ],
  resolveIntro: [
    "Practical steps for stuck transfers, ATM cash disputes, account freezes, overseas OTPs, dishonoured cheques, inward SWIFT deductions and escalating to Nepal Rastra Bank.",
    "अड्किएको रकम, एटीएमबाट नगद ननिस्किएको विवाद, खाता रोक्का, विदेशमा ओटीपी, चेक बाउन्स, इन्वर्ड स्विफ्ट कटौती र नेपाल राष्ट्र बैंकमा उजुरी गर्ने व्यावहारिक प्रक्रिया।",
  ],
  resolveLink: ["Problems & NRB Gunaso", "समस्या समाधान र राष्ट्र बैंक गुनासो"],
  resolveProblemsHeading: [
    "Step-by-step checklists for common problems",
    "प्रचलित समस्याका लागि चरणबद्ध जाँच सूची",
  ],
  resolveCatchesHeading: [
    "Published bank catches behind common complaints",
    "गुनासासँग जोडिएका बैंकका प्रकाशित सर्तहरू",
  ],
  resolveGunasoHeading: [
    "How to escalate to Nepal Rastra Bank (Gunaso)",
    "नेपाल राष्ट्र बैंक (गुनासो पोर्टल) मा उजुरी गर्ने प्रक्रिया",
  ],
  fdPrematureTitle: [
    "Fixed deposit premature withdrawal rules",
    "मुद्दती निक्षेप समयअगावै तोड्दाका नियम",
  ],
  fdPrematureIntro: [
    "Banks can reduce interest to the lowest savings rate, apply a 2% penalty, or offer a loan against up to 90% of the deposit instead of breaking it.",
    "बैंकहरूले ब्याज न्यूनतम बचत दरमा झार्न, २% शुल्क काट्न वा निक्षेप तोड्नुको सट्टा ९०% सम्म कर्जा लिन भन्न सक्छन्।",
  ],
  inwardRemitTitle: [
    "Inward SWIFT, SHA/BEN Nostro deductions & 5% TDS",
    "विदेशबाट आउने स्विफ्ट, SHA/BEN नोस्ट्रो कटौती र ५% कर",
  ],
  inwardRemitIntro: [
    "Even when a Nepali bank charges Nil to credit your account, SHA/BEN SWIFT instructions allow intermediary/Nostro deductions; Wise local NPR payouts also differ from direct foreign-currency SWIFT credits for 5% IT export TDS records.",
    "नेपाली बैंकले खातामा जम्मा गर्न शुल्क नलिए पनि SHA/BEN स्विफ्टमा मध्यस्थकर्ता/नोस्ट्रो शुल्क कटिन सक्छ। ५% आईटी निर्यात कर (TDS) प्रमाणका लागि वाइजको स्थानीय रुपैयाँ भुक्तानी र प्रत्यक्ष विदेशी मुद्रा स्विफ्ट फरक पर्छन्।",
  ],
  chequeAccountTitle: [
    "Cheque return fees & dormant / account closure charges",
    "चेक फिर्ता शुल्क र निष्क्रिय वा खाता बन्द शुल्क",
  ],
  chequeAccountIntro: [
    "Published charges when an inward cheque bounces for insufficient funds, or when closing or reactivating a dormant account.",
    "अपर्याप्त मौज्दातमा चेक बाउन्स हुँदा वा निष्क्रिय खाता खुलाउँदा र बन्द गर्दा बैंकले तोकेका शुल्कहरू।",
  ],
  creditCardCatchTitle: [
    "Credit card interest & ATM cash advance charges",
    "क्रेडिट कार्ड ब्याजदर र एटीएम नगद निकासी शुल्क",
  ],
  creditCardCatchIntro: [
    "Paying only the minimum due leaves revolving balances accruing 24%–27%+ annual interest, while ATM cash advances incur immediate fees plus interest without a grace period.",
    "न्यूनतम रकम मात्र तिर्दा बाँकी रकममा वार्षिक २४%–२७%+ ब्याज लाग्छ र एटीएमबाट नगद झिक्दा तुरुन्त शुल्क र ब्याज सुरु हुन्छ।",
  ],
  gunasoStep1: [
    "Step 1 · File with your bank first: Contact the bank's Grievance Handling Officer or official complaint portal and save the complaint ticket/reference number and transaction screenshots.",
    "चरण १ · पहिले सम्बन्धित बैंकमा उजुरी दिनुहोस्: बैंकको गुनासो सुन्ने अधिकारी वा आधिकारिक पोर्टलमा उजुरी दर्ता गरी दर्ता नम्बर र कारोबारको स्क्रिनसट सुरक्षित राख्नुहोस्।",
  ],
  gunasoStep2: [
    "Step 2 · Escalate to NRB Gunaso: If unresolved or unsatisfactory, file at gunaso.nrb.org.np with your bank reference number and supporting PDF/images (up to 2 MB).",
    "चरण २ · राष्ट्र बैंक गुनासोमा पठाउनुहोस्: बैंकबाट समाधान नभए वा चित्त नबुझे बैंकको दर्ता नम्बर र प्रमाण (२ एमबीसम्मको पीडीएफ/तस्बिर) सहित gunaso.nrb.org.np मा उजुरी दिनुहोस्।",
  ],
  grievanceDirHeading: [
    "Bank grievance & dispute portals",
    "बैंकअनुसार गुनासो तथा विवाद पोर्टल",
  ],
  grievanceDirIntro: [
    "Direct Grievance Officer, feedback, and card-dispute links verified from bank websites (checked 24 November 2026).",
    "बैंकका आधिकारिक वेबसाइटबाट जाँच गरिएका गुनासो सुन्ने अधिकारी, प्रतिक्रिया र कार्ड विवाद पोर्टल लिंकहरू (२४ नोभेम्बर २०२६)।",
  ],
  grievanceOfficerLink: ["Grievance portal", "गुनासो पोर्टल"],
  disputePortalLink: ["Dispute / feedback", "विवाद / प्रतिक्रिया"],
  loanAndValTitle: [
    "Loan admin, valuation, prepayment & swap fees",
    "कर्जा प्रशासनिक, मूल्याङ्कन, समयपूर्व भुक्तानी र स्वाप शुल्क",
  ],
  loanAndValIntro: [
    "NRB rules waive prepayment fees for loans up to NPR 5 million or rate changes. Above that, swap and prepayment fees scale by loan tenure; B-class retail admin fees (1.00%) are often higher than A-class (0.75%).",
    "रु ५० लाखसम्मका कर्जा वा ब्याजदर परिवर्तनमा राष्ट्र बैंकले समयपूर्व भुक्तानी शुल्क माफ गर्छ। सोभन्दा माथि र कर्जा स्वापमा अवधिअनुसार शुल्क लाग्छ; ख वर्गका बैंकमा खुद्रा प्रशासनिक शुल्क प्रायः १.००% छ।",
  ],
  debtChecksTitle: [
    "Credit card minimum-due & loan swap checks",
    "क्रेडिट कार्ड न्यूनतम भुक्तानी र कर्जा स्वाप जाँच",
  ],
  debtChecksIntro: [
    "Estimate how revolving credit card interest compounds versus a fixed payoff plan, or calculate when a loan swap recovers its exit and admin fees.",
    "न्यूनतम रकम मात्र तिर्दा क्रेडिट कार्ड ब्याज कसरी थुप्रिन्छ वा कर्जा सार्दा (स्वाप) शुल्क कति महिनामा उठ्छ हिसाब गर्नुहोस्।",
  ],
  ccSimTitle: [
    "Credit card minimum-due trap check",
    "क्रेडिट कार्ड न्यूनतम भुक्तानी ब्याज जाँच",
  ],
  ccSimBalance: ["Unpaid balance (NPR)", "बाँकी रकम (रु)"],
  ccSimRate: ["Monthly interest (%)", "मासिक ब्याज (%)"],
  ccSimMonths: ["Fixed payoff plan (months)", "निश्चित किस्ता अवधि (महिना)"],
  ccSimSubmit: ["Compare payoff", "भुक्तानी तुलना गर्नुहोस्"],
  ccMinDueHeading: [
    "12-month snapshot paying 10% minimum due",
    "१०% न्यूनतम तिर्दा १२ महिनाको नतिजा",
  ],
  ccFixedPayHeading: [
    "Clearing in fixed installments",
    "निश्चित मासिक किस्तामा तिर्दा",
  ],
  ccEndingBalance: ["Remaining balance after 12m", "१२ महिनापछि बाँकी साँवा"],
  ccInterestLabel: ["Interest charged", "लागेको ब्याज"],
  ccMonthsToClear: [
    "Time to clear at minimum due",
    "न्यूनतम तिर्दा चुक्ता हुने अवधि",
  ],
  ccLifetimeInterest: ["Total lifetime interest", "कुल ब्याज खर्च"],
  ccInterestSaved: [
    "Lifetime interest saved vs minimum due",
    "न्यूनतमको सट्टा बचत हुने ब्याज",
  ],
  ccOver180Months: ["Over 180 months", "१८० महिनाभन्दा बढी"],
  ccMonthlyInstallment: ["Monthly installment", "मासिक किस्ता"],
  loanSwapTitle: [
    "Loan prepayment & BFI swap break-even",
    "कर्जा समयपूर्व भुक्तानी र बैंक स्वाप नाफा-घाटा",
  ],
  loanSwapPrincipal: ["Loan balance (NPR)", "बाँकी कर्जा साँवा (रु)"],
  loanSwapOldRate: ["Current rate (% p.a.)", "हालको ब्याजदर (%)"],
  loanSwapNewRate: ["New rate (% p.a.)", "नयाँ ब्याजदर (%)"],
  loanSwapYears: ["Years already elapsed", "कर्जा चलेको वर्ष"],
  loanSwapMode: ["Transaction type", "कारोबारको प्रकार"],
  loanSwapModeSwap: ["Swap to another bank", "अर्को बैंकमा स्वाप"],
  loanSwapModePrepay: [
    "Early prepayment (own cash)",
    "आफ्नै रकमले समयपूर्व भुक्तानी",
  ],
  loanSwapModeRateChange: [
    "Prepay after rate/term hike",
    "ब्याज/सर्त बढेर भुक्तानी",
  ],
  loanSwapFixed: ["Fixed-rate term loan", "स्थिर ब्याजदर कर्जा हो"],
  loanSwapOldAdmin: [
    "Existing loan admin (%)",
    "पुरानो कर्जाको प्रशासनिक शुल्क (%)",
  ],
  loanSwapNewAdmin: [
    "New bank admin fee (%)",
    "नयाँ बैंकको प्रशासनिक शुल्क (%)",
  ],
  loanUpfrontTitle: [
    "New loan upfront admin & valuation estimate",
    "नयाँ कर्जा प्रशासनिक र मूल्याङ्कन शुल्क अनुमान",
  ],
  loanUpfrontCollateral: ["Collateral value (NPR)", "धितो मूल्याङ्कन रकम (रु)"],
  loanUpfrontAdminPct: ["Bank admin rate (%)", "बैंक प्रशासनिक दर (%)"],
  loanUpfrontSubmit: ["Estimate upfront fees", "अग्रिम शुल्क अनुमान गर्नुहोस्"],
  loanUpfrontAdminFee: ["Loan administration fee", "कर्जा प्रशासनिक शुल्क"],
  loanUpfrontValFee: [
    "ADBL published valuator tier reference",
    "कृषि विकास बैंकको मूल्याङ्कन दफावार आधार",
  ],
  loanUpfrontTotal: [
    "Estimated admin + valuation subtotal",
    "अनुमानित प्रशासनिक + मूल्याङ्कन जम्मा",
  ],
  loanUpfrontNote: [
    "Uses ADBL's Shrawan 2082 listed-valuator schedule as a benchmark; other banks fix valuation charges by agreement with the valuator. Excludes CICL/STR fees (~NPR 500–622).",
    "मूल्याङ्कन खर्च कृषि विकास बैंकको साउन २०८२ सूचीमा आधारित छ; अन्य बैंकले मूल्याङ्कनकर्तासँगको सम्झौताअनुसार लिन्छन्। कर्जा सूचना (CICL/STR) शुल्क अलग लाग्छ।",
  ],
  loanSwapSubmit: ["Check break-even", "लागत र फाइदा जाँच्नुहोस्"],
  loanSwapExitFee: ["Exit / prepayment charge", "निस्कने / समयपूर्व शुल्क"],
  loanSwapAdminCost: ["New bank admin fee", "नयाँ बैंक प्रशासनिक शुल्क"],
  loanSwapTotalCost: ["Total upfront switch cost", "जम्मा अग्रिम सार्ने लागत"],
  loanSwapYearSave: ["1st-year interest saving", "पहिलो वर्षको ब्याज बचत"],
  loanSwapBreakEven: ["Months to break even", "लागत उठ्ने अवधि (महिना)"],
  loanSwapNetYear: ["Net 1st-year benefit", "पहिलो वर्षको खुद फाइदा"],
  loanSwapExemptBadge: [
    "NRB rule: Prepayment fee waived (≤ NPR 5M or rate-change exit)",
    "राष्ट्र बैंक नियम: ५० लाखसम्म वा दर परिवर्तनमा समयपूर्व शुल्क माफ",
  ],
  loanSwapNoSaving: [
    "No rate reduction — switching costs exceed savings",
    "ब्याजदर घटेको छैन — सार्ने लागत उठ्दैन",
  ],
  adminRateEv: ["0.50% (EV / Corporate)", "०.५०% (विद्युतीय / कर्पोरेट)"],
  adminRateCommercial: ["0.75% (A-class retail)", "०.७५% (क वर्ग खुद्रा)"],
  adminRateDev: ["1.00% (B-class retail)", "१.००% (ख वर्ग खुद्रा)"],
  monthsUnit: ["months", "महिना"],
  howWeRank: ["How we rank", "रैंकिङ विधि"],
  branchesAndHelp: ["Branches & Help", "शाखा र सहायता"],
  forDevelopers: ["For developers", "डेभलपरका लागि"],
  dataCheckedPrefix: ["Data checked", "तथ्याङ्क जाँच"],
  banksUnit: ["banks", "बैंक"],
  themeLabel: ["Theme", "थिम"],
  themeAuto: ["Auto", "स्वतः"],
  themeLight: ["Light", "उज्यालो"],
  themeDark: ["Dark", "अँध्यारो"],
  homeBadgeEyebrow: [
    "Nepal · Independent bank comparison",
    "नेपाल · स्वतन्त्र बैंक तुलना",
  ],
  homeQuestion: [
    "What do you need to do with your money?",
    "तपाईं आफ्नो पैसाले के गर्न चाहनुहुन्छ?",
  ],
  homeSubtitle: [
    "Verified rates, published tariffs, and the fine print—compared cleanly across Nepal's licensed banks.",
    "नेपालका इजाजतप्राप्त बैंकहरूको प्रमाणित ब्याजदर, प्रकाशित शुल्क र भित्री सर्तहरू एउटै ठाउँमा तुलना गर्नुहोस्।",
  ],
  intentParkTitle: ["Park money", "पैसा सुरक्षित राख्नुहोस्"],
  intentParkDesc: [
    "Compare fixed deposit returns and savings account minimums.",
    "मुद्दती निक्षेपको ब्याजदर र बचत खाताको न्यूनतम मौज्दात तुलना गर्नुहोस्।",
  ],
  intentParkMeta: [
    "Fixed deposits & savings · 12-month default",
    "मुद्दती निक्षेप र बचत · १२ महिने आधार",
  ],
  intentParkCta: ["See deposit rates", "ब्याजदर हेर्नुहोस्"],
  intentDollarTitle: ["Pay in dollars", "डलरमा भुक्तानी गर्नुहोस्"],
  intentDollarDesc: [
    "See issuance, reload, payment, and renewal fees for prepaid USD cards.",
    "प्रिपेड डलर कार्ड लिने, रकम थप्ने, तिर्ने र नवीकरण शुल्क हेर्नुहोस्।",
  ],
  intentDollarMeta: [
    "Prepaid dollar cards · Virtual & physical",
    "प्रिपेड डलर कार्ड · भर्चुअल र भौतिक",
  ],
  intentDollarCta: ["Compare card fees", "कार्ड शुल्क हेर्नुहोस्"],
  intentMobileTitle: ["Bank from my phone", "मोबाइलबाट बैंकिङ गर्नुहोस्"],
  intentMobileDesc: [
    "Check mobile banking sign-up, annual renewal, PIN resets, and everyday ATM fees.",
    "मोबाइल बैंकिङ दर्ता, वार्षिक नवीकरण, पिन रिसेट र दैनिक एटीएम शुल्क हेर्नुहोस्।",
  ],
  intentMobileMeta: [
    "Mobile banking & everyday account costs",
    "मोबाइल बैंकिङ र दैनिक खाता खर्च",
  ],
  intentMobileCta: [
    "Check mobile & everyday fees",
    "मोबाइल र दैनिक शुल्क हेर्नुहोस्",
  ],
  parkMoneyTitle: ["Park money", "पैसा सुरक्षित राख्नुहोस्"],
  parkMoneyTabFd: ["Fixed deposits", "मुद्दती निक्षेप"],
  parkMoneyTabSavings: ["Savings accounts", "बचत खाता"],
  payInDollarsTitle: ["Pay in dollars", "डलरमा भुक्तानी गर्नुहोस्"],
  bankFromPhoneTitle: ["Bank from my phone", "मोबाइलबाट बैंकिङ गर्नुहोस्"],
  phoneTabMobile: ["Mobile banking fees", "मोबाइल बैंकिङ शुल्क"],
  phoneTabEveryday: ["Everyday fee estimator", "दैनिक शुल्क अनुमान"],
  cardTabFees: ["Card fees by bank", "बैंकअनुसार कार्ड शुल्क"],
  cardTabEstimator: ["Year-1 cost estimator", "पहिलो वर्षको खर्च अनुमान"],
  bestChoiceLabel: ["Top verified choice", "शीर्ष प्रमाणित विकल्प"],
  lowestPublishedLabel: ["Lowest published fee", "न्यूनतम प्रकाशित शुल्क"],
  highestObservedLabel: ["Highest observed rate", "उच्चतम संकलित ब्याजदर"],
  publishedScheduleNote: [
    "Published bank tariff · not a 31-day ranked release",
    "प्रकाशित बैंक शुल्क सूची · ३१-दिने प्रमाणित रैंकिङ होइन",
  ],
  observedNoticeNote: [
    "Observed bank notice awaiting 31-day independent verification",
    "३१-दिने स्वतन्त्र पुष्टि पर्खिरहेको बैंक सूचना",
  ],
  compareWithAnother: [
    "Compare with another bank",
    "अर्को बैंकसँग तुलना गर्नुहोस्",
  ],
  searchBankOrFee: ["Filter by bank or fee…", "बैंक वा शुल्क खोज्नुहोस्…"],
  detailsAndSource: ["Details & source", "विवरण र स्रोत"],
  showMoreRows: ["Show more banks", "थप बैंक देखाउनुहोस्"],
  showAllRows: ["Show all", "सबै देखाउनुहोस्"],
  showingCountOf: ["Showing", "देखाइएको"],
  chartTitleRates: ["Rate comparison", "ब्याजदर तुलना"],
  chartTitleFees: ["Fee comparison", "शुल्क तुलना"],
  chartTitleUsage: ["Estimated annual cost", "अनुमानित वार्षिक खर्च"],
  chartTitleSavings: ["Savings interest rates", "बचत ब्याजदर"],
  chartTitlePair: ["Side-by-side comparison", "आमनेसामने तुलना"],
  chooseBankPlaceholder: ["Select a bank…", "बैंक छान्नुहोस्…"],
  searchBankToPick: ["Search by name or code…", "नाम वा कोडले खोज्नुहोस्…"],
  swapBanks: ["Swap banks", "बैंक साट्नुहोस्"],
  clearBank: ["Clear", "हटाउनुहोस्"],
  noMatchingBanks: ["No banks match your search", "खोजसँग मिल्ने बैंक भेटिएन"],
  allFeeEventsLabel: ["All fee events", "सबै शुल्क विवरण"],
  issuanceFeeLabel: ["Card issuance", "कार्ड जारी शुल्क"],
  reloadFeeLabel: ["Reload / top-up", "रकम थप्ने शुल्क"],
  paymentFeeLabel: ["Per payment", "प्रति भुक्तानी शुल्क"],
  renewalFeeLabel: ["Renewal", "नवीकरण शुल्क"],
  registrationFeeLabel: ["Registration", "दर्ता शुल्क"],
  annualFeeLabel: ["Annual fee", "वार्षिक शुल्क"],
  pinResetLabel: ["PIN reset", "पिन रिसेट"],
  helpTabBranches: ["Branch finder", "शाखा खोजी"],
  helpTabProblems: ["Problems & NRB Gunaso", "समस्या र राष्ट्र बैंक गुनासो"],
  coverageTabDirectory: ["All 37 banks", "सबै ३७ बैंक"],
  coverageTabMatrix: ["Data & sources", "तथ्याङ्क र स्रोत"],
  homeKicker: [
    "Compare Nepal bank rates & fees in 1 click.",
    "नेपालका बैंक ब्याजदर र शुल्क १ क्लिकमा तुलना गर्नुहोस्।",
  ],
  homeComparePill: [
    "Compare any 2 banks side by side",
    "कुनै २ बैंक आमनेसामने तुलना गर्नुहोस्",
  ],
  homeBrowseAll: ["Browse all 37 banks", "सबै ३७ बैंक हेर्नुहोस्"],
  navParkShort: ["Fixed deposits", "मुद्दती निक्षेप"],
  navSavingsShort: ["Savings", "बचत खाता"],
  navDollarShort: ["Dollar cards", "डलर कार्ड"],
  navPhoneShort: ["Phone & ATM", "मोबाइल र एटीएम"],
  navCompareShort: ["Compare 2 banks", "२ बैंक तुलना"],
  chartBestShort: ["Best", "शीर्ष"],
  chartAvgShort: ["Avg", "औसत"],
  chartBetterTag: ["Better", "बेहतर"],
  chartSpreadNote: [
    "Hover or focus a bar to inspect",
    "विवरण हेर्न बारमा छुनुहोस्",
  ],
} as const;

export type Label = keyof typeof words;
export const t = (locale: Locale, key: Label) =>
  words[key][locale === "ne" ? 1 : 0];
export const local = (locale: Locale, copy: Copy) => copy[locale];
export const titleFor = (product: Product) =>
  product === "fixed-deposits" ? "fixed" : "cards";
export const moneyPath = (locale: Locale) => "/" + locale + "/money";
export const productPath = (locale: Locale, product: Product) =>
  moneyPath(locale) + "/" + product;
function displayDigits(locale: Locale, value: string) {
  return locale === "ne"
    ? value.replace(/[0-9]/g, (digit) =>
        String.fromCharCode(0x0966 + Number(digit)),
      )
    : value;
}

export function numberText(
  locale: Locale,
  value: string | number,
  decimals = 0,
) {
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: Math.max(decimals, 2),
  }).format(Number(value));
  return displayDigits(locale, formatted);
}
export function amountText(locale: Locale, value: string, currency = "NPR") {
  const [whole, fraction = ""] = value.split(".");
  const fractionText = displayDigits(locale, fraction.padEnd(2, "0"));
  const grouped = displayDigits(
    locale,
    new Intl.NumberFormat("en-IN").format(BigInt(whole)),
  );
  const sign = whole === "-0" ? "-" : "";
  return (
    (locale === "ne" && currency === "NPR" ? "रु " : currency + " ") +
    sign +
    grouped +
    "." +
    fractionText
  );
}
