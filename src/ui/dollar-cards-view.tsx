"use client";

import Link from "next/link";
import { ChevronDown, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  orderCardScenarios,
  type CardScenarioResult,
} from "../domain/card-scenario";
import type { Release } from "../domain/model";
import type { editorialPicks } from "../domain/picks";
import { cardKnownFees, cardMoneyPair } from "./card-money";
import type { CardCompareRow } from "./guide";
import { amountText, moneyPath, numberText, t, type Locale } from "./copy";
import { StitchBackRow } from "./shell";

type CardPickRow = ReturnType<typeof editorialPicks>["rows"][number];
type SortMode = "issuance" | "reload";

const DEFAULT_VISIBLE = 12;

export function DollarCardsView({
  locale,
  initialFee,
  releaseKind,
  cardRows,
  scenarioResults,
  bankNames,
}: {
  locale: Locale;
  initialFee: "issuance" | "app" | "branch";
  initialForm: "virtual" | "physical";
  releaseKind: Release["kind"];
  verifiedRows: CardPickRow[];
  leaderIds: string[];
  cardRows: CardCompareRow[];
  scenarioQuery: {
    cform?: string;
    cchannel?: string;
    creloads?: string;
    cpayments?: string;
    cavg?: string;
    valid: boolean;
  };
  scenarioResults: CardScenarioResult[];
  bankNames: Record<string, string>;
  today: string;
}) {
  const [sortBy, setSortBy] = useState<SortMode>(
    initialFee === "app" || initialFee === "branch" ? "reload" : "issuance",
  );
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const home = moneyPath(locale);
  const isDemo = releaseKind === "demo";

  type CardDisplay = {
    id: string;
    bank: string;
    cardName: string;
    issuance: number | null;
    issuanceUnit: "NPR" | "USD" | null;
    reload: number | null;
    reloadUnit: "NPR" | "USD" | "percent" | null;
    renewal: number | null;
    renewalUnit: "NPR" | "USD" | null;
    paymentSummary: string;
    source: string | null;
  };

  const normalized: CardDisplay[] = useMemo(() => {
    return cardRows.map((row) => {
      const reading = row.readings[0];
      const charges = reading?.charges ?? [];
      const issuanceCharge =
        charges.find((c) => c.cardFee?.event === "issuance" && c.unit === "NPR") ??
        charges.find((c) => c.cardFee?.event === "issuance");
      const reloadCharge =
        charges.find((c) => c.cardFee?.event === "reload" && c.unit === "NPR") ??
        charges.find((c) => c.cardFee?.event === "reload");
      const renewalCharge =
        charges.find((c) => c.cardFee?.event === "renewal" && c.unit === "NPR") ??
        charges.find((c) => c.cardFee?.event === "renewal");
      const paymentCharge = charges.find((c) => c.cardFee?.event === "payment");

      return {
        id: row.id,
        bank: bankNames[row.id] ?? row.name,
        cardName: reading?.product ?? "USD Prepaid Card",
        issuance: issuanceCharge ? Number(issuanceCharge.value) : null,
        issuanceUnit:
          issuanceCharge?.unit === "NPR" || issuanceCharge?.unit === "USD"
            ? issuanceCharge.unit
            : null,
        reload: reloadCharge ? Number(reloadCharge.value) : null,
        reloadUnit:
          reloadCharge?.unit === "NPR" ||
          reloadCharge?.unit === "USD" ||
          reloadCharge?.unit === "percent"
            ? reloadCharge.unit
            : null,
        renewal: renewalCharge ? Number(renewalCharge.value) : null,
        renewalUnit:
          renewalCharge?.unit === "NPR" || renewalCharge?.unit === "USD"
            ? renewalCharge.unit
            : null,
        paymentSummary: paymentCharge
          ? paymentCharge.unit === "percent"
            ? `${numberText(locale, paymentCharge.value)}%`
            : amountText(locale, paymentCharge.value, paymentCharge.unit)
          : locale === "ne"
            ? "पुष्टि बाँकी"
            : "Unconfirmed",
        source: reading?.source ?? null,
      };
    });
  }, [cardRows, bankNames, locale]);

  const sortedAll = useMemo(() => {
    return normalized.slice().sort((a, b) => {
      const aVal = sortBy === "issuance" ? a.issuance : a.reload;
      const bVal = sortBy === "issuance" ? b.issuance : b.reload;
      const aUnit = sortBy === "issuance" ? a.issuanceUnit : a.reloadUnit;
      const bUnit = sortBy === "issuance" ? b.issuanceUnit : b.reloadUnit;
      // Strict same-unit NPR ranking: never mix USD or percent into NPR order
      const aRankable = aVal !== null && aUnit === "NPR";
      const bRankable = bVal !== null && bUnit === "NPR";
      if (aRankable && bRankable) return aVal - bVal;
      if (aRankable) return -1;
      if (bRankable) return 1;
      return a.bank.localeCompare(b.bank);
    });
  }, [normalized, sortBy]);

  const rankable = sortedAll.filter((c) =>
    sortBy === "issuance"
      ? c.issuance !== null && c.issuanceUnit === "NPR"
      : c.reload !== null && c.reloadUnit === "NPR",
  );
  const top3 = rankable.slice(0, 3);

  const q = query.trim().toLowerCase();
  const filtered = sortedAll.filter(
    (c) =>
      !q ||
      c.bank.toLowerCase().includes(q) ||
      c.cardName.toLowerCase().includes(q),
  );
  const visible =
    showAll || q.length > 0 ? filtered : filtered.slice(0, DEFAULT_VISIBLE);

  const formatMoney = (
    val: number | null,
    unit: "NPR" | "USD" | "percent" | null,
    freeBadge = false,
  ) => {
    if (val === null || unit === null) {
      return (
        <span className="st-row-val-muted">
          {locale === "ne" ? "पुष्टि बाँकी" : "—"}
        </span>
      );
    }
    if (val === 0) {
      if (freeBadge) {
        return (
          <span className="st-mint-pill">
            {locale === "ne" ? "निःशुल्क" : "Free"}
          </span>
        );
      }
      return (
        <span className="st-row-val-blue" style={{ color: "var(--mint-ink)" }}>
          {locale === "ne" ? "निःशुल्क" : "Free"}
        </span>
      );
    }
    if (unit === "percent") return <span>{numberText(locale, val)}%</span>;
    if (unit === "USD") return <span>USD {numberText(locale, val, 2)}</span>;
    return <span>{numberText(locale, val)}</span>;
  };

  const dotClass = (c: CardDisplay) => {
    if (c.issuance === null || c.issuanceUnit !== "NPR") return "st-dot-muted";
    if (c.issuance <= 500) return "st-dot-mint";
    if (c.issuance <= 750) return "st-dot-blue";
    return "st-dot-tangerine";
  };

  function renderGroup(title: string, pillClass: string, list: CardDisplay[]) {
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
        {list.map((c) => (
          <div className="st-group-row st-cols-card" key={c.id}>
            <div className="st-row-bank-cell">
              <div className="st-row-bank-main">
                <span
                  className={`st-tier-dot ${dotClass(c)}`}
                  aria-hidden="true"
                />
                <div>
                  <Link
                    href={`${home}/banks/${c.id}`}
                    className="st-row-bank-link"
                  >
                    {c.bank}
                  </Link>
                  <span className="st-row-bank-sub">{c.cardName}</span>
                </div>
              </div>
              <span className="st-row-mobile-val">
                {c.issuance !== null && c.issuanceUnit === "NPR"
                  ? `${locale === "ne" ? "रु " : "NPR "}${numberText(locale, c.issuance)}`
                  : c.issuance !== null && c.issuanceUnit === "USD"
                    ? `USD ${numberText(locale, c.issuance, 2)}`
                    : "—"}
              </span>
            </div>

            <div className="st-row-kv">
              <span className="st-row-mobile-label">
                {locale === "ne" ? "जारी" : "Issuance"}
              </span>
              {c.issuance !== null && c.issuanceUnit === "NPR" ? (
                <span
                  className={
                    c.issuance >= 1000 ? "st-row-val-tang" : "st-row-val-blue"
                  }
                >
                  {numberText(locale, c.issuance)}
                </span>
              ) : (
                formatMoney(c.issuance, c.issuanceUnit)
              )}
            </div>

            <div className="st-row-kv">
              <span className="st-row-mobile-label">
                {locale === "ne" ? "रकम थप" : "Reload"}
              </span>
              {formatMoney(c.reload, c.reloadUnit, true)}
            </div>

            <div className="st-row-kv st-text-right">
              <span className="st-row-mobile-label">
                {locale === "ne" ? "नवीकरण" : "Renewal"}
              </span>
              {formatMoney(c.renewal, c.renewalUnit)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  const orderedScenarios = useMemo(
    () => orderCardScenarios(scenarioResults),
    [scenarioResults],
  );

  return (
    <div className="st-page">
      <StitchBackRow locale={locale} />

      {/* Compact Graphic Header (Stitch PayInDollars.html) */}
      <section aria-labelledby="page-title" className="st-cat-hero">
        <div className="st-cat-hero-media">
          <img
            src="/images/hero-dollar-card.jpg"
            alt={
              locale === "ne"
                ? "प्रिपेड डलर कार्डको त्रिआयामिक चित्र"
                : "Prepaid dollar card 3D illustration"
            }
          />
        </div>
        <div className="st-cat-hero-body">
          <div>
            <span className="st-neutral-pill">
              {locale === "ne"
                ? "NRB सीमा: वार्षिक USD ५०० · ४ वर्ष मान्य"
                : "NRB cap: USD 500 / year · 4-year validity"}
            </span>
          </div>
          <h1 id="page-title">{t(locale, "intentDollarTitle")}</h1>
          <p className="st-cat-hero-desc">
            {locale === "ne"
              ? `नेपालका ${numberText(locale, normalized.length)} डिकोड गरिएका बैंकहरूमा प्रिपेड USD ई-कमर्स कार्ड शुल्क।`
              : `Prepaid USD e-commerce cards across ${normalized.length} decoded bank schedules in Nepal, grouped by issuance fee tier.`}
          </p>

          <div className="st-pill-row">
            <button
              type="button"
              onClick={() => {
                setSortBy("issuance");
                setShowAll(false);
              }}
              className={`st-filter-pill ${sortBy === "issuance" ? "is-active" : ""}`}
              aria-pressed={sortBy === "issuance"}
            >
              {locale === "ne" ? "सबैभन्दा कम जारी" : "Lowest issuance"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSortBy("reload");
                setShowAll(false);
              }}
              className={`st-filter-pill ${sortBy === "reload" ? "is-active" : ""}`}
              aria-pressed={sortBy === "reload"}
            >
              {locale === "ne" ? "सबैभन्दा कम रिड" : "Lowest reload"}
            </button>
          </div>
        </div>
      </section>

      {isDemo && (
        <div className="st-demo-banner">
          <span>{t(locale, "demo")}</span>
        </div>
      )}

      {/* Best 3 Right Now Podium */}
      {top3.length > 0 && (
        <section
          aria-label={
            locale === "ne" ? "उत्कृष्ट ३ डलर कार्ड" : "Best dollar card picks"
          }
          className="st-podium-section"
        >
          <div className="st-section-head">
            <h2>
              {locale === "ne" ? "अहिलेका उत्कृष्ट ३" : "Best 3 right now"}
            </h2>
            <span className="st-section-meta">
              {sortBy === "issuance"
                ? locale === "ne"
                  ? "जारी शुल्क (रु)"
                  : "Issuance fee (NPR)"
                : locale === "ne"
                  ? "रकम थप्ने शुल्क (रु)"
                  : "Reload fee (NPR)"}
            </span>
          </div>
          <div className="st-podium-grid">
            {top3.map((c, idx) => {
              const val = sortBy === "issuance" ? c.issuance : c.reload;
              return (
                <Link
                  key={c.id}
                  href={`${home}/banks/${c.id}`}
                  className={`st-podium-card ${idx === 0 ? "st-podium-card-first" : ""}`}
                >
                  <div className="st-podium-top">
                    <span
                      className={
                        idx === 0 ? "st-mint-pill" : "st-neutral-pill"
                      }
                    >
                      #{numberText(locale, idx + 1)}
                    </span>
                    <span className="st-podium-figure">
                      {val === 0
                        ? locale === "ne"
                          ? "निःशुल्क"
                          : "Free"
                        : `${locale === "ne" ? "रु " : "NPR "}${numberText(locale, val ?? 0)}`}
                    </span>
                  </div>
                  <div>
                    <h3 className="st-podium-name">{c.bank}</h3>
                    <p className="st-podium-sub">
                      {locale === "ne" ? "रकम थप: " : "Reload: "}
                      {c.reload === 0
                        ? locale === "ne"
                          ? "निःशुल्क"
                          : "Free"
                        : c.reload !== null && c.reloadUnit === "NPR"
                          ? `NPR ${numberText(locale, c.reload)}`
                          : c.reload !== null && c.reloadUnit === "USD"
                            ? `USD ${numberText(locale, c.reload, 2)}`
                            : locale === "ne"
                              ? "पुष्टि बाँकी"
                              : "Unconfirmed"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Grouped Directory */}
      <section
        aria-label={
          locale === "ne"
            ? "सबै डलर कार्ड शुल्कहरू"
            : "All decoded bank dollar cards"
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
                    ? `${numberText(locale, normalized.length)} बैंक खोज्नुहोस्...`
                    : `Search ${normalized.length} banks...`
                }
                aria-label={
                  locale === "ne" ? "बैंक खोज्नुहोस्" : "Search banks"
                }
              />
            </div>
            <span className="st-group-count">
              {locale === "ne"
                ? "रु शुल्क मात्र क्रमबद्ध · ४ वर्ष मान्य"
                : "NPR fees ranked separately · 4-yr validity"}
            </span>
          </div>

          <div className="st-col-bar st-cols-card">
            <span>{locale === "ne" ? "बैंक र कार्ड" : "Bank & Card"}</span>
            <span>{locale === "ne" ? "जारी" : "Issuance"}</span>
            <span>{locale === "ne" ? "रकम थप" : "Reload"}</span>
            <span className="st-text-right">
              {locale === "ne" ? "नवीकरण" : "Renewal"}
            </span>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="st-empty-card">
            {locale === "ne"
              ? "मिल्दो बैंक भेटिएन।"
              : "No matching banks found."}
          </div>
        ) : sortBy === "issuance" ? (
          <>
            {renderGroup(
              locale === "ne" ? "रु ५०० सम्म जारी" : "Up to NPR 500 Issuance",
              "st-mint-pill",
              visible.filter(
                (c) =>
                  c.issuance !== null &&
                  c.issuanceUnit === "NPR" &&
                  c.issuance <= 500,
              ),
            )}
            {renderGroup(
              locale === "ne" ? "रु ५०१–७५० जारी" : "NPR 501–750 Issuance",
              "st-blue-pill",
              visible.filter(
                (c) =>
                  c.issuance !== null &&
                  c.issuanceUnit === "NPR" &&
                  c.issuance > 500 &&
                  c.issuance <= 750,
              ),
            )}
            {renderGroup(
              locale === "ne" ? "रु १,०००+ जारी" : "NPR 1,000+ Issuance",
              "st-tangerine-pill",
              visible.filter(
                (c) =>
                  c.issuance !== null &&
                  c.issuanceUnit === "NPR" &&
                  c.issuance > 750,
              ),
            )}
            {renderGroup(
              locale === "ne"
                ? "USD / पुष्टि बाँकी"
                : "USD Priced / Unconfirmed",
              "st-neutral-pill",
              visible.filter(
                (c) => c.issuance === null || c.issuanceUnit !== "NPR",
              ),
            )}
          </>
        ) : (
          <>
            {renderGroup(
              locale === "ne" ? "निःशुल्क रकम थप" : "Free Reload",
              "st-mint-pill",
              visible.filter(
                (c) => c.reload === 0 && c.reloadUnit === "NPR",
              ),
            )}
            {renderGroup(
              locale === "ne" ? "सशुल्क रकम थप (रु)" : "Paid Reload (NPR)",
              "st-blue-pill",
              visible.filter(
                (c) =>
                  c.reload !== null &&
                  c.reload > 0 &&
                  c.reloadUnit === "NPR",
              ),
            )}
            {renderGroup(
              locale === "ne"
                ? "USD / प्रतिशत / पुष्टि बाँकी"
                : "USD / Percent / Unconfirmed",
              "st-neutral-pill",
              visible.filter(
                (c) => c.reload === null || c.reloadUnit !== "NPR",
              ),
            )}
          </>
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

      {/* Secondary Folded Disclosures: Year-1 Estimator & NRB Rules */}
      <div className="st-disclosure-stack">
        {orderedScenarios.rows.length > 0 && (
          <details className="st-disclosure-card">
            <summary className="st-disclosure-summary">
              <span>
                {locale === "ne"
                  ? "पहिलो वर्षको कुल लागत अनुमान (डिकोड गरिएका बैंकहरू)"
                  : "Year-1 total cost estimator (decoded schedules)"}
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="st-disclosure-body">
              <p className="st-cat-hero-desc" style={{ marginBottom: 14 }}>
                {locale === "ne"
                  ? "रुपैयाँ र डलरलाई कहिल्यै आपसमा जोडिँदैन वा रूपान्तरण गरिँदैन। अपुरा शुल्कहरू स्पष्ट रूपमा अपूरो भनी देखाइन्छ।"
                  : "NPR and USD are never converted or merged into a single rank. Schedules missing any fee event show known fees labeled Incomplete."}
              </p>
              <div style={{ display: "grid", gap: 8 }}>
                {orderedScenarios.rows.slice(0, 10).map((res) => {
                  const pair = cardMoneyPair(locale, res.totalNpr, res.totalUsd);
                  const known = cardKnownFees(locale, res);
                  const bankId = res.tariff.bankId;
                  return (
                    <div
                      key={bankId}
                      className="st-group-row"
                      style={{
                        gridTemplateColumns: "1fr auto",
                        borderRadius: 10,
                        background: "var(--surface-low)",
                        padding: "10px 14px",
                      }}
                    >
                      <div>
                        <Link
                          href={`${home}/banks/${bankId}`}
                          className="st-row-bank-link"
                          style={{ fontSize: 14 }}
                        >
                          {bankNames[bankId] ?? bankId}
                        </Link>
                        {known && (
                          <span className="st-row-bank-sub">{known}</span>
                        )}
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span className="st-row-val-blue" style={{ fontSize: 14 }}>
                          {pair}
                        </span>
                        {res.incomplete && (
                          <span className="st-row-bank-sub">
                            {t(locale, "costIncomplete")}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </details>
        )}

        <details className="st-disclosure-card">
          <summary className="st-disclosure-summary">
            <span>
              {locale === "ne"
                ? "NRB नियमहरू: एक PAN मा एक कार्ड, बैंक परिवर्तन र USD ५०० माथि शिक्षा भुक्तानी"
                : "NRB rules, switching banks & payments above USD 500"}
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <div className="st-disclosure-body">
            <ul
              style={{
                margin: 0,
                paddingLeft: 18,
                fontSize: 14,
                lineHeight: 1.6,
                color: "var(--ink-muted)",
              }}
            >
              <li>
                {locale === "ne"
                  ? "एक PAN नम्बरमा एउटा मात्र प्रिपेड डलर कार्ड राख्न पाइन्छ।"
                  : "One prepaid dollar card per PAN is permitted across Nepal’s banking system."}
              </li>
              <li>
                {locale === "ne"
                  ? "अर्को बैंकमा कार्ड सार्न पुरानो बैंकबाट कार्ड बन्द गरेको प्रमाणपत्र (closure certificate) चाहिन्छ।"
                  : "Switching banks requires closing the existing card and obtaining a closure confirmation."}
              </li>
              <li>
                {locale === "ne"
                  ? "वार्षिक USD ५०० सीमा व्यक्तिगत ई-कमर्सका लागि हो; उच्च शिक्षा र स्वास्थ्य भुक्तानी अलग नियमअन्तर्गत पर्छन्।"
                  : "The USD 500/year cap covers personal e-commerce; higher education and medical transfers follow separate NRB channels."}
              </li>
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
}
