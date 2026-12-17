import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  GitCompareArrows,
  Receipt,
} from "lucide-react";
import { BankSearch } from "./bank-search";
import { moneyPath, numberText, t, type Locale } from "./copy";
import type { McpBankSummary, McpStatusOutput } from "./mcp-types";

export function MoneyHome({
  locale,
  status,
  banks,
}: {
  locale: Locale;
  status: McpStatusOutput;
  banks: McpBankSummary[];
}) {
  const home = moneyPath(locale);
  const ne = locale === "ne";
  const {
    coverage,
    institutions: { total },
  } = status.summary;
  const products = [
    [
      "savingsAccounts",
      "savings",
      coverage.savings,
      ne
        ? "ब्याजसँगै न्यूनतम मौज्दात हेर्नुहोस्।"
        : "Check the minimum balance behind the rate.",
    ],
    [
      "fixed",
      "fixed-deposits",
      coverage.fixedDepositsObserved,
      ne
        ? "सूचना संकलित। अवधि र ब्याज भुक्तानी मिलाउनुहोस्।"
        : "Notices collected. Match the term and payout.",
    ],
    [
      "dollarCardFees",
      "dollar-cards",
      coverage.dollarCards,
      ne
        ? "कार्ड लिँदा र रकम थप्दा लाग्ने शुल्क छुट्याउनुहोस्।"
        : "Separate the issue fee from each reload.",
    ],
    [
      "mobileBankingFees",
      "mobile-banking",
      coverage.mobileBanking,
      ne
        ? "दर्ता र वार्षिक नवीकरण दुवै हेर्नुहोस्।"
        : "Check registration and yearly renewal separately.",
    ],
  ] as const;
  return (
    <div className="home-workspace container">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow">
            {ne ? "नेपालका बैंकहरू" : "Nepal bank directory"} /{" "}
            {numberText(locale, total)}
          </p>
          <h1>{t(locale, "decodeTariff")}</h1>
          <BankSearch locale={locale} banks={banks} />
          <div className="index-actions">
            {[
              ["banks", "allBanks"],
              ["branches", "branchFinder"],
              ["resolve", "resolveLink"],
            ].map(([slug, key]) => (
              <Link key={slug} href={home + "/" + slug}>
                {t(locale, key as "allBanks" | "branchFinder" | "resolveLink")}
              </Link>
            ))}
          </div>
        </div>
        <nav className="rate-index" aria-label={t(locale, "exploreFeatures")}>
          <header>
            <h2>{ne ? "सेवा छान्नुहोस्" : "Compare by product"}</h2>
            <span>{ne ? "विवरण भएका बैंक" : "Banks covered"}</span>
          </header>
          {products.map(([key, slug, count, hint]) => (
            <Link key={slug} href={home + "/" + slug}>
              <strong>{t(locale, key)}</strong>
              <span>
                {numberText(locale, count)} / {numberText(locale, total)}
              </span>
              <ArrowUpRight aria-hidden size={19} />
              <small>{hint}</small>
              <i aria-hidden>
                <i style={{ width: (100 * count) / total + "%" }} />
              </i>
            </Link>
          ))}
        </nav>
      </section>
      <section
        className="compare-paths"
        aria-label={t(locale, "intentCompare")}
      >
        <Link href={home + "/usage-cost"}>
          <Receipt aria-hidden />
          <div>
            <strong>{t(locale, "usageCost")}</strong>
            <span>
              {ne
                ? "एटीएम, कार्ड र मोबाइल बैंकिङको वर्षभरिको खर्च"
                : "Add up a year of ATM, card and mobile fees."}
            </span>
          </div>
          <ArrowRight aria-hidden />
        </Link>
        <Link href={home + "/banks/compare"}>
          <GitCompareArrows aria-hidden />
          <div>
            <strong>{t(locale, "intentCompare")}</strong>
            <span>
              {ne
                ? "दुई बैंकका शुल्क र सर्त सँगै हेर्नुहोस्।"
                : "See two banks’ fees and conditions side by side."}
            </span>
          </div>
          <ArrowRight aria-hidden />
        </Link>
      </section>
    </div>
  );
}
