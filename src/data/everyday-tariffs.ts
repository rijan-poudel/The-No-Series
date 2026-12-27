import type { BankEntry } from "./banks.ts";
import type { Copy } from "../domain/model.ts";
import type { StatedDate } from "../domain/freshness.ts";

export type EverydayTariff = {
  edition: Copy;
  // The dates the edition label states.
  publishedOn?: StatedDate;
  checkedOn?: StatedDate;
  section: string;
  source: string;
  atmNepalNpr: number | null;
  atmIndiaNpr: number | null;
  indiaNote?: Copy;
  mobileAnnualNpr: number | null;
  mobileNote?: Copy;
  debitAnnualNpr: number | null;
  debitNote?: Copy;
  ecomAnnualNpr: number | null;
  ecomNote?: Copy;
  pinResetBranchNpr: number | null;
  pinNote?: Copy;
};

export const everydayTariffs: Partial<Record<BankEntry["id"], EverydayTariff>> =
  {
    nepal: {
      edition: {
        en: "Bank service charges, checked 24 November 2026",
        ne: "बैंकको सेवा शुल्क, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "2.1–2.2, 8.1",
      source: "https://www.nepalbank.com.np/personal/service-charge",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote: {
        en: "Domestic debit card India ATM fee not separately listed (NBL Travel Card international ATM is NPR 250)",
        ne: "घरेलु डेबिट कार्डको भारत एटीएम शुल्क छुट्टै खुलाइएको छैन (ट्राभल कार्डको अन्तर्राष्ट्रिय एटीएम शुल्क रु २५० छ)",
      },
      mobileAnnualNpr: 300,
      mobileNote: {
        en: "Charged per account",
        ne: "प्रति खाता लाग्छ",
      },
      debitAnnualNpr: 300,
      debitNote: {
        en: "Domestic VISA Debit Card annual renewal (NPR 300 issuance)",
        ne: "घरेलु भिसा डेबिट कार्ड वार्षिक नवीकरण (जारी रु ३००)",
      },
      ecomAnnualNpr: null,
      ecomNote: {
        en: "Instant Debit Card lists NPR 100 one-time e-commerce activation; annual fee unconfirmed",
        ne: "इन्स्ट्यान्ट डेबिट कार्डमा एकमुष्ट इ-कमर्स सक्रिय शुल्क रु १०० उल्लेख छ; वार्षिक शुल्क खुलेको छैन",
      },
      pinResetBranchNpr: 50,
      pinNote: {
        en: "Mobile banking PIN reset (Sec 8.1); Debit PIN regeneration NPR 50",
        ne: "मोबाइल बैंकिङ पिन रिसेट (दफा ८.१); डेबिट पिन पुनः जारी रु ५०",
      },
    },
    "nepal-sbi": {
      edition: {
        en: "1 June 2026 service charges",
        ne: "१ जुन २०२६ को सेवा शुल्क",
      },
      publishedOn: "2026-06-01",
      section: "27.1–27.8, 30.1–30.3",
      source:
        "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
      atmNepalNpr: 15,
      atmIndiaNpr: 200,
      indiaNote: {
        en: "SBIG ATMs in India (Sec 27.8); other VISA ATMs in India may differ",
        ne: "भारतका एसबीआईजी एटीएममा (दफा २७.८); अन्य भिसा एटीएममा फरक हुन सक्छ",
      },
      mobileAnnualNpr: 200,
      debitAnnualNpr: 400,
      debitNote: {
        en: "Standard card 5-year issuance installment (or NPR 2,000 upfront); separate annual renewal Nil",
        ne: "स्ट्यान्डर्ड कार्ड ५ वर्षे किस्ता (वा एकमुष्ट रु २,०००); छुट्टै वार्षिक नवीकरण निःशुल्क",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Yono mobile Re-PIN Nil (Sec 30.3); Debit card Re-PIN NPR 100 (Sec 27.4)",
        ne: "योनो मोबाइल पिन रिसेट निःशुल्क (दफा ३०.३); डेबिट कार्ड पिन रु १०० (दफा २७.४)",
      },
    },
    everest: {
      edition: {
        en: "Bank service charges, checked 24 November 2026",
        ne: "बैंकको सेवा शुल्क, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "ATM/Card Services & Omni Banking",
      source:
        "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
      atmNepalNpr: 15,
      atmIndiaNpr: 300,
      mobileAnnualNpr: 300,
      mobileNote: {
        en: "Individual Omni Banking + SMS Alert bundle (SMS Alert only: NPR 200)",
        ne: "व्यक्तिगत ओमनी बैंकिङ र एसएमएस सूचना सँगै (एसएमएस मात्र रु २००)",
      },
      debitAnnualNpr: 400,
      debitNote: {
        en: "NPR 400/yr for 4 years (or NPR 1,500 upfront); separate annual fee Nil",
        ne: "४ वर्षसम्म वार्षिक रु ४०० (वा एकमुष्ट रु १,५००); छुट्टै वार्षिक शुल्क शून्य",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 75,
      pinNote: {
        en: "Branch Omni PIN reset NPR 75; self-service reset Free",
        ne: "शाखाबाट ओमनी पिन रिसेट रु ७५; आफैँ रिसेट निःशुल्क",
      },
    },
    "nic-asia": {
      edition: {
        en: "September 2026 tariff",
        ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
      },
      publishedOn: "2026-09",
      section: "4.5–4.6",
      source:
        "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote: {
        en: "NPR 250 or 0.5% of transaction, whichever is higher (depends on withdrawal amount)",
        ne: "रु २५० वा कारोबार रकमको ०.५% मध्ये जुन बढी हुन्छ (रकममा निर्भर)",
      },
      mobileAnnualNpr: 375,
      mobileNote: {
        en: "Individuals in Nepal; international-number mobile banking is NPR 1,500/yr",
        ne: "नेपालका व्यक्तिगत ग्राहक; विदेशी नम्बरबाट मोबाइल बैंकिङ रु १,५००/वर्ष",
      },
      debitAnnualNpr: 550,
      debitNote: {
        en: "5 annual installments (or NPR 2,500 one-time for 5 years)",
        ne: "५ वार्षिक किस्ता (वा ५ वर्षका लागि एकमुष्ट रु २,५००)",
      },
      ecomAnnualNpr: 100,
      pinResetBranchNpr: 100,
      pinNote: {
        en: "Branch or international-number PIN reset NPR 100; free from digital medium",
        ne: "शाखा वा विदेशी नम्बरबाट पिन रिसेट रु १००; डिजिटल माध्यमबाट निःशुल्क",
      },
    },
    "global-ime": {
      edition: {
        en: "September 2026 tariff",
        ne: "सेप्टेम्बर २०२६ को शुल्क सूची",
      },
      publishedOn: "2026-09",
      section: "12 & 14, pp. 14–17",
      source:
        "https://gibl-assets.gibl.com.np/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote: {
        en: "Visa Network in India & Bhutan",
        ne: "भारत र भुटानको भिसा नेटवर्कमा",
      },
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Standard annual renewal (Global Janmabhumi Bachat Khata: NPR 700)",
        ne: "सामान्य वार्षिक नवीकरण (ग्लोबल जन्मभूमि बचत खातामा रु ७००)",
      },
      debitAnnualNpr: 400,
      debitNote: {
        en: "Global Visa Debit 5-year installment (or NPR 1,900 upfront; SCT-UPI NPR 350/yr)",
        ne: "ग्लोबल भिसा डेबिट ५ वर्षे किस्ता (वा एकमुष्ट रु १,९००; एससीटी-यूपीआई रु ३५०/वर्ष)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: null,
      pinNote: {
        en: "Mobile PIN reset unconfirmed; Debit card PIN regeneration NPR 150",
        ne: "मोबाइल पिन रिसेट खुलेको छैन; डेबिट कार्ड पिन पुनः जारी रु १५०",
      },
    },
    siddhartha: {
      edition: {
        en: "Bank tariff schedule, checked 24 November 2026",
        ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "7.1.1–7.1.5",
      source:
        "https://www.siddharthabank.com/rates-charges-limit/standard-tariff-of-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote: {
        en: "Visa Network International ATM withdrawal",
        ne: "भिसा नेटवर्क अन्तर्राष्ट्रिय एटीएम निकासी",
      },
      mobileAnnualNpr: 300,
      mobileNote: {
        en: "BankSmart / SMS Alert annual subscription per user",
        ne: "बैंकस्मार्ट / एसएमएस सूचना वार्षिक शुल्क प्रति प्रयोगकर्ता",
      },
      debitAnnualNpr: 400,
      debitNote: {
        en: "SBL Standard Debit Card annual subscription (or NPR 1,600 bulk)",
        ne: "एसबीएल स्ट्यान्डर्ड डेबिट कार्ड वार्षिक शुल्क (वा एकमुष्ट रु १,६००)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "BankSmart password reset / new PIN NPR 0; Debit card PIN reissue NPR 150",
        ne: "बैंकस्मार्ट पासवर्ड/पिन रिसेट निःशुल्क; डेबिट कार्ड पिन रु १५०",
      },
    },
    "laxmi-sunrise": {
      edition: {
        en: "Bank tariff schedule, checked 24 November 2026",
        ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "2.1–2.13, 7.1–7.2",
      source: "https://www.laxmisunrise.com/rates/schedule-of-service-charges/",
      atmNepalNpr: 15,
      atmIndiaNpr: 350,
      indiaNote: {
        en: "NPR 350 plus other bank's charges in India",
        ne: "रु ३५० र भारतीय बैंकको अतिरिक्त शुल्क",
      },
      mobileAnnualNpr: 250,
      mobileNote: {
        en: "Individual Mobile Money (Green Package with I-BankXP & Mero Share: NPR 400/yr)",
        ne: "व्यक्तिगत मोबाइल मनी (आइ-ब्याङ्क र मेरो सेयरसहित ग्रीन प्याकेज रु ४००/वर्ष)",
      },
      debitAnnualNpr: 400,
      debitNote: {
        en: "NPR 400/yr for 5 years (or NPR 1,500 upfront)",
        ne: "५ वर्षसम्म वार्षिक रु ४०० (वा एकमुष्ट रु १,५००)",
      },
      ecomAnnualNpr: 0,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Mobile Money PIN reset & Debit Green Pin Nil; branch debit PIN re-generation NPR 200",
        ne: "मोबाइल मनी पिन रिसेट र डेबिट ग्रीन पिन निःशुल्क; शाखाबाट डेबिट पिन रु २००",
      },
    },
    nmb: {
      edition: {
        en: "17 September 2026 tariff",
        ne: "१७ सेप्टेम्बर २०२६ को शुल्क सूची",
      },
      publishedOn: "2026-09-17",
      section: "2.14.1, 2.18.2",
      source: "https://nmb.com.np/np/download/standard-tariff-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote: {
        en: "NPR 250 plus Indian bank ATM access fee",
        ne: "रु २५० र भारतीय बैंकको एटीएम पहुँच शुल्क",
      },
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "NMB Omni Mobile/Web annual fee from 2nd year (registration NPR 350)",
        ne: "एनएमबी ओमनी मोबाइल/वेब दोस्रो वर्षदेखि वार्षिक शुल्क (दर्ता रु ३५०)",
      },
      debitAnnualNpr: 500,
      debitNote: {
        en: "NMB Visa Debit 5-year annual installment (NPR 2,500 total)",
        ne: "एनएमबी भिसा डेबिट ५ वर्षे वार्षिक किस्ता (कुल रु २,५००)",
      },
      ecomAnnualNpr: 100,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Omni PIN reissuance Nil; Debit card PIN reissuance NPR 150",
        ne: "ओमनी पिन पुनः जारी निःशुल्क; डेबिट कार्ड पिन रु १५०",
      },
    },
    sanima: {
      edition: {
        en: "27 January 2026 tariff",
        ne: "२७ जनवरी २०२६ को शुल्क सूची",
      },
      publishedOn: "2026-01-27",
      section: "1.1–1.3, 4.2–4.3, 6.1",
      source:
        "https://cms.sanimabank.com/framework/uploads/STC%2027th%20January.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Sanima SMS / Mobile / Premium Banking annual fee (Joining NPR 350)",
        ne: "सानिमा एसएमएस / मोबाइल / प्रिमियम बैंकिङ वार्षिक शुल्क (दर्ता रु ३५०)",
      },
      debitAnnualNpr: 500,
      debitNote: {
        en: "NPR 500/yr for 5 years (or NPR 2,000 upfront)",
        ne: "५ वर्षसम्म वार्षिक रु ५०० (वा एकमुष्ट रु २,०००)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Mobile PIN reset Nil; Debit card forgotten Re-Pin NPR 150",
        ne: "मोबाइल पिन रिसेट निःशुल्क; डेबिट कार्ड बिर्सेको पिन रु १५०",
      },
    },
    citizens: {
      edition: {
        en: "Bank service charges, checked 24 November 2026",
        ne: "बैंकको सेवा शुल्क, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "Mobile Banking & VISA Debit Card",
      source: "https://www.ctznbank.com/interest-rate/fees-and-commission",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote: {
        en: "NPR 250 + (Transaction Amount × 1.6015) per Visa ATM withdrawal in India",
        ne: "भारतका भिसा एटीएमबाट निकासीमा रु २५० + (कारोबार रकम × १.६०१५)",
      },
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Annual renewal NPR 350 (registration free for first 3 months; +NPR 350 per extra unlinked account)",
        ne: "वार्षिक नवीकरण रु ३५० (पहिलो ३ महिना दर्ता निःशुल्क; असम्बद्ध अतिरिक्त खातामा रु ३५० थपिन्छ)",
      },
      debitAnnualNpr: 400,
      debitNote: {
        en: "NPR 400/yr installment for 5 years (or NPR 1,600 upfront)",
        ne: "५ वर्षसम्म वार्षिक रु ४०० किस्ता (वा एकमुष्ट रु १,६००)",
      },
      ecomAnnualNpr: 0,
      ecomNote: {
        en: "3D Secure e-commerce activation Free; no separate annual charge listed",
        ne: "थ्रीडी सेक्योर इ-कमर्स सक्रिय निःशुल्क; छुट्टै वार्षिक शुल्क उल्लेख छैन",
      },
      pinResetBranchNpr: 50,
      pinNote: {
        en: "Mobile password regeneration NPR 50; Debit card PIN re-generation NPR 100",
        ne: "मोबाइल पासवर्ड पुनः जारी रु ५०; डेबिट कार्ड पिन पुनः जारी रु १००",
      },
    },
    adbl: {
      edition: {
        en: "Shrawan 2082 (August 2025) tariff",
        ne: "साउन २०८२ (अगस्ट २०२५) को शुल्क सूची",
      },
      publishedOn: "bs:2082-04",
      section: "2.1, 3",
      source:
        "https://adb1backend.adbl.gov.np/storage/download/2025/08/1307-4904-00-fee-and-charges-shrawan-2082-website_1755490285.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 200,
      mobileNote: {
        en: "Mobile banking annual renewal NPR 200 (registration NPR 250)",
        ne: "मोबाइल बैंकिङ वार्षिक नवीकरण रु २०० (दर्ता रु २५०)",
      },
      debitAnnualNpr: 300,
      debitNote: {
        en: "Partial-payment debit module NPR 300/yr (or NPR 1,000 upfront for 4 years)",
        ne: "आंशिक भुक्तानी मोड्युल वार्षिक रु ३०० (वा ४ वर्षका लागि एकमुष्ट रु १,०००)",
      },
      ecomAnnualNpr: null,
      ecomNote: {
        en: "Lists one-time e-commerce registration NPR 250; annual renewal unconfirmed",
        ne: "एकमुष्ट इ-कमर्स दर्ता शुल्क रु २५० उल्लेख छ; वार्षिक नवीकरण खुलेको छैन",
      },
      pinResetBranchNpr: 25,
      pinNote: {
        en: "Mobile banking PIN/password reset NPR 25; Debit PIN regeneration NPR 100",
        ne: "मोबाइल पिन/पासवर्ड रिसेट रु २५; डेबिट पिन पुनः जारी रु १००",
      },
    },
    prabhu: {
      edition: {
        en: "July 2025 tariff",
        ne: "जुलाई २०२५ को शुल्क सूची",
      },
      publishedOn: "2025-07",
      section: "7.1, 8.1–8.2, 8.7, 8.22",
      source:
        "https://www.prabhubank.com/uploads/Downloads/STANDARD%20TARIFF%20OF%20CHARGES-July%2C%202025-WEBSITE%20%281%29.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 399,
      mobileNote: {
        en: "Annual renewal NPR 399 per account (Year 1 registration NPR 300)",
        ne: "वार्षिक नवीकरण प्रति खाता रु ३९९ (पहिलो वर्ष दर्ता रु ३००)",
      },
      debitAnnualNpr: 375,
      debitNote: {
        en: "VISA Debit pro-rata NPR 375/yr for 4 years (or NPR 1,500 upfront; SCT-UPI NPR 300/yr)",
        ne: "भिसा डेबिट ४ वर्षसम्म प्रो-राटा वार्षिक रु ३७५ (वा एकमुष्ट रु १,५००; एससीटी-यूपीआई रु ३००/वर्ष)",
      },
      ecomAnnualNpr: null,
      ecomNote: {
        en: "Domestic debit annual 3DS charge not separately listed",
        ne: "घरेलु डेबिट इ-कमर्स वार्षिक शुल्क छुट्टै खुलाइएको छैन",
      },
      pinResetBranchNpr: 50,
      pinNote: {
        en: "Counter mobile password reset NPR 50; Debit PIN regeneration NPR 100",
        ne: "काउन्टर मोबाइल पासवर्ड रिसेट रु ५०; डेबिट पिन पुनः जारी रु १००",
      },
    },
    sangrila: {
      edition: {
        en: "Bank service charges, checked 24 November 2026",
        ne: "बैंकको सेवा शुल्क, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "ATM/Debit & Mobile Banking",
      source: "https://shangrilabank.com/standard-charge",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      debitAnnualNpr: 300,
      debitNote: {
        en: "NPR 300/yr installment for 10 years (free for Year 10)",
        ne: "१० वर्षका लागि वार्षिक रु ३०० किस्ता (१०औँ वर्ष निःशुल्क)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Mobile banking PIN reset Free; Debit Re-PIN NPR 150 (Wrong PIN reset NPR 50)",
        ne: "मोबाइल पिन रिसेट निःशुल्क; डेबिट पुनः पिन रु १५० (गलत पिन रिसेट रु ५०)",
      },
    },
    saptakoshi: {
      edition: {
        en: "14 October 2026 tariff",
        ne: "१४ अक्टोबर २०२६ को शुल्क सूची",
      },
      publishedOn: "2026-10-14",
      section: "H & K · Cards & Smart Banking",
      source:
        "https://admin.skdbl.com.np/uploads/doc/2083-84-SKDBL-CIR-03-Fees%2C_Chr__Com_-for_Notice_Board-14_10_2026-Anx_II.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 325,
      indiaNote: {
        en: "NPR 325 plus any ATM access fee levied by Indian banks",
        ne: "रु ३२५ र भारतीय बैंकले लिने अतिरिक्त एटीएम शुल्क",
      },
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Individual Smart Banking NPR 350/yr (Institutional NPR 500/yr)",
        ne: "व्यक्तिगत स्मार्ट बैंकिङ रु ३५०/वर्ष (संस्थागत रु ५००/वर्ष)",
      },
      debitAnnualNpr: 400,
      debitNote: {
        en: "NPR 400/yr installment (Year 1 promo free, or NPR 3,000 for 10 years)",
        ne: "वार्षिक रु ४०० किस्ता (पहिलो वर्ष प्रवर्द्धन निःशुल्क, वा १० वर्षका लागि एकमुष्ट रु ३,०००)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 100,
      pinNote: {
        en: "Mobile service/device reset NPR 100 per instance; Debit PIN reissuance NPR 200",
        ne: "मोबाइल डिभाइस/सेवा रिसेट रु १००; डेबिट कार्ड पिन पुनः जारी रु २००",
      },
    },
    prime: {
      edition: {
        en: "18 September 2023 Digital STC",
        ne: "१८ सेप्टेम्बर २०२३ डिजिटल शुल्क सूची",
      },
      publishedOn: "2023-09-18",
      section: "pp. 11–12",
      source:
        "https://primebank.com.np/pr1me4dm1n/uploads/stcproduct/Digital_banking_STANDARED_TARIFF_OF_CHARGES_18_09_2023a.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Basic Plus Individual NPR 350/yr (Basic tier NPR 150/yr, Premium NPR 400/yr)",
        ne: "बेसिक प्लस व्यक्तिगत रु ३५०/वर्ष (बेसिक रु १५०/वर्ष, प्रिमियम रु ४००/वर्ष)",
      },
      debitAnnualNpr: 350,
      debitNote: {
        en: "NPR 350/yr for 3 years upfront (or NPR 1,000 one-time for 3 years)",
        ne: "३ वर्षका लागि वार्षिक रु ३५० (वा एकमुष्ट रु १,०००)",
      },
      ecomAnnualNpr: 100,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Mobile password reset, block and unblock are free; Debit PIN reissuance NPR 150",
        ne: "मोबाइल पासवर्ड रिसेट, ब्लक र अनब्लक निःशुल्क; डेबिट पिन पुनः जारी रु १५०",
      },
    },
    machhapuchchhre: {
      edition: {
        en: "Asadh 2083 (2026) tariff",
        ne: "असार २०८३ (२०२६) को शुल्क सूची",
      },
      publishedOn: "bs:2083-03",
      section: "4.1 & 6, pp. 7 & 15",
      source:
        "https://assets.machbank.com/uploads/Comission_and_Charges/STC%20MBL%202026%20ASADH%2083.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Individual annual renewal NPR 350 per account (Senior/Special NPR 300)",
        ne: "व्यक्तिगत प्रति खाता वार्षिक नवीकरण रु ३५० (जेष्ठ/विशेष रु ३००)",
      },
      debitAnnualNpr: 400,
      debitNote: {
        en: "NPR 400/yr installment for 5 years (NPR 2,000 total)",
        ne: "५ वर्षसम्म वार्षिक रु ४०० किस्ता (कुल रु २,०००)",
      },
      ecomAnnualNpr: 0,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Mobile PIN reset Free; Debit PIN regeneration NPR 150",
        ne: "मोबाइल पिन रिसेट निःशुल्क; डेबिट पिन पुनः जारी रु १५०",
      },
    },
    garima: {
      edition: {
        en: "FY 2083/84 tariff (eff. Shrawan 2083)",
        ne: "आ.व. २०८३/८४ शुल्क सूची (साउन २०८३ देखि लागू)",
      },
      publishedOn: "bs:2083-04",
      section: "A.3 & A.12",
      source:
        "https://garimabank.com.np/storage/download/1784522590_STC_FY_2083-84.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Digibatuwa Individual NPR 350/yr (self-register NPR 250/yr)",
        ne: "डिजिबटुवा व्यक्तिगत रु ३५०/वर्ष (स्वयं दर्ता रु २५०/वर्ष)",
      },
      debitAnnualNpr: 350,
      debitNote: {
        en: "NPR 350/yr for 5 years (NPR 1,750 total, or NPR 1,500 paid upfront)",
        ne: "५ वर्षसम्म वार्षिक रु ३५० (कुल रु १,७५०, वा एकमुष्ट रु १,५००)",
      },
      ecomAnnualNpr: 0,
      pinResetBranchNpr: 100,
      pinNote: {
        en: "Mobile modification/service reset NPR 100; Debit PIN re-generation NPR 100",
        ne: "मोबाइल सेवा रिसेट/परिवर्तन रु १००; डेबिट पिन पुनः जारी रु १००",
      },
    },
    muktinath: {
      edition: {
        en: "Bank tariff schedule, checked 24 November 2026",
        ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "A & B",
      source: "https://muktinathbank.com.np/extra/standard-tariff--charges",
      atmNepalNpr: null,
      atmIndiaNpr: null,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Subscription NPR 350 (Year 1); annual renewal NPR 350 from Year 2 onwards",
        ne: "दर्ता रु ३५० (पहिलो वर्ष); दोस्रो वर्षदेखि वार्षिक नवीकरण रु ३५०",
      },
      debitAnnualNpr: 350,
      debitNote: {
        en: "Annual ATM fee NPR 350 (or NPR 1,500 upfront for 5 years)",
        ne: "वार्षिक एटीएम शुल्क रु ३५० (वा ५ वर्षका लागि एकमुष्ट रु १,५००)",
      },
      ecomAnnualNpr: 500,
      ecomNote: {
        en: "Annual International e-commerce Card charge NPR 500; domestic debit e-com not listed",
        ne: "अन्तर्राष्ट्रिय इ-कमर्स कार्ड वार्षिक शुल्क रु ५००; घरेलु डेबिट इ-कमर्स उल्लेख छैन",
      },
      pinResetBranchNpr: 50,
      pinNote: {
        en: "Mobile password reset NPR 50 at branch (Free if done yourself); Debit Re-PIN NPR 100",
        ne: "शाखाबाट मोबाइल पासवर्ड रिसेट रु ५० (आफैँ गर्दा निःशुल्क); डेबिट पिन रु १००",
      },
    },
    lumbini: {
      edition: {
        en: "Bank tariff schedule, checked 24 November 2026",
        ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "Mobile & VISA Debit Card",
      source:
        "https://www.lumbinibikasbank.com/rates--charges-footer/standard-tariff--charges",
      atmNepalNpr: 15,
      atmIndiaNpr: null,
      indiaNote: {
        en: "Listed as per VISA Network tariff",
        ne: "भिसा नेटवर्कको दरअनुसार भनी उल्लेख छ",
      },
      mobileAnnualNpr: 250,
      mobileNote: {
        en: "Individual annual Mobile Banking registration & alert charge NPR 250",
        ne: "व्यक्तिगत वार्षिक मोबाइल बैंकिङ तथा एसएमएस सूचना शुल्क रु २५०",
      },
      debitAnnualNpr: 200,
      debitNote: {
        en: "NPR 200/yr installment (or NPR 1,000 upfront for 5 years)",
        ne: "वार्षिक रु २०० किस्ता (वा ५ वर्षका लागि एकमुष्ट रु १,०००)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Mobile password/PIN reset NPR 0; Debit PIN re-generation NPR 50",
        ne: "मोबाइल पासवर्ड/पिन रिसेट निःशुल्क; डेबिट पिन पुनः जारी रु ५०",
      },
    },
    mahalaxmi: {
      edition: {
        en: "Bank tariff schedule, checked 21 November 2026",
        ne: "बैंकको शुल्क सूची, २१ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-21",
      section: "2.19 & 2.21, pp. 13–15",
      source:
        "https://www.mahalaxmibank.com/assets/backend/uploads/StandardTariff%2021112026.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Individual registration NPR 350 & annual renewal NPR 350 (Institution NPR 500)",
        ne: "व्यक्तिगत दर्ता रु ३५० र वार्षिक नवीकरण रु ३५० (संस्थागत रु ५००)",
      },
      debitAnnualNpr: 350,
      debitNote: {
        en: "VISA Debit card issuance NPR 350 and annual renewal NPR 350",
        ne: "भिसा डेबिट कार्ड जारी रु ३५० र वार्षिक नवीकरण रु ३५०",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 50,
      pinNote: {
        en: "Mobile password reset NPR 50; Debit Green Re-PIN NPR 100 / Paper PIN NPR 150",
        ne: "मोबाइल पासवर्ड रिसेट रु ५०; डेबिट ग्रीन पिन रु १०० / कागजी पिन रु १५०",
      },
    },
    sindhu: {
      edition: {
        en: "Bank tariff schedule, checked 24 November 2026",
        ne: "बैंकको शुल्क सूची, २४ नोभेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-11-24",
      section: "3.1–3.2",
      source: "https://www.sindhubank.com.np/other-rates/",
      atmNepalNpr: null,
      atmIndiaNpr: null,
      mobileAnnualNpr: 200,
      mobileNote: {
        en: "First-time subscription Free; annual renewal NPR 200",
        ne: "पहिलो दर्ता निःशुल्क; वार्षिक नवीकरण रु २००",
      },
      debitAnnualNpr: 200,
      debitNote: {
        en: "SCT Debit annual charge NPR 200 (issuance NPR 250, or NPR 1,000 upfront for 5 years)",
        ne: "एससीटी डेबिट वार्षिक शुल्क रु २०० (जारी रु २५०, वा ५ वर्षका लागि रु १,०००)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 50,
      pinNote: {
        en: "Mobile password reset NPR 50; SCT Debit PIN regeneration NPR 100",
        ne: "मोबाइल पासवर्ड रिसेट रु ५०; एससीटी डेबिट पिन पुनः जारी रु १००",
      },
    },
    kumari: {
      edition: {
        en: "Bank card charges, checked 7 December 2026",
        ne: "बैंकको कार्ड शुल्क सूची, ७ डिसेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-12-07",
      section: "1, 4 & 5",
      source: "https://www.kumaribank.com/cards-service-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Omni Channel (Mobile & Internet Banking): registration NPR 350 and annual charge NPR 350",
        ne: "ओम्नी च्यानल (मोबाइल र इन्टरनेट बैंकिङ): दर्ता रु ३५० र वार्षिक शुल्क रु ३५०",
      },
      debitAnnualNpr: 500,
      debitNote: {
        en: "NPR 500/yr installment (or NPR 2,000 upfront for 5 years)",
        ne: "वार्षिक रु ५०० किस्ता (वा ५ वर्षका लागि एकमुष्ट रु २,०००)",
      },
      ecomAnnualNpr: 100,
      ecomNote: {
        en: "3-D Secure annual fee NPR 100 (Sec 4)",
        ne: "३-डी सेक्योर वार्षिक शुल्क रु १०० (दफा ४)",
      },
      pinResetBranchNpr: 25,
      pinNote: {
        en: "Omni Channel PIN re-generation NPR 25 (Sec 5); Visa Debit PIN re-generation NPR 50 (Sec 1)",
        ne: "ओम्नी च्यानल पिन पुनः जारी रु २५ (दफा ५); भिसा डेबिट पिन पुनः जारी रु ५० (दफा १)",
      },
    },
    nimb: {
      edition: {
        en: "Standard Tariff of Charges, checked 7 December 2026",
        ne: "मानक शुल्क सूची, ७ डिसेम्बर २०२६ मा हेरिएको",
      },
      checkedOn: "2026-12-07",
      section: "Section 1 & Section 4",
      source:
        "https://www.nimb.com.np/personal-banking/standard-tariff-of-charges",
      atmNepalNpr: 15,
      atmIndiaNpr: 300,
      indiaNote: {
        en: "India & Bhutan ATM withdrawal NPR 300 (other countries N/A for domestic card)",
        ne: "भारत र भुटान एटीएम निकासी रु ३००",
      },
      mobileAnnualNpr: 300,
      mobileNote: {
        en: "NIMB Smart mobile banking subscription NPR 300/yr (Thaili free)",
        ne: "एनआइएमबी स्मार्ट मोबाइल बैंकिङ वार्षिक रु ३०० (थैली निःशुल्क)",
      },
      debitAnnualNpr: 500,
      debitNote: {
        en: "Visa/MasterCard NPR 500/yr installment for 3 yrs (NepalPay NPR 350; 10% lump-sum discount)",
        ne: "भिसा/मास्टरकार्ड ३ वर्षका लागि वार्षिक रु ५०० किस्ता (नेपालपे रु ३५०; एकमुष्टमा १०% छुट)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 50,
      pinNote: {
        en: "Debit stationery PIN re-generation NPR 50 (branch); mobile password reset is not separately listed in Section 1",
        ne: "डेबिट कागजी पिन पुनः जारी रु ५० (शाखा); मोबाइल पासवर्ड रिसेट दफा १ मा छुट्टै खुलाइएको छैन",
      },
    },
    "standard-chartered": {
      edition: {
        en: "Schedule of Charges (eff. 1 June 2026)",
        ne: "सेवा शुल्क सूची (१ जुन २०२६ देखि लागू)",
      },
      publishedOn: "2026-06-01",
      section: "11 & 12",
      source: "https://av.sc.com/np/others/np-stc-individual.xlsx",
      atmNepalNpr: 15,
      atmIndiaNpr: 400,
      indiaNote: {
        en: "Listed as Outside Nepal NPR 400 per withdrawal (Sec 11.6)",
        ne: "नेपालबाहिर प्रति निकासी रु ४०० उल्लेख छ (दफा ११.६)",
      },
      mobileAnnualNpr: 200,
      mobileNote: {
        en: "Online Banking / SC Mobile annual fee NPR 200 (Sec 12.1)",
        ne: "अनलाइन बैंकिङ / एससी मोबाइल वार्षिक शुल्क रु २०० (दफा १२.१)",
      },
      debitAnnualNpr: null,
      debitNote: {
        en: "VISA Platinum Debit Card lists NPR 2,500 on annual installment option or NPR 2,000 lump sum (per-year installment amount unspecified)",
        ne: "भिसा प्लाटिनम डेबिट कार्डमा वार्षिक किस्ता विकल्पमा रु २,५०० वा एकमुष्ट रु २,००० उल्लेख छ",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 100,
      pinNote: {
        en: "Online Banking password reset through Client Care Centre NPR 100 (Sec 12.2)",
        ne: "क्लाइन्ट केयर सेन्टरबाट अनलाइन बैंकिङ पासवर्ड रिसेट रु १०० (दफा १२.२)",
      },
    },
    "rastriya-banijya": {
      edition: {
        en: "Fee, Commission, Charges & Rates (2083-02-05)",
        ne: "शुल्क तथा कमिसन सूची (२०८३-०२-०५)",
      },
      publishedOn: "2026-05-19",
      section: "10 & 11",
      source:
        "https://www.rbb.com.np/storage/files/13/fees-charges/Fee,%20Comission,%20Charges%20and%20Rates20830205.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      indiaNote: {
        en: "NPR 250 or 0.5% of INR withdrawal (whichever is higher) plus 0.15% Batta charge",
        ne: "रु २५० वा भारु रकमको ०.५% (जुन बढी हुन्छ) र थप ०.१५% बट्टा शुल्क",
      },
      mobileAnnualNpr: 300,
      debitAnnualNpr: 300,
      debitNote: {
        en: "Visa Debit Domestic NPR 300/yr (SCT/UPI NPR 200/yr)",
        ne: "भिसा डेबिट घरेलु वार्षिक रु ३०० (एससीटी/यूपीआई रु २००)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 20,
      pinNote: {
        en: "Mobile password/PIN reset NPR 20 (Sec 10.4); Visa Debit PIN re-generation NPR 50 (Sec 11.12)",
        ne: "मोबाइल पासवर्ड/पिन रिसेट रु २० (दफा १०.४); भिसा डेबिट पिन पुनः जारी रु ५० (दफा ११.१२)",
      },
    },
    excel: {
      edition: {
        en: "Standard Tariff of Charges (eff. Bhadra 2083)",
        ne: "मानक शुल्क सूची (भदौ २०८३ देखि लागू)",
      },
      publishedOn: "bs:2083-05",
      section: "B & C, pp. 4–5",
      source:
        "https://edb.com.np/wp-content/uploads/2026/09/Standard-Tariff-of-Charges-2083-1.pdf",
      atmNepalNpr: 15,
      atmIndiaNpr: 250,
      mobileAnnualNpr: 350,
      mobileNote: {
        en: "Excel Smart registration/renewal fee NPR 350/yr (Sec C.1)",
        ne: "एक्सेल स्मार्ट दर्ता/नवीकरण वार्षिक रु ३५० (दफा C.1)",
      },
      debitAnnualNpr: 450,
      debitNote: {
        en: "5 free Visa ATM withdrawals/mo in Nepal then NPR 15; card NPR 450/yr after first year (or NPR 1,850 upfront for 5 yrs)",
        ne: "नेपालमा महिनामा ५ पटक एटीएम निकासी निःशुल्क अनि रु १५; कार्ड पहिलो वर्षपछि वार्षिक रु ४५० (वा ५ वर्षको रु १,८५०)",
      },
      ecomAnnualNpr: null,
      pinResetBranchNpr: 0,
      pinNote: {
        en: "Mobile password reset Nil (Sec C.2); Debit PIN reissuance NPR 100 (Sec B.4)",
        ne: "मोबाइल पासवर्ड रिसेट निःशुल्क (दफा C.2); डेबिट पिन पुनः जारी रु १०० (दफा B.4)",
      },
    },
  };

export const everydayBankIds = Object.keys(
  everydayTariffs,
) as (keyof typeof everydayTariffs)[];
