import type { Copy } from "../domain/model.ts";
import { dollarCardScenarioTariffs } from "./dollar-card-scenarios.ts";
import { everydayTariffs } from "./everyday-tariffs.ts";

export const cardFeeEvents = [
  "issuance",
  "reload",
  "payment",
  "renewal",
] as const;

type TariffCharge = {
  cardFee?: {
    event: (typeof cardFeeEvents)[number];
    scope?:
      | "virtual"
      | "physical"
      | "counter"
      | "firstLoad"
      | "crossBorder"
      | "virtualReplacement"
      | "physicalReplacement";
  };
  event: Copy;
  unit: "NPR" | "USD" | "percent";
  minimumUsd?: string;
  pinResetChannel?: "self-service" | "branch" | "unspecified";
  registrationBasis?: "per-account" | "standard";
  annualBasis?: "per-account" | "standard";
  value: string;
};
export type TariffReading = {
  edition: Copy;
  subject?: "mobile-banking";
  section: string;
  product: string;
  source: string;
  productPage?: string;
  /** Day the reading was last checked. Set when the edition label has no date. */
  checkedOn?: string;
  charges: readonly TariffCharge[];
  catch: Copy;
};

export const tariffReadings: Partial<Record<string, TariffReading>> = {
  nmb: {
    edition: "September 2026 tariff",
    section: "2.17",
    product: "Visa International $500 Prepaid Card",
    source: "https://nmb.com.np/np/download/standard-tariff-charges",
    productPage:
      "https://nmb.com.np/en/products/cards/prepaid-card/nmb-visa-international-card",
    charges: [
      {
        event: "When you get the card",
        cardFee: { event: "issuance" },
        unit: "NPR",
        value: "500",
      },
      {
        event: "Each time you add funds",
        cardFee: { event: "reload" },
        unit: "NPR",
        value: "500",
      },
      {
        event: "Cross-border transaction",
        cardFee: { event: "payment", scope: "crossBorder" },
        unit: "percent",
        value: "1",
      },
    ],
    catch: "The tariff lists a 1% cross-border fee even though the product FAQ mentions only issuing and reloading the card.",
  },
  "nic-asia": {
    edition: "September 2026 tariff",
    section: "4.10, pp. 22–23",
    product: "FCY Freedom Card",
    source:
      "https://cms.nicasiabank.com/framework/uploads/STC/STC_Sept%202026.pdf",
    charges: [
      {
        event: "When you get the card",
        cardFee: { event: "issuance" },
        unit: "NPR",
        value: "1000",
      },
      {
        event: "Each load, including the first",
        cardFee: { event: "reload", scope: "firstLoad" },
        unit: "NPR",
        value: "500",
      },
      {
        event: "Transaction fee in the tariff",
        cardFee: { event: "payment" },
        unit: "NPR",
        value: "0",
      },
      {
        event: "Card renewal",
        cardFee: { event: "renewal" },
        unit: "NPR",
        value: "1000",
      },
    ],
    catch: "The loading fee applies from the first load. The card is issued over the counter and is valid for three years.",
  },

  everest: {
    edition: "Bank product page, checked 24 November 2026",
    section: "Fees and charges",
    product: "EBL E-Com Dollar Card",
    source:
      "https://everestbankltd.com/product-and-services/card-services/prepaid-dollar-e-commerce-card/",
    charges: [
      {
        event: "Virtual card issuance",
        cardFee: { event: "issuance", scope: "virtual" },
        unit: "USD",
        value: "5",
      },
      {
        event: "Physical card issuance",
        cardFee: { event: "issuance", scope: "physical" },
        unit: "USD",
        value: "10",
      },
      {
        event: "Add or reload funds",
        cardFee: { event: "reload" },
        unit: "USD",
        value: "0",
      },
      {
        event: "Each payment",
        cardFee: { event: "payment" },
        unit: "percent",
        value: "1.50",
        minimumUsd: "1",
      },
      {
        event: "3D Secure registration",
        unit: "USD",
        value: "1",
      },
      {
        event: "Virtual renewal or replacement",
        cardFee: { event: "renewal", scope: "virtualReplacement" },
        unit: "USD",
        value: "5",
      },
      {
        event: "Physical renewal or replacement",
        cardFee: { event: "renewal", scope: "physicalReplacement" },
        unit: "USD",
        value: "10",
      },
    ],
    catch: "Reloading is free. Every payment costs at least USD 1, and you need an active Everest account.",
  },
  "global-ime": {
    edition: "Sep 2026 tariff & product page, checked 29 December 2026",
    section: "12, pp. 14–15 · product page Fees & Charges",
    product: "Global E-Com Card",
    source:
      "https://gibl-assets.gibl.com/uploads/Schedule%20of%20Fees%20and%20Charges-%20Sep%202026.pdf",
    productPage:
      "https://www.globalimebank.com/products/cards/e-com-card-usd-dollar-card-nepal/",
    charges: [
      {
        event: "Virtual card issuance",
        cardFee: { event: "issuance", scope: "virtual" },
        unit: "NPR",
        value: "500",
      },
      {
        event: "Physical card issuance",
        cardFee: { event: "issuance", scope: "physical" },
        unit: "NPR",
        value: "600",
      },
      {
        event: "App / mobile banking top-up (product page)",
        cardFee: { event: "reload" },
        unit: "NPR",
        value: "0",
      },
      {
        event: "Each top-up or withdrawal at the counter",
        cardFee: { event: "reload", scope: "counter" },
        unit: "NPR",
        value: "100",
      },
      {
        event: "E-commerce transaction fee (product page)",
        cardFee: { event: "payment" },
        unit: "NPR",
        value: "0",
      },
      {
        event: "Virtual renewal or replacement",
        cardFee: { event: "renewal", scope: "virtualReplacement" },
        unit: "NPR",
        value: "500",
      },
      {
        event: "Physical renewal or replacement",
        cardFee: { event: "renewal", scope: "physicalReplacement" },
        unit: "NPR",
        value: "600",
      },
    ],
    catch: "Sep 2026 tariff covers counter top-up (NPR 100) and renewal (NPR 500/600); official product page (checked 29 December 2026) adds zero app top-up fee, zero transaction fee, and NPR 500/yr annual fee.",
  },
  nabil: {
    edition: "2026 Standard Charge Sheet, checked 29 December 2026",
    section: "2.1, pp. 5–6",
    product: "Nabil iCard (USD)",
    source:
      "https://assets.nabilbank.com/uploads/Documents/Standard%20Charge%20Sheets/standard-charge-sheet-2026-261c6f2e.pdf",
    productPage: "https://www.nabilbank.com/service/nabil-icard",
    charges: [
      {
        event: "Virtual card issuance",
        cardFee: { event: "issuance", scope: "virtual" },
        unit: "NPR",
        value: "500",
      },
      {
        event: "Physical card issuance",
        cardFee: { event: "issuance", scope: "physical" },
        unit: "NPR",
        value: "1000",
      },
      {
        event: "Annual fee",
        cardFee: { event: "renewal" },
        unit: "NPR",
        value: "0",
      },
      {
        event: "Each recharge or reload (virtual or physical)",
        cardFee: { event: "reload" },
        unit: "NPR",
        value: "500",
      },
      {
        event: "Cross-border fee",
        cardFee: { event: "payment", scope: "crossBorder" },
        unit: "percent",
        value: "1",
      },
      {
        event: "Nabil-eSecure registration (upfront)",
        unit: "USD",
        value: "5",
      },
      {
        event: "Nabil-eSecure transaction (outside Nepal)",
        unit: "percent",
        value: "0.50",
        minimumUsd: "0.50",
      },
      {
        event: "Card reissuance or replacement",
        unit: "USD",
        value: "5",
      },
    ],
    catch: "Virtual issuance is NPR 500 (physical NPR 1,000) with Nil annual fee, NPR 500 per reload, and 1% cross-border fee. Nabil-eSecure adds USD 5 upfront registration and 0.5% (min USD 0.50, printed as '0.50%') per non-Nepal transaction.",
  },

  nepal: {
    subject: "mobile-banking",
    edition: "Bank service charges, checked 24 November 2026",
    section: "8.1",
    product: "Nepal Bank mobile banking",
    source: "https://www.nepalbank.com.np/digital/service-charge",
    charges: [
      {
        event: "Register one account",
        registrationBasis: "per-account",
        unit: "NPR",
        value: "300",
      },
      {
        event: "Renew one account for a year",
        annualBasis: "per-account",
        unit: "NPR",
        value: "300",
      },
      {
        event: "Reset your PIN",
        pinResetChannel: "unspecified",
        unit: "NPR",
        value: "50",
      },
    ],
    catch: "The registration and renewal fees are charged per account.",
  },
  "nepal-sbi": {
    subject: "mobile-banking",
    edition: "1 June 2026 service charges",
    section: "30.1–30.6",
    product: "Yono mobile banking",
    source:
      "https://nsbl.statebank/documents/1872337/1875858/Service%2BCharges%2Band%2BFees%2B2026-06-01.pdf/58266e90-6d22-2610-4bff-d2280689ba61?t=1780303766274",
    charges: [
      {
        event: "Mobile banking registration",
        registrationBasis: "standard",
        unit: "NPR",
        value: "0",
      },
      {
        event: "Mobile banking each year",
        annualBasis: "standard",
        unit: "NPR",
        value: "200",
      },
      {
        event: "Set up a scheduled payment",
        unit: "NPR",
        value: "50",
      },
      {
        event: "Each scheduled payment",
        unit: "NPR",
        value: "30",
      },
      {
        event: "Reset your mobile PIN (Yono)",
        pinResetChannel: "unspecified",
        unit: "NPR",
        value: "0",
      },
    ],
    catch: "Signing up is free, but mobile banking has an annual fee. Scheduled payments have separate setup and per-payment fees.",
  },
  narayani: {
    subject: "mobile-banking",
    edition: "Effective 18 Baisakh 2082",
    section: "5.1–5.4",
    product: "Narayani Mobile Banking",
    source: "https://ndbl.com.np/charges/",
    charges: [
      {
        event: "Mobile banking registration",
        registrationBasis: "standard",
        unit: "NPR",
        value: "300",
      },
      {
        event: "Mobile banking each year",
        annualBasis: "standard",
        unit: "NPR",
        value: "300",
      },
      {
        event: "Password / PIN / device reset",
        pinResetChannel: "unspecified",
        unit: "NPR",
        value: "50",
      },
    ],
    catch: "Registration and annual renewal each cost NPR 300; password/PIN/device reset and block/unblock are NPR 50.",
  },
};

const cardScenarioFallbackReadings: Partial<Record<string, TariffReading>> =
  Object.fromEntries(
    dollarCardScenarioTariffs
      .filter((s) => !tariffReadings[s.bankId])
      .map((s) => {
        const charges: TariffCharge[] = [];
        const v = s.issuance.virtual;
        const p = s.issuance.physical;
        if (v && p && v.amount === p.amount && v.unit === p.unit) {
          charges.push({
            event: "When you get the card",
            cardFee: { event: "issuance" },
            unit: v.unit,
            value: String(v.amount),
          });
        } else {
          if (v)
            charges.push({
              event: "Virtual card issuance",
              cardFee: { event: "issuance", scope: "virtual" },
              unit: v.unit,
              value: String(v.amount),
            });
          if (p)
            charges.push({
              event: "Physical card issuance",
              cardFee: { event: "issuance", scope: "physical" },
              unit: p.unit,
              value: String(p.amount),
            });
        }
        const app = s.reload.app;
        const branch = s.reload.branch;
        if (
          app &&
          branch &&
          app.amount === branch.amount &&
          app.unit === branch.unit
        ) {
          charges.push({
            event: s.reload.freeFirstLoad
              ? "Each reload (2nd load onwards)"
              : "Each time you add funds",
            cardFee: { event: "reload" },
            unit: app.unit,
            value: String(app.amount),
          });
        } else {
          if (app)
            charges.push({
              event: "App / online reload",
              cardFee: { event: "reload" },
              unit: app.unit,
              value: String(app.amount),
            });
          if (branch)
            charges.push({
              event: "Branch / counter reload",
              cardFee: { event: "reload", scope: "counter" },
              unit: branch.unit,
              value: String(branch.amount),
            });
        }
        if (s.payment.flatNpr === 0 && s.payment.percent === 0) {
          charges.push({
            event: "E-commerce transaction fee",
            cardFee: { event: "payment" },
            unit: (p ?? v)?.unit ?? "NPR",
            value: "0",
          });
        } else if (s.payment.percent !== null && s.payment.percent > 0) {
          charges.push({
            event: "Cross-border / e-commerce transaction fee",
            cardFee: { event: "payment", scope: "crossBorder" },
            unit: "percent",
            value: String(s.payment.percent),
            ...(s.payment.minimumUsd
              ? { minimumUsd: String(s.payment.minimumUsd) }
              : {}),
          });
        }
        if (s.renewal) {
          charges.push({
            event: "Annual / renewal fee",
            cardFee: { event: "renewal" },
            unit: s.renewal.unit,
            value: String(s.renewal.amount),
          });
        }
        return [
          s.bankId,
          {
            edition: s.edition,
            section: s.section,
            product: s.product,
            source: s.source,
            ...(s.productPage ? { productPage: s.productPage } : {}),
            charges,
            catch: s.note,
          } satisfies TariffReading,
        ];
      }),
  );

const allPrimaryReadings: Partial<Record<string, TariffReading>> = {
  ...cardScenarioFallbackReadings,
  ...tariffReadings,
};

export const decodedCardTariffs = Object.entries(allPrimaryReadings).flatMap(
  ([id, reading]) => (reading && !reading.subject ? [{ id, reading }] : []),
);

const additionalReadings: Readonly<Record<string, readonly TariffReading[]>> = {
  everest: [
    {
      subject: "mobile-banking",
      edition: "Bank service charges, checked 24 November 2026",
      section: "Digital Banking Related Service Charges",
      product: "Everest Omni Banking",
      source:
        "https://everestbankltd.com/supports/interest-and-rates/fees-and-services/",
      charges: [
        {
          event: "Personal mobile banking with SMS alerts",
          annualBasis: "standard",
          unit: "NPR",
          value: "300",
        },
        {
          event: "SMS alerts only",
          unit: "NPR",
          value: "200",
        },
        {
          event: "Reset your own PIN",
          pinResetChannel: "self-service",
          unit: "NPR",
          value: "0",
        },
        {
          event: "Reset your PIN at a branch",
          pinResetChannel: "branch",
          unit: "NPR",
          value: "75",
        },
      ],
      catch: "Resetting your PIN yourself is free. A branch reset costs NPR 75.",
    },
  ],
};

function hasMobileReading(id: string): boolean {
  if (allPrimaryReadings[id]?.subject === "mobile-banking") return true;
  return (additionalReadings[id] ?? []).some(
    (r) => r.subject === "mobile-banking",
  );
}

const everydayMobileReadings: Partial<Record<string, TariffReading>> =
  Object.fromEntries(
    Object.entries(everydayTariffs).flatMap(([id, t]) => {
      if (!t || hasMobileReading(id) || t.mobileAnnualNpr === null) return [];
      const charges: TariffCharge[] = [];
      if (t.mobileRegistrationNpr !== undefined && t.mobileRegistrationNpr !== null) {
        charges.push({
          event: "Mobile banking registration",
          registrationBasis: "standard",
          unit: "NPR",
          value: String(t.mobileRegistrationNpr),
        });
      }
      charges.push({
        event: "Mobile banking each year",
        annualBasis: "standard",
        unit: "NPR",
        value: String(t.mobileAnnualNpr),
      });
      if (t.pinResetBranchNpr !== null) {
        const channel =
          t.pinResetChannel ??
          (/branch|counter|शाखा|काउन्टर/i.test(t.pinNote ?? "")
            ? "branch"
            : "unspecified");
        charges.push({
          event:
            channel === "branch"
              ? "Reset your PIN at a branch"
              : "Mobile password / PIN reset",
          pinResetChannel: channel,
          unit: "NPR",
          value: String(t.pinResetBranchNpr),
        });
      }
      return [
        [
          id,
          {
            subject: "mobile-banking" as const,
            edition: t.edition,
            section: t.section,
            product: "Mobile Banking",
            source: t.source,
            charges,
            catch: t.mobileNote ??
              t.pinNote ?? "Annual renewal and reset charges from the bank's official tariff schedule.",
          } satisfies TariffReading,
        ],
      ];
    }),
  );

export function readingsForBank(id: string): readonly TariffReading[] {
  const primary = allPrimaryReadings[id];
  const derivedMobile = everydayMobileReadings[id];
  return [
    ...(primary ? [primary] : []),
    ...(additionalReadings[id] ?? []),
    ...(derivedMobile ? [derivedMobile] : []),
  ];
}

const allReadingBankIds = [
  ...new Set([
    ...Object.keys(allPrimaryReadings),
    ...Object.keys(additionalReadings),
    ...Object.keys(everydayMobileReadings),
  ]),
];

export const decodedMobileTariffs = allReadingBankIds.flatMap((id) =>
  readingsForBank(id).flatMap((reading) =>
    reading.subject === "mobile-banking" ? [{ id, reading }] : [],
  ),
);
