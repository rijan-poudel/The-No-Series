"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Moon, Sun, Monitor } from "lucide-react";
import { moneyPath, numberText, t } from "./copy";
import { RecheckNote } from "./freshness";
import { savedTheme, saveTheme, type ThemeMode } from "./theme";
import { verificationDate } from "./verification-date";

function ThemeSwitcher() {
  // The server always renders "auto" so hydration matches. A saved theme is
  // already applied before paint; the label catches up after hydration.
  const [mode, setMode] = useState<ThemeMode>("auto");
  useEffect(() => setMode(savedTheme()), []);

  function cycleTheme() {
    const next: ThemeMode =
      mode === "auto" ? "dark" : mode === "dark" ? "light" : "auto";
    setMode(next);
    saveTheme(next);
  }

  const label =
    mode === "auto"
      ? t("themeAuto")
      : mode === "light"
        ? t("themeLight")
        : t("themeDark");

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={cycleTheme}
      aria-label={`${t("themeLabel")}: ${label}`}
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
  ranked,
  checkedDate,
  bankCount,
  children,
}: {
  /** Whether the current release holds reviewed offers to rank. */
  ranked: boolean;
  /** The catalog's check date, shown in the footer. */
  checkedDate: string;
  bankCount: number;
  children: React.ReactNode;
}) {
  const current = usePathname() ?? "";
  const home = moneyPath();

  const suffix = current.replace(/^\/money/, "");
  const isCompare =
    suffix === "/compare" ||
    suffix.startsWith("/compare/") ||
    suffix === "/banks/compare";
  const isMethod =
    suffix === "/methodology" || suffix.startsWith("/methodology/");

  return (
    <>
      <a className="skip" href="#content">
        {t("skip")}
      </a>
      <header className="site-header">
        <div className="container masthead">
          <Link
            href={home}
            className="brand-link"
            aria-label={`${t("home")} · The No Series`}
          >
            <span className="no-wordmark" aria-hidden="true">
              No
            </span>
            <span className="brand-meta">
              <strong>Money</strong>
              <span>The No Series</span>
            </span>
          </Link>
          <nav className="mast-links" aria-label="Primary">
            <Link
              href={home + "/compare"}
              aria-current={isCompare ? "page" : undefined}
            >
              {t("compareNav")}
            </Link>
            <Link
              href={home + "/methodology"}
              aria-current={isMethod ? "page" : undefined}
            >
              {/* Nothing is ranked until reviewed offers are published. */}
              {ranked ? t("howWeRank") : t("methodology")}
            </Link>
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
              <p>{t("independence")}</p>
            </div>
            <nav className="footer-nav" aria-label="Footer">
              <Link href={home + "/methodology"}>
                {t("methodology")}
              </Link>
              <Link href={home + "/coverage"}>{t("coverage")}</Link>
              <Link href={home + "/branches"}>{t("branchesAndHelp")}</Link>
              <Link className="footer-dev-link" href={home + "/agents"}>
                {t("forDevelopers")}
              </Link>
            </nav>
          </div>
          <div className="footer-row-trust">
            <p className="footer-trust-strip">
              <span className="trust-dot" aria-hidden="true" />
              {t("dataCheckedPrefix")}{" "}
              <time dateTime={checkedDate}>
                {verificationDate(checkedDate)}
              </time>
              {" · "}
              {numberText(bankCount)} {t("banksUnit")}
              <RecheckNote
                checkedOn={checkedDate}
                kind="tariff"
              />
            </p>
            <ThemeSwitcher />
          </div>
        </div>
      </footer>
    </>
  );
}
