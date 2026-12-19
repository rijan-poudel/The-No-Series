"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { minimumStatus } from "../domain/savings-balance";
import { amountText, moneyPath, numberText, t } from "./copy";
import { HorizontalBarChart, type ChartDatum } from "./rate-chart";
import { RecheckNote } from "./freshness";
import {
  CategorySwitcherBar,
  DemoNotice,
  HeadlineAnswerCard,
  PaginationBar,
  RankedResultRow,
  StickyFilterBar,
} from "./results-primitives";
import { verificationDate } from "./verification-date";

export type SavingsViewRow = {
  id: string;
  name: string;
  state: string;
  account?: string;
  annualPercent?: string;
  minimumNpr: string | null;
  belowMinimumFeeNpr?: string;
  checked?: string;
  source?: string;
  minimumSource?: string;
  belowMinimumFeeSource?: string;
  minimumChecked?: string;
  belowMinimumFeeChecked?: string;
  officialRatePage?: string;
};

const PAGE_SIZE = 5;

export function SavingsView({
  rows,
  selectedBank,
  balanceText,
  normalizedBalance,
  invalidBalance,
  checkedDate,
  releaseKind,
}: {
  rows: SavingsViewRow[];
  selectedBank?: { id: string; name: string };
  balanceText: string;
  normalizedBalance?: string;
  invalidBalance: boolean;
  checkedDate: string;
  releaseKind: "public" | "demo";
}) {
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState<
    "allAccounts" | "balanceFits" | "balanceShort" | "balanceUnknown"
  >("allAccounts");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const home = moneyPath();
  const q = search.trim().toLowerCase();

  const decoded = useMemo(
    () =>
      rows
        .filter((r) => r.state === "decoded" && r.annualPercent)
        .sort(
          (a, b) => Number(b.annualPercent ?? 0) - Number(a.annualPercent ?? 0),
        ),
    [rows],
  );

  const topAccount = selectedBank
    ? rows.find((r) => r.id === selectedBank.id)
    : decoded[0];

  const filtered = useMemo(() => {
    const base = selectedBank ? rows : decoded;
    return base.filter((row) => {
      if (
        q &&
        !row.name.toLowerCase().includes(q) &&
        !(row.account ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (normalizedBalance && filterGroup !== "allAccounts") {
        return minimumStatus(normalizedBalance, row.minimumNpr) === filterGroup;
      }
      return true;
    });
  }, [rows, decoded, selectedBank, q, normalizedBalance, filterGroup]);

  const visible = filtered.slice(0, limit);

  const chartData: ChartDatum[] = useMemo(() => {
    const pool = filtered.filter((r) => r.annualPercent);
    const maxRate = pool[0]?.annualPercent;
    return pool.slice(0, 10).map((row) => ({
      id: row.id,
      label: row.name,
      value: Number(row.annualPercent),
      displayValue: `${numberText(row.annualPercent!, 2)}%`,
      isBest: row.annualPercent === maxRate,
    }));
  }, [filtered]);

  return (
    <div className="container results-page">
      <CategorySwitcherBar active="savings" />

      <header className="results-header">
        <div className="results-title-row">
          <h1>{t("parkMoneyTitle")}</h1>
        </div>
        {releaseKind === "demo" && <DemoNotice />}
      </header>

      {/* Answer-first Headline + Chart Side-by-Side Above the Fold */}
      <div className={chartData.length > 0 ? "results-top-fold" : undefined}>
        <div className="results-top-left">
          {topAccount &&
          topAccount.state === "decoded" &&
          topAccount.annualPercent ? (
            <HeadlineAnswerCard
              badge={
                selectedBank
                  ? (topAccount.account ?? t("savingsAccounts"))
                  : t("savingsAccounts")
              }
              bankId={topAccount.id}
              bankName={topAccount.name}
              subtitle={topAccount.account}
              figure={numberText(topAccount.annualPercent, 2)}
              figureUnit="%"
              qualifier={`${
                topAccount.minimumNpr === null
                  ? t("balanceUnknown")
                  : `${t("savingsMinimum")}: ${amountText(topAccount.minimumNpr)}`
              }${
                normalizedBalance
                  ? " · " +
                    t(
                      minimumStatus(normalizedBalance, topAccount.minimumNpr),
                    )
                  : ""
              }`}
              sourceUrl={topAccount.source}
              sourceLabel={t("rateNotice")}
              checkedLabel={verificationDate(
                topAccount.checked ?? checkedDate,
              )}
              checkedDatetime={topAccount.checked ?? checkedDate}
              recheck={{
                checkedOn: topAccount.checked ?? checkedDate,
                kind: "rate",
              }}
              compareHref={`${home}/compare?a=${topAccount.id}&product=savingsAccounts${
                normalizedBalance ? "&balance=" + normalizedBalance : ""
              }`}
            />
          ) : (
            selectedBank && (
              <div className="verification-gate-notice" role="status">
                <div>
                  <strong>{selectedBank.name}</strong>
                  <p>{t("noSavingsReading")}</p>
                </div>
              </div>
            )
          )}
        </div>

        {chartData.length > 0 && (
          <div className="results-top-right">
            <HorizontalBarChart
              title={t("chartTitleSavings")}
              summary={`${t("chartTitleSavings")}: ${chartData
                .slice(0, 3)
                .map((d) => `${d.label} ${d.displayValue}`)
                .join(", ")}`}
              data={chartData.slice(0, 7)}
              unitHeader={t("yearlyRate")}
            />
          </div>
        )}
      </div>

      {/* Sticky filter bar + planned balance checker */}
      <StickyFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setLimit(PAGE_SIZE);
        }}
        searchPlaceholder="Filter by bank or account…"
      >
        <form action={home + "/savings"} className="inline-balance-form">
          {selectedBank && (
            <input type="hidden" name="bank" value={selectedBank.id} />
          )}
          <label className="inline-balance-label">
            <span className="visually-hidden">{t("myBalance")}</span>
            <input
              name="balance"
              inputMode="decimal"
              maxLength={30}
              defaultValue={balanceText}
              placeholder={t("myBalance")}
              className="filter-balance-input"
            />
          </label>
          <button type="submit" className="btn btn-secondary btn-sm">
            {t("showAccounts")}
          </button>
        </form>

        {normalizedBalance && !selectedBank && (
          <div
            className="filter-group"
            role="group"
            aria-label={t("balanceFilters")}
          >
            {(
              [
                "allAccounts",
                "balanceFits",
                "balanceShort",
                "balanceUnknown",
              ] as const
            ).map((key) => (
              <button
                key={key}
                type="button"
                className={`filter-pill${filterGroup === key ? " filter-pill-active" : ""}`}
                aria-pressed={filterGroup === key}
                onClick={() => {
                  setFilterGroup(key);
                  setLimit(PAGE_SIZE);
                }}
              >
                {t(key)}
              </button>
            ))}
          </div>
        )}
      </StickyFilterBar>

      {invalidBalance && (
        <p role="alert" className="field-error">
          {t("balanceInvalid")}
        </p>
      )}

      <section className="ranked-list-section" id="accounts">
        <div className="section-subhead">
          <h2>{t("accountTerms")}</h2>
          <span className="section-meta-count tabular">
            {numberText(filtered.length)}{" "}
            {"accounts"}
          </span>
        </div>

        {visible.length === 0 ? (
          <p className="empty-filter-msg">{t("emptyBalanceGroup")}</p>
        ) : (
          <>
            <div className="ranked-list">
              {visible.map((row, idx) => {
                const statusKey = normalizedBalance
                  ? minimumStatus(normalizedBalance, row.minimumNpr)
                  : undefined;
                const isDecoded = row.state === "decoded" && row.annualPercent;
                return (
                  <RankedResultRow
                    key={row.id}
                    rank={isDecoded ? idx + 1 : null}
                    isBest={Boolean(isDecoded && idx === 0 && !q)}
                    bankId={row.id}
                    bankName={row.name}
                    subtitle={row.account ?? t("noSavingsReading")}
                    badge={statusKey ? t(statusKey) : undefined}
                    primaryFigure={
                      isDecoded
                        ? `${numberText(row.annualPercent!, 2)}%`
                        : t("unknown")
                    }
                    primaryNote={
                      row.minimumNpr !== null
                        ? `${t("savingsMinimum")}: ${amountText(row.minimumNpr)}`
                        : t("balanceUnknown")
                    }
                    compareHref={`${home}/compare?a=${row.id}&product=savingsAccounts${
                      normalizedBalance ? "&balance=" + normalizedBalance : ""
                    }`}
                    profileHref={`${home}/banks/${row.id}`}
                  >
                    {isDecoded ? (
                      <>
                        <dl className="detail-dl">
                          <div>
                            <dt>{t("savingsMinimum")}</dt>
                            <dd>
                              {row.minimumNpr === null
                                ? t("balanceUnknown")
                                : amountText(row.minimumNpr)}
                            </dd>
                          </div>
                          {row.belowMinimumFeeNpr !== undefined && (
                            <div>
                              <dt>{t("belowMinimumFee")}</dt>
                              <dd>
                                {amountText(row.belowMinimumFeeNpr)}
                              </dd>
                            </div>
                          )}
                          {normalizedBalance && statusKey && (
                            <div>
                              <dt>{t("balanceStatus")}</dt>
                              <dd>{t(statusKey)}</dd>
                            </div>
                          )}
                        </dl>
                        <div className="detail-sources">
                          <ul>
                            {row.source && (
                              <li>
                                <a href={row.source} rel="noreferrer">
                                  {t("rateNotice")}
                                </a>
                              </li>
                            )}
                            {row.minimumSource && (
                              <li>
                                <a href={row.minimumSource} rel="noreferrer">
                                  {t("accountTerms")}
                                  {row.minimumChecked &&
                                    " · " +
                                      verificationDate(
                                        row.minimumChecked,
                                      )}
                                </a>
                              </li>
                            )}
                            {row.belowMinimumFeeSource && (
                              <li>
                                <a
                                  href={row.belowMinimumFeeSource}
                                  rel="noreferrer"
                                >
                                  {t("belowMinimumFee")} ·{" "}
                                  {amountText(row.belowMinimumFeeNpr!)}
                                  {row.belowMinimumFeeChecked &&
                                    " · " +
                                      verificationDate(
                                        row.belowMinimumFeeChecked,
                                      )}
                                </a>
                              </li>
                            )}
                          </ul>
                        </div>
                      </>
                    ) : (
                      <div className="detail-sources">
                        <p>{t("noSavingsReading")}</p>
                        {row.officialRatePage && (
                          <a
                            href={row.officialRatePage}
                            rel="noreferrer"
                            className="inline-link"
                          >
                            {t("publisherSite")}
                          </a>
                        )}
                      </div>
                    )}
                  </RankedResultRow>
                );
              })}
            </div>
            <PaginationBar
              shown={visible.length}
              total={filtered.length}
              onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
            />
          </>
        )}
      </section>

      {selectedBank?.id === "nepal" && (
        <section className="panel-card" style={{ marginTop: 24 }}>
          <h2>{t("openingDocs")}</h2>
          <p>{t("nepalOpening")}</p>
          <a
            href="https://nepalbank.com.np/personal/products/saving-account/normal-saving-account"
            rel="noreferrer"
            className="inline-link"
          >
            {t("accountRequirements")}
          </a>
        </section>
      )}
    </div>
  );
}
