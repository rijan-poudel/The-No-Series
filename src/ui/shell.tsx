"use client";

import { ProductLinks } from "./product-links";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { moneyPath, t, type Locale } from "./copy";

function LanguageLink({ target, other }: { target: string; other: Locale }) {
  const query = useSearchParams().toString();
  return (
    <a
      className="lang-switch"
      href={target + (query ? "?" + query : "")}
      lang={other}
      hrefLang={other}
    >
      {other === "ne" ? "नेपाली" : "English"}
    </a>
  );
}

export function SiteShell({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const current = usePathname() ?? "";
  const other = locale === "en" ? "ne" : "en";
  const home = moneyPath(locale);
  const target =
    current.replace(/^\/(en|ne)(?=\/|$)/, "/" + other) || moneyPath(other);

  const navItems = [
    { href: home + "/banks", label: t(locale, "banksNav"), match: "/banks" },
    {
      href: home + "/usage-cost",
      label: locale === "ne" ? "शुल्क" : "Fees",
      match: "/usage-cost",
    },
    {
      href: home + "/banks/compare",
      label: t(locale, "compareNav"),
      match: "/banks/compare",
    },
    {
      href: home + "/coverage",
      label: t(locale, "navCoverage"),
      match: "/coverage",
    },
  ];

  const isActive = (match: string) => {
    const suffix = current.replace(/^\/(en|ne)\/money/, "");
    if (match === "/banks")
      return (
        suffix === "/banks" ||
        (suffix.startsWith("/banks/") && suffix !== "/banks/compare")
      );
    return suffix === match || suffix.startsWith(match + "/");
  };

  return (
    <>
      <a className="skip" href="#content">
        {t(locale, "skip")}
      </a>
      <header className="site-header quiet-header">
        <div className="container masthead">
          <div className="brand-cluster">
            <Link
              href={home}
              className="quiet-brand"
              aria-label={t(locale, "home")}
            >
              <span className="no-wordmark" aria-hidden="true">
                No
              </span>
            </Link>
            <div className="brand-meta">
              <strong>{locale === "ne" ? "पैसा" : "Money"}</strong>
            </div>
          </div>
          <nav className="mast-links" aria-label={t(locale, "home")}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.match) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
            <Suspense
              fallback={
                <a className="lang-switch" href={target} lang={other}>
                  {other === "ne" ? "नेपाली" : "English"}
                </a>
              }
            >
              <LanguageLink target={target} other={other} />
            </Suspense>
          </nav>
        </div>
      </header>
      <main id="content">
        {current !== home && <ProductLinks locale={locale} current={current} />}
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <small>{t(locale, "independence")}</small>
          {(
            [
              ["best-for", "bestFor"],
              ["coverage", "coverage"],
              ["methodology", "methodology"],
              ["agents", "navMcp"],
            ] as const
          ).map(([slug, key]) => (
            <Link key={slug} href={home + "/" + slug}>
              {t(locale, key)}
            </Link>
          ))}
        </div>
      </footer>
    </>
  );
}
