import type { BankEntry } from "./banks.ts";
import type { Copy } from "../domain/model.ts";

export type BankCatchRule = {
  bankId: BankEntry["id"];
  edition: Copy;
  section: string;
  source: string;
  summary: Copy;
};

export const fdPrematureRules: readonly BankCatchRule[] = [
  {
    bankId: "everest",
    edition: "Checked 24 November 2026",
    section: "9 · FD Premature",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: "Before 3 months: no interest up to 29 days, then lowest published Call account rate. After 3 months: 2% below contract rate for the actual period held.",
  },
  {
    bankId: "siddhartha",
    edition: "Checked 24 November 2026",
    section: "1.11",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: "Under 3 months: no interest. After 3 months: lower of opening coupon rate or prevailing rate for the same period, minus 2% p.a. premature charge.",
  },
  {
    bankId: "laxmi-sunrise",
    edition: "Checked 24 November 2026",
    section: "1.1.19",
    source: "https://www.laxmisunrise.com/rates/schedule-of-service-charges/",
    summary: "Paid at the lowest savings account interest rate (comparing opening time and current time, whichever is lower).",
  },
  {
    bankId: "global-ime",
    edition: "September 2026 tariff",
    section: "8.15, p. 9",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: "Within 3 months: lowest savings rate from opening. After 3 months: 2% below FD coupon rate (floored at lowest savings rate).",
  },
  {
    bankId: "sanima",
    edition: "27 January 2026 tariff",
    section: "FD Liquidation, p. 8",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: "Under 3 months: lowest prevailing savings rate. At or after 3 months: 1%–2% (or rate gap) premature charge on remaining days plus NPR 500 processing fee.",
  },
  {
    bankId: "citizens",
    edition: "Checked 24 November 2026",
    section: "24 · FD Premature",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: "Deducts 2% from the applicable FD interest rate for the period held (or applies the comparative lower rate per policy).",
  },
  {
    bankId: "adbl",
    edition: "Shrawan 2082 (August 2025) tariff",
    section: "1.2 · Fixed Deposit",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: "Lists a premature closure charge of 3% of the principal amount for the remaining period (lost FD slip reissue NPR 1,000).",
  },
  {
    bankId: "prime",
    edition: "18 September 2023 tariff",
    section: "Other Charges · p. 5",
    source:
      "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/AC_Operations_STANDARED_TARIFF_OF_CHARGES_18_09_2023.pdf",
    summary: "Flat 1.5% FD breaking charge on the amount withdrawn prior to maturity (subject to management approval).",
  },
  {
    bankId: "sangrila",
    edition: "Checked 24 November 2026",
    section: "FD Premature",
    source: "https://shangrilabank.com/standard-charge",
    summary: "Pays 50% of the contracted FD rate or the prevailing lowest savings rate, whichever is lower.",
  },
  {
    bankId: "sindhu",
    edition: "Checked 24 November 2026",
    section: "1.11 · Customer Services",
    source: "https://www.sindhubank.com.np/other-rates/",
    summary: "No interest if withdrawn within 3 months. After 3 months: normal savings rate minus 2% penalty instead of coupon rate.",
  },
];

export const inwardRemittanceRules: readonly BankCatchRule[] = [
  {
    bankId: "everest",
    edition: "Checked 24 November 2026",
    section: "14.2–14.3",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: "Inward remittance credit is Nil (as per NRB provision). Inward SWIFT return charge (INR): INR 2,500.",
  },
  {
    bankId: "nepal-sbi",
    edition: "1 June 2026 service charges",
    section: "13.1–13.2, p. 4",
    source:
      "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
    summary: "Handling charge for NSBL account holders is Nil; mandatory correspondent bank charges (such as SBI Frankfurt EUR 5 or SCB NY USD 5 on OUR mismatches) are recovered on actual basis.",
  },
  {
    bankId: "nic-asia",
    edition: "September 2026 tariff",
    section: "2.14 & 2.16, p. 16",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    summary: "Credit to customer LCY account is Nil, except SHA/BEN SWIFT (field 71a): USD/GBP <50 Free, 50–500 is 5, 500+ is 10; AUD/SGD 10/15. Return through Nostro: USD 50.",
  },
  {
    bankId: "siddhartha",
    edition: "Checked 24 November 2026",
    section: "2.7.4 & 2.8",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: "SHA/BEN inward remittance (field 71a): USD/EUR/GBP/CHF ≤200 Free, 200–1000 is 5, 1000+ is 10; AUD/CAD ≤200 Free, 200–1000 is 10, 1000+ is 15. Nostro refund: USD 25 up to USD 2,000, USD 50 above.",
  },
  {
    bankId: "global-ime",
    edition: "September 2026 tariff",
    section: "7.4, 7.8–7.9, p. 8",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: "Inward remittance credit to own account is No Charge (NPR 500 handling for non-customers). Refund of inward remittance via Nostro: USD 15.",
  },
  {
    bankId: "nmb",
    edition: "17 September 2026 tariff",
    section: "2.26, p. 11",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    summary: "Credit to own account is Free (transfer to other bank account NPR 2,000). Refund of inward remittance: USD 25 up to USD 5,000, USD 30 above.",
  },
  {
    bankId: "sanima",
    edition: "27 January 2026 tariff",
    section: "Remittance 1–2, p. 17",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: "Inward remittance for customers is Free (0.25% or min NPR 500 for non-customers or transfers to other banks). Nostro refund: USD 25 plus Nostro charges.",
  },
  {
    bankId: "prime",
    edition: "18 September 2023 tariff",
    section: "Remittances · p. 3",
    source:
      "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/AC_Operations_STANDARED_TARIFF_OF_CHARGES_18_09_2023.pdf",
    summary: "Inward SWIFT credit for own account holders is Free (transfer to other local BFIs NPR 500). Return of FCY inward remittance: USD 30 + communication; Nostro inquiry NPR 250.",
  },
];

export const chequeAndAccountRules: readonly BankCatchRule[] = [
  {
    bankId: "nepal",
    edition: "Checked 24 November 2026",
    section: "1.6, 1.11–1.12",
    source: "https://www.nepalbank.com.np/personal/service-charge",
    summary: "Cheque return for insufficient balance: NPR 250 (Saving) / NPR 500 (Current/Loan). Insufficient minimum balance: Free. Account closure / dormant activation: Free.",
  },
  {
    bankId: "siddhartha",
    edition: "Checked 24 November 2026",
    section: "1.7, 1.9",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: "Cheque returned unpaid (insufficient balance / stop payment): NPR 500 per cheque per return (recovered when funds arrive if balance is below NPR 500). Account closure: Free.",
  },
  {
    bankId: "everest",
    edition: "Checked 24 November 2026",
    section: "7.8",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: "Cheque return charge for insufficient funds (inward clearing cheques): NPR 200.",
  },
  {
    bankId: "global-ime",
    edition: "September 2026 tariff",
    section: "8.4, p. 8",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: "Cheque return charge (insufficient fund inward): NPR 500 per cheque. CIB blacklisting / delisting charges: actual.",
  },
  {
    bankId: "laxmi-sunrise",
    edition: "Checked 24 November 2026",
    section: "13.2 & 13.7",
    source: "https://www.laxmisunrise.com/rates/schedule-of-service-charges/",
    summary: "Account closure within 6 months: Nil. Dormant release fee: Nil.",
  },
  {
    bankId: "citizens",
    edition: "Checked 24 November 2026",
    section: "1 & 11 · Cheque Services",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: "Cheque returned due to insufficient balance: NPR 500. Stop payment request: Free. Uncollected cheque book (over 1 yr): NPR 300–500.",
  },
  {
    bankId: "adbl",
    edition: "Shrawan 2082 (August 2025) tariff",
    section: "1.1 · Cheque",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: "Cheque return for insufficient balance: NPR 200. Unused cheque leaves returned on account closure: NPR 10/leaf (not returned: min NPR 250 or NPR 25/leaf).",
  },
  {
    bankId: "prabhu",
    edition: "July 2025 tariff",
    section: "1.5",
    source:
      "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
    summary: "Cheque returned due to insufficient balance over counter or ECC inward: NPR 500 per cheque return.",
  },
  {
    bankId: "lumbini",
    edition: "Checked 24 November 2026",
    section: "6 & 9 · Cheque Services",
    source:
      "https://www.lumbinibikasbank.com/rates--charges-footer/standard-tariff--charges",
    summary: "Cheque returned for insufficient balance (counter & clearing): NPR 200 per cheque. Uncollected cheque book after 6 months: NPR 200.",
  },
  {
    bankId: "prime",
    edition: "18 September 2023 tariff",
    section: "Account Operations & Other · p. 1–2, 5",
    source:
      "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/AC_Operations_STANDARED_TARIFF_OF_CHARGES_18_09_2023.pdf",
    summary: "Insufficient-balance cheque return: NPR 350 clearing / NPR 300 counter. Account closure Free, but NPR 150 each if cheque book or ATM card not returned. CIB blacklist/delist: NPR 2,000 (<10M) / NPR 3,000 (≥10M). Wrong dispute claim: NPR 300.",
  },
  {
    bankId: "mahalaxmi",
    edition: "Checked 24 November 2026",
    section: "Clearing & Account Closure",
    source: "https://www.mahalaxmibank.com/fees-charges",
    summary: "Inward cheque return for insufficient balance: NPR 100. Account closure and first statement Free; duplicate statement NPR 25/page.",
  },
  {
    bankId: "sangrila",
    edition: "Checked 24 November 2026",
    section: "Cheque & Card Closure",
    source: "https://shangrilabank.com/standard-charge",
    summary: "Cheque return unpaid (insufficient fund / signature differ): NPR 500. Closure without returning unused cheque leaves adds NPR 100; unreturned debit card NPR 200 (Year 1) / NPR 100 thereafter.",
  },
  {
    bankId: "sindhu",
    edition: "Checked 24 November 2026",
    section: "1.18, 2.22",
    source: "https://www.sindhubank.com.np/other-rates/",
    summary: "Inward cheque return for insufficient fund: NPR 300/cheque. Recommending blacklisting/delisting with CIB: NPR 3,000 per recommendation.",
  },
  {
    bankId: "corporate-development",
    edition: "Checked 24 November 2026",
    section: "1.4, 2.8, 2.14",
    source:
      "https://corporatebank.com.np/financials/standard-tariff-and-charges",
    summary: "Account closure Free except NPR 20 per unused cheque leaf. Inward cheque return unpaid / bounce presentment: NPR 250.",
  },
];

export const creditCardCatchRules: readonly BankCatchRule[] = [
  {
    bankId: "nic-asia",
    edition: "September 2026 tariff",
    section: "4.9, pp. 21–22",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    summary: "Interest: 27% p.a. (2.25%/month). ATM cash advance: NPR 300 or 2.5% (own ATM) and NPR 500 + 2.5% (other Nepal ATM). Issuance NPR 3,000 (5 yrs) plus NPR 2,000/yr credit review.",
  },
  {
    bankId: "nmb",
    edition: "17 September 2026 tariff",
    section: "2.14.2, pp. 7–8",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    summary: "Monthly interest steps up from 2.50% (cycle 1) to 2.75% (cycle 2) and 3.00% (cycle 3+). ATM cash advance: NPR 100 or 2% (own) / NPR 200 or 2% (other Nepal ATM).",
  },
  {
    bankId: "sanima",
    edition: "27 January 2026 tariff",
    section: "10 & 2, pp. 10–11",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: "Interest: 24% p.a. Domestic annual charge: NPR 1,000 (joining NPR 1,000). Cash advance: NPR 200 + 1.5% in Nepal, NPR 250 + 2% in India.",
  },
  {
    bankId: "siddhartha",
    edition: "Checked 24 November 2026",
    section: "7.1.3 & 7.1.5",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: "Annual fee from 1st year: NPR 750 (Standard/SFCC) or NPR 1,000 (UNO). Cash advance at any ATM: NPR 200 + 2% of transaction amount.",
  },
  {
    bankId: "global-ime",
    edition: "September 2026 tariff",
    section: "12, p. 16",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: "Classic issuance NPR 1,200, annual management NPR 600 (Gold NPR 2,000 / NPR 1,000). Cash advance: NPR 200 + 2% (own ATM), NPR 300 + 2% (other Visa ATM).",
  },
  {
    bankId: "everest",
    edition: "Checked 24 November 2026",
    section: "Credit Card",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: "Issuance NPR 750, annual/renewal NPR 750. Cash advance: NPR 150 (EBL ATM), NPR 250 (Visa Nepal), NPR 350 (Visa India).",
  },
  {
    bankId: "prabhu",
    edition: "July 2025 tariff",
    section: "8.3, 8.8, 8.17–8.19",
    source:
      "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
    summary: "Interest 2.5%/month (30% p.a.). Joining NPR 1,000, annual NPR 1,000. Late payment NPR 500, over-limit NPR 500 flat. Cash advance: NPR 100 (own) / NPR 150 (other) + 2%.",
  },
  {
    bankId: "citizens",
    edition: "Checked 24 November 2026",
    section: "Domestic Credit Card",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: "Interest 2%/month (24% p.a.). Domestic issuance NPR 750, annual NPR 750 (Intl: USD 15/yr). Cash advance: NPR 100 + 2% (own) / NPR 200 + 2% (other ATM).",
  },
  {
    bankId: "adbl",
    edition: "Shrawan 2082 (August 2025) tariff",
    section: "2.4 · Visa Credit Card",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: "Interest 2%/month (24% p.a.) on purchases and cash advances. Cash advance: NPR 150 in Nepal ATM, NPR 250 in India ATM; PIN reissue NPR 100.",
  },
];

export const loanAndValuationRules: readonly BankCatchRule[] = [
  {
    bankId: "nmb",
    edition: "17 September 2026 tariff",
    section: "1.0, 1.4, 1.6, 1.8",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    summary: "Retail EV Auto Loan admin fee is 0.50% vs 0.75% for ICE Auto, Housing, Education & other retail loans (renewal 0.15%). Swap & >NPR 5M prepayment: 100%/50%/20% of admin fee (<2y / 2–5y / >5y). Partial collateral release NPR 5,000.",
  },
  {
    bankId: "global-ime",
    edition: "September 2026 tariff",
    section: "10.A–C · Credit",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: "SME/Retail admin fee 0.75% (Corporate 0.01%–0.26%). Floating loan swap & >NPR 5M prepayment: 0.75% (≤2y), 0.375% (2–5y), 0.15% (>5y). Fixed-rate swap/prepayment is 0.75% regardless of tenure.",
  },
  {
    bankId: "sanima",
    edition: "27 January 2026 tariff",
    section: "8.11–8.18 · Credit",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: "Prepayment waived on ≤NPR 5M loans or rate/term changes; otherwise 0.75%/0.375%/0.15% (<2y/2–5y/>5y). Where both commitment fee (below 60% utilization) and prepayment apply, the higher of the two is charged.",
  },
  {
    bankId: "nic-asia",
    edition: "September 2026 tariff",
    section: "9.2–9.5 · Credit",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    summary: "Retail/SME admin fee 0.75% (renewal 0.15%; Prime Corporate 0.25%). Floating >NPR 5M prepayment & swap: 0.75%/0.375%/0.15%; ≤NPR 5M Nil. Fixed-rate loan prepayment/swap: 0.75% flat. Commitment fee 0.15% below 60% average utilization.",
  },
  {
    bankId: "nepal-sbi",
    edition: "1 June 2026 service charges",
    section: "41–45",
    source:
      "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
    summary: "Housing, Education, Mortgage & Share loans 0.75%; Education/Mortgage reprocessing adds NPR 15,000 flat. Prepayment 0.75%/0.375%/0.15% (>NPR 5M); Nil on ≤NPR 5M or rate changes. Collateral partial release NPR 15,000; late financials >NPR 2.5M adds NPR 5,000/month.",
  },
  {
    bankId: "adbl",
    edition: "Shrawan 2082 (August 2025) tariff",
    section: "3, 9–14, 4.1",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: "Funded loan admin 0.75% (Nil vs FD). Explicit listed-valuator fee tiers: ≤2.5M NPR 4,000; 2.5M–10M 0.15%; 10M–50M 0.10%; >50M 0.08% (max NPR 100,000). Prepayment/swap (>NPR 5M): 100%/50%/20% of admin fee. NOC/LOI NPR 1,000.",
  },
  {
    bankId: "prabhu",
    edition: "July 2025 tariff",
    section: "7.4 & 15 · Loan Admin",
    source:
      "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
    summary: "Consumer, SME & Foneloan 0.75% (Corporate 0.25%–0.50%; Nil vs own FD). Prepayment/swap 0.75%/0.375%/0.15%. Real-estate collateral release on prepayment & LRO/TMO recommendation letters (Ghar Kayam, bluebook transfer): NPR 500. Missing financials extension: NPR 5,000/quarter.",
  },
  {
    bankId: "citizens",
    edition: "Checked 24 November 2026",
    section: "Credit Administration",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: "Consumer loan processing 0.75% (Commercial/Corporate 0.50%). Term-loan commitment fee: 20% of initial management fee on undrawn balance. Prepayment: up to 100% (<2y) / up to 50% (2–5y) of management fee.",
  },
  {
    bankId: "muktinath",
    edition: "Checked 24 November 2026",
    section: "Loan Administration",
    source: "https://muktinathbank.com.np/extra/standard-tariff--charges",
    summary: "B-class retail & SME loans (Home, Auto, Education, Agriculture, Mortgage, Share): 1.00% admin fee (Corporate 0.50%; Energy 0.40%); renewal 0.20%; Nil vs own FD/govt bond.",
  },
  {
    bankId: "lumbini",
    edition: "Checked 24 November 2026",
    section: "1–8 · Loan Charges",
    source:
      "https://www.lumbinibikasbank.com/rates--charges-footer/standard-tariff--charges",
    summary: "Retail, SME, Business, Hire-Purchase & Real Estate loans: 1.00% on approved limit (Gold min NPR 500; renewal 0.20%). Commitment fee 0.20% of service charge below 60% utilization.",
  },
  {
    bankId: "saptakoshi",
    edition: "14 October 2026 tariff",
    section: "A · Loans & Advances",
    source:
      "https://admin.skdbl.com.np/uploads/doc/2083-84-SKDBL-CIR-03-Fees%2C_Chr__Com_-for_Notice_Board-14_10_2026-Anx_II.pdf",
    summary: "Retail/business admin fee 1.00% (Management-defined Corporate 0.75%; FD loan Nil; MFI wholesale 0.25%). Swap & >NPR 5M prepayment: 100%/50%/20% of admin fee (≤NPR 5M prepayment Nil). Valuation at actual/mutually agreed cost.",
  },
  {
    bankId: "mahalaxmi",
    edition: "Checked 24 November 2026",
    section: "Loan Processing & Prepayment",
    source: "https://www.mahalaxmibank.com/fees-charges",
    summary: "Loan processing fee 1.00% (renewal 0.20%, OD commitment 0.20%). Prepayment above NPR 5M: 1.00% (1–2y), 0.50% (2–5y), 0.20% (>5y). Loan swap charge listed as 0.20%.",
  },
  {
    bankId: "sindhu",
    edition: "Checked 24 November 2026",
    section: "2.5–2.15 · Loans",
    source: "https://www.sindhubank.com.np/other-rates/",
    summary: "Loan admin 1.00% (renewal 0.20%, loan against FD +2% over FD coupon). Prepayment: 0.20% of admin fee (waived below NPR 5M). Review time extension adds 0.25%–1.00% of loan limit.",
  },
  {
    bankId: "corporate-development",
    edition: "Checked 24 November 2026",
    section: "3.1–3.23 · Loan Charges",
    source:
      "https://corporatebank.com.np/financials/standard-tariff-and-charges",
    summary: "Loan admin fee 1.00%. Prepayment up to NPR 5M: Nil. Above NPR 5M prepayment and loan swap: 1.00% (<2y), 0.50% (2–5y), 0.20% (>5y).",
  },
];

export type BankGrievanceSource = {
  bankId: BankEntry["id"];
  portalUrl: string;
  secondaryUrl?: string;
  portalKind: "grievance" | "dispute" | "feedback";
  checkedAt: Copy;
};

export const bankGrievanceSources: readonly BankGrievanceSource[] = [
  {
    bankId: "nepal",
    portalUrl: "https://www.nepalbank.com.np/grievance",
    secondaryUrl: "https://www.nepalbank.com.np/feedback/store",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "everest",
    portalUrl:
      "https://everestbankltd.com/supports/how-do-i/contact/grievance-handling-officer",
    secondaryUrl: "https://gunaso.ebl-zone.com/gunaso/",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "siddhartha",
    portalUrl: "https://www.siddharthabank.com/grievances",
    secondaryUrl: "https://dispute.siddharthabank.com/",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "laxmi-sunrise",
    portalUrl: "https://www.laxmisunrise.com/feedback/",
    portalKind: "feedback",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "citizens",
    portalUrl: "https://www.ctznbank.com/grievance-handling",
    secondaryUrl: "https://www.ctznbank.com/feedback",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "rastriya-banijya",
    portalUrl: "https://www.rbb.com.np/public/index.php/grievance",
    secondaryUrl: "https://www.rbb.com.np/public/index.php/feedback",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "garima",
    portalUrl: "https://garimabank.com.np/grievance-handling",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "muktinath",
    portalUrl:
      "https://muktinathbank.com.np/digital-banking/digital-banking-submenu/digital-banking-support",
    portalKind: "dispute",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "lumbini",
    portalUrl: "https://www.lumbinibikasbank.com/feedback",
    secondaryUrl:
      "https://www.lumbinibikasbank.com/service/services-m/card-disputes",
    portalKind: "dispute",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "kamana-sewa",
    portalUrl: "https://grievance.kamanasewabank.com/feedback",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "shine-resunga",
    portalUrl: "https://srdb.com.np/Grievance-Handling-Officer",
    secondaryUrl: "https://webservices.srdb.com.np/service/dispute-claim",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "sangrila",
    portalUrl: "https://shangrilabank.com/grievance-handling-officer",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "excel",
    portalUrl: "https://edb.com.np/edbl-grievances/",
    secondaryUrl: "https://edb.com.np/dispute-claim/",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
  {
    bankId: "sindhu",
    portalUrl: "https://www.sindhubank.com.np/grievance-handling",
    secondaryUrl: "https://www.sindhubank.com.np/information-grievance-officer",
    portalKind: "grievance",
    checkedAt: "Checked 24 November 2026",
  },
];

export function grievanceSourceForBank(
  bankId: BankEntry["id"],
): BankGrievanceSource | undefined {
  return bankGrievanceSources.find((item) => item.bankId === bankId);
}

export const nrbGunaso = {
  portalUrl: "https://gunaso.nrb.org.np/",
  email: "gunaso@nrb.org.np",
  phones: ["01-5719605", "01-4414552 (Ext. 172 / 180)"],
  unit: "Financial Consumer Protection Unit, Nepal Rastra Bank (Baluwatar, Kathmandu)",
  maxAttachment: "2 MB (JPG, PNG, PDF)",
} as const;
