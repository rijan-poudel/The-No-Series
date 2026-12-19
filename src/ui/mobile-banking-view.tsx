"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import type { TariffReading } from "../data/tariffs";
import { readingCheckedOn } from "../data/checked-on";
import type { EverydayTariff } from "../data/everyday-tariffs";
import {
  amountText,
  local,
  moneyPath,
  numberText,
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
  initialView,
  decodedDetails,
  missingBanks,
  everydayInput,
  everydayEstimates,
  everydayComplete,
  allBanks,
  selectedBankId,
  releaseKind,
}: {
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
}) {
  const [view, setView] = useState<"mobile" | "everyday">(initialView);
  const [feeKind, setFeeKind] = useState<MobileFeeKind>("annual");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const home = moneyPath();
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
          local(c.event).toLowerCase().includes(q),
        ),
    );
  }, [sortedMobile, q]);

  const topMobile = sortedMobile.find((item) => item.primary);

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
        displayValue: amountText(item.primary!.value, "NPR"),
        isBest: val === minVal,
      };
    });
  }, [filteredMobile]);

  const filteredEveryday = useMemo(() => {
    if (!q) return everydayEstimates;
    return everydayEstimates.filter((item) =>
      item.bank.name.toLowerCase().includes(q),
    );
  }, [everydayEstimates, q]);

  const usageChartData: ChartDatum[] = useMemo(() => {
    const minVal = everydayComplete[0]?.estimate.total ?? 0;
    return everydayComplete
      .filter((item) => !q || item.bank.name.toLowerCase().includes(q))
      .slice(0, 10)
      .map((item) => ({
        id: item.bank.id,
        label: item.bank.name,
        value: item.estimate.total ?? 0,
        displayValue: amountText(String(item.estimate.total ?? 0)),
        isBest: (item.estimate.total ?? 0) === minVal,
      }));
  }, [everydayComplete, q]);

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
          displayTotal: amountText(String(item.estimate.total ?? 0)),
          isBest: (item.estimate.total ?? 0) === minVal,
          segments: [
            {
              key: "mobile",
              label: t("mobileAnnualFee"),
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
              label: "Cards & PIN",
              value: cardsTotal,
              colorClass: "stack-3",
            },
          ],
        };
      });
  }, [everydayComplete, q]);

  const topEveryday = everydayComplete[0];
  const allValid =
    everydayInput.atmValid &&
    everydayInput.indiaValid &&
    everydayInput.pinValid;

  const visibleMobile = filteredMobile.slice(0, limit);
  const visibleEveryday = filteredEveryday.slice(0, limit);

  const price = (n: number | null) =>
    n === null ? t("mobileFeeUnknown") : amountText(String(n));

  return (
    <div className="container results-page">
      <CategorySwitcherBar active="mobile" />

      <header className="results-header">
        <div className="results-title-row">
          <h1>{t("bankFromPhoneTitle")}</h1>
          <ModeTabs
            idBase="mobile-banking"
            label={t("bankFromPhoneTitle")}
            labels={[
              t("phoneTabMobile"),
              t("phoneTabEveryday"),
            ]}
            index={view === "mobile" ? 0 : 1}
            onSelect={(index) => setView(index === 0 ? "mobile" : "everyday")}
          />
        </div>
        {releaseKind === "demo" && <DemoNotice />}
      </header>

      <ModePanel idBase="mobile-banking" index={view === "mobile" ? 0 : 1}>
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
                    badge={t("lowestPublishedLabel")}
                    bankId={topMobile.id}
                    bankName={topMobile.name}
                    subtitle={topMobile.reading.product}
                    figure={amountText(topMobile.primary.value, "NPR")}
                    qualifier={`${local(topMobile.primary.event)}${
                      topMobile.primary.annualBasis === "per-account" ||
                      topMobile.primary.registrationBasis === "per-account"
                        ? " · " + t("feePerAccount")
                        : ""
                    }`}
                    catchText={local(topMobile.reading.catch)}
                    sourceUrl={topMobile.reading.source}
                    sourceLabel={`${t("officialSchedule")} · ${topMobile.reading.section}`}
                    checkedLabel={local(topMobile.reading.edition)}
                    recheck={{
                      checkedOn: readingCheckedOn(topMobile.reading),
                      kind: "tariff",
                    }}
                    compareHref={`${home}/compare?a=${topMobile.id}&product=mobileBankingFees`}
                  />
                )}
              </div>

              {mobileChartData.length > 0 && (
                <div className="results-top-right">
                  <HorizontalBarChart
                    title={t("chartTitleFees")}
                    summary={`${t("chartTitleFees")}: ${mobileChartData
                      .slice(0, 3)
                      .map((d) => `${d.label} ${d.displayValue}`)
                      .join(", ")}`}
                    data={mobileChartData.slice(0, 7)}
                    unitHeader={t("mobileAnnualFee")}
                  />
                </div>
              )}
            </div>

            <StickyFilterBar
              searchValue={search}
              onSearchChange={(v) => {
                setSearch(v);
                setLimit(PAGE_SIZE);
              }}
              searchPlaceholder="Filter by bank or mobile fee…"
            >
              <div
                className="filter-group"
                role="group"
                aria-label={t("mobileBankingFees")}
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
                    {t(label)}
                  </button>
                ))}
              </div>
            </StickyFilterBar>

            <section className="ranked-list-section">
              <div className="section-subhead">
                <h2>{t("mobileBankingFees")}</h2>
                <span className="section-meta-count tabular">
                  {numberText(filteredMobile.length)}{" "}
                  {"banks"}
                </span>
              </div>

              {visibleMobile.length === 0 ? (
                <p className="empty-filter-msg">
                  {t("noMatchingBanks")}
                </p>
              ) : (
                <>
                  <div className="ranked-list">
                    {visibleMobile.map((item, idx) => (
                      <RankedResultRow
                        key={item.id}
                        id={`mobile-fees-${item.id}`}
                        rank={item.primary ? idx + 1 : null}
                        isBest={Boolean(item.primary) && idx === 0 && !q}
                        bankId={item.id}
                        bankName={item.name}
                        subtitle={item.reading.product}
                        primaryFigure={
                          item.primary
                            ? amountText(item.primary.value, "NPR")
                            : t("mobileFeeUnknown")
                        }
                        primaryNote={
                          item.primary
                            ? local(item.primary.event)
                            : undefined
                        }
                        compareHref={`${home}/compare?a=${item.id}&product=mobileBankingFees`}
                        profileHref={`${home}/banks/${item.id}`}
                      >
                        <TariffDetails tariff={item.reading} />
                      </RankedResultRow>
                    ))}
                  </div>
                  <PaginationBar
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
                  {t("missingBanksTitle")} (
                  {numberText(missingBanks.length)})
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
                      <StatusBadge state="not-captured" />
                    </Link>
                  ))}
                </div>
              </details>
            )}
          </>
        ) : (
          /* Everyday Usage Cost Estimator (merged from /usage-cost) */
          <>
            {topEveryday && topEveryday.estimate.total !== null && (
              <HeadlineAnswerCard
                badge={t("lowestPublishedLabel")}
                bankId={topEveryday.bank.id}
                bankName={topEveryday.bank.name}
                subtitle={t("selectedCosts")}
                figure={amountText(String(topEveryday.estimate.total))}
                sourceUrl={topEveryday.estimate.source ?? topEveryday.publisher}
                sourceLabel={
                  topEveryday.estimate.source
                    ? t("officialSchedule")
                    : t("publisherSite")
                }
                compareHref={`${home}/compare?a=${topEveryday.bank.id}&product=mobileBankingFees`}
              />
            )}

            <section className="panel-card" style={{ marginTop: 16 }}>
              <div className="section-title-with-info">
                <h2>{t("usageCost")}</h2>
                <InfoTip label={t("usageCost")}>
                  <p>{t("usageScope")}</p>
                </InfoTip>
              </div>
              <form
                className="estimator-form"
                action={`${home}/mobile-banking`}
              >
                <input type="hidden" name="view" value="everyday" />
                <label>
                  <span>{t("mobileFeeBank")}</span>
                  <select name="bank" defaultValue={selectedBankId ?? ""}>
                    <option value="">{t("costBanks")}</option>
                    {allBanks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>{t("domesticWithdrawals")}</span>
                  <input
                    name="atm"
                    inputMode="numeric"
                    required
                    maxLength={3}
                    defaultValue={everydayInput.atmRaw}
                  />
                </label>
                <label>
                  <span>{t("indiaWithdrawals")}</span>
                  <input
                    name="india"
                    inputMode="numeric"
                    maxLength={2}
                    defaultValue={everydayInput.indiaRaw}
                  />
                </label>
                <label>
                  <span>{t("branchPinResets")}</span>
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
                    <span>{t("includeRenewal")}</span>
                  </label>
                  <label className="checkbox-pill">
                    <input
                      type="checkbox"
                      name="debit"
                      value="yes"
                      defaultChecked={everydayInput.debit}
                    />
                    <span>{t("includeDebit")}</span>
                  </label>
                  <label className="checkbox-pill">
                    <input
                      type="checkbox"
                      name="ecom"
                      value="yes"
                      defaultChecked={everydayInput.ecom}
                    />
                    <span>{t("includeEcom")}</span>
                  </label>
                </div>
                <button type="submit" className="btn btn-primary">
                  {t("calculateCost")}
                </button>
              </form>

              {!everydayInput.atmValid && (
                <p role="alert" className="field-error">
                  {t("withdrawalError")}
                </p>
              )}
              {!everydayInput.indiaValid && (
                <p role="alert" className="field-error">
                  {t("indiaAtmError")}
                </p>
              )}
              {!everydayInput.pinValid && (
                <p role="alert" className="field-error">
                  {t("pinResetError")}
                </p>
              )}
            </section>

            {allValid && (
              <>
                <StickyFilterBar
                  searchValue={search}
                  onSearchChange={(v) => {
                    setSearch(v);
                    setLimit(PAGE_SIZE);
                  }}
                  searchPlaceholder="Filter by bank…"
                />

                {usageStackedData.length > 0 && (
                  <StackedBreakdownChart
                    title={t("chartTitleUsage")}
                    summary={`${t("chartTitleUsage")}: ${usageChartData
                      .slice(0, 3)
                      .map((d) => `${d.label} ${d.displayValue}`)
                      .join(", ")}`}
                    data={usageStackedData}
                    legend={[
                      {
                        label: t("mobileAnnualFee"),
                        colorClass: "stack-1",
                      },
                      {
                        label: "ATM",
                        colorClass: "stack-2",
                      },
                      {
                        label: "Cards & PIN",
                        colorClass: "stack-3",
                      },
                      ]}
                      unitHeader={t("costTotal")}
                    />
                )}

                <section className="ranked-list-section">
                  <div className="section-subhead">
                    <h2>{t("selectedCosts")}</h2>
                    <span className="section-meta-count tabular">
                      {numberText(filteredEveryday.length)}{" "}
                      {"banks"}
                    </span>
                  </div>
                  <div className="ranked-list">
                    {visibleEveryday.map(
                      ({ bank, estimate, publisher }, idx) => {
                        const totalStr =
                          estimate.total === null
                            ? t("costIncomplete")
                            : price(estimate.total);
                        return (
                          <RankedResultRow
                            key={bank.id}
                            id={`cost-${bank.id}`}
                            rank={estimate.total !== null ? idx + 1 : null}
                            isBest={
                              estimate.total !== null &&
                              estimate.total === topEveryday?.estimate.total &&
                              !q
                            }
                            bankId={bank.id}
                            bankName={bank.name}
                            subtitle={
                              estimate.source
                                ? t("officialSchedule")
                                : t("publisherSite")
                            }
                            primaryFigure={totalStr}
                            primaryNote={t("costTotal")}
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
                                  <dt>{t("indiaAtmLabel")}</dt>
                                  <dd>
                                    {price(estimate.indiaAtm)}
                                    {estimate.tariff?.indiaNote && (
                                      <small className="detail-sub">
                                        {local(estimate.tariff.indiaNote)}
                                      </small>
                                    )}
                                  </dd>
                                </div>
                              )}
                              {everydayInput.mobile && (
                                <div>
                                  <dt>{t("mobileAnnualFee")}</dt>
                                  <dd>
                                    {price(estimate.renewal)}
                                    {estimate.tariff?.mobileNote && (
                                      <small className="detail-sub">
                                        {local(
                                          estimate.tariff.mobileNote,
                                        )}
                                      </small>
                                    )}
                                  </dd>
                                </div>
                              )}
                              {everydayInput.debit && (
                                <div>
                                  <dt>{t("debitAnnualFee")}</dt>
                                  <dd>
                                    {price(estimate.debit)}
                                    {estimate.tariff?.debitNote && (
                                      <small className="detail-sub">
                                        {local(
                                          estimate.tariff.debitNote,
                                        )}
                                      </small>
                                    )}
                                  </dd>
                                </div>
                              )}
                              {everydayInput.ecom && (
                                <div>
                                  <dt>{t("ecomAnnualFee")}</dt>
                                  <dd>
                                    {price(estimate.ecom)}
                                    {estimate.tariff?.ecomNote && (
                                      <small className="detail-sub">
                                        {local(
                                          estimate.tariff.ecomNote,
                                        )}
                                      </small>
                                    )}
                                  </dd>
                                </div>
                              )}
                              {everydayInput.pinCount > 0 && (
                                <div>
                                  <dt>{t("branchPinLabel")}</dt>
                                  <dd>
                                    {price(estimate.pinReset)}
                                    {estimate.tariff?.pinNote && (
                                      <small className="detail-sub">
                                        {local(estimate.tariff.pinNote)}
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
                                    estimate.source
                                      ? "officialSchedule"
                                      : "publisherSite",
                                  )}
                                </a>
                              </div>
                            )}
                          </RankedResultRow>
                        );
                      },
                    )}
                  </div>
                  <PaginationBar
                    shown={visibleEveryday.length}
                    total={filteredEveryday.length}
                    onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
                  />
                </section>
              </>
            )}
          </>
        )}
      </ModePanel>
    </div>
  );
}
