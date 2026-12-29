import type { BankEntry } from "./banks";
type Publisher = { url: string; kind: "rates" | "website" | "deposits" };
const rates = (url: string): Publisher => ({ url, kind: "rates" });
const website = (url: string): Publisher => ({ url, kind: "website" });
const deposits = (url: string): Publisher => ({ url, kind: "deposits" });

// Publisher entry points only. Pricing and eligibility require dated product evidence.
export const bankPublishers = {
  nepal: rates("https://www.nepalbank.com.np/index.php/digital/interest-rate"),
  adbl: rates("https://adbl.gov.np/en/interest-rate"),
  nabil: rates("https://www.nabilbank.com/interest-rate"),
  nimb: rates("https://www.nimb.com.np/personal-banking/interest-rate"),
  "standard-chartered": rates(
    "https://av.sc.com/np/content/docs/np-interest-rate.pdf",
  ),
  himalayan: rates(
    "https://himalayanbank.com/en/rates/deposit-products-rate.html",
  ),
  "nepal-sbi": rates("https://nsbl.statebank/interest-rates-deposits"),
  everest: rates(
    "https://everestbankltd.com/supports/interest-and-rates/interest-rates-deposit/",
  ),
  kumari: rates("https://www.kumaribank.com/en/interest-rate-deposits"),
  "laxmi-sunrise": rates("https://www.laxmisunrise.com/rates/interest-rates/"),
  citizens: rates(
    "https://www.ctznbank.com/interest-rate/published-interest-rates",
  ),
  prime: deposits(
    "https://www.primebank.com.np/service-details/prime-individual-fixed-deposit",
  ),
  sanima: rates("https://www.sanimabank.com/np/know-us/interest-rate"),
  machhapuchchhre: rates("https://www.machbank.com/deposit-interest-rate/"),
  "nic-asia": rates("https://www.nicasiabank.com/interest-rates/"),
  "global-ime": rates("https://www.globalimebank.com/interest-rates/"),
  nmb: rates("https://nmb.com.np/en/interest-rate"),
  prabhu: rates("https://www.prabhubank.com/interest-rates"),
  siddhartha: rates("https://www.siddharthabank.com/interest-rates"),
  "rastriya-banijya": rates("https://www.rbb.com.np/content/rate-of-interest"),
  narayani: rates("https://ndbl.com.np/rates-charges/"),
  karnali: rates("https://kdblnepal.com/reports/interest_rate"),
  excel: rates("https://edb.com.np/interest-rate/"),
  miteri: website("https://www.miteribank.com.np/"),
  muktinath: rates("https://www.muktinathbank.com.np/interest-rates"),
  "corporate-development": rates(
    "https://www.corporatebank.com.np/financials/interest-rates",
  ),
  sindhu: rates("https://www.sindhubank.com.np/interest-rates/"),
  salapa: website("https://salapabikasbank.com.np/"),
  "green-development": website("https://www.greenbank.com.np/"),
  sangrila: rates("https://www.shangrilabank.com/interest-rate"),
  "shine-resunga": rates("https://srdb.com.np/Interest-Rate"),
  jyoti: website("https://jbbl.com.np/"),
  garima: rates("https://garimabank.com.np/interest-rates"),
  mahalaxmi: rates(
    "https://www.mahalaxmibank.com/notice/interest-rates-pa-effective-from-november-17-2026-1st-mangsir-2083-",
  ),
  lumbini: rates("https://www.lumbinibikasbank.com/interest-rates"),
  "kamana-sewa": website("https://kamanasewabank.com/"),
  saptakoshi: website("https://skdbl.com.np/"),
  "best-finance": website("https://bestfinance.com.np/"),
  "central-finance": rates(
    "https://centralfinance.com.np/latest-interest-rate/",
  ),
  "goodwill-finance": rates("https://goodwillfinance.com.np/rates/interest-rate"),
  "guheshwori-finance": website("https://www.gmbf.com.np/"),
  "gurkhas-finance": rates("https://gurkhasfinance.com.np/interest-rates"),
  "icfc-finance": website("https://www.icfcbank.com/"),
  "janaki-finance": rates("https://www.jfcjanakpur.com.np/depositdetails"),
  "manjushree-finance": website("https://manjushreefinance.com.np/"),
  "multipurpose-finance": rates(
    "https://multipurposefinance.com/financial-information/interest-rates",
  ),
  "nepal-finance": rates("https://nepalfinance.com.np/download/interest-rate"),
  "pokhara-finance": rates(
    "https://www.pokharafinance.com.np/rates/saving-deposits1727429237",
  ),
  "progressive-finance": rates(
    "https://www.pfltd.com.np/deposits/fixed-deposits",
  ),
  "reliance-finance": rates("https://rfl.com.np/rates"),
  "samriddhi-finance": website("https://www.sfcl.com.np/"),
  "shree-finance": website("https://www.shreefinance.com.np/"),
  "kisan-coop": rates("https://english.kisancoop.com/tariff-and-charges.html"),
  "vyccu-coop": rates("https://www.vyccu.org.np/rate"),
  "sahara-coop": website("https://www.saharanepal.coop.np/"),
  "nmc-coop": website("https://www.nmc.coop.np/"),
  "bindhyabasini-coop": rates("https://biscol.org.np/interest-rates"),
  "navajeevan-coop": website("https://www.navajeevancoop.com.np/"),
  "mechi-coop": rates("https://mechicoop.com/about-us/interest-rate"),
} satisfies Record<BankEntry["id"], Publisher>;
