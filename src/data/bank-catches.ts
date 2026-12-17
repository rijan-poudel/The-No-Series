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
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "9 · FD Premature",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: {
      en: "Before 3 months: no interest up to 29 days, then lowest published Call account rate. After 3 months: 2% below contract rate for the actual period held.",
      ne: "३ महिनाअघि: २९ दिनसम्म ब्याज नदिने, त्यसपछि कल खाताको न्यूनतम प्रकाशित दर। ३ महिनापछि: बसेको अवधिका लागि सम्झौता दरभन्दा २% कम।",
    },
  },
  {
    bankId: "siddhartha",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1.11",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: {
      en: "Under 3 months: no interest. After 3 months: lower of opening coupon rate or prevailing rate for the same period, minus 2% p.a. premature charge.",
      ne: "३ महिनाभित्र ब्याज नदिने। ३ महिनापछि: खोल्दाको दर वा हालको सोही अवधिको दरमध्ये कमबाट वार्षिक २% समयपूर्व शुल्क घटाउने।",
    },
  },
  {
    bankId: "laxmi-sunrise",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1.1.19",
    source: "https://www.laxmisunrise.com/rates/schedule-of-service-charges/",
    summary: {
      en: "Paid at the lowest savings account interest rate (comparing opening time and current time, whichever is lower).",
      ne: "खाता खोल्दा वा हालको समयमध्ये कम रहेको न्यूनतम बचत खाता ब्याजदर मात्र दिइन्छ।",
    },
  },
  {
    bankId: "global-ime",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "8.15, p. 9",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: {
      en: "Within 3 months: lowest savings rate from opening. After 3 months: 2% below FD coupon rate (floored at lowest savings rate).",
      ne: "३ महिनाभित्र न्यूनतम बचत दर। ३ महिनापछि मुद्दती दरभन्दा २% कम (तर न्यूनतम बचत दरभन्दा तल नझर्ने)।",
    },
  },
  {
    bankId: "sanima",
    edition: {
      en: "27 January 2026 tariff",
      ne: "२७ जनवरी २०२६ को शुल्क सूची",
    },
    section: "FD Liquidation, p. 8",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: {
      en: "Under 3 months: lowest prevailing savings rate. At or after 3 months: 1%–2% (or rate gap) premature charge on remaining days plus NPR 500 processing fee.",
      ne: "३ महिनाभित्र हालको न्यूनतम बचत दर। ३ महिना वा पछि: बाँकी दिनका लागि १%–२% (वा दर अन्तर) शुल्क र रु ५०० प्रशोधन शुल्क।",
    },
  },
  {
    bankId: "citizens",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "24 · FD Premature",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: {
      en: "Deducts 2% from the applicable FD interest rate for the period held (or applies the comparative lower rate per policy).",
      ne: "राखिएको अवधिका लागि लागू हुने मुद्दती ब्याजदरबाट २% कट्टा गरिन्छ।",
    },
  },
  {
    bankId: "adbl",
    edition: {
      en: "Shrawan 2082 (August 2025) tariff",
      ne: "साउन २०८२ (अगस्ट २०२५) को शुल्क सूची",
    },
    section: "1.2 · Fixed Deposit",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: {
      en: "Lists a premature closure charge of 3% of the principal amount for the remaining period (lost FD slip reissue NPR 1,000).",
      ne: "बाँकी अवधिको साँवा रकममा ३% समयपूर्व बन्द शुल्क उल्लेख छ (हराएको रसिद पुनः जारी रु १,०००)।",
    },
  },
  {
    bankId: "prime",
    edition: {
      en: "18 September 2023 tariff",
      ne: "१८ सेप्टेम्बर २०२३ को शुल्क सूची",
    },
    section: "Other Charges · p. 5",
    source:
      "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/AC_Operations_STANDARED_TARIFF_OF_CHARGES_18_09_2023.pdf",
    summary: {
      en: "Flat 1.5% FD breaking charge on the amount withdrawn prior to maturity (subject to management approval).",
      ne: "अवधि पुग्नुअघि झिकिएको मुद्दती रकममा १.५% समतल समयपूर्व शुल्क लाग्छ (व्यवस्थापन स्वीकृतिमा निर्भर)।",
    },
  },
  {
    bankId: "sangrila",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "FD Premature",
    source: "https://shangrilabank.com/standard-charge",
    summary: {
      en: "Pays 50% of the contracted FD rate or the prevailing lowest savings rate, whichever is lower.",
      ne: "मुद्दती सम्झौता दरको ५०% वा हालको न्यूनतम बचत दरमध्ये जुन कम छ सोही ब्याज दिइन्छ।",
    },
  },
  {
    bankId: "sindhu",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1.11 · Customer Services",
    source: "https://www.sindhubank.com.np/other-rates/",
    summary: {
      en: "No interest if withdrawn within 3 months. After 3 months: normal savings rate minus 2% penalty instead of coupon rate.",
      ne: "३ महिनाभित्र झिके ब्याज नदिने। ३ महिनापछि: साधारण बचत दरबाट २% जरिवाना घटाएर दिइन्छ।",
    },
  },
];

export const inwardRemittanceRules: readonly BankCatchRule[] = [
  {
    bankId: "everest",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "14.2–14.3",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: {
      en: "Inward remittance credit is Nil (as per NRB provision). Inward SWIFT return charge (INR): INR 2,500.",
      ne: "आउने विप्रेषण खातामा जम्मा गर्न निःशुल्क। इन्वर्ड स्विफ्ट फिर्ता शुल्क (भारु): भारु २,५००।",
    },
  },
  {
    bankId: "nepal-sbi",
    edition: {
      en: "1 June 2026 service charges",
      ne: "१ जुन २०२६ को सेवा शुल्क",
    },
    section: "13.1–13.2, p. 4",
    source:
      "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
    summary: {
      en: "Handling charge for NSBL account holders is Nil; mandatory correspondent bank charges (such as SBI Frankfurt EUR 5 or SCB NY USD 5 on OUR mismatches) are recovered on actual basis.",
      ne: "खातावालाको ह्यान्डलिङ शुल्क निःशुल्क; मध्यस्थकर्ता बैंकको वास्तविक शुल्क (जस्तै एसबीआई फ्र्याङ्कफर्ट युरो ५ वा एससीबी न्युयोर्क डलर ५) असुल गरिन्छ।",
    },
  },
  {
    bankId: "nic-asia",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "2.14 & 2.16, p. 16",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    summary: {
      en: "Credit to customer LCY account is Nil, except SHA/BEN SWIFT (field 71a): USD/GBP <50 Free, 50–500 is 5, 500+ is 10; AUD/SGD 10/15. Return through Nostro: USD 50.",
      ne: "ग्राहकको खातामा जम्मा निःशुल्क, तर SHA/BEN स्विफ्ट (७१क) मा: डलर/पाउन्ड <५० निःशुल्क, ५०–५०० मा ५, ५००+ मा १० कटिन्छ। नोस्ट्रो फिर्ता: डलर ५०।",
    },
  },
  {
    bankId: "siddhartha",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "2.7.4 & 2.8",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: {
      en: "SHA/BEN inward remittance (field 71a): USD/EUR/GBP/CHF ≤200 Free, 200–1000 is 5, 1000+ is 10; AUD/CAD ≤200 Free, 200–1000 is 10, 1000+ is 15. Nostro refund: USD 25 up to USD 2,000, USD 50 above.",
      ne: "SHA/BEN (७१क) मा: डलर/युरो/पाउन्ड/फ्राङ्क ≤२०० निःशुल्क, २००–१००० मा ५, १०००+ मा १०। नोस्ट्रो फिर्ता: डलर २,००० सम्म डलर २५, त्यसमाथि डलर ५०।",
    },
  },
  {
    bankId: "global-ime",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "7.4, 7.8–7.9, p. 8",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: {
      en: "Inward remittance credit to own account is No Charge (NPR 500 handling for non-customers). Refund of inward remittance via Nostro: USD 15.",
      ne: "आफ्नो खातामा जम्मा निःशुल्क (गैर-ग्राहकका लागि रु ५००)। नोस्ट्रोमार्फत इन्वर्ड विप्रेषण फिर्ता: डलर १५।",
    },
  },
  {
    bankId: "nmb",
    edition: {
      en: "17 September 2026 tariff",
      ne: "१७ सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "2.26, p. 11",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    summary: {
      en: "Credit to own account is Free (transfer to other bank account NPR 2,000). Refund of inward remittance: USD 25 up to USD 5,000, USD 30 above.",
      ne: "आफ्नो खातामा जम्मा निःशुल्क (अन्य बैंकमा सार्न रु २,०००)। विप्रेषण फिर्ता: डलर ५,००० सम्म डलर २५, त्यसमाथि डलर ३०।",
    },
  },
  {
    bankId: "sanima",
    edition: {
      en: "27 January 2026 tariff",
      ne: "२७ जनवरी २०२६ को शुल्क सूची",
    },
    section: "Remittance 1–2, p. 17",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: {
      en: "Inward remittance for customers is Free (0.25% or min NPR 500 for non-customers or transfers to other banks). Nostro refund: USD 25 plus Nostro charges.",
      ne: "ग्राहकका लागि आउने विप्रेषण निःशुल्क (गैर-ग्राहक वा अन्य बैंकमा ०.२५% वा कम्तीमा रु ५००)। नोस्ट्रो फिर्ता: डलर २५ र नोस्ट्रो शुल्क।",
    },
  },
  {
    bankId: "prime",
    edition: {
      en: "18 September 2023 tariff",
      ne: "१८ सेप्टेम्बर २०२३ को शुल्क सूची",
    },
    section: "Remittances · p. 3",
    source:
      "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/AC_Operations_STANDARED_TARIFF_OF_CHARGES_18_09_2023.pdf",
    summary: {
      en: "Inward SWIFT credit for own account holders is Free (transfer to other local BFIs NPR 500). Return of FCY inward remittance: USD 30 + communication; Nostro inquiry NPR 250.",
      ne: "आफ्नै खातावालका लागि आउने स्विफ्ट निःशुल्क (अन्य बैंकमा पठाउन रु ५००)। विदेशी मुद्रा फिर्तामा ३० डलर र सन्देश शुल्क; नोस्ट्रो सोधपुछ रु २५०।",
    },
  },
];

export const chequeAndAccountRules: readonly BankCatchRule[] = [
  {
    bankId: "nepal",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1.6, 1.11–1.12",
    source: "https://www.nepalbank.com.np/personal/service-charge",
    summary: {
      en: "Cheque return for insufficient balance: NPR 250 (Saving) / NPR 500 (Current/Loan). Insufficient minimum balance: Free. Account closure / dormant activation: Free.",
      ne: "अपर्याप्त मौज्दातमा चेक फिर्ता: रु २५० (बचत) / रु ५०० (चालु/कर्जा)। न्यूनतम मौज्दात नपुग्दा र निष्क्रिय खाता खोल्न/बन्द गर्न निःशुल्क।",
    },
  },
  {
    bankId: "siddhartha",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1.7, 1.9",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: {
      en: "Cheque returned unpaid (insufficient balance / stop payment): NPR 500 per cheque per return (recovered when funds arrive if balance is below NPR 500). Account closure: Free.",
      ne: "मौज्दात नपुगेर वा रोक्का कारण चेक फिर्ता भए प्रति चेक रु ५००। खाता बन्द गर्न निःशुल्क।",
    },
  },
  {
    bankId: "everest",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "7.8",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: {
      en: "Cheque return charge for insufficient funds (inward clearing cheques): NPR 200.",
      ne: "इन्वर्ड क्लियरिङमा अपर्याप्त मौज्दातका कारण चेक फिर्ता शुल्क: रु २००।",
    },
  },
  {
    bankId: "global-ime",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "8.4, p. 8",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: {
      en: "Cheque return charge (insufficient fund inward): NPR 500 per cheque. CIB blacklisting / delisting charges: actual.",
      ne: "अपर्याप्त मौज्दातमा चेक फिर्ता (इन्वर्ड): प्रति चेक रु ५००। कालोसूची सिफारिस वा हटाउने शुल्क वास्तविक लाग्ने।",
    },
  },
  {
    bankId: "laxmi-sunrise",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "13.2 & 13.7",
    source: "https://www.laxmisunrise.com/rates/schedule-of-service-charges/",
    summary: {
      en: "Account closure within 6 months: Nil. Dormant release fee: Nil.",
      ne: "६ महिनाभित्र खाता बन्द गर्ने शुल्क र निष्क्रिय (डर्मेन्ट) खाता खुलाउने शुल्क शून्य छ।",
    },
  },
  {
    bankId: "citizens",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1 & 11 · Cheque Services",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: {
      en: "Cheque returned due to insufficient balance: NPR 500. Stop payment request: Free. Uncollected cheque book (over 1 yr): NPR 300–500.",
      ne: "अपर्याप्त मौज्दातमा चेक फिर्ता शुल्क रु ५००। भुक्तानी रोक्का अनुरोध निःशुल्क। १ वर्षसम्म नबुझेको चेकबुक रु ३००–५००।",
    },
  },
  {
    bankId: "adbl",
    edition: {
      en: "Shrawan 2082 (August 2025) tariff",
      ne: "साउन २०८२ (अगस्ट २०२५) को शुल्क सूची",
    },
    section: "1.1 · Cheque",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: {
      en: "Cheque return for insufficient balance: NPR 200. Unused cheque leaves returned on account closure: NPR 10/leaf (not returned: min NPR 250 or NPR 25/leaf).",
      ne: "अपर्याप्त मौज्दात चेक फिर्ता रु २००। खाता बन्द गर्दा बाँकी पन्ना फिर्तामा रु १०/पन्ना (फिर्ता नगरे कम्तीमा रु २५० वा रु २५/पन्ना)।",
    },
  },
  {
    bankId: "prabhu",
    edition: {
      en: "July 2025 tariff",
      ne: "जुलाई २०२५ को शुल्क सूची",
    },
    section: "1.5",
    source:
      "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
    summary: {
      en: "Cheque returned due to insufficient balance over counter or ECC inward: NPR 500 per cheque return.",
      ne: "काउन्टर वा ईसीसीबाट अपर्याप्त मौज्दातमा चेक फिर्ता भएमा प्रति चेक रु ५००।",
    },
  },
  {
    bankId: "lumbini",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "6 & 9 · Cheque Services",
    source:
      "https://www.lumbinibikasbank.com/rates--charges-footer/standard-tariff--charges",
    summary: {
      en: "Cheque returned for insufficient balance (counter & clearing): NPR 200 per cheque. Uncollected cheque book after 6 months: NPR 200.",
      ne: "अपर्याप्त मौज्दात चेक फिर्ता शुल्क रु २०० (काउन्टर र क्लियरिङ दुवै)। ६ महिनासम्म नबुझेको चेकबुक रु २००।",
    },
  },
  {
    bankId: "prime",
    edition: {
      en: "18 September 2023 tariff",
      ne: "१८ सेप्टेम्बर २०२३ को शुल्क सूची",
    },
    section: "Account Operations & Other · p. 1–2, 5",
    source:
      "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/AC_Operations_STANDARED_TARIFF_OF_CHARGES_18_09_2023.pdf",
    summary: {
      en: "Insufficient-balance cheque return: NPR 350 clearing / NPR 300 counter. Account closure Free, but NPR 150 each if cheque book or ATM card not returned. CIB blacklist/delist: NPR 2,000 (<10M) / NPR 3,000 (≥10M). Wrong dispute claim: NPR 300.",
      ne: "चेक फिर्ता रु ३५० (क्लियरिङ) / रु ३०० (काउन्टर)। खाता बन्द निःशुल्क तर चेकबुक/एटीएम फिर्ता नगरे रु १५०/१५०। कालोसूची रु २,०००–३,०००; गलत विवाद दाबी रु ३००।",
    },
  },
  {
    bankId: "mahalaxmi",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "Clearing & Account Closure",
    source: "https://www.mahalaxmibank.com/fees-charges",
    summary: {
      en: "Inward cheque return for insufficient balance: NPR 100. Account closure and first statement Free; duplicate statement NPR 25/page.",
      ne: "अपर्याप्त मौज्दातमा चेक फिर्ता रु १००। खाता बन्द र पहिलो विवरण निःशुल्क; प्रतिलिपि विवरण रु २५/पृष्ठ।",
    },
  },
  {
    bankId: "sangrila",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "Cheque & Card Closure",
    source: "https://shangrilabank.com/standard-charge",
    summary: {
      en: "Cheque return unpaid (insufficient fund / signature differ): NPR 500. Closure without returning unused cheque leaves adds NPR 100; unreturned debit card NPR 200 (Year 1) / NPR 100 thereafter.",
      ne: "चेक फिर्ता रु ५००। बन्द गर्दा बाँकी चेक नबुझाए रु १०० र डेबिट कार्ड नबुझाए रु १००–२०० लाग्छ।",
    },
  },
  {
    bankId: "sindhu",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1.18, 2.22",
    source: "https://www.sindhubank.com.np/other-rates/",
    summary: {
      en: "Inward cheque return for insufficient fund: NPR 300/cheque. Recommending blacklisting/delisting with CIB: NPR 3,000 per recommendation.",
      ne: "अपर्याप्त मौज्दात चेक फिर्ता रु ३००/चेक। कर्जा सूचना केन्द्रमा कालोसूची सिफारिस वा फुकुवा शुल्क रु ३,०००।",
    },
  },
  {
    bankId: "corporate-development",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1.4, 2.8, 2.14",
    source:
      "https://corporatebank.com.np/financials/standard-tariff-and-charges",
    summary: {
      en: "Account closure Free except NPR 20 per unused cheque leaf. Inward cheque return unpaid / bounce presentment: NPR 250.",
      ne: "खाता बन्द निःशुल्क तर प्रयोग नभएको प्रति चेक पन्ना रु २० लाग्छ। चेक फिर्ता/बाउन्स शुल्क रु २५०।",
    },
  },
];

export const creditCardCatchRules: readonly BankCatchRule[] = [
  {
    bankId: "nic-asia",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "4.9, pp. 21–22",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    summary: {
      en: "Interest: 27% p.a. (2.25%/month). ATM cash advance: NPR 300 or 2.5% (own ATM) and NPR 500 + 2.5% (other Nepal ATM). Issuance NPR 3,000 (5 yrs) plus NPR 2,000/yr credit review.",
      ne: "ब्याजदर वार्षिक २७% (मासिक २.२५%)। एटीएम नगद निकासी: आफ्नैमा रु ३०० वा २.५%, अन्य नेपाल एटीएममा रु ५०० + २.५%। जारी रु ३,००० र वार्षिक समीक्षा रु २,०००।",
    },
  },
  {
    bankId: "nmb",
    edition: {
      en: "17 September 2026 tariff",
      ne: "१७ सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "2.14.2, pp. 7–8",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    summary: {
      en: "Monthly interest steps up from 2.50% (cycle 1) to 2.75% (cycle 2) and 3.00% (cycle 3+). ATM cash advance: NPR 100 or 2% (own) / NPR 200 or 2% (other Nepal ATM).",
      ne: "मासिक ब्याज २.५०% बाट दोस्रो बिल चक्रमा २.७५% र तेस्रोदेखि ३.००% सम्म बढ्छ। एटीएम नगद निकासी: आफ्नैमा रु १०० वा २% / अन्यमा रु २०० वा २%।",
    },
  },
  {
    bankId: "sanima",
    edition: {
      en: "27 January 2026 tariff",
      ne: "२७ जनवरी २०२६ को शुल्क सूची",
    },
    section: "10 & 2, pp. 10–11",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: {
      en: "Interest: 24% p.a. Domestic annual charge: NPR 1,000 (joining NPR 1,000). Cash advance: NPR 200 + 1.5% in Nepal, NPR 250 + 2% in India.",
      ne: "ब्याजदर वार्षिक २४%। वार्षिक शुल्क रु १,०००। एटीएम नगद निकासी: नेपालमा रु २०० + १.५%, भारतमा रु २५० + २%।",
    },
  },
  {
    bankId: "siddhartha",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "7.1.3 & 7.1.5",
    source:
      "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
    summary: {
      en: "Annual fee from 1st year: NPR 750 (Standard/SFCC) or NPR 1,000 (UNO). Cash advance at any ATM: NPR 200 + 2% of transaction amount.",
      ne: "पहिलो वर्षदेखि वार्षिक शुल्क रु ७५० (स्ट्यान्डर्ड/एसएफसीसी) वा रु १,००० (उनो)। जुनसुकै एटीएमबाट नगद निकासीमा रु २०० + कारोबारको २%।",
    },
  },
  {
    bankId: "global-ime",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "12, p. 16",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: {
      en: "Classic issuance NPR 1,200, annual management NPR 600 (Gold NPR 2,000 / NPR 1,000). Cash advance: NPR 200 + 2% (own ATM), NPR 300 + 2% (other Visa ATM).",
      ne: "क्लासिक जारी रु १,२०० र वार्षिक व्यवस्थापन रु ६०० (गोल्ड रु २,००० / रु १,०००)। एटीएम नगद निकासी: आफ्नैमा रु २०० + २%, अन्य भिसा एटीएममा रु ३०० + २%।",
    },
  },
  {
    bankId: "everest",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "Credit Card",
    source:
      "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    summary: {
      en: "Issuance NPR 750, annual/renewal NPR 750. Cash advance: NPR 150 (EBL ATM), NPR 250 (Visa Nepal), NPR 350 (Visa India).",
      ne: "जारी रु ७५० र वार्षिक नवीकरण रु ७५०। एटीएम नगद निकासी: एभरेष्टमा रु १५०, नेपाल भिसामा रु २५० र भारत भिसामा रु ३५०।",
    },
  },
  {
    bankId: "prabhu",
    edition: {
      en: "July 2025 tariff",
      ne: "जुलाई २०२५ को शुल्क सूची",
    },
    section: "8.3, 8.8, 8.17–8.19",
    source:
      "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
    summary: {
      en: "Interest 2.5%/month (30% p.a.). Joining NPR 1,000, annual NPR 1,000. Late payment NPR 500, over-limit NPR 500 flat. Cash advance: NPR 100 (own) / NPR 150 (other) + 2%.",
      ne: "ब्याज मासिक २.५% (वार्षिक ३०%)। दर्ता रु १,००० र वार्षिक रु १,०००। ढिला र ओभर-लिमिट शुल्क रु ५००। नगद निकासी रु १००/१५० + २%।",
    },
  },
  {
    bankId: "citizens",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "Domestic Credit Card",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: {
      en: "Interest 2%/month (24% p.a.). Domestic issuance NPR 750, annual NPR 750 (Intl: USD 15/yr). Cash advance: NPR 100 + 2% (own) / NPR 200 + 2% (other ATM).",
      ne: "ब्याज मासिक २% (वार्षिक २४%)। घरेलु जारी रु ७५० र वार्षिक रु ७५०। नगद निकासी रु १०० + २% (आफ्नै) / रु २०० + २% (अन्य एटीएम)।",
    },
  },
  {
    bankId: "adbl",
    edition: {
      en: "Shrawan 2082 (August 2025) tariff",
      ne: "साउन २०८२ (अगस्ट २०२५) को शुल्क सूची",
    },
    section: "2.4 · Visa Credit Card",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: {
      en: "Interest 2%/month (24% p.a.) on purchases and cash advances. Cash advance: NPR 150 in Nepal ATM, NPR 250 in India ATM; PIN reissue NPR 100.",
      ne: "खरिद र नगद दुवैमा मासिक २% (वार्षिक २४%) ब्याज। एटीएम नगद निकासी नेपालमा रु १५० र भारतमा रु २५०; पिन पुनः जारी रु १००।",
    },
  },
];

export const loanAndValuationRules: readonly BankCatchRule[] = [
  {
    bankId: "nmb",
    edition: {
      en: "17 September 2026 tariff",
      ne: "१७ सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "1.0, 1.4, 1.6, 1.8",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    summary: {
      en: "Retail EV Auto Loan admin fee is 0.50% vs 0.75% for ICE Auto, Housing, Education & other retail loans (renewal 0.15%). Swap & >NPR 5M prepayment: 100%/50%/20% of admin fee (<2y / 2–5y / >5y). Partial collateral release NPR 5,000.",
      ne: "विद्युतीय गाडी (EV) कर्जा प्रशासनिक शुल्क ०.५०%, इन्धन गाडी/घर/शिक्षा कर्जा ०.७५% (नवीकरण ०.१५%)। ५० लाखमाथिको समयपूर्व भुक्तानी र स्वापमा २ वर्ष/२–५/५+ वर्ष अनुसार प्रशासनिक शुल्कको १००%/५०%/२०%।",
    },
  },
  {
    bankId: "global-ime",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "10.A–C · Credit",
    source:
      "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    summary: {
      en: "SME/Retail admin fee 0.75% (Corporate 0.01%–0.26%). Floating loan swap & >NPR 5M prepayment: 0.75% (≤2y), 0.375% (2–5y), 0.15% (>5y). Fixed-rate swap/prepayment is 0.75% regardless of tenure.",
      ne: "खुद्रा/एसएमई कर्जा प्रशासनिक शुल्क ०.७५%। परिवर्तनशील कर्जा स्वाप र ५० लाखमाथि समयपूर्व भुक्तानी: ०.७५% (≤२ वर्ष), ०.३७५% (२–५ वर्ष), ०.१५% (>५ वर्ष); स्थिर ब्याजमा ०.७५%।",
    },
  },
  {
    bankId: "sanima",
    edition: {
      en: "27 January 2026 tariff",
      ne: "२७ जनवरी २०२६ को शुल्क सूची",
    },
    section: "8.11–8.18 · Credit",
    source:
      "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
    summary: {
      en: "Prepayment waived on ≤NPR 5M loans or rate/term changes; otherwise 0.75%/0.375%/0.15% (<2y/2–5y/>5y). Where both commitment fee (below 60% utilization) and prepayment apply, the higher of the two is charged.",
      ne: "५० लाखसम्म वा ब्याज/सर्त परिवर्तनमा समयपूर्व शुल्क नलाग्ने; अन्यमा ०.७५%/०.३७५%/०.१५%। कमिटमेन्ट र समयपूर्व शुल्क दुवै लागू भएमा जुन बढी छ सोही लिइन्छ।",
    },
  },
  {
    bankId: "nic-asia",
    edition: {
      en: "September 2026 tariff",
      ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
    },
    section: "9.2–9.5 · Credit",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    summary: {
      en: "Retail/SME admin fee 0.75% (renewal 0.15%; Prime Corporate 0.25%). Floating >NPR 5M prepayment & swap: 0.75%/0.375%/0.15%; ≤NPR 5M Nil. Fixed-rate loan prepayment/swap: 0.75% flat. Commitment fee 0.15% below 60% average utilization.",
      ne: "खुद्रा/एसएमई प्रशासनिक शुल्क ०.७५% (नवीकरण ०.१५%)। ५० लाखमाथि परिवर्तनशील समयपूर्व र स्वाप ०.७५%/०.३७५%/०.१५%; ५० लाखमुनि शून्य। स्थिर ब्याजदरमा ०.७५%।",
    },
  },
  {
    bankId: "nepal-sbi",
    edition: {
      en: "1 June 2026 service charges",
      ne: "१ जुन २०२६ को सेवा शुल्क",
    },
    section: "41–45",
    source:
      "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
    summary: {
      en: "Housing, Education, Mortgage & Share loans 0.75%; Education/Mortgage reprocessing adds NPR 15,000 flat. Prepayment 0.75%/0.375%/0.15% (>NPR 5M); Nil on ≤NPR 5M or rate changes. Collateral partial release NPR 15,000; late financials >NPR 2.5M adds NPR 5,000/month.",
      ne: "घर/शिक्षा/धितो/सेयर कर्जा ०.७५% (शिक्षा/धितो पुनः प्रक्रिया रु १५,०००)। ५० लाखमाथि समयपूर्व ०.७५%/०.३७५%/०.१५%। आंशिक धितो फुकुवा रु १५,०००।",
    },
  },
  {
    bankId: "adbl",
    edition: {
      en: "Shrawan 2082 (August 2025) tariff",
      ne: "साउन २०८२ (अगस्ट २०२५) को शुल्क सूची",
    },
    section: "3, 9–14, 4.1",
    source:
      "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
    summary: {
      en: "Funded loan admin 0.75% (Nil vs FD). Explicit listed-valuator fee tiers: ≤2.5M NPR 4,000; 2.5M–10M 0.15%; 10M–50M 0.10%; >50M 0.08% (max NPR 100,000). Prepayment/swap (>NPR 5M): 100%/50%/20% of admin fee. NOC/LOI NPR 1,000.",
      ne: "प्रशासनिक शुल्क ०.७५% (मुद्दती रसिदविरुद्ध शून्य)। धितो मूल्याङ्कन: २५ लाखसम्म रु ४,०००; २५ लाख–१ करोड ०.१५%; १–५ करोड ०.१०%; ५ करोडमाथि ०.०८% (अधिकतम रु १ लाख)।",
    },
  },
  {
    bankId: "prabhu",
    edition: {
      en: "July 2025 tariff",
      ne: "जुलाई २०२५ को शुल्क सूची",
    },
    section: "7.4 & 15 · Loan Admin",
    source:
      "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
    summary: {
      en: "Consumer, SME & Foneloan 0.75% (Corporate 0.25%–0.50%; Nil vs own FD). Prepayment/swap 0.75%/0.375%/0.15%. Real-estate collateral release on prepayment & LRO/TMO recommendation letters (Ghar Kayam, bluebook transfer): NPR 500. Missing financials extension: NPR 5,000/quarter.",
      ne: "उपभोक्ता/एसएमई/फोनलोन ०.७५%। समयपूर्व/स्वाप ०.७५%/०.३७५%/०.१५%। मालपोत/यातायात सिफारिस र धितो फुकुवा पत्र रु ५००। विवरण नबुझाउँदा म्याद थप रु ५,०००/त्रैमासिक।",
    },
  },
  {
    bankId: "citizens",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "Credit Administration",
    source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
    summary: {
      en: "Consumer loan processing 0.75% (Commercial/Corporate 0.50%). Term-loan commitment fee: 20% of initial management fee on undrawn balance. Prepayment: up to 100% (<2y) / up to 50% (2–5y) of management fee.",
      ne: "उपभोक्ता कर्जा प्रशोधन ०.७५% (व्यावसायिक ०.५०%)। नचलाएको म्यादी कर्जामा कमिटमेन्ट शुल्क व्यवस्थापन शुल्कको २०%। २ वर्षभित्र समयपूर्व भुक्तानीमा १००% सम्म।",
    },
  },
  {
    bankId: "muktinath",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "Loan Administration",
    source: "https://muktinathbank.com.np/extra/standard-tariff--charges",
    summary: {
      en: "B-class retail & SME loans (Home, Auto, Education, Agriculture, Mortgage, Share): 1.00% admin fee (Corporate 0.50%; Energy 0.40%); renewal 0.20%; Nil vs own FD/govt bond.",
      ne: "ख वर्ग खुद्रा र एसएमई कर्जा (घर, अटो, शिक्षा, कृषि, सेयर): १.००% प्रशासनिक शुल्क (कर्पोरेट ०.५०%; ऊर्जा ०.४०%); नवीकरण ०.२०%।",
    },
  },
  {
    bankId: "lumbini",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "1–8 · Loan Charges",
    source:
      "https://www.lumbinibikasbank.com/rates--charges-footer/standard-tariff--charges",
    summary: {
      en: "Retail, SME, Business, Hire-Purchase & Real Estate loans: 1.00% on approved limit (Gold min NPR 500; renewal 0.20%). Commitment fee 0.20% of service charge below 60% utilization.",
      ne: "खुद्रा, एसएमई, हायर-पर्चेज र रियल इस्टेट कर्जा १.००% (सुन न्यूनतम रु ५००; नवीकरण ०.२०%)। ६०% कम उपयोगमा ०.२०% कमिटमेन्ट शुल्क।",
    },
  },
  {
    bankId: "saptakoshi",
    edition: {
      en: "14 October 2026 tariff",
      ne: "१४ अक्टोबर २०२६ को शुल्क सूची",
    },
    section: "A · Loans & Advances",
    source:
      "https://admin.skdbl.com.np/uploads/doc/2083-84-SKDBL-CIR-03-Fees%2C_Chr__Com_-for_Notice_Board-14_10_2026-Anx_II.pdf",
    summary: {
      en: "Retail/business admin fee 1.00% (Management-defined Corporate 0.75%; FD loan Nil; MFI wholesale 0.25%). Swap & >NPR 5M prepayment: 100%/50%/20% of admin fee (≤NPR 5M prepayment Nil). Valuation at actual/mutually agreed cost.",
      ne: "खुद्रा कर्जा प्रशासनिक शुल्क १.००% (कर्पोरेट ०.७५%, मुद्दती रसिदविरुद्ध शून्य)। ५० लाखसम्म समयपूर्व भुक्तानी निःशुल्क; सोभन्दा माथि र स्वापमा १००%/५०%/२०%।",
    },
  },
  {
    bankId: "mahalaxmi",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "Loan Processing & Prepayment",
    source: "https://www.mahalaxmibank.com/fees-charges",
    summary: {
      en: "Loan processing fee 1.00% (renewal 0.20%, OD commitment 0.20%). Prepayment above NPR 5M: 1.00% (1–2y), 0.50% (2–5y), 0.20% (>5y). Loan swap charge listed as 0.20%.",
      ne: "कर्जा प्रशोधन १.००% (नवीकरण र कमिटमेन्ट ०.२०%)। ५० लाखमाथि समयपूर्व भुक्तानी १.००% / ०.५०% / ०.२०%। स्वाप शुल्क ०.२०%।",
    },
  },
  {
    bankId: "sindhu",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "2.5–2.15 · Loans",
    source: "https://www.sindhubank.com.np/other-rates/",
    summary: {
      en: "Loan admin 1.00% (renewal 0.20%, loan against FD +2% over FD coupon). Prepayment: 0.20% of admin fee (waived below NPR 5M). Review time extension adds 0.25%–1.00% of loan limit.",
      ne: "कर्जा प्रशासनिक शुल्क १.००% (नवीकरण ०.२०%)। ५० लाखमुनि समयपूर्व शुल्क माफ, सोमाथि प्रशासनिक शुल्कको ०.२०%। म्याद थप ०.२५%–१.००%।",
    },
  },
  {
    bankId: "corporate-development",
    edition: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
    section: "3.1–3.23 · Loan Charges",
    source:
      "https://corporatebank.com.np/financials/standard-tariff-and-charges",
    summary: {
      en: "Loan admin fee 1.00%. Prepayment up to NPR 5M: Nil. Above NPR 5M prepayment and loan swap: 1.00% (<2y), 0.50% (2–5y), 0.20% (>5y).",
      ne: "कर्जा प्रशासनिक शुल्क १.००%। ५० लाखसम्म समयपूर्व शून्य; ५० लाखमाथि समयपूर्व र स्वापमा १.००% (<२ वर्ष), ०.५०% (२–५ वर्ष), ०.२०% (>५ वर्ष)।",
    },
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
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "everest",
    portalUrl:
      "https://everestbankltd.com/supports/how-do-i/contact/grievance-handling-officer",
    secondaryUrl: "https://gunaso.ebl-zone.com/gunaso/",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "siddhartha",
    portalUrl: "https://www.siddharthabank.com/grievances",
    secondaryUrl: "https://dispute.siddharthabank.com/",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "laxmi-sunrise",
    portalUrl: "https://www.laxmisunrise.com/feedback/",
    portalKind: "feedback",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "citizens",
    portalUrl: "https://www.ctznbank.com/grievance-handling",
    secondaryUrl: "https://www.ctznbank.com/feedback",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "rastriya-banijya",
    portalUrl: "https://www.rbb.com.np/public/index.php/grievance",
    secondaryUrl: "https://www.rbb.com.np/public/index.php/feedback",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "garima",
    portalUrl: "https://garimabank.com.np/grievance-handling",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "muktinath",
    portalUrl:
      "https://muktinathbank.com.np/digital-banking/digital-banking-submenu/digital-banking-support",
    portalKind: "dispute",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "lumbini",
    portalUrl: "https://www.lumbinibikasbank.com/feedback",
    secondaryUrl:
      "https://www.lumbinibikasbank.com/service/services-m/card-disputes",
    portalKind: "dispute",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "kamana-sewa",
    portalUrl: "https://grievance.kamanasewabank.com/feedback",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "shine-resunga",
    portalUrl: "https://srdb.com.np/Grievance-Handling-Officer",
    secondaryUrl: "https://webservices.srdb.com.np/service/dispute-claim",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "sangrila",
    portalUrl: "https://shangrilabank.com/grievance-handling-officer",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "excel",
    portalUrl: "https://edb.com.np/edbl-grievances/",
    secondaryUrl: "https://edb.com.np/dispute-claim/",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
  },
  {
    bankId: "sindhu",
    portalUrl: "https://www.sindhubank.com.np/grievance-handling",
    secondaryUrl: "https://www.sindhubank.com.np/information-grievance-officer",
    portalKind: "grievance",
    checkedAt: {
      en: "Checked 24 November 2026",
      ne: "२४ नोभेम्बर २०२६ मा हेरिएको",
    },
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
  unit: {
    en: "Financial Consumer Protection Unit, Nepal Rastra Bank (Baluwatar, Kathmandu)",
    ne: "वित्तीय ग्राहक संरक्षण इकाई, नेपाल राष्ट्र बैंक (बालुवाटार, काठमाडौं)",
  },
  maxAttachment: "2 MB (JPG, PNG, PDF)",
} as const;
