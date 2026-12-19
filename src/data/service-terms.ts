import type { BankEntry } from "./banks";
import type { Copy } from "../domain/model";
export type ServiceTerm = { subject: Copy; detail: Copy; url: string };
export const serviceTerms: Partial<
  Record<BankEntry["id"], readonly ServiceTerm[]>
> = {
  everest: [
    {
      subject: "Debit card issuance",
      detail: "The bank lists NPR 1,500 upfront or NPR 400 per year for four years. The separate annual card fee is zero.",
      url: "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    },
    {
      subject: "Remittance cancellation",
      detail: "The cancellation charge is NPR 250 per instrument.",
      url: "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
    },
  ],
  lumbini: [
    {
      subject: "Floating-rate auto loan",
      detail: "The Mangsir notice lists the base rate plus a premium of up to four percentage points. The borrower’s final rate depends on the base rate and agreed premium.",
      url: "https://www.lumbinibikasbank.com/interest-rates",
    },
  ],
  sindhu: [
    {
      subject: "Home loan with a fixed rate",
      detail: "The notice lists 9.99% per year for terms up to seven years and 10.49% for longer terms. These are interest rates before fees.",
      url: "https://www.sindhubank.com.np/wp-content/uploads/2026/07/interest-rate_sindhu_3x16-Mangsir-2083-Website_page-0001.jpg",
    },
  ],
  sangrila: [
    {
      subject: "Remittance fixed deposit",
      detail: "The bank lists an extra percentage point above its ordinary individual rate for the same term.",
      url: "https://www.shangrilabank.com/interest-rate",
    },
  ],
  "nepal-sbi": [
    {
      subject: "RTGS transfer",
      detail: "For NPR 200,000 or more, the June 2026 schedule lists NPR 10 through 1:30 pm and NPR 20 from 1:31 pm to 5 pm.",
      url: "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
    },
  ],
};
