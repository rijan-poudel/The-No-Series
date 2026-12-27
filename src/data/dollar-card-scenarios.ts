import type { BankEntry } from "./banks.ts";
import type { Copy } from "../domain/model.ts";
import type { StatedDate } from "../domain/freshness.ts";

export type DollarCardScenarioTariff = {
  bankId: BankEntry["id"];
  product: string;
  edition: Copy;
  // The dates the edition label states.
  publishedOn?: StatedDate;
  checkedOn?: StatedDate;
  section: string;
  source: string;
  productPage?: string;
  issuance: {
    virtual: { amount: number; unit: "NPR" | "USD" } | null;
    physical: { amount: number; unit: "NPR" | "USD" } | null;
    includesFirstLoad?: boolean;
    extraSetupUsd?: number;
    counterOnly?: boolean;
  };
  reload: {
    app: { amount: number; unit: "NPR" | "USD" } | null;
    branch: { amount: number; unit: "NPR" | "USD" } | null;
    freeFirstLoad?: boolean;
  };
  payment: {
    percent: number | null;
    flatNpr?: number | null;
    minimumUsd?: number | null;
  };
  note: Copy;
};

export const dollarCardScenarioTariffs: readonly DollarCardScenarioTariff[] = [
  {
    bankId: "nmb",
    product: "Visa International $500 Prepaid Card",
    edition: {
      en: "17 September 2026 tariff",
      ne: "१७ सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    publishedOn: "2026-09-17",
    section: "2.17",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    productPage:
      "https://nmb.com.np/en/products/cards/prepaid-card/nmb-visa-international-card",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
    },
    reload: {
      app: { amount: 500, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: 1,
    },
    note: {
      en: "Charges NPR 500 per reload and 1% cross-border fee on each transaction.",
      ne: "हरेक पटक रकम थप्दा रु ५०० र हरेक सीमापार कारोबारमा १% शुल्क लाग्छ।",
    },
  },
  {
    bankId: "nic-asia",
    product: "FCY Freedom Card",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    publishedOn: "2026-09",
    section: "4.10, pp. 22–23",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    issuance: {
      virtual: null,
      physical: { amount: 1000, unit: "NPR" },
      counterOnly: true,
    },
    reload: {
      app: { amount: 500, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: 0,
      flatNpr: 0,
    },
    note: {
      en: "Issued over the counter for 3 years; NPR 500 load fee applies from the first load; transaction fee is Free.",
      ne: "काउन्टरबाट ३ वर्षको लागि जारी हुन्छ; पहिलो पटकदेखि नै रु ५०० थप्ने शुल्क लाग्छ; कारोबार शुल्क निःशुल्क छ।",
    },
  },
  {
    bankId: "everest",
    product: "EBL E-Com Dollar Card",
    edition: {
      en: "Bank product page, checked 24 November 2026",
      ne: "बैंकको उत्पादन पृष्ठ, २४ नोभेम्बर २०२६ मा हेरिएको",
    },
    checkedOn: "2026-11-24",
    section: "Fees and charges",
    source:
      "https://everestbankltd.com/product-and-services/card-services/prepaid-dollar-e-commerce-card/",
    issuance: {
      virtual: { amount: 5, unit: "USD" },
      physical: { amount: 10, unit: "USD" },
      extraSetupUsd: 1,
    },
    reload: {
      app: { amount: 0, unit: "USD" },
      branch: { amount: 0, unit: "USD" },
    },
    payment: {
      percent: 1.5,
      minimumUsd: 1,
    },
    note: {
      en: "Reloading is free, plus USD 1 one-time 3DS registration. Every payment costs 1.50% with a USD 1.00 minimum.",
      ne: "रकम थप्न निःशुल्क छ र ३डीएस दर्तामा एकमुष्ट १ अमेरिकी डलर लाग्छ। हरेक भुक्तानीमा १.५०% वा कम्तीमा १ अमेरिकी डलर लाग्छ।",
    },
  },
  {
    bankId: "global-ime",
    product: "Global E-Com Card",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    publishedOn: "2026-09",
    section: "12, pp. 14–15",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    productPage:
      "https://www.globalimebank.com/products/cards/e-com-card-usd-dollar-card-nepal/",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 600, unit: "NPR" },
    },
    reload: {
      app: null,
      branch: { amount: 100, unit: "NPR" },
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Counter top-up is NPR 100; app top-up and per-payment transaction fees are not listed in this tariff.",
      ne: "काउन्टरबाट रकम थप्दा रु १०० लाग्छ; एपबाट थप्ने र प्रति कारोबार शुल्क यो सूचीमा खुलाइएको छैन।",
    },
  },
  {
    bankId: "laxmi-sunrise",
    product: "USD Prepaid E-Commerce Card",
    edition: {
      en: "Bank tariff schedule, checked 24 November 2026",
      ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
    },
    checkedOn: "2026-11-24",
    section: "4.2.1–4.2.3",
    source: "https://www.laxmisunrise.com/rates/schedule-of-service-charges/",
    issuance: {
      virtual: { amount: 700, unit: "NPR" },
      physical: { amount: 700, unit: "NPR" },
      includesFirstLoad: true,
    },
    reload: {
      app: { amount: 400, unit: "NPR" },
      branch: { amount: 400, unit: "NPR" },
      freeFirstLoad: true,
    },
    payment: {
      percent: 0,
      flatNpr: 0,
    },
    note: {
      en: "Issuance (NPR 700) includes a free first top-up; later top-ups cost NPR 400; e-commerce transaction fee is Nil.",
      ne: "जारी शुल्क रु ७०० मै पहिलो पटक रकम थप्न निःशुल्क छ; त्यसपछि हरेक पटक रु ४०० लाग्छ; कारोबार शुल्क शून्य छ।",
    },
  },
  {
    bankId: "siddhartha",
    product: "SBL E-com Card",
    edition: {
      en: "Bank tariff schedule, checked 24 November 2026",
      ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
    },
    checkedOn: "2026-11-24",
    section: "7.1.4 & 7.1.7",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
      includesFirstLoad: true,
    },
    reload: {
      app: { amount: 250, unit: "NPR" },
      branch: { amount: 250, unit: "NPR" },
      freeFirstLoad: true,
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Valid 5 years; NPR 250 reload fee applies from the second load onwards. Per-payment fee is unconfirmed in this schedule.",
      ne: "५ वर्ष मान्य; दोस्रो पटकदेखि रकम थप्दा रु २५० लाग्छ। प्रति कारोबार शुल्क यस सूचीमा खुलाइएको छैन।",
    },
  },
  {
    bankId: "sanima",
    product: "Sanima USD e-card",
    edition: {
      en: "27 January 2026 tariff",
      ne: "२७ जनवरी २०२६ को शुल्क सूची",
    },
    publishedOn: "2026-01-27",
    section: "9.1–9.3, p. 10",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
    },
    reload: {
      app: { amount: 300, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Online top-up (mobile banking/web) is NPR 300 vs NPR 500 at a branch. Per-payment fee is not listed in section 9.",
      ne: "अनलाइन (मोबाइल बैंकिङ/वेब) बाट रकम थप्दा रु ३०० र शाखाबाट रु ५०० लाग्छ। प्रति कारोबार शुल्क दफा ९ मा खुलाइएको छैन।",
    },
  },
  {
    bankId: "citizens",
    product: "Citizens USD E-Com Card",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    checkedOn: "2026-11-24",
    section: "VISA Debit & USD E-Com Card Fees",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
    },
    reload: {
      app: { amount: 500, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Issuance NPR 500, renewal NPR 500/yr, and NPR 500 per top-up. Per-payment fee is not listed in the tariff table.",
      ne: "जारी रु ५००, वार्षिक नवीकरण रु ५०० र प्रत्येक टप-अपमा रु ५०० लाग्छ। प्रति कारोबार शुल्क तालिकामा खुलाइएको छैन।",
    },
  },
  {
    bankId: "adbl",
    product: "ADBL Visa International Dollar Card (E-com)",
    edition: {
      en: "Shrawan 2082 (August 2025) tariff",
      ne: "साउन २०८२ (अगस्ट २०२५) को शुल्क सूची",
    },
    publishedOn: "bs:2082-04",
    section: "2.2",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
    },
    reload: {
      app: { amount: 500, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: null,
    },
    note: {
      en: "E-com Dollar Card joining NPR 500, renewal NPR 500, top-up NPR 500, E-com activation Free. (Travel Prepaid card under Sec 2.3 costs USD 10.)",
      ne: "इ-कम डलर कार्ड दर्ता रु ५००, नवीकरण रु ५००, टप-अप रु ५०० र सक्रिय निःशुल्क। (दफा २.३ ट्राभल कार्ड १० डलर।)",
    },
  },
  {
    bankId: "prabhu",
    product: "Prabhu Dollar Card",
    edition: {
      en: "July 2025 tariff",
      ne: "जुलाई २०२५ को शुल्क सूची",
    },
    publishedOn: "2025-07",
    section: "8.5",
    source:
      "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
    issuance: {
      virtual: { amount: 1000, unit: "NPR" },
      physical: { amount: 1000, unit: "NPR" },
    },
    reload: {
      app: { amount: 250, unit: "NPR" },
      branch: { amount: 250, unit: "NPR" },
      freeFirstLoad: true,
    },
    payment: {
      percent: null,
    },
    note: {
      en: "4-year issuance NPR 1,000; first top-up free, then NPR 250 per reload. Per-payment charge is not listed in section 8.5.",
      ne: "४ वर्षका लागि जारी रु १,०००; पहिलो टप-अप निःशुल्क, त्यसपछि प्रति लोड रु २५०। प्रति कारोबार शुल्क दफा ८.५ मा खुलाइएको छैन।",
    },
  },
  {
    bankId: "prime",
    product: "Prime Dollar Prepaid Card",
    edition: {
      en: "18 September 2023 Digital STC",
      ne: "१८ सेप्टेम्बर २०२३ डिजिटल शुल्क सूची",
    },
    publishedOn: "2023-09-18",
    section: "Dollar Prepaid Card, p. 12",
    source:
      "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/Digital_banking_STANDARED_TARIFF_OF_CHARGES_18_09_2023a.pdf",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
      includesFirstLoad: true,
    },
    reload: {
      app: { amount: 300, unit: "NPR" },
      branch: { amount: 300, unit: "NPR" },
      freeFirstLoad: true,
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Subscription NPR 500 and annual fee NPR 500 from year 2; reload fee is NPR 300 from the second load onwards. Per-payment fee is not listed.",
      ne: "दर्ता रु ५०० र दोस्रो वर्षदेखि वार्षिक रु ५००; दोस्रो पटकदेखि प्रति लोड रु ३०० लाग्छ। प्रति कारोबार शुल्क सूचीमा खुलाइएको छैन।",
    },
  },
  {
    bankId: "machhapuchchhre",
    product: "MBL SMART Dollar Card",
    edition: {
      en: "Asadh 2083 (2026) tariff",
      ne: "असार २०८३ (२०२६) को शुल्क सूची",
    },
    publishedOn: "bs:2083-03",
    section: "4.5, p. 10",
    source:
      "https://assets.machbank.com/uploads/Comission_and_Charges/STC%20MBL%202026%20ASADH%2083.pdf",
    issuance: {
      virtual: { amount: 10, unit: "USD" },
      physical: { amount: 10, unit: "USD" },
    },
    reload: {
      app: { amount: 2, unit: "USD" },
      branch: { amount: 2, unit: "USD" },
    },
    payment: {
      percent: 0,
      flatNpr: 0,
    },
    note: {
      en: "SMART Dollar Card is USD 10 for 5-year validity, USD 2 per top-up, and free e-commerce activation and transactions. (Standard 2-year Dollar Prepaid Card reloads cost USD 5.)",
      ne: "स्मार्ट डलर कार्ड ५ वर्षका लागि १० डलर, प्रति टप-अप २ डलर र इ-कमर्स सक्रिय तथा कारोबार निःशुल्क छ।",
    },
  },
  {
    bankId: "garima",
    product: "Garima Prepaid Dollar Card",
    edition: {
      en: "FY 2083/84 tariff (eff. Shrawan 2083)",
      ne: "आ.व. २०८३/८४ शुल्क सूची (साउन २०८३ देखि लागू)",
    },
    publishedOn: "bs:2083-04",
    section: "A.5, p. 3",
    source:
      "https://garimabank.com.np/storage/download/1784522590_STC_FY_2083-84.pdf",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
    },
    reload: {
      app: { amount: 250, unit: "NPR" },
      branch: { amount: 250, unit: "NPR" },
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Issuance NPR 500, annual/renewal NPR 500, and NPR 250 per load. Per-payment charge is not listed in section 5.",
      ne: "जारी रु ५००, वार्षिक नवीकरण रु ५०० र प्रति लोड रु २५० लाग्छ। प्रति कारोबार शुल्क दफा ५ मा खुलाइएको छैन।",
    },
  },
  {
    bankId: "muktinath",
    product: "International e-commerce Card",
    edition: {
      en: "Bank tariff schedule, checked 24 November 2026",
      ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
    },
    checkedOn: "2026-11-24",
    section: "A.9–A.12",
    source: "https://muktinathbank.com.np/extra/standard-tariff--charges",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
      includesFirstLoad: true,
    },
    reload: {
      app: { amount: 100, unit: "NPR" },
      branch: { amount: 100, unit: "NPR" },
      freeFirstLoad: true,
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Issuance NPR 500, annual NPR 500, and load charge NPR 100 (free for the first load). Per-payment charge is not listed.",
      ne: "जारी रु ५००, वार्षिक रु ५०० र लोड शुल्क रु १०० (पहिलो पटक निःशुल्क) छ। प्रति कारोबार शुल्क खुलाइएको छैन।",
    },
  },
  {
    bankId: "kumari",
    product: "$Tech Card",
    edition: {
      en: "Bank card charges, checked 7 December 2026",
      ne: "बैंकको कार्ड शुल्क सूची, ७ डिसेम्बर २०२६ मा हेरिएको",
    },
    checkedOn: "2026-12-07",
    section: "Sec 13 ($Tech Card)",
    source: "https://www.kumaribank.com/cards-service-charges",
    issuance: {
      virtual: { amount: 2000, unit: "NPR" },
      physical: { amount: 2000, unit: "NPR" },
    },
    reload: {
      app: { amount: 1000, unit: "NPR" },
      branch: { amount: 1000, unit: "NPR" },
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Issuance fee NPR 2,000, reload fee NPR 1,000, and replacement fee NPR 1,000. Per-payment charge is not listed in Section 13.",
      ne: "जारी शुल्क रु २,०००, लोड शुल्क रु १,००० र प्रतिस्थापन शुल्क रु १,००० छ। प्रति कारोबार शुल्क दफा १३ मा खुलाइएको छैन।",
    },
  },
  {
    bankId: "nimb",
    product: "V-Prepaid International Card",
    edition: {
      en: "Standard Tariff of Charges, checked 7 December 2026",
      ne: "मानक शुल्क सूची, ७ डिसेम्बर २०२६ मा हेरिएको",
    },
    checkedOn: "2026-12-07",
    section: "Section 4 (Card)",
    source:
      "https://www.nimb.com.np/personal-banking/standard-tariff-of-charges",
    issuance: {
      virtual: { amount: 1000, unit: "NPR" },
      physical: { amount: 1000, unit: "NPR" },
    },
    reload: {
      app: { amount: 500, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: 1,
    },
    note: {
      en: "Issuance NPR 1,000, reload NPR 500, replacement NPR 500, plus a 1% e-Com charge per transaction on the USD card.",
      ne: "जारी रु १,०००, लोड रु ५०० र प्रतिस्थापन रु ५०० छ, साथै यूएसडी कार्डमा प्रति इ-कमर्स कारोबार १% शुल्क लाग्छ।",
    },
  },
  {
    bankId: "standard-chartered",
    product: "USD Prepaid Online Card",
    edition: {
      en: "Schedule of Charges (eff. 1 June 2026)",
      ne: "सेवा शुल्क सूची (१ जुन २०२६ देखि लागू)",
    },
    publishedOn: "2026-06-01",
    section: "22 (Prepaid Card Issuance)",
    source: "https://av.sc.com/np/others/np-stc-individual.xlsx",
    productPage: "https://www.sc.com/np/help-centre/",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 500, unit: "NPR" },
    },
    reload: {
      app: { amount: 500, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: null,
    },
    note: {
      en: "Issuance NPR 500, reload NPR 500, replacement NPR 1,000, plus up to 2% currency markup outside USD; USD transaction fee is not separately listed.",
      ne: "जारी रु ५००, लोड रु ५०० र प्रतिस्थापन रु १,००० छ, साथै गैर-डलर कारोबारमा २% सम्म मुद्रा रूपान्तरण शुल्क लाग्छ; डलर कारोबार शुल्क छुट्टै खुलाइएको छैन।",
    },
  },
];
