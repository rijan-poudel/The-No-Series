"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Copy, Release } from "../domain/model";
import { depositTerms } from "../domain/deposit-terms";
import type { editorialPicks } from "../domain/picks";
import {
  amountText,
  local,
  moneyPath,
  numberText,
  productPath,
  t,
  type Locale,
} from "./copy";
import { StitchBackRow } from "./shell";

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
  edition: Copy;
};

const DEFAULT_VISIBLE = 12;

export function ParkMoneyView({
  locale,
  term,
  payout,
  releaseKind,
  verifiedRows,
  directoryBanks,
  savingsItems,
}: {
  locale: Locale;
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
  savingsItems: ParkSavingsItem[];
  today: string;
}) {
  const [mode, setMode] = useState<"fd" | "sav">("fd");
  const [activeClass, setActiveClass] = useState<"all" | "commercial" | "development">("all");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath(locale);
  const path = productPath(locale, "fixed-deposits");
  const isDemo = releaseKind === "demo";

  const commercialCount = directoryBanks.filter((b) => b.kind === "commercial").length;
  const devCount = directoryBanks.filter((b) => b.kind === "development").length;

  const isSavings = mode === "sav";

  type DisplayRow = {
    id: string;
    name: string;
    kind: "commercial" | "development";
    rate: number | null;
    rateStr: string | null;
    col2: string;
    col3: string;
    sub?: string;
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
        col2:
          s.minimumNpr === null
            ? locale === "ne"
              ? "पुष्टि बाँकी"
              : "Unconfirmed"
            : Number(s.minimumNpr) === 0
              ? locale === "ne"
                ? "निःशुल्क (०)"
                : "NPR 0"
              : amountText(locale, s.minimumNpr),
        col3: local(locale, s.edition),
        sub: s.account,
        status: "observed" as const,
        source: s.source,
      }));
    }
    return directoryBanks.map((b) => ({
      id: b.id,
      name: b.name,
      kind: b.kind,
      rate: b.fdRate !== null ? Number(b.fdRate) : null,
      rateStr: b.fdRate,
      col2:
        b.fdMinNpr !== null
          ? amountText(locale, b.fdMinNpr)
          : b.fdStatus === "observed"
            ? locale === "ne"
              ? "बैंकमा हेर्नुहोस्"
              : "See bank"
            : "—",
      col3:
        b.fdPayout === "quarterly"
          ? locale === "ne"
            ? "त्रैमासिक"
            : "Quarterly"
          : b.fdPayout === "maturity"
            ? locale === "ne"
              ? "परिपक्वतामा"
              : "At maturity"
            : b.fdStatus === "observed"
              ? locale === "ne"
                ? "पुष्टि बाँकी"
                : "Pending"
              : b.fdStatus === "unavailable"
                ? locale === "ne"
                  ? "उपलब्ध छैन"
                  : "Unavailable"
                : locale === "ne"
                  ? "पुष्टि बाँकी"
                  : "Unconfirmed",
      status: b.fdStatus,
      source: b.fdSource,
    }));
  }, [isSavings, savingsItems, directoryBanks, locale]);

  const classFiltered = useMemo(
    () => rows.filter((r) => activeClass === "all" || r.kind === activeClass),
    [rows, activeClass],
  );

  const sortedAll = useMemo(
    () =>
      classFiltered.slice().sort((a, b) => {
        if (a.rate !== null && b.rate !== null) return b.rate - a.rate;
        if (a.rate !== null) return -1;
        if (b.rate !== null) return 1;
        return a.name.localeCompare(b.name);
      }),
    [classFiltered],
  );

  const withRates = sortedAll.filter((r) => r.rate !== null);
  const top3 = withRates.slice(0, 3);
  const maxRate = withRates[0]?.rate ?? 0;

  const bestOverall = rows
    .filter((r) => r.rate !== null)
    .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))[0];
  const bestComm = rows
    .filter((r) => r.kind === "commercial" && r.rate !== null)
    .sort((a, b) => (b.rate ?? 0) - (a.rate ?? 0))[0];

  const q = query.trim().toLowerCase();
  const filtered = sortedAll.filter(
    (r) =>
      !q ||
      r.name.toLowerCase().includes(q) ||
      (r.sub ?? "").toLowerCase().includes(q),
  );
  const visible =
    showAll || q.length > 0 ? filtered : filtered.slice(0, DEFAULT_VISIBLE);

  const termLabel = isSavings
    ? locale === "ne"
      ? "बचत खाता"
      : "Savings Account"
    : locale === "ne"
      ? `${numberText(locale, term)}म मुद्दती निक्षेप`
      : `${term}m Fixed Deposit`;

  const dotClass = (rate: number | null) => {
    if (rate === null) return "st-dot-muted";
    if (rate >= maxRate - 0.35) return "st-dot-mint";
    if (rate >= maxRate - 0.85) return "st-dot-blue";
    return "st-dot-tangerine";
  };

  function renderGroup(title: string, pillClass: string, list: DisplayRow[]) {
    if (!list.length) return null;
    const countLabel =
      locale === "ne"
        ? `${numberText(locale, list.length)} बैंक`
        : `${list.length} ${list.length === 1 ? "bank" : "banks"}`;
    return (
      <div className="st-group-card" key={title}>
        <div className="st-group-head">
          <span className={pillClass}>{title}</span>
          <span className="st-group-count">{countLabel}</span>
        </div>
        {list.map((item) => (
          <div className="st-group-row st-cols-fd" key={item.id}>
            <div className="st-row-bank-cell">
              <div className="st-row-bank-main">
                <span
                  className={`st-tier-dot ${dotClass(item.rate)}`}
                  aria-hidden="true"
                />
                <div>
                  <Link
                    href={`${home}/banks/${item.id}`}
                    className="st-row-bank-link"
                  >
                    {item.name}
                  </Link>
                  {item.sub && (
                    <span className="st-row-bank-sub">{item.sub}</span>
                  )}
                </div>
              </div>
              <span className="st-row-mobile-val">
                {item.rateStr !== null
                  ? `${numberText(locale, item.rateStr, 2)}%`
                  : "—"}
              </span>
            </div>

            <div className="st-row-kv">
              <span className="st-row-mobile-label">
                {isSavings
                  ? locale === "ne"
                    ? "न्यूनतम"
                    : "Min NPR"
                  : locale === "ne"
                    ? "न्यूनतम मुद्दती"
                    : "Min Deposit"}
              </span>
              <span>{item.col2}</span>
            </div>

            <div className="st-row-kv">
              <span className="st-row-mobile-label">
                {isSavings
                  ? locale === "ne"
                    ? "संस्करण"
                    : "Edition"
                  : locale === "ne"
                    ? "भुक्तानी"
                    : "Payout"}
              </span>
              <span>{item.col3}</span>
            </div>

            <div className="st-only-desktop st-text-right">
              {item.rateStr !== null ? (
                <span className="st-row-val-blue">
                  {numberText(locale, item.rateStr, 2)}%
                </span>
              ) : (
                <span className="st-row-val-muted">
                  {item.status === "unavailable"
                    ? locale === "ne"
                      ? "उपलब्ध छैन"
                      : "Unavailable"
                    : locale === "ne"
                      ? "पुष्टि बाँकी"
                      : "Pending"}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="st-page">
      <StitchBackRow locale={locale} />

      {/* Compact Graphic Header (Stitch ParkMoney.html) */}
      <section aria-labelledby="page-title" className="st-cat-hero">
        <div className="st-cat-hero-media">
          <img
            src="/images/hero-park-money.jpg"
            alt={
              locale === "ne"
                ? "मुद्दती निक्षेप र बचतको त्रिआयामिक चित्र"
                : "Fixed deposits and savings 3D illustration"
            }
          />
        </div>
        <div className="st-cat-hero-body">
          {bestOverall && bestOverall.rateStr && (
            <div>
              <span className="st-mint-pill">
                {locale === "ne"
                  ? `उच्चतम ${termLabel}: ${bestOverall.name.split(" ")[0]} ${numberText(locale, bestOverall.rateStr, 2)}%`
                  : `Best ${isSavings ? "Savings" : `${term}m FD`}: ${bestOverall.name.split(" ")[0]} ${numberText(locale, bestOverall.rateStr, 2)}%`}
                {bestComm &&
                  bestComm.id !== bestOverall.id &&
                  bestComm.rateStr &&
                  (locale === "ne"
                    ? ` · वाणिज्य: ${bestComm.name.replace(" Bank", "")} ${numberText(locale, bestComm.rateStr, 2)}%`
                    : ` · Commercial: ${bestComm.name.replace(" Bank", "")} ${numberText(locale, bestComm.rateStr, 2)}%`)}
              </span>
            </div>
          )}

          <h1 id="page-title">{t(locale, "parkMoneyTitle")}</h1>
          <p className="st-cat-hero-desc">
            {locale === "ne"
              ? `नेपालका ${numberText(locale, directoryBanks.length)} बैंकहरूमा प्रकाशित व्यक्तिगत निक्षेप ब्याजदर, बैंक वर्गअनुसार समूहबद्ध।`
              : `Published individual deposit rates across ${directoryBanks.length} banks in Nepal, grouped by bank class.`}
            {!isDemo && verifiedRows.length === 0 && (
              <>
                {" "}
                {t(locale, "noVerifiedPicks")}
              </>
            )}
          </p>

          {/* Interactive Tenure Filter */}
          <div
            className="st-pill-row"
            role="group"
            aria-label={locale === "ne" ? "निक्षेप अवधि" : "Deposit term"}
          >
            {([12, 6, 3] as const).map((m) => (
              <Link
                key={m}
                href={`${path}?term=${m}&payout=${payout}`}
                onClick={() => setMode("fd")}
                className={`st-filter-pill ${!isSavings && term === m ? "is-active" : ""}`}
                aria-current={!isSavings && term === m ? "page" : undefined}
              >
                {locale === "ne" ? `${numberText(locale, m)}म मुद्दती` : `${m}m FD`}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMode("sav");
                setShowAll(false);
              }}
              className={`st-filter-pill ${isSavings ? "is-active" : ""}`}
              aria-pressed={isSavings}
            >
              {locale === "ne" ? "बचत खाता" : "Savings"}
            </button>
          </div>
        </div>
      </section>

      {isDemo && (
        <div className="st-demo-banner">
          <span>{t(locale, "demo")}</span>
          {verifiedRows[0] && (
            <span>
              ·{" "}
              {locale === "ne"
                ? `डेमो शीर्ष: ${local(locale, verifiedRows[0].institution.name)} ${numberText(locale, verifiedRows[0].value, 2)}%`
                : `Demo lead: ${local(locale, verifiedRows[0].institution.name)} ${numberText(locale, verifiedRows[0].value, 2)}%`}
            </span>
          )}
        </div>
      )}

      {/* Top 3 Podium (Stitch ParkMoney.html) */}
      {top3.length > 0 && (
        <section
          aria-label={locale === "ne" ? "शीर्ष ३ ब्याजदर" : "Top 3 deposit rates"}
          className="st-podium-section"
        >
          <div className="st-section-head">
            <h2>{locale === "ne" ? "अहिलेका शीर्ष ३" : "Top 3 right now"}</h2>
            <span className="st-section-meta">{termLabel}</span>
          </div>
          <div className="st-podium-grid">
            {top3.map((item, idx) => (
              <Link
                key={item.id}
                href={`${home}/banks/${item.id}`}
                className={`st-podium-card ${idx === 0 ? "st-podium-card-first" : ""}`}
              >
                <div className="st-podium-top">
                  <span
                    className={
                      idx === 0 ? "st-mint-pill" : "st-neutral-pill"
                    }
                  >
                    #{numberText(locale, idx + 1)} ·{" "}
                    {locale === "ne"
                      ? item.kind === "commercial"
                        ? "क वर्ग"
                        : "ख वर्ग"
                      : item.kind === "commercial"
                        ? "Class A"
                        : "Class B"}
                  </span>
                  <span className="st-podium-figure">
                    {item.rateStr !== null
                      ? `${numberText(locale, item.rateStr, 2)}%`
                      : "—"}
                  </span>
                </div>
                <div>
                  <h3 className="st-podium-name">{item.name}</h3>
                  <p className="st-podium-sub">
                    {isSavings
                      ? `${item.sub ?? ""} · ${item.col2}`
                      : `${item.col3} · ${item.col2}`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Normalized & Grouped Directory */}
      <section
        aria-label={
          isSavings
            ? locale === "ne"
              ? "बचत खाता भएका बैंकहरू"
              : "Banks with savings readings"
            : locale === "ne"
              ? "सबै ३७ बैंक"
              : "All 37 banks"
        }
        className="st-dir-section"
      >
        <div className="st-dir-head-card">
          <div className="st-dir-toolbar">
            <div className="st-search-wrap">
              <span className="st-search-icon" aria-hidden="true">
                <Search size={16} />
              </span>
              <input
                type="search"
                className="st-search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  locale === "ne"
                    ? `${numberText(locale, rows.length)} बैंक खोज्नुहोस्...`
                    : `Search ${rows.length} banks...`
                }
                aria-label={
                  locale === "ne" ? "बैंक खोज्नुहोस्" : "Search banks"
                }
              />
            </div>

            <div
              className="st-pill-row"
              role="group"
              aria-label={
                locale === "ne" ? "बैंक वर्ग छान्नुहोस्" : "Bank class filter"
              }
            >
              <button
                type="button"
                className={`st-filter-pill st-filter-pill-sm ${activeClass === "all" ? "is-active" : ""}`}
                onClick={() => {
                  setActiveClass("all");
                  setShowAll(false);
                }}
              >
                {locale === "ne"
                  ? `सबै (${numberText(locale, rows.length)})`
                  : `All (${rows.length})`}
              </button>
              <button
                type="button"
                className={`st-filter-pill st-filter-pill-sm ${activeClass === "commercial" ? "is-active" : ""}`}
                onClick={() => {
                  setActiveClass("commercial");
                  setShowAll(false);
                }}
              >
                {locale === "ne"
                  ? `वाणिज्य (${numberText(locale, isSavings ? savingsItems.filter((s) => s.kind === "commercial").length : commercialCount)})`
                  : `Commercial (${isSavings ? savingsItems.filter((s) => s.kind === "commercial").length : commercialCount})`}
              </button>
              <button
                type="button"
                className={`st-filter-pill st-filter-pill-sm ${activeClass === "development" ? "is-active" : ""}`}
                onClick={() => {
                  setActiveClass("development");
                  setShowAll(false);
                }}
              >
                {locale === "ne"
                  ? `विकास (${numberText(locale, isSavings ? savingsItems.filter((s) => s.kind === "development").length : devCount)})`
                  : `Development (${isSavings ? savingsItems.filter((s) => s.kind === "development").length : devCount})`}
              </button>
            </div>
          </div>

          <div className="st-col-bar st-cols-fd">
            <span>{locale === "ne" ? "बैंक" : "Bank"}</span>
            <span>
              {isSavings
                ? locale === "ne"
                  ? "न्यूनतम मौज्दात (रु)"
                  : "Min Balance (NPR)"
                : locale === "ne"
                  ? "न्यूनतम निक्षेप (रु)"
                  : "Min Deposit (NPR)"}
            </span>
            <span>
              {isSavings
                ? locale === "ne"
                  ? "संस्करण"
                  : "Edition"
                : locale === "ne"
                  ? "भुक्तानी"
                  : "Payout"}
            </span>
            <span className="st-text-right">
              {locale === "ne" ? "ब्याजदर (%)" : "Rate (%)"}
            </span>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="st-empty-card">
            {locale === "ne"
              ? "मिल्दो बैंक भेटिएन।"
              : "No matching banks found."}
          </div>
        ) : activeClass === "all" ? (
          <>
            {renderGroup(
              locale === "ne"
                ? "विकास बैंक (ख वर्ग)"
                : "Development Banks (Class B)",
              "st-mint-pill",
              visible.filter((r) => r.kind === "development"),
            )}
            {renderGroup(
              locale === "ne"
                ? "वाणिज्य बैंक (क वर्ग)"
                : "Commercial Banks (Class A)",
              "st-blue-pill",
              visible.filter((r) => r.kind === "commercial"),
            )}
          </>
        ) : (
          renderGroup(
            activeClass === "commercial"
              ? locale === "ne"
                ? "वाणिज्य बैंक (क वर्ग)"
                : "Commercial Banks (Class A)"
              : locale === "ne"
                ? "विकास बैंक (ख वर्ग)"
                : "Development Banks (Class B)",
            activeClass === "commercial" ? "st-blue-pill" : "st-mint-pill",
            visible,
          )
        )}

        <div className="st-dir-footer">
          <span className="st-dir-count">
            {locale === "ne"
              ? `${numberText(locale, filtered.length)} मध्ये ${numberText(locale, visible.length)} बैंक देखाइँदै`
              : `Showing ${visible.length} of ${filtered.length} ${filtered.length === 1 ? "bank" : "banks"}`}
          </span>
          {filtered.length > DEFAULT_VISIBLE && q.length === 0 && (
            <button
              type="button"
              className="st-toggle-btn"
              onClick={() => setShowAll((s) => !s)}
            >
              {showAll
                ? locale === "ne"
                  ? `शीर्ष ${numberText(locale, DEFAULT_VISIBLE)} मात्र`
                  : `Show top ${DEFAULT_VISIBLE}`
                : locale === "ne"
                  ? `सबै ${numberText(locale, filtered.length)} देखाउनुहोस्`
                  : `Show all ${filtered.length}`}
            </button>
          )}
        </div>
      </section>

      {/* Secondary Evidence & Related Tools (Folded cleanly below) */}
      <div className="st-disclosure-stack">
        <details className="st-disclosure-card">
          <summary className="st-disclosure-summary">
            <span>
              {locale === "ne"
                ? "बचत न्यूनतम मौज्दात जाँच, समयपूर्व निकासी सर्त र स्रोतहरू"
                : "Savings balance checker, early-withdrawal rules & sources"}
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="st-disclosure-body">
            <p className="st-cat-hero-desc" style={{ marginBottom: 14 }}>
              {locale === "ne"
                ? "प्रकाशित सूचनाबाट संकलित ब्याजदरहरू स्वतन्त्र समीक्षाअघि अवलोकित अवस्थाका रूपमा देखाइएका छन्। वास्तविक सर्त र भुक्तानी तालिका सधैं बैंकको आधिकारिक सूचनामा पुष्टि गर्नुहोस्।"
                : "Rates shown here come from dated official bank notices awaiting independent editorial review. Confirm payout schedule, minimum deposit, and early-withdrawal penalty on the bank’s current notice."}
            </p>
            <div className="st-pill-row">
              <Link href={home + "/savings"} className="st-filter-pill st-filter-pill-sm">
                {locale === "ne"
                  ? "बचत न्यूनतम मौज्दात जाँच्नुहोस्"
                  : "Open savings balance checker"}
              </Link>
              <Link href={home + "/resolve"} className="st-filter-pill st-filter-pill-sm">
                {locale === "ne"
                  ? "मुद्दती समयपूर्व तोड्ने शुल्क"
                  : "Early-withdrawal penalties"}
              </Link>
              <Link href={home + "/methodology"} className="st-filter-pill st-filter-pill-sm">
                {t(locale, "methodology")}
              </Link>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
