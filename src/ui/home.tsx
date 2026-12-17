import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { QuickPair } from "./quick-pair";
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
      <header className="index-title">
        <h1>{t(locale, "decodeTariff")}</h1>
        <Link href={home + "/usage-cost"}>
          {t(locale, "usageCost")} <ArrowUpRight size={18} aria-hidden />
        </Link>
      </header>
      <QuickPair
        locale={locale}
        banks={banks.map(({ id, name }) => ({ id, name }))}
      />
      <div className="index-body">
        <section className="index-lookup">
          <h2>{ne ? "बैंक खोज्नुहोस्" : "Find a bank"}</h2>
          <BankSearch locale={locale} banks={banks} />
          <div className="index-actions">
            <nav aria-label={t(locale, "everydayTools")}>
              <Link href={home + "/branches"}>
                {t(locale, "branchFinder")}
                <ArrowUpRight size={16} aria-hidden />
              </Link>
              <Link href={home + "/resolve"}>
                {t(locale, "resolveLink")}
                <ArrowUpRight size={16} aria-hidden />
              </Link>
            </nav>
            <Link href={home + "/banks"}>
              {t(locale, "allBanks")} ({numberText(locale, total)})
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </section>
        <nav className="rate-index" aria-label={t(locale, "exploreFeatures")}>
          <header>
            <h2>{ne ? "सेवा अनुसार तुलना" : "Compare by product"}</h2>
            <span>{ne ? "बैंक" : "Banks"}</span>
          </header>
          {products.map(([key, slug, count, hint]) => (
            <Link key={slug} href={home + "/" + slug}>
              <strong>{t(locale, key)}</strong>
              <small>{hint}</small>
              <span>
                {numberText(locale, count)} / {numberText(locale, total)}
              </span>
              <ArrowUpRight size={18} aria-hidden />
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
