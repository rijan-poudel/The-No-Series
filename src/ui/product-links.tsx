import Link from "next/link";
import { ProductMark } from "./product-mark";
import { moneyPath, t, type Locale } from "./copy";

export function ProductLinks({
  locale,
  current,
}: {
  locale: Locale;
  current?: string;
}) {
  const home = moneyPath(locale);
  return (
    <nav
      className={current ? "product-line container" : "rate-index"}
      aria-label={t(locale, "exploreFeatures")}
    >
      {(
        [
          ["savings", "savingsAccounts", "passbook", "Savings", "बचत"],
          ["fixed-deposits", "fixed", "certificate", "Deposits", "मुद्दती"],
          ["dollar-cards", "dollarCardFees", "card", "Cards", "कार्ड"],
          [
            "mobile-banking",
            "mobileBankingFees",
            "receipt",
            "Mobile",
            "मोबाइल",
          ],
        ] as const
      ).map(([slug, key, kind, en, ne]) => (
        <Link
          key={slug}
          href={home + "/" + slug}
          aria-label={t(locale, key)}
          aria-current={current === home + "/" + slug ? "page" : undefined}
        >
          <ProductMark kind={kind} />
          {locale === "ne" ? ne : en}
        </Link>
      ))}
    </nav>
  );
}
