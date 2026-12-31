import type { BankEntry } from "./banks.ts";
import type { Copy } from "../domain/model.ts";

export type EverydayTariff = {
  edition: Copy;
  section: string;
  source: string;
  atmNepalNpr: number | null;
  atmIndiaNpr: number | null;
  indiaNote?: Copy;
  mobileAnnualNpr: number | null;
  mobileRegistrationNpr?: number | null;
  mobileNote?: Copy;
  debitAnnualNpr: number | null;
  debitNote?: Copy;
  ecomAnnualNpr: number | null;
  ecomNote?: Copy;
  pinResetBranchNpr: number | null;
  pinResetChannel?: "branch" | "self-service" | "unspecified";
  pinNote?: Copy;
};

export const everydayTariffs: Partial<Record<BankEntry["id"], EverydayTariff>> =
  {
    nepal: {
      edition: "Bank service charges, checked 24 November 2026",
      section: "2.1–2.2, 8.1",
      source: "https://www.nepalbank.com.np/personal/service-charge",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote:
        "Domestic debit card India ATM fee not separately listed (NBL Travel Card international ATM is NPR 250)",
      mobileAnnualNpr: 300,
      mobileNote: "Charged per account",
      debitAnnualNpr: 300,
      debitNote: "Domestic VISA Debit Card annual renewal (NPR 300 issuance)",
      ecomAnnualNpr: null,
      ecomNote:
        "Instant Debit Card lists NPR 100 one-time e-commerce activation; no annual fee is listed",
      pinResetBranchNpr: 50,
      pinNote:
        "Mobile banking PIN reset (Sec 8.1); Debit PIN regeneration NPR 50",
    },
    "nepal-sbi": {
      edition: "1 June 2026 service charges",
      section: "27.1–27.8, 30.1–30.3",
      source:
        "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
      atmNepalNpr: 15,
      atmIndiaNpr: 200,
      indiaNote:
        "SBIG ATMs in India (Sec 27.8); other VISA ATMs in India may differ",
      mobileAnnualNpr: 200,
      debitAnnualNpr: 400,
      debitNote:
        "Standard card 5-year issuance installment (or NPR 2,000 upfront); separate annual renewal Nil",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote:
        "Yono mobile Re-PIN Nil (Sec 30.3); Debit card Re-PIN NPR 100 (Sec 27.4)",
    },
    everest: {
      edition: "Bank service charges, checked 24 November 2026",
      section: "ATM/Card Services & Omni Banking",
      source:
        "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
      atmNepalNpr: 15,
      atmIndiaNpr: 300,
      mobileAnnualNpr: 300,
      mobileNote:
        "Individual Omni Banking + SMS Alert bundle (SMS Alert only: NPR 200)",
      debitAnnualNpr: 400,
      debitNote:
        "NPR 400/yr for 4 years (or NPR 1,500 upfront); separate annual fee Nil",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 75,
      pinNote: "Branch Omni PIN reset NPR 75; self-service reset Free",
    },
    "nic-asia": {
      edition: "September 2026 tariff",
      section: "4.5–4.6",
      source:
        "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote:
        "NPR 250 or 0.5% of transaction, whichever is higher (depends on withdrawal amount)",
      mobileAnnualNpr: 375,
      mobileNote:
        "Individuals in Nepal; international-number mobile banking is NPR 1,500/yr",
      debitAnnualNpr: 550,
      debitNote: "5 annual installments (or NPR 2,500 one-time for 5 years)",
      ecomAnnualNpr: 100,
      pinResetBranchNpr: 100,
      pinNote:
        "Branch or international-number PIN reset NPR 100; free from digital medium",
    },
    "global-ime": {
      edition: "September 2026 tariff",
      section: "12 & 14, pp. 14–17",
      source:
        "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote: "Visa Network in India & Bhutan",
      mobileAnnualNpr: 350,
      mobileRegistrationNpr: 350,
      mobileNote:
        "Standard annual renewal (Global Janmabhumi Bachat Khata: NPR 700)",
      debitAnnualNpr: 400,
      debitNote:
        "Global Visa Debit 5-year installment (or NPR 1,900 upfront; SCT-UPI NPR 350/yr)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: null,
      pinNote:
        "No mobile PIN reset amount is listed; debit card PIN regeneration is NPR 150",
    },
    siddhartha: {
      edition: "Bank tariff schedule, checked 24 November 2026",
      section: "7.1.1–7.1.5",
      source:
        "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote: "Visa Network International ATM withdrawal",
      mobileAnnualNpr: 300,
      mobileNote: "BankSmart / SMS Alert annual subscription per user",
      debitAnnualNpr: 400,
      debitNote:
        "SBL Standard Debit Card annual subscription (or NPR 1,600 bulk)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote:
        "BankSmart password reset / new PIN NPR 0; Debit card PIN reissue NPR 150",
    },
    "laxmi-sunrise": {
      edition: "Bank tariff schedule, checked 24 November 2026",
      section: "2.1–2.13, 7.1–7.2",
      source: "https://www.laxmisunrise.com/rates/schedule-of-service-charges/",
      atmNepalNpr: 15,
      atmIndiaNpr: 350,
      indiaNote: "NPR 350 plus other bank's charges in India",
      mobileAnnualNpr: 250,
      mobileNote:
        "Individual Mobile Money (Green Package with I-BankXP & Mero Share: NPR 400/yr)",
      debitAnnualNpr: 400,
      debitNote: "NPR 400/yr for 5 years (or NPR 1,500 upfront)",
      ecomAnnualNpr: 0,
      pinResetBranchNpr: 0,
      pinResetChannel: "self-service",
      pinNote:
        "Mobile Money PIN reset & Debit Green Pin Nil; branch debit PIN re-generation NPR 200",
    },
    nmb: {
      edition: "17 September 2026 tariff",
      section: "2.14.1, 2.18.2",
      source: "https://nmb.com.np/np/download/standard-tariff-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote: "NPR 250 plus Indian bank ATM access fee",
      mobileAnnualNpr: 350,
      mobileRegistrationNpr: 350,
      mobileNote:
        "NMB Omni Mobile/Web annual fee from 2nd year (registration NPR 350)",
      debitAnnualNpr: 500,
      debitNote: "NMB Visa Debit 5-year annual installment (NPR 2,500 total)",
      ecomAnnualNpr: 100,
      pinResetBranchNpr: 0,
      pinNote: "Omni PIN reissuance Nil; Debit card PIN reissuance NPR 150",
    },
    sanima: {
      edition: "27 January 2026 tariff",
      section: "1.1–1.3, 4.2–4.3, 6.1",
      source:
        "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileRegistrationNpr: 350,
      mobileNote:
        "Sanima SMS / Mobile / Premium Banking annual fee (Joining NPR 350)",
      debitAnnualNpr: 500,
      debitNote: "NPR 500/yr for 5 years (or NPR 2,000 upfront)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote: "Mobile PIN reset Nil; Debit card forgotten Re-Pin NPR 150",
    },
    citizens: {
      edition: "Bank service charges, checked 24 November 2026",
      section: "Mobile Banking & VISA Debit Card",
      source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote:
        "NPR 250 + (Transaction Amount × 1.6015) per Visa ATM withdrawal in India",
      mobileAnnualNpr: 350,
      mobileNote:
        "Annual renewal NPR 350 (registration free for first 3 months; +NPR 350 per extra unlinked account)",
      debitAnnualNpr: 400,
      debitNote: "NPR 400/yr installment for 5 years (or NPR 1,600 upfront)",
      ecomAnnualNpr: 0,
      ecomNote:
        "3D Secure e-commerce activation Free; no separate annual charge listed",
      pinResetBranchNpr: 50,
      pinNote:
        "Mobile password regeneration NPR 50; Debit card PIN re-generation NPR 100",
    },
    adbl: {
      edition: "Shrawan 2082 (August 2025) tariff",
      section: "2.1, 3",
      source:
        "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 200,
      mobileRegistrationNpr: 250,
      mobileNote:
        "Mobile banking annual renewal NPR 200 (registration NPR 250)",
      debitAnnualNpr: 300,
      debitNote:
        "Partial-payment debit module NPR 300/yr (or NPR 1,000 upfront for 4 years)",
      ecomAnnualNpr: null,
      ecomNote:
        "Lists one-time e-commerce registration NPR 250; no annual renewal amount is listed",
      pinResetBranchNpr: 25,
      pinNote:
        "Mobile banking PIN/password reset NPR 25; Debit PIN regeneration NPR 100",
    },
    prabhu: {
      edition: "July 2025 tariff",
      section: "7.1, 8.1–8.2, 8.7, 8.22",
      source:
        "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 399,
      mobileRegistrationNpr: 300,
      mobileNote:
        "Annual renewal NPR 399 per account (Year 1 registration NPR 300)",
      debitAnnualNpr: 375,
      debitNote:
        "VISA Debit pro-rata NPR 375/yr for 4 years (or NPR 1,500 upfront; SCT-UPI NPR 300/yr)",
      ecomAnnualNpr: null,
      ecomNote: "Domestic debit annual 3DS charge not separately listed",
      pinResetBranchNpr: 50,
      pinNote:
        "Counter mobile password reset NPR 50; Debit PIN regeneration NPR 100",
    },
    sangrila: {
      edition: "Bank service charges, checked 24 November 2026",
      section: "ATM/Debit & Mobile Banking",
      source: "https://shangrilabank.com/standard-charge",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      debitAnnualNpr: 300,
      debitNote: "NPR 300/yr installment for 10 years (free for Year 10)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote:
        "Mobile banking PIN reset Free; Debit Re-PIN NPR 150 (Wrong PIN reset NPR 50)",
    },
    saptakoshi: {
      edition: "14 October 2026 tariff",
      section: "H & K · Cards & Smart Banking",
      source:
        "https://admin.skdbl.com.np/uploads/doc/2083-84-SKDBL-CIR-03-Fees%2C_Chr__Com_-for_Notice_Board-14_10_2026-Anx_II.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 325,
      indiaNote: "NPR 325 plus any ATM access fee levied by Indian banks",
      mobileAnnualNpr: 350,
      mobileNote:
        "Individual Smart Banking NPR 350/yr (Institutional NPR 500/yr)",
      debitAnnualNpr: 400,
      debitNote:
        "NPR 400/yr installment (Year 1 promo free, or NPR 3,000 for 10 years)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 100,
      pinNote:
        "Mobile service/device reset NPR 100 per instance; Debit PIN reissuance NPR 200",
    },
    prime: {
      edition: "18 September 2023 Digital STC",
      section: "pp. 11–12",
      source:
        "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/Digital_banking_STANDARED_TARIFF_OF_CHARGES_18_09_2023a.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote:
        "Basic Plus Individual NPR 350/yr (Basic tier NPR 150/yr, Premium NPR 400/yr)",
      debitAnnualNpr: 350,
      debitNote:
        "NPR 350/yr for 3 years upfront (or NPR 1,000 one-time for 3 years)",
      ecomAnnualNpr: 100,
      pinResetBranchNpr: 0,
      pinNote:
        "Mobile password reset, block and unblock are free; Debit PIN reissuance NPR 150",
    },
    machhapuchchhre: {
      edition: "Asadh 2083 (2026) tariff",
      section: "4.1 & 6, pp. 7 & 15",
      source:
        "https://assets.machbank.com/uploads/Comission_and_Charges/STC%20MBL%202026%20ASADH%2083.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote:
        "Individual annual renewal NPR 350 per account (Senior/Special NPR 300)",
      debitAnnualNpr: 400,
      debitNote: "NPR 400/yr installment for 5 years (NPR 2,000 total)",
      ecomAnnualNpr: 0,
      pinResetBranchNpr: 0,
      pinNote: "Mobile PIN reset Free; Debit PIN regeneration NPR 150",
    },
    garima: {
      edition: "FY 2083/84 tariff (eff. Shrawan 2083)",
      section: "A.3 & A.12",
      source:
        "https://garimabank.com.np/storage/download/1784522590_STC_FY_2083-84.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: "Digibatuwa Individual NPR 350/yr (self-register NPR 250/yr)",
      debitAnnualNpr: 350,
      debitNote:
        "NPR 350/yr for 5 years (NPR 1,750 total, or NPR 1,500 paid upfront)",
      ecomAnnualNpr: 0,
      pinResetBranchNpr: 100,
      pinNote:
        "Mobile modification/service reset NPR 100; Debit PIN re-generation NPR 100",
    },
    muktinath: {
      edition: "Bank tariff schedule, checked 24 November 2026",
      section: "A & B",
      source: "https://muktinathbank.com.np/extra/standard-tariff--charges",
      atmNepalNpr: null,
      atmIndiaNpr: null,
      mobileAnnualNpr: 350,
      mobileRegistrationNpr: 350,
      mobileNote:
        "Subscription NPR 350 (Year 1); annual renewal NPR 350 from Year 2 onwards",
      debitAnnualNpr: 350,
      debitNote: "Annual ATM fee NPR 350 (or NPR 1,500 upfront for 5 years)",
      ecomAnnualNpr: 500,
      ecomNote:
        "Annual International e-commerce Card charge NPR 500; domestic debit e-com not listed",
      pinResetBranchNpr: 50,
      pinNote:
        "Mobile password reset NPR 50 at branch (Free if done yourself); Debit Re-PIN NPR 100",
    },
    lumbini: {
      edition: "Bank tariff schedule, checked 24 November 2026",
      section: "Mobile & VISA Debit Card",
      source:
        "https://www.lumbinibikasbank.com/rates--charges-footer/standard-tariff--charges",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote: "Listed as per VISA Network tariff",
      mobileAnnualNpr: 250,
      mobileRegistrationNpr: 250,
      mobileNote:
        "Individual annual Mobile Banking registration & alert charge NPR 250",
      debitAnnualNpr: 200,
      debitNote: "NPR 200/yr installment (or NPR 1,000 upfront for 5 years)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote:
        "Mobile password/PIN reset NPR 0; Debit PIN re-generation NPR 50",
    },
    mahalaxmi: {
      edition: "Bank tariff schedule, checked 21 November 2026",
      section: "2.19 & 2.21, pp. 13–15",
      source:
        "https://www.mahalaxmibank.com/assets/backend/uploads/StandardTariff%2021112026.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileRegistrationNpr: 350,
      mobileNote:
        "Individual registration NPR 350 & annual renewal NPR 350 (Institution NPR 500)",
      debitAnnualNpr: 350,
      debitNote: "VISA Debit card issuance NPR 350 and annual renewal NPR 350",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 50,
      pinNote:
        "Mobile password reset NPR 50; Debit Green Re-PIN NPR 100 / Paper PIN NPR 150",
    },
    sindhu: {
      edition: "Bank tariff schedule, checked 24 November 2026",
      section: "3.1–3.2",
      source: "https://www.sindhubank.com.np/other-rates/",
      atmNepalNpr: null,
      atmIndiaNpr: null,
      mobileAnnualNpr: 200,
      mobileRegistrationNpr: 0,
      mobileNote: "First-time subscription Free; annual renewal NPR 200",
      debitAnnualNpr: 200,
      debitNote:
        "SCT Debit annual charge NPR 200 (issuance NPR 250, or NPR 1,000 upfront for 5 years)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 50,
      pinNote:
        "Mobile password reset NPR 50; SCT Debit PIN regeneration NPR 100",
    },
    kumari: {
      edition: "Bank card charges, checked 7 December 2026",
      section: "1, 4 & 5",
      source: "https://www.kumaribank.com/cards-service-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileRegistrationNpr: 350,
      mobileNote:
        "Omni Channel (Mobile & Internet Banking): registration NPR 350 and annual charge NPR 350",
      debitAnnualNpr: 500,
      debitNote: "NPR 500/yr installment (or NPR 2,000 upfront for 5 years)",
      ecomAnnualNpr: 100,
      ecomNote: "3-D Secure annual fee NPR 100 (Sec 4)",
      pinResetBranchNpr: 25,
      pinNote:
        "Omni Channel PIN re-generation NPR 25 (Sec 5); Visa Debit PIN re-generation NPR 50 (Sec 1)",
    },
    nimb: {
      edition: "Standard Tariff of Charges, checked 7 December 2026",
      section: "Section 1 & Section 4",
      source:
        "https://www.nimb.com.np/personal-banking/standard-tariff-of-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 300,
      indiaNote:
        "India & Bhutan ATM withdrawal NPR 300 (other countries N/A for domestic card)",
      mobileAnnualNpr: 300,
      mobileNote:
        "NIMB Smart mobile banking subscription NPR 300/yr (Thaili free)",
      debitAnnualNpr: 500,
      debitNote:
        "Visa/MasterCard NPR 500/yr installment for 3 yrs (NepalPay NPR 350; 10% lump-sum discount)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: null,
      pinNote:
        "Debit stationery PIN re-generation NPR 50 (branch); mobile password reset is not separately listed in Section 1",
    },
    "standard-chartered": {
      edition: "Schedule of Charges (eff. 1 June 2026)",
      section: "11 & 12",
      source: "https://av.sc.com/np/others/np-stc-individual.xlsx",
      atmNepalNpr: 15,
      atmIndiaNpr: 400,
      indiaNote: "Listed as Outside Nepal NPR 400 per withdrawal (Sec 11.6)",
      mobileAnnualNpr: 200,
      mobileNote: "Online Banking / SC Mobile annual fee NPR 200 (Sec 12.1)",
      debitAnnualNpr: null,
      debitNote:
        "VISA Platinum Debit Card lists NPR 2,500 on annual installment option or NPR 2,000 lump sum (per-year installment amount unspecified)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 100,
      pinNote:
        "Online Banking password reset through Client Care Centre NPR 100 (Sec 12.2)",
    },
    "rastriya-banijya": {
      edition: "Fee, Commission, Charges & Rates (2083-02-05)",
      section: "10 & 11",
      source:
        "https://www.rbb.com.np/storage/files/13/fees-charges/Fee,%20Comission,%20Charges%20and%20Rates20830205.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote:
        "NPR 250 or 0.5% of INR withdrawal (whichever is higher) plus 0.15% Batta charge",
      mobileAnnualNpr: 300,
      debitAnnualNpr: 300,
      debitNote: "Visa Debit Domestic NPR 300/yr (SCT/UPI NPR 200/yr)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 20,
      pinNote:
        "Mobile password/PIN reset NPR 20 (Sec 10.4); Visa Debit PIN re-generation NPR 50 (Sec 11.12)",
    },
    excel: {
      edition: "Standard Tariff of Charges (eff. Bhadra 2083)",
      section: "B & C, pp. 4–5",
      source:
        "https://edb.com.np/wp-content/uploads/2026/09/Standard-Tariff-of-Charges-2083-1.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileRegistrationNpr: 350,
      mobileNote: "Excel Smart registration/renewal fee NPR 350/yr (Sec C.1)",
      debitAnnualNpr: 450,
      debitNote:
        "5 free Visa ATM withdrawals/mo in Nepal then NPR 15; card NPR 450/yr after first year (or NPR 1,850 upfront for 5 yrs)",
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote:
        "Mobile password reset Nil (Sec C.2); Debit PIN reissuance NPR 100 (Sec B.4)",
    },
    nabil: {
      edition: "2026 Standard Charge Sheet, checked 29 December 2026",
      section: "2.1 & 2.9, pp. 5–8",
      source:
        "https://assets.nabilbank.com/uploads/Documents/Standard%20Charge%20Sheets/standard-charge-sheet-2026-261c6f2e.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote:
        "India & Bhutan ATM cash advance NPR 250 (first 2 off-us Nepal ATM withdrawals per English month free)",
      mobileAnnualNpr: 300,
      mobileRegistrationNpr: 0,
      mobileNote:
        "nBank Mobile Banking / SMS Alert NPR 300/yr (registration Nil; Corporate view-only NPR 1,000/yr)",
      debitAnnualNpr: null,
      debitNote:
        "Visa NPR 2,000 / MasterCard NPR 2,500 subscription payable in equal installments over card validity (tenure not printed in sheet)",
      ecomAnnualNpr: 100,
      ecomNote:
        "Nabil-eSecure annual fee NPR 100 for domestic debit cards (Sec 2.1, p. 6)",
      pinResetBranchNpr: 0,
      pinResetChannel: "unspecified",
      pinNote:
        "nBank password reset Nil (Sec 2.9, p. 8); physical debit card PIN reissuance NPR 250 (Sec 2.1, p. 6)",
    },
  };

export const everydayBankIds = Object.keys(
  everydayTariffs,
) as (keyof typeof everydayTariffs)[];
