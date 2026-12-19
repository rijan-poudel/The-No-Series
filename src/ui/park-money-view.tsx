"use client";

import Link from "next/link";
import { BadgeInfo } from "lucide-react";
import { useMemo, useState } from "react";
import type { Release } from "../domain/model";
import {
  depositTerms,
  editorialPicks,
  highestRateFirst,
} from "../domain/picks";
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
  term,
  payout,
  releaseKind,
  releaseRevoked,
  unavailable,
  verifiedRows,
  leaderIds,
  observed,
  notices,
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
}) {
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const home = moneyPath();
  const path = productPath("fixed-deposits");
  const isDemo = releaseKind === "demo";
  const query = `?term=${term}&payout=${payout}`;

  const q = search.trim().toLowerCase();

  // Verified 31-day picks (present in approved releases or demo mode)
  const filteredVerified = useMemo(() => {
    if (!q) return verifiedRows;
    return verifiedRows.filter((row) =>
      local(row.institution.name).toLowerCase().includes(q),
    );
  }, [verifiedRows, q]);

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

  // Notices arrive in source order. Order them by rate so the headline and the
  // highlighted bar name the highest published reading.
  const orderedNotices = useMemo(() => highestRateFirst(notices), [notices]);

  const filteredNotices = useMemo(() => {
    if (!q) return orderedNotices;
    return orderedNotices.filter(
      (row) =>
        row.bankName.toLowerCase().includes(q) ||
        row.bank.toLowerCase().includes(q),
    );
  }, [orderedNotices, q]);

  const hasVerified = verifiedRows.length > 0;
  const topVerified = verifiedRows[0];
  const topObserved = observed[0];
  const topNotice = orderedNotices[0];

  const chartData: ChartDatum[] = useMemo(() => {
    if (hasVerified) {
      return filteredVerified.slice(0, 8).map((row) => ({
        id: row.offer.id,
        label: local(row.institution.name),
        value: Number(row.value),
        displayValue: `${numberText(row.value, 2)}%`,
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
        displayValue: `${numberText(row.annualRate, 2)}%`,
        isBest: row.annualRate === bestRate,
      }));
    }
    return filteredNotices.slice(0, 10).map((row, idx) => {
      const val = row.rate.replace("%", "");
      return {
        id: row.bank,
        label: row.bankName,
        value: Number(val),
        displayValue: `${numberText(val, 2)}%`,
        isBest: idx === 0,
      };
    });
  }, [
    hasVerified,
    filteredVerified,
    filteredObserved,
    filteredNotices,
    leaderIds,
  ]);

  const visibleVerified = filteredVerified.slice(0, limit);
  const visibleObserved = filteredObserved.slice(0, limit);

  return (
    <div className="container results-page">
      <CategorySwitcherBar active="fixed" />

      <header className="results-header">
        <div className="results-title-row">
          <h1>{t("parkMoneyTitle")}</h1>
        </div>

        {isDemo && <DemoNotice />}
      </header>

      {/* Answer-First Headline + Rich Chart Side-by-Side Above the Fold */}
      <div className={chartData.length > 0 ? "results-top-fold" : undefined}>
        <div className="results-top-left">
          {hasVerified && topVerified ? (
            <HeadlineAnswerCard
              badge={t("bestChoiceLabel")}
              badgeInfo={t("rankedRateAge")}
              isVerifiedRelease
              bankId={topVerified.institution.id}
              bankName={local(topVerified.institution.name)}
              subtitle={
                local(topVerified.offer.name) +
                (topVerified.institution.fictional
                  ? ` · ${t("demoShort")}`
                  : "")
              }
              figure={numberText(
                topVerified.value,
                topVerified.value.split(".")[1]?.length ?? 2,
              )}
              figureUnit="%"
              qualifier={`${numberText(term)} ${t("months")} · ${t(payout)} · ${t(
                topVerified.offer.product === "fixed-deposits" &&
                  topVerified.offer.principal.value.includeMin
                  ? "depositFrom"
                  : "depositAbove",
              )} ${amountText(
                topVerified.offer.product === "fixed-deposits"
                  ? topVerified.offer.principal.value.min
                  : "0",
              )}`}
              catchText={local(topVerified.offer.catch.value)}
              sourceUrl={
                topVerified.evidence[0]
                  ? path + "/sources/" + topVerified.evidence[0].id + query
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
                  ? { checkedOn: topVerified.verified, kind: "rate" }
                  : undefined
              }
              compareHref={`${home}/compare?a=${topVerified.institution.id}&product=fixed&term=${term}`}
            />
          ) : (
            <>
              {topObserved ? (
                <HeadlineAnswerCard
                  badge={t("highestObservedLabel")}
                  badgeInfo={`${t(
                    unavailable
                      ? "unavailablePicks"
                      : releaseRevoked
                        ? "revoked"
                        : "noVerifiedPicks",
                  )} ${t("rankedRateAge")}`}
                  bankId={topObserved.bankId}
                  bankName={topObserved.bankName}
                  figure={numberText(topObserved.annualRate, 2)}
                  figureUnit="%"
                  qualifier={`${numberText(term)} ${t("months")} · ${t(payout)} · ${
                    topObserved.channel ?? "Standard"
                  }`}
                  catchText={t("depositCatchLead")}
                  sourceUrl={topObserved.source}
                  sourceLabel={t("officialSource")}
                  checkedLabel={verificationDate(topObserved.checkedOn)}
                  checkedDatetime={topObserved.checkedOn}
                  recheck={{ checkedOn: topObserved.checkedOn, kind: "rate" }}
                  compareHref={`${home}/compare?a=${topObserved.bankId}&product=fixed&term=${term}`}
                />
              ) : topNotice ? (
                <HeadlineAnswerCard
                  badge={t("publishedRates")}
                  badgeInfo={`${t(
                    unavailable
                      ? "unavailablePicks"
                      : releaseRevoked
                        ? "revoked"
                        : "noVerifiedPicks",
                  )} ${t("rankedRateAge")}`}
                  bankId={topNotice.bank}
                  bankName={topNotice.bankName}
                  figure={numberText(
                    topNotice.rate.replace("%", ""),
                    2,
                  )}
                  figureUnit="%"
                  qualifier={`${numberText(term)} ${t("months")} · NPR`}
                  sourceUrl={topNotice.url}
                  sourceLabel={t("officialSource")}
                  checkedLabel={topNotice.effective}
                  checkedDatetime={topNotice.effective}
                  compareHref={`${home}/compare?a=${topNotice.bank}&product=fixed&term=${term}`}
                />
              ) : (
                <div className="empty-filter-msg" role="status">
                  <p>
                    {t(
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
              title={t("chartTitleRates")}
              summary={`${t("chartTitleRates")}: ${chartData
                .slice(0, 3)
                .map((d) => `${d.label} ${d.displayValue}`)
                .join(", ")}`}
              data={chartData.slice(0, 7)}
              unitHeader={t("annualRate")}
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
        searchPlaceholder="Filter by bank…"
      >
        <div
          className="filter-group"
          role="group"
          aria-label={t("term")}
        >
          {depositTerms.map((m) => (
            <Link
              key={m}
              href={`${path}?term=${m}&payout=${payout}`}
              className={`filter-pill${m === term ? " filter-pill-active" : ""}`}
              aria-current={m === term ? "true" : undefined}
            >
              {numberText(m)}
              {"m"}
            </Link>
          ))}
        </div>
        <div
          className="filter-group"
          role="group"
          aria-label={t("payout")}
        >
          {(["maturity", "quarterly"] as const).map((p) => (
            <Link
              key={p}
              href={`${path}?term=${term}&payout=${p}`}
              className={`filter-pill${p === payout ? " filter-pill-active" : ""}`}
              aria-current={p === payout ? "true" : undefined}
            >
              {t(p)}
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
                ? t("highestRate")
                : observed.length > 0
                  ? t("observedRatesTitle")
                  : t("publishedRates")}
            </h2>
            {!hasVerified && observed.length > 0 && (
              <InfoTip label={t("observedRatesTitle")}>
                <p>{t("observedRatesNote")}</p>
              </InfoTip>
            )}
          </div>
          <span className="section-meta-count tabular">
            {numberText(
              hasVerified
                ? filteredVerified.length
                : observed.length > 0
                  ? filteredObserved.length
                  : filteredNotices.length,
            )}{" "}
            {"results"}
          </span>
        </div>

        {hasVerified ? (
          filteredVerified.length === 0 ? (
            <p className="empty-filter-msg">{t("noMatchingBanks")}</p>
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
                      rank={isLeader ? 1 : idx + 1}
                      isBest={isLeader}
                      bankId={row.institution.id}
                      bankName={local(row.institution.name)}
                      subtitle={local(row.offer.name)}
                      badge={
                        row.institution.fictional
                          ? t("demoShort")
                          : isLeader
                            ? t("bestChoiceLabel")
                            : undefined
                      }
                      primaryFigure={`${numberText(row.value, 2)}%`}
                      compareHref={`${home}/compare?a=${row.institution.id}&product=fixed&term=${term}`}
                      profileHref={`${home}/banks/${row.institution.id}`}
                    >
                      {deposit && (
                        <dl className="detail-dl">
                          <div>
                            <dt>{t("depositFrom")}</dt>
                            <dd>
                              {amountText(deposit.principal.value.min)}{" "}
                              –{" "}
                              {amountText(deposit.principal.value.max)}
                            </dd>
                          </div>
                          <div>
                            <dt>{t("payout")}</dt>
                            <dd>{t(deposit.payout.value)}</dd>
                          </div>
                          {row.verified && (
                            <div>
                              <dt>{t("verifiedOn")}</dt>
                              <dd>
                                <time dateTime={row.verified}>
                                  {verificationDate(row.verified)}
                                </time>
                                <RecheckNote
                                  checkedOn={row.verified}
                                  kind="rate"
                                />
                              </dd>
                            </div>
                          )}
                        </dl>
                      )}
                      <div className="detail-catch">
                        <BadgeInfo size={16} aria-hidden="true" />
                        <p>
                          <strong>{t("catch")}:</strong>{" "}
                          {local(row.offer.catch.value)}
                        </p>
                      </div>
                      <div className="detail-sources">
                        <strong>{t("viewEvidence")}</strong>
                        <ul>
                          {keySources.map((s) => (
                            <li key={s.id}>
                              <Link href={`${path}/sources/${s.id}${query}`}>
                                {local(s.title)}
                              </Link>
                            </li>
                          ))}
                          {otherSources.map((s) => (
                            <li key={s.id}>
                              <Link href={`${path}/sources/${s.id}${query}`}>
                                {local(s.title)}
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
                              {t("official")}
                            </a>
                          )}
                      </div>
                    </RankedResultRow>
                  );
                })}
              </div>
              <PaginationBar
                shown={visibleVerified.length}
                total={filteredVerified.length}
                onShowMore={() => setLimit((l) => l + PAGE_SIZE)}
              />
            </>
          )
        ) : observed.length > 0 ? (
          filteredObserved.length === 0 ? (
            <p className="empty-filter-msg">{t("noMatchingBanks")}</p>
          ) : (
            <>
              <div className="ranked-list">
                {visibleObserved.map((row, idx) => (
                  <RankedResultRow
                    key={`${row.bankId}-${row.channel ?? "std"}-${idx}`}
                    rank={null}
                    isBest={idx === 0 && !q}
                    bankId={row.bankId}
                    bankName={row.bankName}
                    subtitle={`${row.channel ?? "Standard"} · ${verificationDate(row.checkedOn)}`}
                    primaryFigure={`${numberText(row.annualRate, 2)}%`}
                    compareHref={`${home}/compare?a=${row.bankId}&product=fixed&term=${term}`}
                    profileHref={`${home}/banks/${row.bankId}`}
                  >
                    <dl className="detail-dl">
                      <div>
                        <dt>{t("term")}</dt>
                        <dd>
                          {numberText(term)} {t("months")}
                        </dd>
                      </div>
                      <div>
                        <dt>{t("checkedLabel")}</dt>
                        <dd>
                          <time dateTime={row.checkedOn}>
                            {verificationDate(row.checkedOn)}
                          </time>
                          <RecheckNote
                            checkedOn={row.checkedOn}
                            kind="rate"
                          />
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
                        {t("officialSource")}
                      </a>
                    </div>
                  </RankedResultRow>
                ))}
              </div>
              <PaginationBar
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
                  rank={null}
                  isBest={idx === 0 && !q}
                  bankId={row.bank}
                  bankName={row.bankName}
                  subtitle={`${t("effective")}: ${row.effective}`}
                  primaryFigure={`${numberText(val, 2)}%`}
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
                      {t("officialSource")}
                    </a>
                  </div>
                </RankedResultRow>
              );
            })}
          </div>
        ) : (
          <p className="empty-filter-msg">{t("noBankNotices")}</p>
        )}
      </section>

      <p className="quiet-footer-note">
        <Link className="inline-link" href={`${home}/resolve#fd-premature`}>
          {t("fdPrematureTitle")}
        </Link>
      </p>
    </div>
  );
}
