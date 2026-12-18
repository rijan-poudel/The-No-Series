"use client";

import Link from "next/link";
import { AlertTriangle, BadgeInfo, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import type { CardScenarioResult } from "../domain/card-scenario";
import type { Release } from "../domain/model";
import { editorialPicks } from "../domain/picks";
import type { CardCompareRow } from "./guide";
import {
  amountText,
  local,
  moneyPath,
  numberText,
  productPath,
  t,
  type Locale,
} from "./copy";
import { InfoTip } from "./info-tip";
import {
  HorizontalBarChart,
  StackedBreakdownChart,
  type ChartDatum,
  type StackedChartDatum,
} from "./rate-chart";
import {
  CategorySwitcherBar,
  HeadlineAnswerCard,
  PaginationBar,
  RankedResultRow,
  StickyFilterBar,
} from "./results-primitives";
import { TariffDetails } from "./tariff-reading";
import { verificationDate } from "./verification-date";

type CardPickRow = ReturnType<typeof editorialPicks>["rows"][number];
type FeeFilter = "issuance" | "reload" | "payment" | "renewal" | "all";

const PAGE_SIZE = 10;

export function DollarCardsView({
  locale,
  initialFee,
  initialForm,
  releaseKind,
  verifiedRows,
  leaderIds,
  cardRows,
  scenarioQuery,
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
}) {
  const mappedInitial: FeeFilter =
    initialFee === "app" || initialFee === "branch" ? "reload" : "issuance";
  const hasScenarioParams = Boolean(
    scenarioQuery.cform ||
      scenarioQuery.cchannel ||
      scenarioQuery.creloads ||
      scenarioQuery.cpayments ||
      scenarioQuery.cavg,
  );
  const [tab, setTab] = useState<"fees" | "estimator">(
    hasScenarioParams ? "estimator" : "fees",
  );
  const [feeFilter, setFeeFilter] = useState<FeeFilter>(mappedInitial);
  const [formFilter, setFormFilter] = useState<"virtual" | "physical">(
    initialForm,
  );
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const home = moneyPath(locale);
  const path = productPath(locale, "dollar-cards");
  const isDemo = releaseKind === "demo";
  const q = search.trim().toLowerCase();

  const hasVerified = verifiedRows.length > 0;
  const topVerified = verifiedRows[0];

  // Build sorted published-tariff rows from decoded card schedules
  const tariffRows = useMemo(() => {
    return cardRows
      .flatMap((bank) => {
        const reading = bank.readings[0];
        if (!reading) return [];
        const matchingCharges = reading.charges.filter((c) => {
          if (feeFilter !== "all" && c.cardFee?.event !== feeFilter) {
            return false;
          }
          if (
            formFilter === "virtual" &&
            (c.cardFee?.scope === "physical" ||
              c.cardFee?.scope === "physicalReplacement")
          ) {
            return false;
          }
          if (
            formFilter === "physical" &&
            (c.cardFee?.scope === "virtual" ||
              c.cardFee?.scope === "virtualReplacement")
          ) {
            return false;
          }
          return true;
        });
        const primary =
          matchingCharges[0] ??
          reading.charges.find(
            (c) => feeFilter === "all" || c.cardFee?.event === feeFilter,
          );

        if (feeFilter !== "all" && !primary) return [];

        const displayCharge = primary ?? reading.charges[0];
        if (!displayCharge) return [];

        // Sort priority: explicit 0 first, then NPR/USD approximate normalized for ordering only
        const rawNum = Number(displayCharge.value);
        const sortScore =
          displayCharge.unit === "percent"
            ? rawNum * 100
            : displayCharge.unit === "USD"
              ? rawNum * 135
              : rawNum;

        return [
          {
            id: bank.id,
            name: bank.name,
            reading,
            matchingCharges:
              matchingCharges.length > 0 ? matchingCharges : reading.charges,
            displayCharge,
            sortScore,
          },
        ];
      })
      .sort((a, b) => a.sortScore - b.sortScore);
  }, [cardRows, feeFilter, formFilter]);

  const filteredTariffRows = useMemo(() => {
    if (!q) return tariffRows;
    return tariffRows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.reading.product.toLowerCase().includes(q) ||
        r.reading.charges.some((c) =>
          local(locale, c.event).toLowerCase().includes(q),
        ),
    );
  }, [tariffRows, q, locale]);

  const topTariff = tariffRows[0];

  function formatCharge(c: (typeof tariffRows)[number]["displayCharge"]) {
    if (c.unit === "percent") return `${numberText(locale, c.value)}%`;
    return amountText(locale, c.value, c.unit);
  }

  function chargeQualifier(c: (typeof tariffRows)[number]["displayCharge"]) {
    const parts: string[] = [local(locale, c.event)];
    if (c.cardFee?.scope) parts.push(t(locale, c.cardFee.scope));
    if (c.minimumUsd) {
      parts.push(
        `${t(locale, "feeMinimum")} ${amountText(locale, c.minimumUsd, "USD")}`,
      );
    }
    return parts.join(" · ");
  }

  // Build consistent single-unit chart data so bars are mathematically comparable
  const chartData: ChartDatum[] = useMemo(() => {
    if (hasVerified) {
      const bestVal = verifiedRows[0]?.value;
      return verifiedRows.slice(0, 8).map((row) => ({
        id: row.offer.id,
        label: local(locale, row.institution.name),
        value: Number(row.value),
        displayValue: amountText(locale, row.value, "NPR"),
        isBest: row.value === bestVal,
      }));
    }
    const pool = filteredTariffRows;
    if (pool.length === 0) return [];
    // Pick dominant comparable unit (percent for payment, NPR otherwise)
    const targetUnit =
      feeFilter === "payment"
        ? "percent"
        : pool.some((r) => r.displayCharge.unit === "NPR")
          ? "NPR"
          : pool[0].displayCharge.unit;
    const comparable = pool.filter((r) => r.displayCharge.unit === targetUnit);
    if (comparable.length < 2) return [];
    const minVal = Math.min(
      ...comparable.map((r) => Number(r.displayCharge.value)),
    );
    return comparable.slice(0, 10).map((r) => {
      const num = Number(r.displayCharge.value);
      return {
        id: r.id,
        label: r.name,
        value: num,
        displayValue: formatCharge(r.displayCharge),
        isBest: num === minVal,
      };
    });
  }, [hasVerified, verifiedRows, filteredTariffRows, feeFilter, locale]);

  const moneyPair = (npr: number | null, usd: number | null) => {
    if (npr === null && usd === null) return t(locale, "mobileFeeUnknown");
    const parts: string[] = [];
    if (npr !== null && (npr > 0 || usd === null || usd === 0))
      parts.push(amountText(locale, String(npr), "NPR"));
    if (usd !== null && usd > 0)
      parts.push(amountText(locale, String(usd), "USD"));
    return parts.join(" + ") || amountText(locale, "0", "NPR");
  };

  const scenarioChartData: StackedChartDatum[] = useMemo(() => {
    const valid = scenarioResults.filter(
      (r) => !r.incomplete && r.totalNpr !== null,
    );
    const minNpr = Math.min(...valid.map((r) => r.totalNpr ?? 0), Infinity);
    return valid.slice(0, 7).map((res) => ({
      id: res.tariff.bankId,
      label: bankNames[res.tariff.bankId] ?? res.tariff.bankId,
      total: res.totalNpr ?? 0,
      displayTotal: amountText(locale, String(res.totalNpr ?? 0), "NPR"),
      isBest: (res.totalNpr ?? 0) === minNpr,
      segments: [
        {
          key: "issuance",
          label: t(locale, "cardScenarioIssuance"),
          value: res.issuanceNpr ?? 0,
          colorClass: "stack-1",
        },
        {
          key: "reloads",
          label: t(locale, "cardScenarioReloadsTotal"),
          value: res.reloadsNpr ?? 0,
          colorClass: "stack-2",
        },
      ],
    }));
  }, [scenarioResults, bankNames, locale]);

  const visibleRows = filteredTariffRows.slice(0, limit);

  return (
    <div className="container results-page">
      <CategorySwitcherBar locale={locale} active="dollar" />

      <header className="results-header">
        <div className="results-title-row">
          <div>
            <p className="eyebrow">
              {t(locale, "intentDollarMeta")} ·{" "}
              {numberText(locale, cardRows.length)} {t(locale, "banksUnit")}
            </p>
            <h1>{t(locale, "payInDollarsTitle")}</h1>
          </div>
          <div
            className="mode-tabs"
            role="tablist"
            aria-label={t(locale, "payInDollarsTitle")}
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "fees"}
              className="mode-tab"
              onClick={() => setTab("fees")}
            >
              {t(locale, "cardTabFees")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "estimator"}
              className="mode-tab"
              onClick={() => setTab("estimator")}
            >
              {t(locale, "cardTabEstimator")}
            </button>
          </div>
        </div>

        {isDemo && (
          <div className="status-banner status-banner-warn" role="status">
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{t(locale, "demo")}</span>
          </div>
        )}
      </header>

      {tab === "fees" ? (
        <>
          {/* Headline Answer Card + Rich Chart Side-by-Side */}
          <div
            className={chartData.length > 0 ? "results-top-fold" : undefined}
          >
            <div className="results-top-left">
              {hasVerified && topVerified ? (
                <HeadlineAnswerCard
                  locale={locale}
                  badge={t(locale, "bestChoiceLabel")}
                  isVerifiedRelease
                  bankId={topVerified.institution.id}
                  bankName={local(locale, topVerified.institution.name)}
                  subtitle={local(locale, topVerified.offer.name)}
                  figure={amountText(locale, topVerified.value, "NPR")}
                  qualifier={`${t(locale, initialForm)} · ${t(
                    locale,
                    initialFee === "issuance"
                      ? "issuance"
                      : initialFee === "app"
                        ? "appFee"
                        : "branchFee",
                  )}`}
                  catchText={local(locale, topVerified.offer.catch.value)}
                  sourceUrl={
                    topVerified.evidence[0]
                      ? `${path}/sources/${topVerified.evidence[0].id}`
                      : topVerified.institution.officialUrl
                  }
                  sourceLabel={
                    topVerified.evidence[0]
                      ? local(locale, topVerified.evidence[0].title)
                      : t(locale, "official")
                  }
                  checkedLabel={
                    topVerified.verified
                      ? verificationDate(locale, topVerified.verified)
                      : undefined
                  }
                  checkedDatetime={topVerified.verified}
                  compareHref={`${home}/compare?a=${topVerified.institution.id}&product=dollarCardFees`}
                />
              ) : (
                topTariff && (
                  <HeadlineAnswerCard
                    locale={locale}
                    badge={t(locale, "lowestPublishedLabel")}
                    badgeInfo={`${t(locale, "publishedScheduleNote")} — ${t(locale, "methodEditorialCardText")}`}
                    bankId={topTariff.id}
                    bankName={topTariff.name}
                    subtitle={topTariff.reading.product}
                    figure={formatCharge(topTariff.displayCharge)}
                    qualifier={chargeQualifier(topTariff.displayCharge)}
                    catchText={local(locale, topTariff.reading.catch)}
                    sourceUrl={topTariff.reading.source}
                    sourceLabel={`${local(locale, topTariff.reading.edition)} · ${topTariff.reading.section}`}
                    checkedLabel={local(locale, topTariff.reading.edition)}
                    compareHref={`${home}/compare?a=${topTariff.id}&product=dollarCardFees`}
                  />
                )
              )}
            </div>

            {chartData.length > 0 && (
              <div className="results-top-right">
                <HorizontalBarChart
                  title={t(locale, "chartTitleFees")}
                  summary={`${t(locale, "chartTitleFees")}: ${chartData
                    .slice(0, 3)
                    .map((d) => `${d.label} ${d.displayValue}`)
                    .join(", ")}`}
                  data={chartData.slice(0, 7)}
                  locale={locale}
                  unitHeader={t(locale, "chooseFee")}
                />
              </div>
            )}
          </div>

          {/* Sticky Filter Bar */}
          <StickyFilterBar
            locale={locale}
            searchValue={search}
            onSearchChange={(v) => {
              setSearch(v);
              setLimit(PAGE_SIZE);
            }}
            searchPlaceholder={
              locale === "ne"
                ? "बैंक वा कार्ड शुल्क खोज्नुहोस्…"
                : "Filter by bank or card fee…"
            }
          >
            <div
              className="filter-group"
              role="group"
              aria-label={t(locale, "chooseFee")}
            >
              {(
                [
                  ["issuance", "issuanceFeeLabel"],
                  ["reload", "reloadFeeLabel"],
                  ["payment", "paymentFeeLabel"],
                  ["renewal", "renewalFeeLabel"],
                  ["all", "allFeeEventsLabel"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill${feeFilter === key ? " filter-pill-active" : ""}`}
                  aria-pressed={feeFilter === key}
                  onClick={() => {
                    setFeeFilter(key);
                    setLimit(PAGE_SIZE);
                  }}
                >
                  {t(locale, label)}
                </button>
              ))}
            </div>
            <div
              className="filter-group"
              role="group"
              aria-label={t(locale, "cardFormat")}
            >
              {(["virtual", "physical"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  className={`filter-pill${formFilter === fmt ? " filter-pill-active" : ""}`}
                  aria-pressed={formFilter === fmt}
                  onClick={() => setFormFilter(fmt)}
                >
                  {t(locale, fmt)}
                </button>
              ))}
            </div>
          </StickyFilterBar>

          {/* Verified 31-day picks (when present) */}
          {hasVerified && (
            <section className="ranked-list-section" id="picks">
              <div className="section-subhead">
                <h2>{t(locale, "lowestFee")}</h2>
                <span className="section-meta-count tabular">
                  {numberText(locale, verifiedRows.length)}{" "}
                  {locale === "ne" ? "बैंक" : "banks"}
                </span>
              </div>
              <div className="ranked-list">
                {verifiedRows.map((row, idx) => {
                  const isLeader = leaderIds.includes(row.offer.id);
                  return (
                    <RankedResultRow
                      key={row.offer.id}
                      locale={locale}
                      rank={isLeader ? 1 : idx + 1}
                      isBest={isLeader}
                      bankId={row.institution.id}
                      bankName={local(locale, row.institution.name)}
                      subtitle={local(locale, row.offer.name)}
                      badge={
                        row.institution.fictional
                          ? t(locale, "demoShort")
                          : undefined
                      }
                      primaryFigure={amountText(locale, row.value, "NPR")}
                      compareHref={`${home}/compare?a=${row.institution.id}&product=dollarCardFees`}
                      profileHref={`${home}/banks/${row.institution.id}`}
                    >
                      <div className="detail-catch">
                        <BadgeInfo size={16} aria-hidden="true" />
                        <p>
                          <strong>{t(locale, "catch")}:</strong>{" "}
                          {local(locale, row.offer.catch.value)}
                        </p>
                      </div>
                      <div className="detail-sources">
                        <ul>
                          {row.evidence.map((s) => (
                            <li key={s.id}>
                              <Link href={`${path}/sources/${s.id}`}>
                                {local(locale, s.title)}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </RankedResultRow>
                  );
                })}
              </div>
            </section>
          )}

          {/* Decoded Official Bank Tariff List */}
          <section className="ranked-list-section" id="fees">
            <div className="section-subhead">
              <h2>{t(locale, "decodedCardFees")}</h2>
              <span className="section-meta-count tabular">
                {numberText(locale, filteredTariffRows.length)}{" "}
                {locale === "ne" ? "बैंक" : "banks"}
              </span>
            </div>

            {visibleRows.length === 0 ? (
              <p className="empty-filter-msg">{t(locale, "noMatchingBanks")}</p>
            ) : (
              <>
                <div className="ranked-list">
                  {visibleRows.map((row, idx) => (
                    <RankedResultRow
                      key={row.id}
                      locale={locale}
                      rank={idx + 1}
                      isBest={idx === 0 && !q}
                      bankId={row.id}
                      bankName={row.name}
                      subtitle={row.reading.product}
                      primaryFigure={formatCharge(row.displayCharge)}
                      primaryNote={chargeQualifier(row.displayCharge)}
                      compareHref={`${home}/compare?a=${row.id}&product=dollarCardFees`}
                      profileHref={`${home}/banks/${row.id}`}
                    >
                      <TariffDetails tariff={row.reading} locale={locale} />
                    </RankedResultRow>
                  ))}
                </div>
                <PaginationBar
                  locale={locale}
                  shown={visibleRows.length}
                  total={filteredTariffRows.length}
                  onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
                />
              </>
            )}
          </section>
        </>
      ) : (
        /* Year-1 Card Cost Scenario Estimator */
        <section className="panel-card" id="card-scenario">
          <h2>{t(locale, "cardScenarioTitle")}</h2>
          <p className="section-note">{t(locale, "cardScenarioIntro")}</p>
          <form className="estimator-form" action={`${path}#card-scenario`}>
            <label>
              <span>{t(locale, "cardFormat")}</span>
              <select
                name="cform"
                defaultValue={
                  scenarioQuery.cform === "physical" ? "physical" : "virtual"
                }
              >
                <option value="virtual">{t(locale, "virtual")}</option>
                <option value="physical">{t(locale, "physical")}</option>
              </select>
            </label>
            <label>
              <span>{t(locale, "channel")}</span>
              <select
                name="cchannel"
                defaultValue={
                  scenarioQuery.cchannel === "branch" ? "branch" : "app"
                }
              >
                <option value="app">{t(locale, "app")}</option>
                <option value="branch">{t(locale, "branch")}</option>
              </select>
            </label>
            <label>
              <span>{t(locale, "reloads")}</span>
              <input
                name="creloads"
                inputMode="numeric"
                maxLength={3}
                defaultValue={scenarioQuery.creloads ?? "4"}
              />
            </label>
            <label>
              <span>{t(locale, "cardScenarioPayments")}</span>
              <input
                name="cpayments"
                inputMode="numeric"
                maxLength={3}
                defaultValue={scenarioQuery.cpayments ?? "12"}
              />
            </label>
            <label>
              <span>{t(locale, "cardScenarioAvgUsd")}</span>
              <input
                name="cavg"
                inputMode="decimal"
                maxLength={6}
                defaultValue={scenarioQuery.cavg ?? "15"}
              />
            </label>
            <button type="submit" className="btn btn-primary">
              {t(locale, "calculateScenario")}
            </button>
          </form>

          {!scenarioQuery.valid ? (
            <p role="alert" className="field-error">
              {t(locale, "cardScenarioError")}
            </p>
          ) : (
            <>
              {scenarioChartData.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <StackedBreakdownChart
                    title={t(locale, "cardScenarioTitle")}
                    summary={`${t(locale, "cardScenarioTitle")}: ${scenarioChartData
                      .slice(0, 3)
                      .map((d) => `${d.label} ${d.displayTotal}`)
                      .join(", ")}`}
                    data={scenarioChartData}
                    legend={[
                      {
                        label: t(locale, "cardScenarioIssuance"),
                        colorClass: "stack-1",
                      },
                      {
                        label: t(locale, "cardScenarioReloadsTotal"),
                        colorClass: "stack-2",
                      },
                    ]}
                    locale={locale}
                    unitHeader={t(locale, "cardScenarioTotalLabel")}
                  />
                </div>
              )}
              <div className="ranked-list" style={{ marginTop: 20 }}>
                {scenarioResults.map((res, idx) => {
                  const { tariff } = res;
                  const name = bankNames[tariff.bankId] ?? tariff.bankId;
                  const totalLabel = res.incomplete
                    ? t(locale, "costIncomplete")
                    : moneyPair(res.totalNpr, res.totalUsd);
                  return (
                    <RankedResultRow
                      key={tariff.bankId}
                      locale={locale}
                      rank={idx + 1}
                      isBest={idx === 0 && !res.incomplete}
                      bankId={tariff.bankId}
                      bankName={name}
                      subtitle={`${local(locale, tariff.edition)} · ${tariff.section}`}
                      primaryFigure={totalLabel}
                      primaryNote={t(locale, "cardScenarioTotalLabel")}
                      compareHref={`${home}/compare?a=${tariff.bankId}&product=dollarCardFees`}
                      profileHref={`${home}/banks/${tariff.bankId}`}
                    >
                      <dl className="detail-dl">
                        <div>
                          <dt>{t(locale, "cardScenarioIssuance")}</dt>
                          <dd>{moneyPair(res.issuanceNpr, res.issuanceUsd)}</dd>
                        </div>
                        <div>
                          <dt>{t(locale, "cardScenarioReloadsTotal")}</dt>
                          <dd>{moneyPair(res.reloadsNpr, res.reloadsUsd)}</dd>
                        </div>
                        <div>
                          <dt>{t(locale, "cardScenarioPaymentsTotal")}</dt>
                          <dd>
                            {res.paymentsUsd === null
                              ? t(locale, "mobileFeeUnknown")
                              : amountText(
                                  locale,
                                  String(res.paymentsUsd),
                                  "USD",
                                )}
                          </dd>
                        </div>
                      </dl>
                      <p className="detail-catch-text">
                        {local(locale, tariff.note)}
                      </p>
                      <a
                        href={tariff.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-link"
                      >
                        {local(locale, tariff.edition)} · {tariff.section}
                      </a>
                    </RankedResultRow>
                  );
                })}
              </div>
            </>
          )}

          <details className="paper-disclosure" style={{ marginTop: 20 }}>
            <summary>
              {t(locale, "nrbCardRulesTitle")}{" "}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <ul className="checklist-list">
              <li>{t(locale, "nrbOneCardRule")}</li>
              <li>{t(locale, "nrbSwitchCardRule")}</li>
              <li>{t(locale, "nrbEducationRule")}</li>
            </ul>
          </details>
        </section>
      )}
    </div>
  );
}
