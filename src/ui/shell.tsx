"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Moon, Sun, Monitor } from "lucide-react";
import { moneyPath, numberText, t, type Locale } from "./copy";
import { verificationDate } from "./verification-date";

function LanguageSegmented({
  locale,
  target,
  other,
}: {
  locale: Locale;
  target: string;
  other: Locale;
}) {
  const query = useSearchParams().toString();
  const href = target + (query ? "?" + query : "");
  return (
    <div
      className="lang-segmented"
      role="group"
      aria-label={locale === "ne" ? "भाषा" : "Language"}
    >
      {locale === "en" ? (
        <>
          <span className="lang-seg active" aria-current="true">
            EN
          </span>
          <a
            className="lang-seg"
            href={href}
            lang="ne"
            hrefLang="ne"
            aria-label="नेपाली"
          >
            ने
          </a>
        </>
      ) : (
        <>
          <a
            className="lang-seg"
            href={href}
            lang="en"
            hrefLang="en"
            aria-label="English"
          >
            EN
          </a>
          <span className="lang-seg active" aria-current="true">
            ने
          </span>
        </>
      )}
    </div>
  );
}

type ThemeMode = "auto" | "light" | "dark";

function ThemeSwitcher({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState<ThemeMode>("auto");

  function cycleTheme() {
    const next: ThemeMode =
      mode === "auto" ? "dark" : mode === "dark" ? "light" : "auto";
    setMode(next);
    if (next === "auto") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = next;
    }
  }

  const label =
    mode === "auto"
      ? t(locale, "themeAuto")
      : mode === "light"
        ? t(locale, "themeLight")
        : t(locale, "themeDark");

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={cycleTheme}
      aria-label={`${t(locale, "themeLabel")}: ${label}`}
    >
      {mode === "dark" ? (
        <Moon size={14} aria-hidden="true" />
      ) : mode === "light" ? (
        <Sun size={14} aria-hidden="true" />
      ) : (
        <Monitor size={14} aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}

export function SiteShell({
  locale,
  checkedDate = "2026-11-28",
  bankCount = 37,
  children,
}: {
  locale: Locale;
  checkedDate?: string;
  bankCount?: number;
  children: React.ReactNode;
}) {
  const current = usePathname() ?? "";
  const other = locale === "en" ? "ne" : "en";
  const home = moneyPath(locale);
  const target =
    current.replace(/^\/(en|ne)(?=\/|$)/, "/" + other) || moneyPath(other);

  const suffix = current.replace(/^\/(en|ne)\/money/, "");
  const isCompare =
    suffix === "/compare" ||
    suffix.startsWith("/compare/") ||
    suffix === "/banks/compare";
  const isMethod =
    suffix === "/methodology" || suffix.startsWith("/methodology/");

  return (
    <>
      <a className="skip" href="#content">
        {t(locale, "skip")}
      </a>
      <header className="site-header">
        <div className="container masthead">
          <Link
            href={home}
            className="brand-link"
            aria-label={`${t(locale, "home")} · The No Series`}
          >
            <span className="no-wordmark" aria-hidden="true">
              No
            </span>
            <span className="brand-meta">
              <strong>{locale === "ne" ? "पैसा" : "Money"}</strong>
              <span>The No Series</span>
            </span>
          </Link>
          <nav
            className="mast-links"
            aria-label={locale === "ne" ? "मुख्य नेभिगेसन" : "Primary"}
          >
            <Link
              href={home + "/compare"}
              aria-current={isCompare ? "page" : undefined}
            >
              {t(locale, "compareNav")}
            </Link>
            <Link
              href={home + "/methodology"}
              aria-current={isMethod ? "page" : undefined}
            >
              {t(locale, "howWeRank")}
            </Link>
            <Suspense
              fallback={
                <div className="lang-segmented">
                  <span className="lang-seg active">
                    {locale === "en" ? "EN" : "ने"}
                  </span>
                  <a
                    className="lang-seg"
                    href={target}
                    lang={other}
                    hrefLang={other}
                  >
                    {other === "ne" ? "ने" : "EN"}
                  </a>
                </div>
              }
            >
              <LanguageSegmented
                locale={locale}
                target={target}
                other={other}
              />
            </Suspense>
          </nav>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-shell">
          <div className="footer-row-primary">
            <div className="footer-statement">
              <span className="no-wordmark no-wordmark-sm" aria-hidden="true">
                No
              </span>
              <p>{t(locale, "independence")}</p>
            </div>
            <nav
              className="footer-nav"
              aria-label={locale === "ne" ? "फुटर लिङ्कहरू" : "Footer"}
            >
              <Link href={home + "/methodology"}>
                {t(locale, "methodology")}
              </Link>
              <Link href={home + "/coverage"}>{t(locale, "coverage")}</Link>
              <Link href={home + "/branches"}>
                {t(locale, "branchesAndHelp")}
              </Link>
              <Link className="footer-dev-link" href={home + "/agents"}>
                {t(locale, "forDevelopers")}
              </Link>
            </nav>
          </div>
          <div className="footer-row-trust">
            <p className="footer-trust-strip">
              <span className="trust-dot" aria-hidden="true" />
              {t(locale, "dataCheckedPrefix")}{" "}
              <time dateTime={checkedDate}>
                {verificationDate(locale, checkedDate)}
              </time>
              {" · "}
              {numberText(locale, bankCount)} {t(locale, "banksUnit")}
            </p>
            <ThemeSwitcher locale={locale} />
          </div>
        </div>
      </footer>
    </>
  );
}
