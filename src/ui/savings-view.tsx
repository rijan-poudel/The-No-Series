"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { minimumStatus } from "../domain/savings-balance";
import { amountText, moneyPath, numberText, t, type Locale } from "./copy";
import { HorizontalBarChart, type ChartDatum } from "./rate-chart";
import {
  CategorySwitcherBar,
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
  locale,
  rows,
  selectedBank,
  balanceText,
  normalizedBalance,
  invalidBalance,
  checkedDate,
  editionLabel,
  totalBanks,
}: {
  locale: Locale;
  rows: SavingsViewRow[];
  selectedBank?: { id: string; name: string };
  balanceText: string;
  normalizedBalance?: string;
  invalidBalance: boolean;
  checkedDate: string;
  editionLabel: string;
  totalBanks: number;
}) {
  const [search, setSearch] = useState("");
  const [filterGroup, setFilterGroup] = useState<
    "allAccounts" | "balanceFits" | "balanceShort" | "balanceUnknown"
  >("allAccounts");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const home = moneyPath(locale);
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
      displayValue: `${numberText(locale, row.annualPercent!, 2)}%`,
      isBest: row.annualPercent === maxRate,
    }));
  }, [filtered, locale]);

  return (
    <div className="container results-page">
      <CategorySwitcherBar locale={locale} active="savings" />

      <header className="results-header">
        <div className="results-title-row">
          <div>
            <p className="eyebrow">
              {editionLabel} · {numberText(locale, decoded.length)} /{" "}
              {numberText(locale, totalBanks)} {t(locale, "banksUnit")}
            </p>
            <h1>{t(locale, "parkMoneyTitle")}</h1>
          </div>
          <nav
            className="mode-tabs"
            aria-label={locale === "ne" ? "उत्पादन छान्नुहोस्" : "Deposit type"}
          >
            <Link
              href={home + "/fixed-deposits?term=12&payout=maturity"}
              className="mode-tab"
            >
              {t(locale, "parkMoneyTabFd")}
            </Link>
            <Link
              href={home + "/savings"}
              className="mode-tab"
              aria-current="page"
            >
              {t(locale, "parkMoneyTabSavings")}
            </Link>
          </nav>
        </div>
      </header>

      {/* Answer-first Headline + Chart Side-by-Side Above the Fold */}
      <div className={chartData.length > 0 ? "results-top-fold" : undefined}>
        <div className="results-top-left">
          {topAccount &&
          topAccount.state === "decoded" &&
          topAccount.annualPercent ? (
            <HeadlineAnswerCard
              locale={locale}
              badge={
                selectedBank
                  ? (topAccount.account ?? t(locale, "savingsAccounts"))
                  : t(locale, "savingsAccounts")
              }
              bankId={topAccount.id}
              bankName={topAccount.name}
              subtitle={topAccount.account}
              figure={numberText(locale, topAccount.annualPercent, 2)}
              figureUnit="%"
              qualifier={`${t(locale, "savingsMinimum")}: ${
                topAccount.minimumNpr === null
                  ? t(locale, "balanceUnknown")
                  : amountText(locale, topAccount.minimumNpr)
              }${
                normalizedBalance
                  ? " · " +
                    t(
                      locale,
                      minimumStatus(normalizedBalance, topAccount.minimumNpr),
                    )
                  : ""
              }`}
              sourceUrl={topAccount.source}
              sourceLabel={t(locale, "rateNotice")}
              checkedLabel={verificationDate(
                locale,
                topAccount.checked ?? checkedDate,
              )}
              checkedDatetime={topAccount.checked ?? checkedDate}
              compareHref={`${home}/compare?a=${topAccount.id}&product=savingsAccounts${
                normalizedBalance ? "&balance=" + normalizedBalance : ""
              }`}
            />
          ) : (
            selectedBank && (
              <div className="verification-gate-notice" role="status">
                <div>
                  <strong>{selectedBank.name}</strong>
                  <p>{t(locale, "noSavingsReading")}</p>
                </div>
              </div>
            )
          )}
        </div>

        {chartData.length > 0 && (
          <div className="results-top-right">
            <HorizontalBarChart
              title={t(locale, "chartTitleSavings")}
              summary={`${t(locale, "chartTitleSavings")}: ${chartData
                .slice(0, 3)
                .map((d) => `${d.label} ${d.displayValue}`)
                .join(", ")}`}
              data={chartData.slice(0, 7)}
              locale={locale}
              unitHeader={t(locale, "yearlyRate")}
            />
          </div>
        )}
      </div>

      {/* Sticky filter bar + planned balance checker */}
      <StickyFilterBar
        locale={locale}
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setLimit(PAGE_SIZE);
        }}
        searchPlaceholder={
          locale === "ne"
            ? "बैंक वा खाता खोज्नुहोस्…"
            : "Filter by bank or account…"
        }
      >
        <form action={home + "/savings"} className="inline-balance-form">
          {selectedBank && (
            <input type="hidden" name="bank" value={selectedBank.id} />
          )}
          <label className="inline-balance-label">
            <span className="visually-hidden">{t(locale, "myBalance")}</span>
            <input
              name="balance"
              inputMode="decimal"
              maxLength={30}
              defaultValue={balanceText}
              placeholder={t(locale, "myBalance")}
              className="filter-balance-input"
            />
          </label>
          <button type="submit" className="btn btn-secondary btn-sm">
            {t(locale, "showAccounts")}
          </button>
        </form>

        {normalizedBalance && !selectedBank && (
          <div
            className="filter-group"
            role="group"
            aria-label={t(locale, "balanceFilters")}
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
                {t(locale, key)}
              </button>
            ))}
          </div>
        )}
      </StickyFilterBar>

      {invalidBalance && (
        <p role="alert" className="field-error">
          {t(locale, "balanceInvalid")}
        </p>
      )}

      <section className="ranked-list-section" id="accounts">
        <div className="section-subhead">
          <h2>{t(locale, "accountTerms")}</h2>
          <span className="section-meta-count tabular">
            {numberText(locale, filtered.length)}{" "}
            {locale === "ne" ? "खाता" : "accounts"}
          </span>
        </div>

        {visible.length === 0 ? (
          <p className="empty-filter-msg">{t(locale, "emptyBalanceGroup")}</p>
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
                    locale={locale}
                    rank={isDecoded ? idx + 1 : null}
                    isBest={Boolean(isDecoded && idx === 0 && !q)}
                    bankId={row.id}
                    bankName={row.name}
                    subtitle={row.account ?? t(locale, "noSavingsReading")}
                    badge={statusKey ? t(locale, statusKey) : undefined}
                    primaryFigure={
                      isDecoded
                        ? `${numberText(locale, row.annualPercent!, 2)}%`
                        : t(locale, "unknown")
                    }
                    primaryNote={
                      row.minimumNpr !== null
                        ? `${t(locale, "savingsMinimum")}: ${amountText(locale, row.minimumNpr)}`
                        : t(locale, "balanceUnknown")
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
                            <dt>{t(locale, "savingsMinimum")}</dt>
                            <dd>
                              {row.minimumNpr === null
                                ? t(locale, "balanceUnknown")
                                : amountText(locale, row.minimumNpr)}
                            </dd>
                          </div>
                          {row.belowMinimumFeeNpr !== undefined && (
                            <div>
                              <dt>{t(locale, "belowMinimumFee")}</dt>
                              <dd>
                                {amountText(locale, row.belowMinimumFeeNpr)}
                              </dd>
                            </div>
                          )}
                          {normalizedBalance && statusKey && (
                            <div>
                              <dt>{t(locale, "balanceStatus")}</dt>
                              <dd>{t(locale, statusKey)}</dd>
                            </div>
                          )}
                        </dl>
                        <div className="detail-sources">
                          <ul>
                            {row.source && (
                              <li>
                                <a href={row.source} rel="noreferrer">
                                  {t(locale, "rateNotice")}
                                </a>
                              </li>
                            )}
                            {row.minimumSource && (
                              <li>
                                <a href={row.minimumSource} rel="noreferrer">
                                  {t(locale, "accountTerms")}
                                  {row.minimumChecked &&
                                    " · " +
                                      verificationDate(
                                        locale,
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
                                  {t(locale, "belowMinimumFee")} ·{" "}
                                  {amountText(locale, row.belowMinimumFeeNpr!)}
                                  {row.belowMinimumFeeChecked &&
                                    " · " +
                                      verificationDate(
                                        locale,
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
                        <p>{t(locale, "noSavingsReading")}</p>
                        {row.officialRatePage && (
                          <a
                            href={row.officialRatePage}
                            rel="noreferrer"
                            className="inline-link"
                          >
                            {t(locale, "publisherSite")}
                          </a>
                        )}
                      </div>
                    )}
                  </RankedResultRow>
                );
              })}
            </div>
            <PaginationBar
              locale={locale}
              shown={visible.length}
              total={filtered.length}
              onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
            />
          </>
        )}
      </section>

      {selectedBank?.id === "nepal" && (
        <section className="panel-card" style={{ marginTop: 24 }}>
          <h2>{t(locale, "openingDocs")}</h2>
          <p>{t(locale, "nepalOpening")}</p>
          <a
            href="https://nepalbank.com.np/personal/products/saving-account/normal-saving-account"
            rel="noreferrer"
            className="inline-link"
          >
            {t(locale, "accountRequirements")}
          </a>
        </section>
      )}
    </div>
  );
}
