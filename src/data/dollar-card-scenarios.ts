import type { BankEntry } from "./banks.ts";
import type { Copy } from "../domain/model.ts";

export type DollarCardScenarioTariff = {
  bankId: BankEntry["id"];
  product: string;
  edition: Copy;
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
  renewal?: { amount: number; unit: "NPR" | "USD" } | null;
  note: Copy;
};

export const dollarCardScenarioTariffs: readonly DollarCardScenarioTariff[] = [
  {
    bankId: "nmb",
    product: "Visa International $500 Prepaid Card",
    edition: "17 September 2026 tariff",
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
    note: "Charges NPR 500 per reload and 1% cross-border fee on each transaction.",
  },
  {
    bankId: "nic-asia",
    product: "FCY Freedom Card",
    edition: "September 2026 tariff",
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
    note: "Issued over the counter for 3 years; NPR 500 load fee applies from the first load; transaction fee is Free.",
  },
  {
    bankId: "everest",
    product: "EBL E-Com Dollar Card",
    edition: "Bank product page, checked 24 November 2026",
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
    note: "Reloading is free, plus USD 1 one-time 3DS registration. Every payment costs 1.50% with a USD 1.00 minimum.",
  },
  {
    bankId: "global-ime",
    product: "Global E-Com Card",
    edition: "Sep 2026 tariff & product page, checked 29 December 2026",
    section: "12, pp. 14–15 · product page Fees & Charges",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    productPage:
      "https://www.globalimebank.com/products/cards/e-com-card-usd-dollar-card-nepal/",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 600, unit: "NPR" },
    },
    reload: {
      app: { amount: 0, unit: "NPR" },
      branch: { amount: 100, unit: "NPR" },
    },
    payment: {
      percent: 0,
      flatNpr: 0,
    },
    renewal: { amount: 500, unit: "NPR" },
    note: "Sep 2026 tariff lists virtual NPR 500, physical NPR 600, counter top-up NPR 100, and renewal NPR 500/600; official product page (checked 29 December 2026) adds zero mobile-banking top-up fee, zero transaction fee, and NPR 500/yr annual fee.",
  },
  {
    bankId: "laxmi-sunrise",
    product: "USD Prepaid E-Commerce Card",
    edition: "Bank tariff schedule, checked 24 November 2026",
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
    note: "Issuance (NPR 700) includes a free first top-up; later top-ups cost NPR 400; e-commerce transaction fee is Nil.",
  },
  {
    bankId: "siddhartha",
    product: "SBL E-com Card",
    edition: "Bank tariff schedule, checked 24 November 2026",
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
    note: "Valid 5 years; NPR 250 reload fee applies from the second load onwards. Per-payment fee is unconfirmed in this schedule.",
  },
  {
    bankId: "sanima",
    product: "Sanima USD e-card",
    edition: "27 January 2026 tariff",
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
    note: "Online top-up (mobile banking/web) is NPR 300 vs NPR 500 at a branch. Per-payment fee is not listed in section 9.",
  },
  {
    bankId: "citizens",
    product: "Citizens USD E-Com Card",
    edition: "Checked 24 November 2026",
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
    renewal: { amount: 500, unit: "NPR" },
    note: "Issuance NPR 500, renewal NPR 500/yr, and NPR 500 per top-up. Per-payment fee is not listed in the tariff table.",
  },
  {
    bankId: "adbl",
    product: "ADBL Visa International Dollar Card (E-com)",
    edition: "Shrawan 2082 (August 2025) tariff",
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
    renewal: { amount: 500, unit: "NPR" },
    note: "E-com Dollar Card joining NPR 500, renewal NPR 500, top-up NPR 500, E-com activation Free. (Travel Prepaid card under Sec 2.3 costs USD 10.)",
  },
  {
    bankId: "prabhu",
    product: "Prabhu Dollar Card",
    edition: "July 2025 tariff",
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
    note: "4-year issuance NPR 1,000; first top-up free, then NPR 250 per reload. Per-payment charge is not listed in section 8.5.",
  },
  {
    bankId: "prime",
    product: "Prime Dollar Prepaid Card",
    edition: "18 September 2023 Digital STC",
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
    renewal: { amount: 500, unit: "NPR" },
    note: "Subscription NPR 500 and annual fee NPR 500 from year 2; reload fee is NPR 300 from the second load onwards. Per-payment fee is not listed.",
  },
  {
    bankId: "machhapuchchhre",
    product: "MBL SMART Dollar Card",
    edition: "Asadh 2083 (2026) tariff",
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
    note: "SMART Dollar Card is USD 10 for 5-year validity, USD 2 per top-up, and free e-commerce activation and transactions. (Standard 2-year Dollar Prepaid Card reloads cost USD 5.)",
  },
  {
    bankId: "garima",
    product: "Garima Prepaid Dollar Card",
    edition: "FY 2083/84 tariff (eff. Shrawan 2083)",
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
    renewal: { amount: 500, unit: "NPR" },
    note: "Issuance NPR 500, annual/renewal NPR 500, and NPR 250 per load. Per-payment charge is not listed in section 5.",
  },
  {
    bankId: "muktinath",
    product: "International e-commerce Card",
    edition: "Bank tariff schedule, checked 24 November 2026",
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
    renewal: { amount: 500, unit: "NPR" },
    note: "Issuance NPR 500, annual NPR 500, and load charge NPR 100 (free for the first load). Per-payment charge is not listed.",
  },
  {
    bankId: "kumari",
    product: "$Tech Card",
    edition: "Bank card charges, checked 7 December 2026",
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
    note: "Issuance fee NPR 2,000, reload fee NPR 1,000, and replacement fee NPR 1,000. Per-payment charge is not listed in Section 13.",
  },
  {
    bankId: "nimb",
    product: "V-Prepaid International Card",
    edition: "Standard Tariff of Charges, checked 7 December 2026",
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
    note: "Issuance NPR 1,000, reload NPR 500, replacement NPR 500, plus a 1% e-Com charge per transaction on the USD card.",
  },
  {
    bankId: "standard-chartered",
    product: "USD Prepaid Online Card",
    edition: "Schedule of Charges (eff. 1 June 2026)",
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
    note: "Issuance NPR 500, reload NPR 500, replacement NPR 1,000, plus up to 2% currency markup outside USD; USD transaction fee is not separately listed.",
  },
  {
    bankId: "nabil",
    product: "Nabil iCard (USD)",
    edition: "2026 Standard Charge Sheet, checked 29 December 2026",
    section: "2.1, pp. 5–6",
    source:
      "https://assets.nabilbank.com/uploads/Documents/Standard%20Charge%20Sheets/standard-charge-sheet-2026-261c6f2e.pdf",
    productPage: "https://www.nabilbank.com/service/nabil-icard",
    issuance: {
      virtual: { amount: 500, unit: "NPR" },
      physical: { amount: 1000, unit: "NPR" },
      extraSetupUsd: 5,
    },
    reload: {
      app: { amount: 500, unit: "NPR" },
      branch: { amount: 500, unit: "NPR" },
    },
    payment: {
      percent: 1,
    },
    renewal: { amount: 0, unit: "NPR" },
    note: "Virtual iCard NPR 500, physical NPR 1,000, annual fee Nil, reload NPR 500, and cross-border fee 1%. Nabil-eSecure adds USD 5 upfront registration and 0.5% (min USD 0.50, printed as '0.50%') per non-Nepal transaction.",
  },
];
