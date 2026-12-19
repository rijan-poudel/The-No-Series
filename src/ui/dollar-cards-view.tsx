"use client";

import Link from "next/link";
import { BadgeInfo, ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import type { CardScenarioResult } from "../domain/card-scenario";
import type { Release } from "../domain/model";
import { readingCheckedOn } from "../data/checked-on";
import { editorialPicks } from "../domain/picks";
import type { CardCompareRow } from "./compare-rows";
import {
  amountText,
  local,
  moneyPath,
  numberText,
  productPath,
  t,
} from "./copy";
import { InfoTip } from "./info-tip";
import { RecheckNote } from "./freshness";
import {
  HorizontalBarChart,
  StackedBreakdownChart,
  type ChartDatum,
  type StackedChartDatum,
} from "./rate-chart";
import {
  CategorySwitcherBar,
  DemoNotice,
  HeadlineAnswerCard,
  ModePanel,
  ModeTabs,
  PaginationBar,
  RankedResultRow,
  StickyFilterBar,
} from "./results-primitives";
import { TariffDetails } from "./tariff-reading";
import { verificationDate } from "./verification-date";

type CardPickRow = ReturnType<typeof editorialPicks>["rows"][number];
type FeeFilter = "issuance" | "reload" | "payment" | "renewal" | "all";

const PAGE_SIZE = 6;

export function DollarCardsView({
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

  const home = moneyPath();
  const path = productPath("dollar-cards");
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
          local(c.event).toLowerCase().includes(q),
        ),
    );
  }, [tariffRows, q]);

  const topTariff = tariffRows[0];

  function formatCharge(c: (typeof tariffRows)[number]["displayCharge"]) {
    if (c.unit === "percent") return `${numberText(c.value)}%`;
    return amountText(c.value, c.unit);
  }

  function chargeQualifier(c: (typeof tariffRows)[number]["displayCharge"]) {
    const parts: string[] = [local(c.event)];
    if (c.cardFee?.scope) parts.push(t(c.cardFee.scope));
    if (c.minimumUsd) {
      parts.push(
        `${t("feeMinimum")} ${amountText(c.minimumUsd, "USD")}`,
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
        label: local(row.institution.name),
        value: Number(row.value),
        displayValue: amountText(row.value, "NPR"),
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
  }, [hasVerified, verifiedRows, filteredTariffRows, feeFilter]);

  const moneyPair = (npr: number | null, usd: number | null) => {
    if (npr === null && usd === null) return t("mobileFeeUnknown");
    const parts: string[] = [];
    if (npr !== null && (npr > 0 || usd === null || usd === 0))
      parts.push(amountText(String(npr), "NPR"));
    if (usd !== null && usd > 0)
      parts.push(amountText(String(usd), "USD"));
    return parts.join(" + ") || amountText("0", "NPR");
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
      displayTotal: amountText(String(res.totalNpr ?? 0), "NPR"),
      isBest: (res.totalNpr ?? 0) === minNpr,
      segments: [
        {
          key: "issuance",
          label: t("cardScenarioIssuance"),
          value: res.issuanceNpr ?? 0,
          colorClass: "stack-1",
        },
        {
          key: "reloads",
          label: t("cardScenarioReloadsTotal"),
          value: res.reloadsNpr ?? 0,
          colorClass: "stack-2",
        },
      ],
    }));
  }, [scenarioResults, bankNames]);

  const visibleRows = filteredTariffRows.slice(0, limit);

  return (
    <div className="container results-page">
      <CategorySwitcherBar active="dollar" />

      <header className="results-header">
        <div className="results-title-row">
          <h1>{t("payInDollarsTitle")}</h1>
          <ModeTabs
            idBase="dollar-cards"
            label={t("payInDollarsTitle")}
            labels={[t("cardTabFees"), t("cardTabEstimator")]}
            index={tab === "fees" ? 0 : 1}
            onSelect={(index) => setTab(index === 0 ? "fees" : "estimator")}
          />
        </div>

        {isDemo && <DemoNotice />}
      </header>

      <ModePanel idBase="dollar-cards" index={tab === "fees" ? 0 : 1}>
        {tab === "fees" ? (
          <>
            {/* Headline Answer Card + Rich Chart Side-by-Side */}
            <div
              className={chartData.length > 0 ? "results-top-fold" : undefined}
            >
              <div className="results-top-left">
                {hasVerified && topVerified ? (
                  <HeadlineAnswerCard
                    badge={t("bestChoiceLabel")}
                    isVerifiedRelease
                    bankId={topVerified.institution.id}
                    bankName={local(topVerified.institution.name)}
                    subtitle={local(topVerified.offer.name)}
                    figure={amountText(topVerified.value, "NPR")}
                    qualifier={`${t(initialForm)} · ${t(
                      initialFee === "issuance"
                        ? "issuance"
                        : initialFee === "app"
                          ? "appFee"
                          : "branchFee",
                    )}`}
                    catchText={local(topVerified.offer.catch.value)}
                    sourceUrl={
                      topVerified.evidence[0]
                        ? `${path}/sources/${topVerified.evidence[0].id}`
                        : topVerified.institution.officialUrl
                    }
                    sourceLabel={
                      topVerified.evidence[0]
                        ? local(topVerified.evidence[0].title)
                        : t("official")
                    }
                    checkedLabel={
                      topVerified.verified
                        ? verificationDate(topVerified.verified)
                        : undefined
                    }
                    checkedDatetime={topVerified.verified}
                    recheck={
                      topVerified.verified
                        ? { checkedOn: topVerified.verified, kind: "tariff" }
                        : undefined
                    }
                    compareHref={`${home}/compare?a=${topVerified.institution.id}&product=dollarCardFees`}
                  />
                ) : (
                  topTariff && (
                    <HeadlineAnswerCard
                      badge={t("lowestPublishedLabel")}
                      badgeInfo={`${t("publishedScheduleNote")} — ${t("methodEditorialCardText")}`}
                      bankId={topTariff.id}
                      bankName={topTariff.name}
                      subtitle={topTariff.reading.product}
                      figure={formatCharge(topTariff.displayCharge)}
                      qualifier={chargeQualifier(topTariff.displayCharge)}
                      catchText={local(topTariff.reading.catch)}
                      sourceUrl={topTariff.reading.source}
                      sourceLabel={`${t("officialSchedule")} · ${topTariff.reading.section}`}
                      checkedLabel={local(topTariff.reading.edition)}
                      recheck={{
                        checkedOn: readingCheckedOn(topTariff.reading),
                        kind: "tariff",
                      }}
                      compareHref={`${home}/compare?a=${topTariff.id}&product=dollarCardFees`}
                    />
                  )
                )}
              </div>

              {chartData.length > 0 && (
                <div className="results-top-right">
                  <HorizontalBarChart
                    title={t("chartTitleFees")}
                    summary={`${t("chartTitleFees")}: ${chartData
                      .slice(0, 3)
                      .map((d) => `${d.label} ${d.displayValue}`)
                      .join(", ")}`}
                    data={chartData.slice(0, 7)}
                    unitHeader={t("chooseFee")}
                  />
                </div>
              )}
            </div>

            {/* Sticky Filter Bar */}
            <StickyFilterBar
              searchValue={search}
              onSearchChange={(v) => {
                setSearch(v);
                setLimit(PAGE_SIZE);
              }}
              searchPlaceholder="Filter by bank or card fee…"
            >
              <div
                className="filter-group"
                role="group"
                aria-label={t("chooseFee")}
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
                    {t(label)}
                  </button>
                ))}
              </div>
              <div
                className="filter-group"
                role="group"
                aria-label={t("cardFormat")}
              >
                {(["virtual", "physical"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className={`filter-pill${formFilter === fmt ? " filter-pill-active" : ""}`}
                    aria-pressed={formFilter === fmt}
                    onClick={() => setFormFilter(fmt)}
                  >
                    {t(fmt)}
                  </button>
                ))}
              </div>
            </StickyFilterBar>

            {/* Verified 31-day picks (when present) */}
            {hasVerified && (
              <section className="ranked-list-section" id="picks">
                <div className="section-subhead">
                  <h2>{t("lowestFee")}</h2>
                  <span className="section-meta-count tabular">
                    {numberText(verifiedRows.length)}{" "}
                    {"banks"}
                  </span>
                </div>
                <div className="ranked-list">
                  {verifiedRows.map((row, idx) => {
                    const isLeader = leaderIds.includes(row.offer.id);
                    return (
                      <RankedResultRow
                        key={row.offer.id}
                        rank={isLeader ? 1 : idx + 1}
                        isBest={isLeader}
                        bankId={row.institution.id}
                        bankName={local(row.institution.name)}
                        subtitle={local(row.offer.name)}
                        badge={
                          row.institution.fictional
                            ? t("demoShort")
                            : undefined
                        }
                        primaryFigure={amountText(row.value, "NPR")}
                        compareHref={`${home}/compare?a=${row.institution.id}&product=dollarCardFees`}
                        profileHref={`${home}/banks/${row.institution.id}`}
                      >
                        <div className="detail-catch">
                          <BadgeInfo size={16} aria-hidden="true" />
                          <p>
                            <strong>{t("catch")}:</strong>{" "}
                            {local(row.offer.catch.value)}
                          </p>
                        </div>
                        <div className="detail-sources">
                          <ul>
                            {row.evidence.map((s) => (
                              <li key={s.id}>
                                <Link href={`${path}/sources/${s.id}`}>
                                  {local(s.title)}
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
                <h2>{t("decodedCardFees")}</h2>
                <span className="section-meta-count tabular">
                  {numberText(filteredTariffRows.length)}{" "}
                  {"banks"}
                </span>
              </div>

              {visibleRows.length === 0 ? (
                <p className="empty-filter-msg">
                  {t("noMatchingBanks")}
                </p>
              ) : (
                <>
                  <div className="ranked-list">
                    {visibleRows.map((row, idx) => (
                      <RankedResultRow
                        key={row.id}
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
                        <TariffDetails tariff={row.reading} />
                      </RankedResultRow>
                    ))}
                  </div>
                  <PaginationBar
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
            <h2>{t("cardScenarioTitle")}</h2>
            <p className="section-note">{t("cardScenarioIntro")}</p>
            <form className="estimator-form" action={`${path}#card-scenario`}>
              <label>
                <span>{t("cardFormat")}</span>
                <select
                  name="cform"
                  defaultValue={
                    scenarioQuery.cform === "physical" ? "physical" : "virtual"
                  }
                >
                  <option value="virtual">{t("virtual")}</option>
                  <option value="physical">{t("physical")}</option>
                </select>
              </label>
              <label>
                <span>{t("channel")}</span>
                <select
                  name="cchannel"
                  defaultValue={
                    scenarioQuery.cchannel === "branch" ? "branch" : "app"
                  }
                >
                  <option value="app">{t("app")}</option>
                  <option value="branch">{t("branch")}</option>
                </select>
              </label>
              <label>
                <span>{t("reloads")}</span>
                <input
                  name="creloads"
                  inputMode="numeric"
                  maxLength={3}
                  defaultValue={scenarioQuery.creloads ?? "4"}
                />
              </label>
              <label>
                <span>{t("cardScenarioPayments")}</span>
                <input
                  name="cpayments"
                  inputMode="numeric"
                  maxLength={3}
                  defaultValue={scenarioQuery.cpayments ?? "12"}
                />
              </label>
              <label>
                <span>{t("cardScenarioAvgUsd")}</span>
                <input
                  name="cavg"
                  inputMode="decimal"
                  maxLength={6}
                  defaultValue={scenarioQuery.cavg ?? "15"}
                />
              </label>
              <button type="submit" className="btn btn-primary">
                {t("calculateScenario")}
              </button>
            </form>

            {!scenarioQuery.valid ? (
              <p role="alert" className="field-error">
                {t("cardScenarioError")}
              </p>
            ) : (
              <>
                {scenarioChartData.length > 0 && (
                  <div style={{ marginTop: 18 }}>
                    <StackedBreakdownChart
                      title={t("cardScenarioTitle")}
                      summary={`${t("cardScenarioTitle")}: ${scenarioChartData
                        .slice(0, 3)
                        .map((d) => `${d.label} ${d.displayTotal}`)
                        .join(", ")}`}
                      data={scenarioChartData}
                      legend={[
                        {
                          label: t("cardScenarioIssuance"),
                          colorClass: "stack-1",
                        },
                        {
                          label: t("cardScenarioReloadsTotal"),
                          colorClass: "stack-2",
                        },
                      ]}
                      unitHeader={t("cardScenarioTotalLabel")}
                    />
                  </div>
                )}
                <div className="ranked-list" style={{ marginTop: 20 }}>
                  {scenarioResults.map((res, idx) => {
                    const { tariff } = res;
                    const name = bankNames[tariff.bankId] ?? tariff.bankId;
                    const totalLabel = res.incomplete
                      ? t("costIncomplete")
                      : moneyPair(res.totalNpr, res.totalUsd);
                    return (
                      <RankedResultRow
                        key={tariff.bankId}
                        rank={idx + 1}
                        isBest={idx === 0 && !res.incomplete}
                        bankId={tariff.bankId}
                        bankName={name}
                        subtitle={`${local(tariff.edition)} · ${tariff.section}`}
                        primaryFigure={totalLabel}
                        primaryNote={t("cardScenarioTotalLabel")}
                        compareHref={`${home}/compare?a=${tariff.bankId}&product=dollarCardFees`}
                        profileHref={`${home}/banks/${tariff.bankId}`}
                      >
                        <dl className="detail-dl">
                          <div>
                            <dt>{t("cardScenarioIssuance")}</dt>
                            <dd>
                              {moneyPair(res.issuanceNpr, res.issuanceUsd)}
                            </dd>
                          </div>
                          <div>
                            <dt>{t("cardScenarioReloadsTotal")}</dt>
                            <dd>{moneyPair(res.reloadsNpr, res.reloadsUsd)}</dd>
                          </div>
                          <div>
                            <dt>{t("cardScenarioPaymentsTotal")}</dt>
                            <dd>
                              {res.paymentsUsd === null
                                ? t("mobileFeeUnknown")
                                : amountText(
                                    String(res.paymentsUsd),
                                    "USD",
                                  )}
                            </dd>
                          </div>
                        </dl>
                        <p className="detail-catch-text">
                          {local(tariff.note)}
                        </p>
                        <a
                          href={tariff.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-link"
                        >
                          {local(tariff.edition)} · {tariff.section}
                        </a>
                        <RecheckNote
                          checkedOn={readingCheckedOn(tariff)}
                          kind="tariff"
                        />
                      </RankedResultRow>
                    );
                  })}
                </div>
              </>
            )}

            <details className="paper-disclosure" style={{ marginTop: 20 }}>
              <summary>
                {t("nrbCardRulesTitle")}{" "}
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <ul className="checklist-list">
                <li>{t("nrbOneCardRule")}</li>
                <li>{t("nrbSwitchCardRule")}</li>
                <li>{t("nrbEducationRule")}</li>
              </ul>
            </details>
          </section>
        )}
      </ModePanel>
    </div>
  );
}
