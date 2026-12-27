"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import type { TariffReading } from "../data/tariffs";
import type { EverydayTariff } from "../data/everyday-tariffs";
import { rankMarker, rankTied } from "../domain/ranking";
import { orderEverydayCosts } from "../domain/usage-cost";
import {
  amountText,
  local,
  moneyPath,
  numberText,
  t,
  type Locale,
} from "./copy";
import { evidenceNote } from "./evidence-date";
import { InfoTip } from "./info-tip";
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
  PaginationBar,
  RankedResultRow,
  StickyFilterBar,
} from "./results-primitives";
import { StatusBadge } from "./status-badge";
import { TariffDetails } from "./tariff-reading";

export type MobileDecodedBank = {
  id: string;
  name: string;
  reading: TariffReading;
};

export type EverydayEstimateItem = {
  bank: { id: string; name: string };
  estimate: {
    atm: number | null;
    indiaAtm: number | null;
    renewal: number | null;
    debit: number | null;
    ecom: number | null;
    pinReset: number | null;
    total: number | null;
    tariff?: EverydayTariff;
    source?: string;
  };
  publisher?: string;
};

type MobileFeeKind = "annual" | "registration" | "pin-reset" | "all";
const PAGE_SIZE = 6;

export function MobileBankingView({
  locale,
  initialView,
  decodedDetails,
  missingBanks,
  everydayInput,
  everydayEstimates,
  everydayComplete,
  allBanks,
  selectedBankId,
  releaseKind,
  today,
}: {
  locale: Locale;
  initialView: "mobile" | "everyday";
  decodedDetails: MobileDecodedBank[];
  missingBanks: { id: string; name: string }[];
  everydayInput: {
    atmRaw: string;
    indiaRaw: string;
    pinRaw: string;
    atmCount: number;
    indiaCount: number;
    pinCount: number;
    mobile: boolean;
    debit: boolean;
    ecom: boolean;
    atmValid: boolean;
    indiaValid: boolean;
    pinValid: boolean;
  };
  everydayEstimates: EverydayEstimateItem[];
  everydayComplete: EverydayEstimateItem[];
  allBanks: { id: string; name: string }[];
  selectedBankId?: string;
  releaseKind: "public" | "demo";
  // The ISO day the site counts ages from.
  today: string;
}) {
  const [view, setView] = useState<"mobile" | "everyday">(initialView);
  const [feeKind, setFeeKind] = useState<MobileFeeKind>("annual");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const home = moneyPath(locale);
  const q = search.trim().toLowerCase();

  const sortedMobile = useMemo(() => {
    return decodedDetails
      .map((item) => {
        const charges = item.reading.charges;
        const primary =
          feeKind === "registration"
            ? charges.find((c) => c.registrationBasis && c.unit === "NPR")
            : feeKind === "annual"
              ? charges.find((c) => c.annualBasis && c.unit === "NPR")
              : feeKind === "pin-reset"
                ? charges.find((c) => c.pinResetChannel && c.unit === "NPR")
                : (charges.find((c) => c.annualBasis && c.unit === "NPR") ??
                  charges[0]);

        return {
          ...item,
          primary,
          sortVal: primary ? Number(primary.value) : Number.MAX_SAFE_INTEGER,
        };
      })
      .sort((a, b) => a.sortVal - b.sortVal);
  }, [decodedDetails, feeKind]);

  const filteredMobile = useMemo(() => {
    if (!q) return sortedMobile;
    return sortedMobile.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.reading.product.toLowerCase().includes(q) ||
        item.reading.charges.some((c) =>
          local(locale, c.event).toLowerCase().includes(q),
        ),
    );
  }, [sortedMobile, q, locale]);

  const topMobile = sortedMobile.find((item) => item.primary);

  // Registration and annual charges compare. PIN resets differ by channel and
  // the all-events list mixes fees, so neither list carries a rank.
  const mobileRanks = useMemo(
    () =>
      feeKind === "annual" || feeKind === "registration"
        ? rankTied(
            sortedMobile.filter((item) => item.primary),
            (item) => Number(item.primary!.value),
            (item) => item.id,
          )
        : undefined,
    [sortedMobile, feeKind],
  );

  const mobileChartData: ChartDatum[] = useMemo(() => {
    const withVal = filteredMobile.filter((item) => item.primary);
    if (withVal.length === 0) return [];
    const minVal = Math.min(
      ...withVal.map((item) => Number(item.primary!.value)),
    );
    return withVal.slice(0, 10).map((item) => {
      const val = Number(item.primary!.value);
      return {
        id: item.id,
        label: item.name,
        value: val,
        displayValue: amountText(locale, item.primary!.value, "NPR"),
        isBest: val === minVal,
      };
    });
  }, [filteredMobile, locale]);

  const filteredEveryday = useMemo(() => {
    if (!q) return everydayEstimates;
    return everydayEstimates.filter((item) =>
      item.bank.name.toLowerCase().includes(q),
    );
  }, [everydayEstimates, q]);

  // Complete estimates stand from the lowest cost. The others follow in their
  // catalog order and stay in the table without a rank.
  const everydayRanks = useMemo(
    () =>
      rankTied(
        everydayComplete,
        (item) => item.estimate.total ?? Number.MAX_SAFE_INTEGER,
        (item) => item.bank.id,
      ),
    [everydayComplete],
  );
  const orderedEveryday = useMemo(
    () => orderEverydayCosts(filteredEveryday),
    [filteredEveryday],
  );

  const usageChartData: ChartDatum[] = useMemo(() => {
    const minVal = everydayComplete[0]?.estimate.total ?? 0;
    return everydayComplete
      .filter((item) => !q || item.bank.name.toLowerCase().includes(q))
      .slice(0, 10)
      .map((item) => ({
        id: item.bank.id,
        label: item.bank.name,
        value: item.estimate.total ?? 0,
        displayValue: amountText(locale, String(item.estimate.total ?? 0)),
        isBest: (item.estimate.total ?? 0) === minVal,
      }));
  }, [everydayComplete, q, locale]);

  const usageStackedData: StackedChartDatum[] = useMemo(() => {
    const minVal = everydayComplete[0]?.estimate.total ?? 0;
    return everydayComplete
      .filter((item) => !q || item.bank.name.toLowerCase().includes(q))
      .slice(0, 7)
      .map((item) => {
        const cardsTotal =
          (item.estimate.debit ?? 0) +
          (item.estimate.ecom ?? 0) +
          (item.estimate.pinReset ?? 0);
        const atmTotal =
          (item.estimate.atm ?? 0) + (item.estimate.indiaAtm ?? 0);
        return {
          id: item.bank.id,
          label: item.bank.name,
          total: item.estimate.total ?? 0,
          displayTotal: amountText(locale, String(item.estimate.total ?? 0)),
          isBest: (item.estimate.total ?? 0) === minVal,
          segments: [
            {
              key: "mobile",
              label: t(locale, "mobileAnnualFee"),
              value: item.estimate.renewal ?? 0,
              colorClass: "stack-1",
            },
            {
              key: "atm",
              label: "ATM",
              value: atmTotal,
              colorClass: "stack-2",
            },
            {
              key: "cards",
              label: locale === "ne" ? "कार्ड र अन्य" : "Cards & PIN",
              value: cardsTotal,
              colorClass: "stack-3",
            },
          ],
        };
      });
  }, [everydayComplete, q, locale]);

  const topEveryday = everydayComplete[0];
  const hasAnswer = topEveryday != null && topEveryday.estimate.total !== null;
  const allValid =
    everydayInput.atmValid &&
    everydayInput.indiaValid &&
    everydayInput.pinValid;

  const visibleMobile = filteredMobile.slice(0, limit);
  const visibleEveryday = orderedEveryday.slice(0, limit);

  const price = (n: number | null) =>
    n === null ? t(locale, "mobileFeeUnknown") : amountText(locale, String(n));

  return (
    <div className="container results-page">
      <CategorySwitcherBar locale={locale} active="mobile" />

      <header className="results-header">
        <div className="results-title-row">
          <h1>{t(locale, "bankFromPhoneTitle")}</h1>
          <div
            className="mode-tabs"
            role="tablist"
            aria-label={t(locale, "bankFromPhoneTitle")}
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "mobile"}
              className="mode-tab"
              onClick={() => setView("mobile")}
            >
              {t(locale, "phoneTabMobile")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "everyday"}
              className="mode-tab"
              onClick={() => setView("everyday")}
            >
              {t(locale, "phoneTabEveryday")}
            </button>
          </div>
        </div>
        {releaseKind === "demo" && <DemoNotice locale={locale} />}
      </header>

      {view === "mobile" ? (
        <>
          <div
            className={
              mobileChartData.length > 0 ? "results-top-fold" : undefined
            }
          >
            <div className="results-top-left">
              {topMobile && topMobile.primary && (
                <HeadlineAnswerCard
                  locale={locale}
                  badge={t(locale, "lowestPublishedLabel")}
                  bankId={topMobile.id}
                  bankName={topMobile.name}
                  subtitle={topMobile.reading.product}
                  figure={amountText(locale, topMobile.primary.value, "NPR")}
                  qualifier={`${local(locale, topMobile.primary.event)}${
                    topMobile.primary.annualBasis === "per-account" ||
                    topMobile.primary.registrationBasis === "per-account"
                      ? " · " + t(locale, "feePerAccount")
                      : ""
                  }`}
                  catchText={local(locale, topMobile.reading.catch)}
                  sourceUrl={topMobile.reading.source}
                  sourceLabel={`${t(locale, "officialSchedule")} · ${topMobile.reading.section}`}
                  dated={evidenceNote(locale, topMobile.reading, today)}
                  compareHref={`${home}/compare?a=${topMobile.id}&product=mobileBankingFees`}
                />
              )}
            </div>

            {mobileChartData.length > 0 && (
              <div className="results-top-right">
                <HorizontalBarChart
                  title={t(locale, "chartTitleFees")}
                  summary={`${t(locale, "chartTitleFees")}: ${mobileChartData
                    .slice(0, 3)
                    .map((d) => `${d.label} ${d.displayValue}`)
                    .join(", ")}`}
                  data={mobileChartData.slice(0, 7)}
                  locale={locale}
                  unitHeader={t(locale, "mobileAnnualFee")}
                />
              </div>
            )}
          </div>

          <StickyFilterBar
            locale={locale}
            searchValue={search}
            onSearchChange={(v) => {
              setSearch(v);
              setLimit(PAGE_SIZE);
            }}
            searchPlaceholder={
              locale === "ne"
                ? "बैंक वा मोबाइल शुल्क खोज्नुहोस्…"
                : "Filter by bank or mobile fee…"
            }
          >
            <div
              className="filter-group"
              role="group"
              aria-label={t(locale, "mobileBankingFees")}
            >
              {(
                [
                  ["annual", "annualFeeLabel"],
                  ["registration", "registrationFeeLabel"],
                  ["pin-reset", "pinResetLabel"],
                  ["all", "allFeeEventsLabel"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-pill${feeKind === key ? " filter-pill-active" : ""}`}
                  aria-pressed={feeKind === key}
                  onClick={() => {
                    setFeeKind(key);
                    setLimit(PAGE_SIZE);
                  }}
                >
                  {t(locale, label)}
                </button>
              ))}
            </div>
          </StickyFilterBar>

          <section className="ranked-list-section">
            <div className="section-subhead">
              <h2>{t(locale, "mobileBankingFees")}</h2>
              <span className="section-meta-count tabular">
                {numberText(locale, filteredMobile.length)}{" "}
                {locale === "ne" ? "बैंक" : "banks"}
              </span>
            </div>

            {visibleMobile.length === 0 ? (
              <p className="empty-filter-msg">{t(locale, "noMatchingBanks")}</p>
            ) : (
              <>
                <div className="ranked-list">
                  {visibleMobile.map((item) => (
                    <RankedResultRow
                      key={item.id}
                      id={`mobile-fees-${item.id}`}
                      locale={locale}
                      rank={
                        mobileRanks ? rankMarker(mobileRanks, item) : undefined
                      }
                      isBest={Boolean(mobileRanks?.lead.has(item.id))}
                      bankId={item.id}
                      bankName={item.name}
                      subtitle={item.reading.product}
                      primaryFigure={
                        item.primary
                          ? amountText(locale, item.primary.value, "NPR")
                          : t(locale, "mobileFeeUnknown")
                      }
                      primaryNote={
                        item.primary
                          ? local(locale, item.primary.event)
                          : undefined
                      }
                      compareHref={`${home}/compare?a=${item.id}&product=mobileBankingFees`}
                      profileHref={`${home}/banks/${item.id}`}
                    >
                      <TariffDetails tariff={item.reading} locale={locale} />
                    </RankedResultRow>
                  ))}
                </div>
                <PaginationBar
                  locale={locale}
                  shown={visibleMobile.length}
                  total={filteredMobile.length}
                  onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
                />
              </>
            )}
          </section>

          {missingBanks.length > 0 && (
            <details
              className="panel-card panel-card-muted"
              style={{ marginTop: 24 }}
            >
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>
                {t(locale, "missingBanksTitle")} (
                {numberText(locale, missingBanks.length)})
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <div className="preview-bank-grid" style={{ marginTop: 14 }}>
                {missingBanks.map((bank) => (
                  <Link
                    key={bank.id}
                    className="preview-bank-item"
                    href={`${home}/banks/${bank.id}`}
                  >
                    <strong>{bank.name}</strong>
                    <StatusBadge state="not-captured" locale={locale} />
                  </Link>
                ))}
              </div>
            </details>
          )}
        </>
      ) : (
        /* Everyday Usage Cost Estimator (merged from /usage-cost) */
        <>
          {/* With an answer, it sits beside the form that produces it. */}
          <div className={hasAnswer ? "results-top-fold" : undefined}>
            {topEveryday && topEveryday.estimate.total !== null && (
              <div className="results-top-left">
                <HeadlineAnswerCard
                  locale={locale}
                  badge={t(locale, "lowestPublishedLabel")}
                  bankId={topEveryday.bank.id}
                  bankName={topEveryday.bank.name}
                  subtitle={t(locale, "selectedCosts")}
                  figure={amountText(
                    locale,
                    String(topEveryday.estimate.total),
                  )}
                  sourceUrl={
                    topEveryday.estimate.source ?? topEveryday.publisher
                  }
                  sourceLabel={
                    topEveryday.estimate.source
                      ? t(locale, "officialSchedule")
                      : t(locale, "publisherSite")
                  }
                  dated={
                    topEveryday.estimate.tariff
                      ? evidenceNote(locale, topEveryday.estimate.tariff, today)
                      : undefined
                  }
                  compareHref={`${home}/compare?a=${topEveryday.bank.id}&product=mobileBankingFees`}
                />
              </div>
            )}
            <div className={hasAnswer ? "results-top-right" : undefined}>
              <section className="panel-card">
                <div className="section-title-with-info">
                  <h2>{t(locale, "usageCost")}</h2>
                  <InfoTip label={t(locale, "usageCost")}>
                    <p>{t(locale, "usageScope")}</p>
                  </InfoTip>
                </div>
                <form
                  className={`estimator-form${hasAnswer ? " estimator-form-compact" : ""}`}
                  action={`${home}/mobile-banking`}
                >
                  <input type="hidden" name="view" value="everyday" />
                  <label>
                    <span>{t(locale, "mobileFeeBank")}</span>
                    <select name="bank" defaultValue={selectedBankId ?? ""}>
                      <option value="">{t(locale, "costBanks")}</option>
                      {allBanks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>{t(locale, "domesticWithdrawals")}</span>
                    <input
                      name="atm"
                      inputMode="numeric"
                      required
                      maxLength={3}
                      defaultValue={everydayInput.atmRaw}
                    />
                  </label>
                  <label>
                    <span>{t(locale, "indiaWithdrawals")}</span>
                    <input
                      name="india"
                      inputMode="numeric"
                      maxLength={2}
                      defaultValue={everydayInput.indiaRaw}
                    />
                  </label>
                  <label>
                    <span>{t(locale, "branchPinResets")}</span>
                    <input
                      name="pin"
                      inputMode="numeric"
                      maxLength={2}
                      defaultValue={everydayInput.pinRaw}
                    />
                  </label>
                  <div className="estimator-checks">
                    <label className="checkbox-pill">
                      <input
                        type="checkbox"
                        name="mobile"
                        value="yes"
                        defaultChecked={everydayInput.mobile}
                      />
                      <span>{t(locale, "includeRenewal")}</span>
                    </label>
                    <label className="checkbox-pill">
                      <input
                        type="checkbox"
                        name="debit"
                        value="yes"
                        defaultChecked={everydayInput.debit}
                      />
                      <span>{t(locale, "includeDebit")}</span>
                    </label>
                    <label className="checkbox-pill">
                      <input
                        type="checkbox"
                        name="ecom"
                        value="yes"
                        defaultChecked={everydayInput.ecom}
                      />
                      <span>{t(locale, "includeEcom")}</span>
                    </label>
                  </div>
                  <button type="submit" className="btn btn-primary">
                    {t(locale, "calculateCost")}
                  </button>
                </form>

                {!everydayInput.atmValid && (
                  <p role="alert" className="field-error">
                    {t(locale, "withdrawalError")}
                  </p>
                )}
                {!everydayInput.indiaValid && (
                  <p role="alert" className="field-error">
                    {t(locale, "indiaAtmError")}
                  </p>
                )}
                {!everydayInput.pinValid && (
                  <p role="alert" className="field-error">
                    {t(locale, "pinResetError")}
                  </p>
                )}
              </section>
            </div>
          </div>

          {allValid && (
            <>
              <StickyFilterBar
                locale={locale}
                searchValue={search}
                onSearchChange={(v) => {
                  setSearch(v);
                  setLimit(PAGE_SIZE);
                }}
                searchPlaceholder={
                  locale === "ne" ? "बैंक खोज्नुहोस्…" : "Filter by bank…"
                }
              />

              {usageStackedData.length > 0 && (
                <StackedBreakdownChart
                  title={t(locale, "chartTitleUsage")}
                  summary={`${t(locale, "chartTitleUsage")}: ${usageChartData
                    .slice(0, 3)
                    .map((d) => `${d.label} ${d.displayValue}`)
                    .join(", ")}`}
                  data={usageStackedData}
                  legend={[
                    {
                      label: t(locale, "mobileAnnualFee"),
                      colorClass: "stack-1",
                    },
                    {
                      label: "ATM",
                      colorClass: "stack-2",
                    },
                    {
                      label: locale === "ne" ? "कार्ड र पिन" : "Cards & PIN",
                      colorClass: "stack-3",
                    },
                  ]}
                  locale={locale}
                  unitHeader={t(locale, "costTotal")}
                />
              )}

              <section className="ranked-list-section">
                <div className="section-subhead">
                  <h2>{t(locale, "selectedCosts")}</h2>
                  <span className="section-meta-count tabular">
                    {numberText(locale, filteredEveryday.length)}{" "}
                    {locale === "ne" ? "बैंक" : "banks"}
                  </span>
                </div>
                <div className="ranked-list">
                  {visibleEveryday.map((item) => {
                    const { bank, estimate, publisher } = item;
                    const totalStr =
                      estimate.total === null
                        ? t(locale, "costIncomplete")
                        : price(estimate.total);
                    return (
                      <RankedResultRow
                        key={bank.id}
                        id={`cost-${bank.id}`}
                        locale={locale}
                        rank={rankMarker(everydayRanks, item)}
                        isBest={everydayRanks.lead.has(bank.id)}
                        bankId={bank.id}
                        bankName={bank.name}
                        subtitle={
                          estimate.source
                            ? t(locale, "officialSchedule")
                            : t(locale, "publisherSite")
                        }
                        primaryFigure={totalStr}
                        primaryNote={t(locale, "costTotal")}
                        compareHref={`${home}/compare?a=${bank.id}&product=mobileBankingFees`}
                        profileHref={`${home}/banks/${bank.id}`}
                      >
                        <dl className="detail-dl">
                          <div>
                            <dt>ATM</dt>
                            <dd>{price(estimate.atm)}</dd>
                          </div>
                          {everydayInput.indiaCount > 0 && (
                            <div>
                              <dt>{t(locale, "indiaAtmLabel")}</dt>
                              <dd>
                                {price(estimate.indiaAtm)}
                                {estimate.tariff?.indiaNote && (
                                  <small className="detail-sub">
                                    {local(locale, estimate.tariff.indiaNote)}
                                  </small>
                                )}
                              </dd>
                            </div>
                          )}
                          {everydayInput.mobile && (
                            <div>
                              <dt>{t(locale, "mobileAnnualFee")}</dt>
                              <dd>
                                {price(estimate.renewal)}
                                {estimate.tariff?.mobileNote && (
                                  <small className="detail-sub">
                                    {local(locale, estimate.tariff.mobileNote)}
                                  </small>
                                )}
                              </dd>
                            </div>
                          )}
                          {everydayInput.debit && (
                            <div>
                              <dt>{t(locale, "debitAnnualFee")}</dt>
                              <dd>
                                {price(estimate.debit)}
                                {estimate.tariff?.debitNote && (
                                  <small className="detail-sub">
                                    {local(locale, estimate.tariff.debitNote)}
                                  </small>
                                )}
                              </dd>
                            </div>
                          )}
                          {everydayInput.ecom && (
                            <div>
                              <dt>{t(locale, "ecomAnnualFee")}</dt>
                              <dd>
                                {price(estimate.ecom)}
                                {estimate.tariff?.ecomNote && (
                                  <small className="detail-sub">
                                    {local(locale, estimate.tariff.ecomNote)}
                                  </small>
                                )}
                              </dd>
                            </div>
                          )}
                          {everydayInput.pinCount > 0 && (
                            <div>
                              <dt>{t(locale, "branchPinLabel")}</dt>
                              <dd>
                                {price(estimate.pinReset)}
                                {estimate.tariff?.pinNote && (
                                  <small className="detail-sub">
                                    {local(locale, estimate.tariff.pinNote)}
                                  </small>
                                )}
                              </dd>
                            </div>
                          )}
                        </dl>
                        {(estimate.source ?? publisher) && (
                          <div className="detail-sources">
                            <a
                              href={estimate.source ?? publisher}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-link"
                            >
                              {t(
                                locale,
                                estimate.source
                                  ? "officialSchedule"
                                  : "publisherSite",
                              )}
                            </a>
                          </div>
                        )}
                      </RankedResultRow>
                    );
                  })}
                </div>
                <PaginationBar
                  locale={locale}
                  shown={visibleEveryday.length}
                  total={filteredEveryday.length}
                  onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
                />
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
