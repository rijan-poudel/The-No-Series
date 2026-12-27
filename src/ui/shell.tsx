"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, Moon, Sun, Monitor } from "lucide-react";
import { moneyPath, numberText, t } from "./copy";
import { RecheckNote } from "./freshness";
import { savedTheme, saveTheme, type ThemeMode } from "./theme";
import { verificationDate } from "./verification-date";

export function StitchBackRow({ backHref }: { backHref?: string }) {
  const home = moneyPath();
  return (
    <div className="st-back-row">
      <Link href={backHref ?? home} className="st-back-pill">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back</span>
      </Link>
      <div className="st-back-row-right">
        <Link
          href={home}
          className="st-brand"
          aria-label={`${t("home")} · The No Series`}
        >
          <span className="st-brand-mark" aria-hidden="true">
            No
          </span>
          <span className="st-brand-name">Money</span>
        </Link>
      </div>
    </div>
  );
}

export function ThemeSwitcher() {
  // The server always renders "auto" so hydration matches. A saved theme is
  // applied before paint; the label catches up after hydration.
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
      className="st-theme-btn"
      onClick={cycleTheme}
      aria-label={`${t("themeLabel")}: ${label}`}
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
  const suffix = current.replace(/^\/money/, "") || "";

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
          {t("skip")}
        </a>
        <div className="st-hub-top-bar">
          <ThemeSwitcher />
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
        {t("skip")}
      </a>
      {!isStitchScreen && (
        <header className="site-header st-header">
          <div className="container masthead">
            <Link
              href={home}
              className="st-brand"
              aria-label={`${t("home")} · The No Series`}
            >
              <span className="st-brand-mark" aria-hidden="true">
                No
              </span>
              <span className="st-brand-name">Money</span>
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
                {ranked ? t("howWeRank") : t("methodology")}
              </Link>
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
            <span
              className="st-brand-mark"
              aria-hidden="true"
              style={{ width: 22, height: 22, fontSize: 11 }}
            >
              No
            </span>
            <span>
              {t("independence")}{" "}
              <time dateTime={checkedDate}>
                {verificationDate(checkedDate)}
              </time>
              {" · "}
              {numberText(bankCount)} {t("banksUnit")}
              <RecheckNote checkedOn={checkedDate} kind="tariff" />
            </span>
          </p>
          <nav className="st-footer-links" aria-label="Footer">
            <Link href={home + "/savings"}>Savings</Link>
            <Link href={home + "/resolve"}>NRB guide</Link>
            <Link href={home + "/methodology"}>{t("methodology")}</Link>
            <Link href={home + "/coverage"}>{t("coverage")}</Link>
            <Link href={home + "/branches"}>{t("branchesAndHelp")}</Link>
            <Link href={home + "/agents"}>{t("forDevelopers")}</Link>
            <ThemeSwitcher />
          </nav>
        </div>
      </footer>
    </>
  );
}
