"use client";

import Link from "next/link";
import { BadgeInfo } from "lucide-react";
import { useMemo, useState } from "react";
import type { Release } from "../domain/model";
import { methodology } from "../domain/methodology";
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
import { evidenceNote } from "./evidence-date";
import { InfoTip } from "./info-tip";
import { HorizontalBarChart, type ChartDatum } from "./rate-chart";
import {
  CategorySwitcherBar,
  DemoNotice,
  HeadlineAnswerCard,
  PaginationBar,
  RankedResultRow,
  StickyFilterBar,
} from "./results-primitives";
import { verificationDate } from "./verification-date";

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

const PAGE_SIZE = 5;

export function ParkMoneyView({
  locale,
  term,
  payout,
  releaseKind,
  releaseRevoked,
  unavailable,
  verifiedRows,
  leaderIds,
  observed,
  notices,
  today,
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
  // The ISO day the site counts ages from.
  today: string;
}) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const home = moneyPath(locale);
  const path = productPath(locale, "fixed-deposits");
  const isDemo = releaseKind === "demo";
  const query = `?term=${term}&payout=${payout}`;

  const q = search.trim().toLowerCase();

  // Verified 31-day picks (present in approved releases or demo mode)
  const filteredVerified = useMemo(() => {
    if (!q) return verifiedRows;
    return verifiedRows.filter((row) =>
      local(locale, row.institution.name).toLowerCase().includes(q),
    );
  }, [verifiedRows, q, locale]);

  // Observed official notices (public mode awaiting 31-day release review)
  const filteredObserved = useMemo(() => {
    if (!q) return observed;
    return observed.filter(
      (row) =>
        row.bankName.toLowerCase().includes(q) ||
        row.bankId.toLowerCase().includes(q) ||
        (row.channel ?? "").toLowerCase().includes(q),
    );
  }, [observed, q]);

  const filteredNotices = useMemo(() => {
    if (!q) return notices;
    return notices.filter(
      (row) =>
        row.bankName.toLowerCase().includes(q) ||
        row.bank.toLowerCase().includes(q),
    );
  }, [notices, q]);

  const hasVerified = verifiedRows.length > 0;
  const topVerified = verifiedRows[0];
  const topObserved = observed[0];
  const topNotice = notices[0];
  const noticeRate = (row: LiveNoticeItem) => Number(row.rate.replace("%", ""));
  const topNoticeRate = notices.length
    ? Math.max(...notices.map(noticeRate))
    : null;

  const chartData: ChartDatum[] = useMemo(() => {
    if (hasVerified) {
      return filteredVerified.slice(0, 8).map((row) => ({
        id: row.offer.id,
        label: local(locale, row.institution.name),
        value: Number(row.value),
        displayValue: `${numberText(locale, row.value, 2)}%`,
        isBest: leaderIds.includes(row.offer.id),
      }));
    }
    if (filteredObserved.length > 0) {
      const seen = new Set<string>();
      const topByBank: ObservedFdItem[] = [];
      for (const row of filteredObserved) {
        if (!seen.has(row.bankId)) {
          seen.add(row.bankId);
          topByBank.push(row);
        }
      }
      const bestRate = topByBank[0]?.annualRate;
      return topByBank.slice(0, 10).map((row) => ({
        id: row.bankId + (row.channel ?? ""),
        label: row.bankName,
        value: Number(row.annualRate),
        displayValue: `${numberText(locale, row.annualRate, 2)}%`,
        isBest: row.annualRate === bestRate,
      }));
    }
    return filteredNotices.slice(0, 10).map((row) => {
      const val = row.rate.replace("%", "");
      return {
        id: row.bank,
        label: row.bankName,
        value: Number(val),
        displayValue: `${numberText(locale, val, 2)}%`,
        isBest: noticeRate(row) === topNoticeRate,
      };
    });
  }, [
    hasVerified,
    filteredVerified,
    filteredObserved,
    filteredNotices,
    leaderIds,
    locale,
  ]);

  const visibleVerified = filteredVerified.slice(0, limit);
  const visibleObserved = filteredObserved.slice(0, limit);

  return (
    <div className="container results-page">
      <CategorySwitcherBar locale={locale} active="fixed" />

      <header className="results-header">
        <div className="results-title-row">
          <h1>{t(locale, "parkMoneyTitle")}</h1>
        </div>

        {isDemo && <DemoNotice locale={locale} />}
      </header>

      {/* Answer-First Headline + Rich Chart Side-by-Side Above the Fold */}
      <div className={chartData.length > 0 ? "results-top-fold" : undefined}>
        <div className="results-top-left">
          {hasVerified && topVerified ? (
            <HeadlineAnswerCard
              locale={locale}
              badge={t(locale, "bestChoiceLabel")}
              badgeInfo={t(locale, "rankedRateAge")}
              isVerifiedRelease
              bankId={topVerified.institution.id}
              bankName={local(locale, topVerified.institution.name)}
              subtitle={
                local(locale, topVerified.offer.name) +
                (topVerified.institution.fictional
                  ? ` · ${t(locale, "demoShort")}`
                  : "")
              }
              figure={numberText(
                locale,
                topVerified.value,
                topVerified.value.split(".")[1]?.length ?? 2,
              )}
              figureUnit="%"
              qualifier={`${numberText(locale, term)} ${t(locale, "months")} · ${t(locale, payout)} · ${t(
                locale,
                topVerified.offer.product === "fixed-deposits" &&
                  topVerified.offer.principal.value.includeMin
                  ? "depositFrom"
                  : "depositAbove",
              )} ${amountText(
                locale,
                topVerified.offer.product === "fixed-deposits"
                  ? topVerified.offer.principal.value.min
                  : "0",
              )}`}
              catchText={local(locale, topVerified.offer.catch.value)}
              sourceUrl={
                topVerified.evidence[0]
                  ? path + "/sources/" + topVerified.evidence[0].id + query
                  : topVerified.institution.officialUrl
              }
              sourceLabel={
                topVerified.evidence[0]
                  ? local(locale, topVerified.evidence[0].title)
                  : t(locale, "official")
              }
              dated={
                topVerified.verified
                  ? evidenceNote(
                      locale,
                      { checkedOn: topVerified.verified },
                      today,
                      methodology.rateMaxDays,
                    )
                  : undefined
              }
              compareHref={`${home}/compare?a=${topVerified.institution.id}&product=fixed&term=${term}`}
            />
          ) : (
            <>
              {topObserved ? (
                <HeadlineAnswerCard
                  locale={locale}
                  badge={t(locale, "highestObservedLabel")}
                  badgeInfo={`${t(
                    locale,
                    unavailable
                      ? "unavailablePicks"
                      : releaseRevoked
                        ? "revoked"
                        : "noVerifiedPicks",
                  )} ${t(locale, "rankedRateAge")}`}
                  bankId={topObserved.bankId}
                  bankName={topObserved.bankName}
                  figure={numberText(locale, topObserved.annualRate, 2)}
                  figureUnit="%"
                  qualifier={`${numberText(locale, term)} ${t(locale, "months")} · ${t(locale, payout)} · ${
                    topObserved.channel ??
                    (locale === "ne" ? "मानक" : "Standard")
                  }`}
                  catchText={t(locale, "depositCatchLead")}
                  sourceUrl={topObserved.source}
                  sourceLabel={t(locale, "officialSource")}
                  dated={evidenceNote(
                    locale,
                    { checkedOn: topObserved.checkedOn },
                    today,
                    methodology.rateMaxDays,
                  )}
                  compareHref={`${home}/compare?a=${topObserved.bankId}&product=fixed&term=${term}`}
                />
              ) : topNotice ? (
                <HeadlineAnswerCard
                  locale={locale}
                  badge={t(locale, "publishedRates")}
                  badgeInfo={`${t(
                    locale,
                    unavailable
                      ? "unavailablePicks"
                      : releaseRevoked
                        ? "revoked"
                        : "noVerifiedPicks",
                  )} ${t(locale, "rankedRateAge")}`}
                  bankId={topNotice.bank}
                  bankName={topNotice.bankName}
                  figure={numberText(
                    locale,
                    topNotice.rate.replace("%", ""),
                    2,
                  )}
                  figureUnit="%"
                  qualifier={`${numberText(locale, term)} ${t(locale, "months")} · NPR`}
                  sourceUrl={topNotice.url}
                  sourceLabel={t(locale, "officialSource")}
                  dated={{
                    basis: "effective",
                    label: topNotice.effective,
                    datetime: topNotice.effective,
                  }}
                  compareHref={`${home}/compare?a=${topNotice.bank}&product=fixed&term=${term}`}
                />
              ) : (
                <div className="empty-filter-msg" role="status">
                  <p>
                    {t(
                      locale,
                      unavailable
                        ? "unavailablePicks"
                        : releaseRevoked
                          ? "revoked"
                          : "noVerifiedPicks",
                    )}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {chartData.length > 0 && (
          <div className="results-top-right">
            <HorizontalBarChart
              title={t(locale, "chartTitleRates")}
              summary={`${t(locale, "chartTitleRates")}: ${chartData
                .slice(0, 3)
                .map((d) => `${d.label} ${d.displayValue}`)
                .join(", ")}`}
              data={chartData.slice(0, 7)}
              locale={locale}
              unitHeader={t(locale, "annualRate")}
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
          locale === "ne" ? "बैंकको नामले खोज्नुहोस्…" : "Filter by bank…"
        }
      >
        <div
          className="filter-group"
          role="group"
          aria-label={t(locale, "term")}
        >
          {depositTerms.map((m) => (
            <Link
              key={m}
              href={`${path}?term=${m}&payout=${payout}`}
              className={`filter-pill${m === term ? " filter-pill-active" : ""}`}
              aria-current={m === term ? "true" : undefined}
            >
              {numberText(locale, m)}
              {locale === "ne" ? "म" : "m"}
            </Link>
          ))}
        </div>
        <div
          className="filter-group"
          role="group"
          aria-label={t(locale, "payout")}
        >
          {(["maturity", "quarterly"] as const).map((p) => (
            <Link
              key={p}
              href={`${path}?term=${term}&payout=${p}`}
              className={`filter-pill${p === payout ? " filter-pill-active" : ""}`}
              aria-current={p === payout ? "true" : undefined}
            >
              {t(locale, p)}
            </Link>
          ))}
        </div>
      </StickyFilterBar>

      {/* Ranked / Observed List */}
      <section className="ranked-list-section" id="picks">
        <div className="section-subhead">
          <div className="section-title-with-info">
            <h2>
              {hasVerified
                ? t(locale, "highestRate")
                : observed.length > 0
                  ? t(locale, "observedRatesTitle")
                  : t(locale, "publishedRates")}
            </h2>
            {!hasVerified && observed.length > 0 && (
              <InfoTip label={t(locale, "observedRatesTitle")}>
                <p>{t(locale, "observedRatesNote")}</p>
              </InfoTip>
            )}
          </div>
          <span className="section-meta-count tabular">
            {numberText(
              locale,
              hasVerified
                ? filteredVerified.length
                : observed.length > 0
                  ? filteredObserved.length
                  : filteredNotices.length,
            )}{" "}
            {locale === "ne" ? "नतिजा" : "results"}
          </span>
        </div>

        {hasVerified ? (
          filteredVerified.length === 0 ? (
            <p className="empty-filter-msg">{t(locale, "noMatchingBanks")}</p>
          ) : (
            <>
              <div className="ranked-list">
                {visibleVerified.map((row, idx) => {
                  const isLeader = leaderIds.includes(row.offer.id);
                  const deposit =
                    row.offer.product === "fixed-deposits" ? row.offer : null;
                  const keyIds = new Set(row.keyCitations);
                  const keySources = row.evidence.filter((s) =>
                    keyIds.has(s.id),
                  );
                  const otherSources = row.evidence.filter(
                    (s) => !keyIds.has(s.id),
                  );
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
                          : isLeader
                            ? t(locale, "bestChoiceLabel")
                            : undefined
                      }
                      primaryFigure={`${numberText(locale, row.value, 2)}%`}
                      compareHref={`${home}/compare?a=${row.institution.id}&product=fixed&term=${term}`}
                      profileHref={`${home}/banks/${row.institution.id}`}
                    >
                      {deposit && (
                        <dl className="detail-dl">
                          <div>
                            <dt>{t(locale, "depositFrom")}</dt>
                            <dd>
                              {amountText(locale, deposit.principal.value.min)}{" "}
                              –{" "}
                              {amountText(locale, deposit.principal.value.max)}
                            </dd>
                          </div>
                          <div>
                            <dt>{t(locale, "payout")}</dt>
                            <dd>{t(locale, deposit.payout.value)}</dd>
                          </div>
                          {row.verified && (
                            <div>
                              <dt>{t(locale, "verifiedOn")}</dt>
                              <dd>
                                <time dateTime={row.verified}>
                                  {verificationDate(locale, row.verified)}
                                </time>
                              </dd>
                            </div>
                          )}
                        </dl>
                      )}
                      <div className="detail-catch">
                        <BadgeInfo size={16} aria-hidden="true" />
                        <p>
                          <strong>{t(locale, "catch")}:</strong>{" "}
                          {local(locale, row.offer.catch.value)}
                        </p>
                      </div>
                      <div className="detail-sources">
                        <strong>{t(locale, "viewEvidence")}</strong>
                        <ul>
                          {keySources.map((s) => (
                            <li key={s.id}>
                              <Link href={`${path}/sources/${s.id}${query}`}>
                                {local(locale, s.title)}
                              </Link>
                            </li>
                          ))}
                          {otherSources.map((s) => (
                            <li key={s.id}>
                              <Link href={`${path}/sources/${s.id}${query}`}>
                                {local(locale, s.title)}
                              </Link>
                            </li>
                          ))}
                        </ul>
                        {!row.institution.fictional &&
                          row.institution.officialUrl && (
                            <a
                              href={row.institution.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-link"
                            >
                              {t(locale, "official")}
                            </a>
                          )}
                      </div>
                    </RankedResultRow>
                  );
                })}
              </div>
              <PaginationBar
                locale={locale}
                shown={visibleVerified.length}
                total={filteredVerified.length}
                onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
              />
            </>
          )
        ) : observed.length > 0 ? (
          filteredObserved.length === 0 ? (
            <p className="empty-filter-msg">{t(locale, "noMatchingBanks")}</p>
          ) : (
            <>
              <div className="ranked-list">
                {visibleObserved.map((row, idx) => (
                  <RankedResultRow
                    key={`${row.bankId}-${row.channel ?? "std"}-${idx}`}
                    locale={locale}
                    isBest={row.annualRate === topObserved?.annualRate}
                    bankId={row.bankId}
                    bankName={row.bankName}
                    subtitle={`${row.channel ?? (locale === "ne" ? "मानक" : "Standard")} · ${verificationDate(locale, row.checkedOn)}`}
                    primaryFigure={`${numberText(locale, row.annualRate, 2)}%`}
                    compareHref={`${home}/compare?a=${row.bankId}&product=fixed&term=${term}`}
                    profileHref={`${home}/banks/${row.bankId}`}
                  >
                    <dl className="detail-dl">
                      <div>
                        <dt>{t(locale, "term")}</dt>
                        <dd>
                          {numberText(locale, term)} {t(locale, "months")}
                        </dd>
                      </div>
                      <div>
                        <dt>{t(locale, "checkedLabel")}</dt>
                        <dd>
                          <time dateTime={row.checkedOn}>
                            {verificationDate(locale, row.checkedOn)}
                          </time>
                        </dd>
                      </div>
                    </dl>
                    <div className="detail-sources">
                      <a
                        href={row.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-link"
                      >
                        {t(locale, "officialSource")}
                      </a>
                    </div>
                  </RankedResultRow>
                ))}
              </div>
              <PaginationBar
                locale={locale}
                shown={visibleObserved.length}
                total={filteredObserved.length}
                onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
              />
            </>
          )
        ) : filteredNotices.length > 0 ? (
          <div className="ranked-list">
            {filteredNotices.slice(0, limit).map((row, idx) => {
              const val = row.rate.replace("%", "");
              return (
                <RankedResultRow
                  key={row.bank}
                  locale={locale}
                  isBest={noticeRate(row) === topNoticeRate}
                  bankId={row.bank}
                  bankName={row.bankName}
                  subtitle={`${t(locale, "effective")}: ${row.effective}`}
                  primaryFigure={`${numberText(locale, val, 2)}%`}
                  compareHref={`${home}/compare?a=${row.bank}&product=fixed&term=${term}`}
                  profileHref={`${home}/banks/${row.bank}`}
                >
                  <div className="detail-sources">
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-link"
                    >
                      {t(locale, "officialSource")}
                    </a>
                  </div>
                </RankedResultRow>
              );
            })}
          </div>
        ) : (
          <p className="empty-filter-msg">{t(locale, "noBankNotices")}</p>
        )}
      </section>

      <p className="quiet-footer-note">
        <Link className="inline-link" href={`${home}/resolve#fd-premature`}>
          {t(locale, "fdPrematureTitle")}
        </Link>
      </p>
    </div>
  );
}
