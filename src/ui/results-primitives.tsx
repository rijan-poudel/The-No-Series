"use client";

import Link from "next/link";
import { AlertTriangle, ChevronDown, GitCompare, Search } from "lucide-react";
import { useState } from "react";
import { BankAvatar } from "./bank-avatar";
import type { DateNote } from "./evidence-date";
import { moneyPath, numberText, t, type Locale } from "./copy";
import { InfoTip } from "./info-tip";

/** A demo build must say so above its first result */
export function DemoNotice({ locale }: { locale: Locale }) {
  return (
    <div className="status-banner status-banner-warn" role="status">
      <AlertTriangle size={16} aria-hidden="true" />
      <span>{t(locale, "demo")}</span>
    </div>
  );
}

export function CategorySwitcherBar({
  locale,
  active,
}: {
  locale: Locale;
  active: "fixed" | "savings" | "dollar" | "mobile" | "compare";
}) {
  const home = moneyPath(locale);
  const items = [
    {
      key: "fixed",
      label: t(locale, "navParkShort"),
      href: `${home}/fixed-deposits?term=12&payout=maturity`,
    },
    {
      key: "savings",
      label: t(locale, "navSavingsShort"),
      href: `${home}/savings`,
    },
    {
      key: "dollar",
      label: t(locale, "navDollarShort"),
      href: `${home}/dollar-cards?fee=issuance&form=virtual`,
    },
    {
      key: "mobile",
      label: t(locale, "navPhoneShort"),
      href: `${home}/mobile-banking`,
    },
    {
      key: "compare",
      label: t(locale, "navCompareShort"),
      href: `${home}/compare`,
    },
  ] as const;

  return (
    <nav
      className="category-switcher"
      aria-label={locale === "ne" ? "कोटि छान्नुहोस्" : "Categories"}
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={`cat-pill${active === item.key ? " cat-pill-active" : ""}`}
          aria-current={active === item.key ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function HeadlineAnswerCard({
  locale,
  badge,
  badgeInfo,
  isVerifiedRelease = false,
  bankId,
  bankName,
  subtitle,
  figure,
  figureUnit,
  qualifier,
  catchText,
  sourceUrl,
  sourceLabel,
  dated,
  compareHref,
}: {
  locale: Locale;
  badge: string;
  badgeInfo?: string;
  isVerifiedRelease?: boolean;
  bankId: string;
  bankName: string;
  subtitle?: string;
  figure: string;
  figureUnit?: string;
  qualifier?: string;
  catchText?: string;
  sourceUrl?: string;
  sourceLabel?: string;
  // Says which kind of date it is, so a publication date never reads as a
  // check.
  dated?: DateNote;
  compareHref: string;
}) {
  return (
    <section className="headline-answer-card" aria-label={badge}>
      <div className="headline-top-row">
        <div className="headline-badge-group">
          <span
            className={
              isVerifiedRelease
                ? "answer-badge answer-badge-verified"
                : "answer-badge"
            }
          >
            {badge}
          </span>
          {badgeInfo && (
            <InfoTip label={locale === "ne" ? "विवरण" : "More details"}>
              <p>{badgeInfo}</p>
            </InfoTip>
          )}
        </div>
        {dated && (
          <span className="headline-checked">
            {t(
              locale,
              dated.basis === "published"
                ? "publishedLabel"
                : dated.basis === "effective"
                  ? "effectiveShort"
                  : "checkedLabel",
            )}
            :{" "}
            {dated.datetime ? (
              <time dateTime={dated.datetime}>{dated.label}</time>
            ) : (
              dated.label
            )}
            {dated.age && (
              <>
                {" · "}
                <span className="headline-aged">{dated.age}</span>
              </>
            )}
          </span>
        )}
      </div>

      <div className="headline-bank-id">
        <BankAvatar id={bankId} name={bankName} highlight size="lg" />
        <div>
          <h2>{bankName}</h2>
          {subtitle && <p className="headline-subtitle">{subtitle}</p>}
        </div>
      </div>

      <p className="headline-figure tabular">
        {figure}
        {figureUnit && <span className="headline-unit">{figureUnit}</span>}
      </p>

      {qualifier && <p className="headline-qualifier">{qualifier}</p>}

      {catchText && (
        <p className="headline-catch-line">
          <span className="headline-catch-label">{t(locale, "catch")}</span>{" "}
          {catchText}
        </p>
      )}

      <div className="headline-actions">
        <Link className="btn btn-primary" href={compareHref}>
          <GitCompare size={16} aria-hidden="true" />
          {t(locale, "compareWithAnother")}
        </Link>
        {sourceUrl && (
          <a
            className="inline-link"
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {sourceLabel ?? t(locale, "officialSource")}
          </a>
        )}
      </div>
    </section>
  );
}

export function StickyFilterBar({
  locale,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  children,
}: {
  locale: Locale;
  searchValue: string;
  onSearchChange: (next: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className="sticky-filter-bar"
      role="region"
      aria-label={locale === "ne" ? "फिल्टर र खोजी" : "Filters and search"}
    >
      <div className="filter-search-wrap">
        <Search size={16} className="filter-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="filter-search-input"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder ?? t(locale, "searchBankOrFee")}
          aria-label={searchPlaceholder ?? t(locale, "searchBankOrFee")}
        />
      </div>
      {children && <div className="filter-controls">{children}</div>}
    </div>
  );
}

export function RankedResultRow({
  locale,
  rank,
  isBest = false,
  bankId,
  bankName,
  subtitle,
  primaryFigure,
  primaryNote,
  badge,
  compareHref,
  profileHref,
  id,
  children,
}: {
  locale: Locale;
  // A number ranks the row. Null marks it unranked inside a list that ranks
  // other rows. Undefined leaves the marker out because the list ranks nothing.
  rank?: number | null;
  isBest?: boolean;
  bankId: string;
  bankName: string;
  subtitle?: string;
  primaryFigure: string;
  primaryNote?: string;
  badge?: string;
  compareHref: string;
  profileHref: string;
  id?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <article
      id={id}
      tabIndex={id ? -1 : undefined}
      className={`rank-row${isBest ? " rank-row-best" : ""}`}
    >
      <div className="rank-row-summary">
        <div className="rank-row-left">
          {rank !== undefined && (
            <span
              className={`rank-num tabular${isBest && rank !== null ? " rank-num-best" : ""}`}
              aria-label={
                rank !== null && rank !== undefined
                  ? `${locale === "ne" ? "स्थान" : "Rank"} ${rank}`
                  : undefined
              }
            >
              {rank !== null && rank !== undefined
                ? `#${numberText(locale, rank)}`
                : "—"}
            </span>
          )}
          <BankAvatar
            id={bankId}
            name={bankName}
            highlight={isBest}
            size="md"
          />
          <div className="rank-bank-meta">
            <div className="rank-bank-title">
              <h3>
                <Link href={profileHref}>{bankName}</Link>
              </h3>
              {badge && <span className="rank-mini-badge">{badge}</span>}
            </div>
            {subtitle && <p className="rank-subtitle">{subtitle}</p>}
          </div>
        </div>

        <div className="rank-row-right">
          <div className="rank-figure-wrap">
            <strong
              className={`rank-figure tabular${isBest ? " rank-figure-best" : ""}`}
            >
              {primaryFigure}
            </strong>
            {primaryNote && (
              <span className="rank-figure-note">{primaryNote}</span>
            )}
          </div>
          <button
            type="button"
            className="rank-toggle-btn"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <span>{t(locale, "detailsAndSource")}</span>
            <ChevronDown
              size={16}
              className={open ? "chevron-rotated" : ""}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {open && (
        <div className="rank-row-details">
          {children}
          <div className="rank-row-actions">
            <Link className="btn btn-secondary btn-sm" href={compareHref}>
              <GitCompare size={15} aria-hidden="true" />
              {t(locale, "compareWithAnother")}
            </Link>
            <Link className="inline-link" href={profileHref}>
              {locale === "ne" ? "बैंक प्रोफाइल" : "Bank profile"}
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}

export function PaginationBar({
  locale,
  shown,
  total,
  onShowMore,
}: {
  locale: Locale;
  shown: number;
  total: number;
  onShowMore: () => void;
}) {
  if (shown >= total) return null;
  return (
    <div className="pagination-bar">
      <span className="pagination-status tabular">
        {t(locale, "showingCountOf")} {numberText(locale, shown)} /{" "}
        {numberText(locale, total)}
      </span>
      <button type="button" className="btn btn-secondary" onClick={onShowMore}>
        {t(locale, "showMoreRows")}
      </button>
    </div>
  );
}
