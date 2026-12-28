"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Release } from "../domain/model";
import type { depositTerms, editorialPicks } from "../domain/picks";
import { BankMonogram } from "./bank-avatar";
import { amountText, moneyPath, numberText, productPath, t } from "./copy";
import {
  EditorialHeader,
  StitchButton,
  StitchDemoBanner,
  StitchEmptyState,
  StitchPage,
} from "./stitch-primitives";

export type FdPickRow = ReturnType<typeof editorialPicks>["rows"][number];

export type ObservedFdItem = {
  bankId: string;
  bankName: string;
  annualRate: string;
  checkedOn: string;
  channel?: "in-person" | "mobile-app";
  source: string;
  reviewStatus: "observed-pending-review";
};

export type LiveNoticeItem = {
  bank: string;
  bankName: string;
  url: string;
  effective: string;
  rate: string;
};

export type ParkDirectoryBank = {
  id: string;
  name: string;
  kind: "commercial" | "development";
  fdRate: string | null;
  fdMinNpr: string | null;
  fdPayout: "maturity" | "quarterly" | null;
  fdStatus: "observed" | "missing" | "unavailable";
  fdSource: string | null;
  fdChecked: string | null;
  fdEffective: string | null;
  savRate: string | null;
  savMinNpr: string | null;
  savAccount: string | null;
  savSource: string | null;
};

export type ParkSavingsItem = {
  id: string;
  name: string;
  kind: "commercial" | "development";
  account: string;
  annualPercent: string;
  minimumNpr: string | null;
  belowMinimumFeeNpr: string | null;
  source: string;
  checkedOn: string;
  edition: string;
};

const DEFAULT_VISIBLE = 12;

export function ParkMoneyView({
  term,
  payout,
  releaseKind,
  verifiedRows,
  directoryBanks,
  directoryByTerm,
  savingsItems,
}: {
  term: (typeof depositTerms)[number];
  payout: "maturity" | "quarterly";
  releaseKind: Release["kind"];
  releaseRevoked: boolean;
  unavailable: boolean;
  verifiedRows: FdPickRow[];
  leaderIds: string[];
  observed: ObservedFdItem[];
  notices: LiveNoticeItem[];
  directoryBanks: ParkDirectoryBank[];
  directoryByTerm?: Record<3 | 6 | 12 | 24, ParkDirectoryBank[]>;
  savingsItems: ParkSavingsItem[];
}) {
  const initialTerm: 3 | 6 | 12 | 24 =
    term === 3 || term === 6 || term === 12 || term === 24 ? term : 12;
  const [selectedTerm, setSelectedTerm] = useState<3 | 6 | 12 | 24>(initialTerm);
  const [mode, setMode] = useState<"fd" | "sav">("fd");
  const [activeClass, setActiveClass] = useState<
    "all" | "commercial" | "development"
  >("all");
  const [payoutFilter, setPayoutFilter] = useState<
    "all" | "quarterly" | "maturity" | "unspecified"
  >("all");
  const [sortBy, setSortBy] = useState<"rate" | "min" | "name">("rate");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath();
  const path = productPath("fixed-deposits");
  const isDemo = releaseKind === "demo";
  const isSavings = mode === "sav";

  const activeDirectory =
    directoryByTerm?.[selectedTerm] ?? directoryBanks;

  function selectTerm(nextTerm: 3 | 6 | 12 | 24) {
    setMode("fd");
    setSelectedTerm(nextTerm);
    setShowAll(false);
    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        `${path}?term=${nextTerm}&payout=${payout}`,
      );
    }
  }

  const commercialCount = activeDirectory.filter(
    (b) => b.kind === "commercial",
  ).length;
  const devCount = activeDirectory.filter(
    (b) => b.kind === "development",
  ).length;

  type DisplayRow = {
    id: string;
    name: string;
    kind: "commercial" | "development";
    rate: number | null;
    rateStr: string | null;
    minNum: number | null;
    minText: string;
    detailText: string;
    payoutKey: "quarterly" | "maturity" | "unspecified";
    sub: string;
    status: "observed" | "missing" | "unavailable";
    source: string | null;
  };

  const rows: DisplayRow[] = useMemo(() => {
    if (isSavings) {
      return savingsItems.map((s) => ({
        id: s.id,
        name: s.name,
        kind: s.kind,
        rate: Number(s.annualPercent),
        rateStr: s.annualPercent,
        minNum: s.minimumNpr !== null ? Number(s.minimumNpr) : null,
        minText:
          s.minimumNpr === null
            ? "Unconfirmed"
            : Number(s.minimumNpr) === 0
              ? "NPR 0"
              : amountText(s.minimumNpr),
        detailText: s.edition,
        payoutKey: "unspecified" as const,
        sub: s.account,
        status: "observed" as const,
        source: s.source,
      }));
    }
    return activeDirectory.map((b) => ({
      id: b.id,
      name: b.name,
      kind: b.kind,
      rate: b.fdRate !== null ? Number(b.fdRate) : null,
      rateStr: b.fdRate,
      minNum: b.fdMinNpr !== null ? Number(b.fdMinNpr) : null,
      minText:
        b.fdMinNpr !== null
          ? Number(b.fdMinNpr) === 0
            ? "NPR 0"
            : amountText(b.fdMinNpr)
          : b.fdStatus === "observed"
            ? "See bank"
            : "—",
      detailText:
        b.fdPayout === "quarterly"
          ? "Quarterly"
          : b.fdPayout === "maturity"
            ? "At maturity"
            : b.fdStatus === "observed"
              ? "Payout not listed"
              : b.fdStatus === "unavailable"
                ? "Unavailable"
                : "Unconfirmed",
      payoutKey: b.fdPayout ?? "unspecified",
      sub:
        b.kind === "commercial"
          ? "Class A · Commercial"
          : "Class B · Development",
      status: b.fdStatus,
      source: b.fdSource,
    }));
  }, [isSavings, savingsItems, activeDirectory]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (activeClass !== "all" && r.kind !== activeClass) return false;
      if (!isSavings && payoutFilter !== "all" && r.payoutKey !== payoutFilter) {
        return false;
      }
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.sub.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list.slice().sort((a, b) => {
      if (sortBy === "min") {
        if (a.minNum !== null && b.minNum !== null) {
          if (a.minNum !== b.minNum) return a.minNum - b.minNum;
        } else if (a.minNum !== null) {
          return -1;
        } else if (b.minNum !== null) {
          return 1;
        }
      } else if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }
      if (a.rate !== null && b.rate !== null) {
        if (b.rate !== a.rate) return b.rate - a.rate;
      } else if (a.rate !== null) {
        return -1;
      } else if (b.rate !== null) {
        return 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [rows, activeClass, isSavings, payoutFilter, query, sortBy]);

  const top3 = useMemo(() => {
    return rows
      .filter((r) => {
        if (activeClass !== "all" && r.kind !== activeClass) return false;
        if (!isSavings && payoutFilter !== "all" && r.payoutKey !== payoutFilter) {
          return false;
        }
        return r.rate !== null;
      })
      .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))
      .slice(0, 3);
  }, [rows, activeClass, isSavings, payoutFilter]);

  const visible =
    showAll || query.trim().length > 0
      ? filtered
      : filtered.slice(0, DEFAULT_VISIBLE);

  const termLabel = isSavings ? "Savings" : `${selectedTerm}m FD`;
  const savCount = savingsItems.length;

  return (
    <StitchPage
      backHref={home}
      demoBanner={isDemo ? <StitchDemoBanner /> : undefined}
    >
      <EditorialHeader
        title="Park money"
        meta={
          isSavings
            ? `${savCount} banks with published savings rates`
            : `${activeDirectory.length} banks · ${selectedTerm}m observed notices`
        }
        right={
          <div className="st-tabs" role="group" aria-label="Deposit product and term">
            {([12, 6, 3] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => selectTerm(m)}
                className={`st-tab${!isSavings && selectedTerm === m ? " is-active" : ""}`}
                aria-pressed={!isSavings && selectedTerm === m}
              >
                {m}m FD
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMode("sav");
                setShowAll(false);
                if (typeof window !== "undefined") {
                  window.history.replaceState(null, "", `${path}?view=savings`);
                }
              }}
              className={`st-tab${isSavings ? " is-active" : ""}`}
              aria-pressed={isSavings}
            >
              Savings
            </button>
          </div>
        }
      />

      {!isDemo && verifiedRows.length === 0 && !isSavings && (
        <p className="st-rule-note">{t("noVerifiedPicks")}</p>
      )}

      {top3.length > 0 && (
        <section
          aria-label={`Top 3 ${termLabel} rates`}
          className="st-top3-strip"
        >
          {top3.map((item) => (
            <Link
              key={item.id}
              href={`${home}/banks/${item.id}`}
              className="st-top3-cell"
            >
              <div className="st-top3-left">
                <BankMonogram id={item.id} name={item.name} tone="mint" />
                <div className="st-top3-copy">
                  <p className="st-top3-name">{item.name}</p>
                  <p className="st-top3-sub">
                    {item.minText !== "—" &&
                    item.minText !== "See bank" &&
                    item.minText !== "Unconfirmed"
                      ? `Min ${item.minText} · ${item.detailText}`
                      : item.sub}
                  </p>
                </div>
              </div>
              <span className="st-top3-val">
                {numberText(item.rateStr!, 2)}%
              </span>
            </Link>
          ))}
        </section>
      )}

      <section aria-label="Deposit rates directory" className="st-dir-surface">
        <div className="st-toolbar">
          <div className="st-search-wrap">
            <span className="st-search-icon" aria-hidden="true">
              <Search size={15} />
            </span>
            <input
              type="search"
              className="st-search-input"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowAll(false);
              }}
              placeholder="Search banks..."
              aria-label="Search banks"
            />
          </div>

          <div className="st-seg" role="group" aria-label="Bank class">
            <button
              type="button"
              className={`st-seg-btn${activeClass === "all" ? " is-active" : ""}`}
              aria-pressed={activeClass === "all"}
              onClick={() => {
                setActiveClass("all");
                setShowAll(false);
              }}
            >
              All {rows.length}
            </button>
            <button
              type="button"
              className={`st-seg-btn${activeClass === "commercial" ? " is-active" : ""}`}
              aria-pressed={activeClass === "commercial"}
              onClick={() => {
                setActiveClass("commercial");
                setShowAll(false);
              }}
            >
              Commercial{" "}
              {isSavings
                ? savingsItems.filter((s) => s.kind === "commercial").length
                : commercialCount}
            </button>
            <button
              type="button"
              className={`st-seg-btn${activeClass === "development" ? " is-active" : ""}`}
              aria-pressed={activeClass === "development"}
              onClick={() => {
                setActiveClass("development");
                setShowAll(false);
              }}
            >
              Development{" "}
              {isSavings
                ? savingsItems.filter((s) => s.kind === "development").length
                : devCount}
            </button>
          </div>

          {!isSavings && (
            <select
              className="st-select"
              aria-label="Filter by payout"
              value={payoutFilter}
              onChange={(e) => {
                setPayoutFilter(e.target.value as typeof payoutFilter);
                setShowAll(false);
              }}
            >
              <option value="all">All payouts</option>
              <option value="quarterly">Quarterly</option>
              <option value="maturity">At maturity</option>
              <option value="unspecified">Payout not listed</option>
            </select>
          )}

          <select
            className="st-select"
            aria-label="Sort banks"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="rate">Highest rate</option>
            <option value="min">Lowest min deposit</option>
            <option value="name">A – Z</option>
          </select>
        </div>

        <div className="st-col-head st-cols-fd" aria-hidden="true">
          <span>Bank</span>
          <span>Min deposit</span>
          <span>{isSavings ? "Edition" : "Payout"}</span>
          <span className="st-text-right">{termLabel}</span>
        </div>

        {visible.length === 0 ? (
          <StitchEmptyState
            title="No banks match your filters"
            description="Try clearing your search or switching bank class or payout."
          />
        ) : (
          <div>
            {visible.map((item) => (
              <div className="st-row st-cols-fd" key={item.id}>
                <div className="st-row-bank-cell">
                  <div className="st-row-bank-main">
                    <BankMonogram
                      id={item.id}
                      name={item.name}
                      tone={item.rate !== null ? "blue" : "neutral"}
                    />
                    <div className="st-row-bank-copy">
                      <Link
                        href={`${home}/banks/${item.id}`}
                        className="st-row-bank-link"
                      >
                        {item.name}
                      </Link>
                      <span className="st-row-sub">{item.sub}</span>
                    </div>
                  </div>
                  <span className="st-row-mobile-val">
                    {item.rateStr !== null
                      ? `${numberText(item.rateStr, 2)}%`
                      : item.status === "unavailable"
                        ? "Unavailable"
                        : "Unconfirmed"}
                  </span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">Min deposit</span>
                  <span>{item.minText}</span>
                </div>

                <div className="st-row-kv">
                  <span className="st-row-mobile-label">
                    {isSavings ? "Edition" : "Payout"}
                  </span>
                  <span
                    className={
                      item.status === "missing" || item.status === "unavailable"
                        ? "st-val-muted"
                        : undefined
                    }
                  >
                    {item.detailText}
                  </span>
                </div>

                <div className="st-only-desktop st-text-right">
                  {item.rateStr !== null ? (
                    <span className="st-val-blue">
                      {numberText(item.rateStr, 2)}%
                    </span>
                  ) : (
                    <span className="st-val-muted">
                      {item.status === "unavailable"
                        ? "Unavailable"
                        : "Unconfirmed"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="st-dir-bar-foot">
          <span>
            Showing {visible.length} of {filtered.length} banks
          </span>
          <div className="st-inline-links">
            {isSavings && (
              <Link href={`${home}/savings`} className="st-link-blue">
                Open savings balance checker
              </Link>
            )}
            {query.trim().length === 0 && filtered.length > DEFAULT_VISIBLE && (
              <StitchButton
                type="button"
                variant="subtle"
                size="sm"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? "Show top 12" : `Show all ${filtered.length}`}
              </StitchButton>
            )}
          </div>
        </div>
      </section>

      <details className="st-disclosure">
        <summary className="st-disclosure-sum">
          <span>Sources &amp; early withdrawal notes</span>
          <ChevronDown size={18} className="st-disclosure-chev" aria-hidden="true" />
        </summary>
        <div className="st-disclosure-body">
          <p className="st-card-meta" style={{ marginTop: 12 }}>
            Rates reflect published individual NPR notices gathered during
            independent editorial review. Missing and unavailable notices remain
            unranked. Early withdrawal penalties and tax withholding rules are
            documented on the{" "}
            <Link href={`${home}/resolve#fd-premature`} className="st-link-blue">
              NRB guide
            </Link>{" "}
            and{" "}
            <Link href={`${home}/methodology`} className="st-link-blue">
              Methodology
            </Link>
            .
          </p>
        </div>
      </details>
    </StitchPage>
  );
}
