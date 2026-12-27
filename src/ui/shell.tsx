"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, Moon, Sun, Monitor } from "lucide-react";
import { moneyPath, numberText, t, type Locale } from "./copy";
import { verificationDate } from "./verification-date";

function StitchLangSwitchInner({ locale }: { locale: Locale }) {
  const current = usePathname() ?? "";
  const query = useSearchParams().toString();
  const other: Locale = locale === "en" ? "ne" : "en";
  const target =
    (current.replace(/^\/(en|ne)(?=\/|$)/, "/" + other) || moneyPath(other)) +
    (query ? "?" + query : "");

  return (
    <div
      className="st-lang-group"
      role="group"
      aria-label={locale === "ne" ? "भाषा" : "Language"}
    >
      {locale === "en" ? (
        <>
          <span className="st-lang-item is-active" aria-current="true">
            EN
          </span>
          <a
            className="st-lang-item"
            href={target}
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
            className="st-lang-item"
            href={target}
            lang="en"
            hrefLang="en"
            aria-label="English"
          >
            EN
          </a>
          <span className="st-lang-item is-active" aria-current="true">
            ने
          </span>
        </>
      )}
    </div>
  );
}

export function StitchLangSwitch({ locale }: { locale: Locale }) {
  const other: Locale = locale === "en" ? "ne" : "en";
  return (
    <Suspense
      fallback={
        <div className="st-lang-group" aria-hidden="true">
          <span className="st-lang-item is-active">
            {locale === "en" ? "EN" : "ने"}
          </span>
          <span className="st-lang-item">
            {other === "ne" ? "ने" : "EN"}
          </span>
        </div>
      }
    >
      <StitchLangSwitchInner locale={locale} />
    </Suspense>
  );
}

export function StitchBackRow({
  locale,
  backHref,
}: {
  locale: Locale;
  backHref?: string;
}) {
  const home = moneyPath(locale);
  return (
    <div className="st-back-row">
      <Link href={backHref ?? home} className="st-back-pill">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>{locale === "ne" ? "पछाडि" : "Back"}</span>
      </Link>
      <div className="st-back-row-right">
        <StitchLangSwitch locale={locale} />
        <Link
          href={home}
          className="st-brand"
          aria-label={`${t(locale, "home")} · The No Series`}
        >
          <span className="st-brand-mark" aria-hidden="true">
            No
          </span>
          <span className="st-brand-name">
            {locale === "ne" ? "पैसा" : "Money"}
          </span>
        </Link>
      </div>
    </div>
  );
}

type ThemeMode = "auto" | "light" | "dark";

export function ThemeSwitcher({ locale }: { locale: Locale }) {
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
      className="st-theme-btn"
      onClick={cycleTheme}
      aria-label={`${t(locale, "themeLabel")}: ${label}`}
    >
      {mode === "dark" ? (
        <Moon size={13} aria-hidden="true" />
      ) : mode === "light" ? (
        <Sun size={13} aria-hidden="true" />
      ) : (
        <Monitor size={13} aria-hidden="true" />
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
  const home = moneyPath(locale);
  const suffix = current.replace(/^\/(en|ne)\/money/, "") || "";

  const isHub = suffix === "" || suffix === "/";
  const isStitchScreen =
    isHub ||
    suffix === "/fixed-deposits" ||
    suffix === "/dollar-cards" ||
    suffix === "/mobile-banking" ||
    suffix === "/compare";

  const isCompare =
    suffix === "/compare" ||
    suffix.startsWith("/compare/") ||
    suffix === "/banks/compare";
  const isMethod =
    suffix === "/methodology" || suffix.startsWith("/methodology/");

  if (isHub) {
    return (
      <>
        <a className="skip" href="#content">
          {t(locale, "skip")}
        </a>
        <div className="st-hub-top-bar">
          <ThemeSwitcher locale={locale} />
          <StitchLangSwitch locale={locale} />
        </div>
        <main id="content" tabIndex={-1}>
          {children}
        </main>
      </>
    );
  }

  return (
    <>
      <a className="skip" href="#content">
        {t(locale, "skip")}
      </a>
      {!isStitchScreen && (
        <header className="site-header st-header">
          <div className="container masthead">
            <Link
              href={home}
              className="st-brand"
              aria-label={`${t(locale, "home")} · The No Series`}
            >
              <span className="st-brand-mark" aria-hidden="true">
                No
              </span>
              <span className="st-brand-name">
                {locale === "ne" ? "पैसा" : "Money"}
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
              <StitchLangSwitch locale={locale} />
            </nav>
          </div>
        </header>
      )}
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <footer className="st-footer">
        <div className="st-footer-inner">
          <p className="st-footer-note">
            <span className="st-brand-mark" aria-hidden="true" style={{ width: 22, height: 22, fontSize: 11 }}>
              No
            </span>
            <span>
              {t(locale, "independence")}{" "}
              <time dateTime={checkedDate}>
                {verificationDate(locale, checkedDate)}
              </time>
              {" · "}
              {numberText(locale, bankCount)} {t(locale, "banksUnit")}
            </span>
          </p>
          <nav
            className="st-footer-links"
            aria-label={locale === "ne" ? "फुटर लिङ्कहरू" : "Footer"}
          >
            <Link href={home + "/savings"}>
              {locale === "ne" ? "बचत खाता" : "Savings"}
            </Link>
            <Link href={home + "/resolve"}>
              {locale === "ne" ? "समस्या र गुनासो" : "NRB guide"}
            </Link>
            <Link href={home + "/methodology"}>
              {t(locale, "methodology")}
            </Link>
            <Link href={home + "/coverage"}>{t(locale, "coverage")}</Link>
            <Link href={home + "/branches"}>
              {t(locale, "branchesAndHelp")}
            </Link>
            <Link href={home + "/agents"}>{t(locale, "forDevelopers")}</Link>
            <ThemeSwitcher locale={locale} />
          </nav>
        </div>
      </footer>
    </>
  );
}
