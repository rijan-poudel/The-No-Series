"use client";

import Link from "next/link";
import { AlertTriangle, ChevronDown, GitCompare, Search } from "lucide-react";
import { useState } from "react";
import type { EvidenceKind } from "../domain/freshness";
import { BankAvatar } from "./bank-avatar";
import { moneyPath, numberText, t } from "./copy";
import { RecheckNote } from "./freshness";
import { InfoTip } from "./info-tip";
import { StitchMissing } from "./stitch-primitives";

/** A demo build must say so above its first result */
export function DemoNotice() {
  return (
    <div className="status-banner status-banner-warn" role="status">
      <AlertTriangle size={16} aria-hidden="true" />
      <span>{t("demo")}</span>
    </div>
  );
}

export function CategorySwitcherBar({
  active,
}: {
  active: "fixed" | "savings" | "dollar" | "mobile" | "compare";
}) {
  const home = moneyPath();
  const items = [
    {
      key: "fixed",
      label: t("navParkShort"),
      href: `${home}/fixed-deposits?term=12&payout=maturity`,
    },
    {
      key: "savings",
      label: t("navSavingsShort"),
      href: `${home}/savings`,
    },
    {
      key: "dollar",
      label: t("navDollarShort"),
      href: `${home}/dollar-cards?fee=issuance&form=virtual`,
    },
    {
      key: "mobile",
      label: t("navPhoneShort"),
      href: `${home}/mobile-banking`,
    },
    {
      key: "compare",
      label: t("navCompareShort"),
      href: `${home}/compare`,
    },
  ] as const;

  return (
    <nav className="category-switcher" aria-label="Categories">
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
  checkedLabel,
  checkedDatetime,
  recheck,
  compareHref,
}: {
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
  checkedLabel?: string;
  checkedDatetime?: string;
  /** Flags the checked date once it passes its validity window. */
  recheck?: { checkedOn: string; kind: EvidenceKind };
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
            <InfoTip label="More details">
              <p>{badgeInfo}</p>
            </InfoTip>
          )}
        </div>
        {checkedLabel && (
          <span className="headline-checked">
            {t("checkedLabel")}:{" "}
            {checkedDatetime ? (
              <time dateTime={checkedDatetime}>{checkedLabel}</time>
            ) : (
              checkedLabel
            )}
          </span>
        )}
        {recheck && (
          <RecheckNote checkedOn={recheck.checkedOn} kind={recheck.kind} />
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
          <span className="headline-catch-label">{t("catch")}</span> {catchText}
        </p>
      )}

      <div className="headline-actions">
        <Link className="btn btn-primary" href={compareHref}>
          <GitCompare size={16} aria-hidden="true" />
          {t("compareWithAnother")}
        </Link>
        {sourceUrl && (
          <a
            className="inline-link"
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {sourceLabel ?? t("officialSource")}
          </a>
        )}
      </div>
    </section>
  );
}

/**
 * A two-way view switcher that keeps the keyboard behaviour the tab role
 * promises: arrow, Home and End keys move between the tabs and focus follows.
 */
export function ModeTabs({
  idBase,
  label,
  labels,
  index,
  onSelect,
}: {
  idBase: string;
  label: string;
  labels: readonly [string, string];
  index: 0 | 1;
  onSelect: (index: 0 | 1) => void;
}) {
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const next =
      event.key === "ArrowRight" || event.key === "ArrowLeft"
        ? index === 0
          ? 1
          : 0
        : event.key === "Home"
          ? 0
          : event.key === "End"
            ? 1
            : undefined;
    if (next === undefined) return;
    event.preventDefault();
    onSelect(next);
    document.getElementById(`${idBase}-tab-${next}`)?.focus();
  }
  return (
    <div
      className="mode-tabs"
      role="tablist"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      {labels.map((text, position) => (
        <button
          key={text}
          type="button"
          role="tab"
          id={`${idBase}-tab-${position}`}
          aria-selected={index === position}
          aria-controls={`${idBase}-panel`}
          tabIndex={index === position ? 0 : -1}
          className="mode-tab"
          onClick={() => onSelect(position === 0 ? 0 : 1)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

/** The one panel both tabs control; it shows whichever view is selected. */
export function ModePanel({
  idBase,
  index,
  children,
}: {
  idBase: string;
  index: 0 | 1;
  children: React.ReactNode;
}) {
  return (
    <div
      className="mode-panel"
      role="tabpanel"
      id={`${idBase}-panel`}
      aria-labelledby={`${idBase}-tab-${index}`}
    >
      {children}
    </div>
  );
}

export function StickyFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  children,
}: {
  searchValue: string;
  onSearchChange: (next: string) => void;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className="sticky-filter-bar"
      role="region"
      aria-label="Filters and search"
    >
      <div className="filter-search-wrap">
        <Search size={16} className="filter-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="filter-search-input"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder ?? t("searchBankOrFee")}
          aria-label={searchPlaceholder ?? t("searchBankOrFee")}
        />
      </div>
      {children && <div className="filter-controls">{children}</div>}
    </div>
  );
}

export function RankedResultRow({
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
  rank: number | null;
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
          <span
            className={`rank-num tabular${isBest ? " rank-num-best" : ""}`}
            aria-label={rank !== null ? `Rank ${rank}` : undefined}
          >
            {rank !== null ? (
              `#${numberText(rank)}`
            ) : (
              <StitchMissing label="Not ranked" />
            )}
          </span>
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
            <span>{t("detailsAndSource")}</span>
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
              {t("compareWithAnother")}
            </Link>
            <Link className="inline-link" href={profileHref}>
              {"Bank profile"}
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}

export function PaginationBar({
  shown,
  total,
  onShowMore,
}: {
  shown: number;
  total: number;
  onShowMore: () => void;
}) {
  if (shown >= total) return null;
  return (
    <div className="pagination-bar">
      <span className="pagination-status tabular">
        {t("showingCountOf")} {numberText(shown)} / {numberText(total)}
      </span>
      <button type="button" className="btn btn-secondary" onClick={onShowMore}>
        {t("showMoreRows")}
      </button>
    </div>
  );
}
