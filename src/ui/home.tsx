import Link from "next/link";
import { MapPin, LifeBuoy, Landmark, Calculator } from "lucide-react";
import { QuickPair } from "./quick-pair";
import { FeeFinder } from "./fee-finder";
import { ProductLinks } from "./product-links";
import type { NormalizedFee } from "../data/market";
import { moneyPath, t, type Locale } from "./copy";
import type { McpBankSummary } from "./mcp-types";

export function MoneyHome({
  locale,
  banks,
  fees,
}: {
  locale: Locale;
  banks: McpBankSummary[];
  fees: NormalizedFee[];
}) {
  const home = moneyPath(locale);
  const ne = locale === "ne";
  return (
    <div className="home-workspace container">
      <FeeFinder
        locale={locale}
        fees={fees}
        banks={banks.map(({ id, name, aliases }) => ({ id, name, aliases }))}
      >
        <ProductLinks locale={locale} />
      </FeeFinder>
      <div className="bank-tools">
        <QuickPair
          locale={locale}
          banks={banks.map(({ id, name }) => ({ id, name }))}
        />
        <div className="index-actions">
          <nav aria-label={t(locale, "everydayTools")}>
            <Link
              href={home + "/branches"}
              aria-label={t(locale, "branchFinder")}
            >
              <MapPin aria-hidden />
              {ne ? "शाखा" : "Branches"}
            </Link>
            <Link
              href={home + "/resolve"}
              aria-label={t(locale, "resolveLink")}
            >
              <LifeBuoy aria-hidden />
              {ne ? "सहायता" : "Help"}
            </Link>
          </nav>
          <Link href={home + "/usage-cost"} aria-label={t(locale, "usageCost")}>
            <Calculator aria-hidden />
            {ne ? "खर्च" : "Costs"}
          </Link>
          <Link href={home + "/banks"}>
            <Landmark aria-hidden />
            {t(locale, "banksNav")}
          </Link>
        </div>
      </div>
    </div>
  );
}
