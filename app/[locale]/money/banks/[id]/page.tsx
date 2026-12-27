import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { callMcpTool } from "../../../../../src/mcp/client";
import {
  coverageLabels,
  type CostBreakdown,
} from "../../../../../src/data/market";
import { grievanceSourceForBank } from "../../../../../src/data/bank-catches";
import type { BankEntry } from "../../../../../src/data/banks";
import { methodology } from "../../../../../src/domain/methodology";
import { pageMetadata } from "../../../../../src/ui/page-metadata";
import { verificationDate } from "../../../../../src/ui/verification-date";
import {
  amountText,
  isLocale,
  local,
  moneyPath,
  numberText,
  t,
} from "../../../../../src/ui/copy";
import { TariffDetails } from "../../../../../src/ui/tariff-reading";
import { Editorial } from "../../../../../src/ui/editorial";
import { evidenceNote } from "../../../../../src/ui/evidence-date";
import { Fold } from "../../../../../src/ui/fold";
import { StatusBadge } from "../../../../../src/ui/status-badge";
import { DemoNotice } from "../../../../../src/ui/results-primitives";
import type {
  McpBankSummary,
  McpStatusOutput,
} from "../../../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

type GetBankOutput = {
  bank: McpBankSummary;
  breakdown: CostBreakdown;
  locale: "en" | "ne";
  registrySource: string;
  hasNoticeCheck: boolean;
};

// Metadata and the page both need the bank: read it once per request
const readBank = cache((id: string, locale: string) =>
  callMcpTool<GetBankOutput>("money_get_bank", { bank: id, locale }),
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  try {
    const data = await readBank(id, locale);
    return pageMetadata(locale, "bankFeesTitle", "searchHint", data.bank.name);
  } catch {
    notFound();
  }
}

export default async function BankPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();

  let data: GetBankOutput;
  try {
    data = await readBank(id, locale);
  } catch {
    notFound();
  }

  const { bank, breakdown, registrySource, hasNoticeCheck } = data;
  // A demo build shows fictional fees under real bank names, so it must say so
  const status = await callMcpTool<McpStatusOutput>("money_get_status");
  const home = moneyPath(locale);
  const {
    savings,
    fixedDeposits,
    dollarCards,
    mobileBanking,
    otherTerms,
    everydayUsage,
    officialSources,
    gaps,
  } = breakdown;

  // An edition label is not a check date, so the row shows only a real one.
  const savingsChecked = savings.checked
    ? evidenceNote(
        locale,
        { checkedOn: savings.checked },
        status.dataAsOf.clock,
        methodology.rateMaxDays,
      )
    : undefined;
  const publisherLink = officialSources.find(
    (s) => s.kind === "rates" || s.kind === "deposits" || s.kind === "website",
  );
  const scheduleLink = officialSources.find((s) => s.kind === "tariff");
  const grievanceSource = grievanceSourceForBank(bank.id as BankEntry["id"]);

  return (
    <Editorial
      locale={locale}
      title={bank.name}
      eyebrow={t(
        locale,
        bank.kind === "commercial" ? "commercialBank" : "developmentBank",
      )}
      back={home + "/coverage"}
      actions={
        <>
          <Link className="filter-chip" href={home + "/compare?a=" + id}>
            {t(locale, "intentCompare")}
          </Link>
          <Link
            className="filter-chip"
            href={home + "/mobile-banking?view=everyday&bank=" + id}
          >
            {t(locale, "usageCost")}
          </Link>
          <Link className="filter-chip" href={home + "/savings?bank=" + id}>
            {t(locale, "savingsAccounts")}
          </Link>
          <Link className="filter-chip" href={home + "/resolve"}>
            {t(locale, "resolveLink")}
          </Link>
        </>
      }
    >
      {status.release.kind === "demo" && <DemoNotice locale={locale} />}

      <div className="cost-breakdown-grid">
        {/* Savings breakdown */}
        <section
          className="cost-card"
          id="savings-breakdown"
          aria-labelledby="savings-card-heading"
        >
          <div className="cost-card-head">
            <h2 id="savings-card-heading">{t(locale, "savingsAccounts")}</h2>
            <StatusBadge state={savings.state} locale={locale} />
          </div>
          {savings.state === "decoded" && savings.annualPercent ? (
            <>
              <div className="big-metric">
                {numberText(locale, savings.annualPercent, 2)}
                <span className="rate-percent">%</span>
              </div>
              <dl className="line-list">
                <div>
                  <dt>{t(locale, "accountLabel")}</dt>
                  <dd>{savings.account}</dd>
                </div>
                <div>
                  <dt>{t(locale, "minimumLabel")}</dt>
                  <dd>
                    {savings.minimumNpr == null
                      ? t(locale, "balanceUnknown")
                      : amountText(locale, savings.minimumNpr)}
                  </dd>
                </div>
                {savings.belowMinimumFeeNpr !== undefined && (
                  <div>
                    <dt>{t(locale, "belowMinimumFee")}</dt>
                    <dd>{amountText(locale, savings.belowMinimumFeeNpr)}</dd>
                  </div>
                )}
                {savingsChecked && (
                  <div>
                    <dt>{t(locale, "checkedLabel")}</dt>
                    <dd>
                      <time dateTime={savingsChecked.datetime}>
                        {savingsChecked.label}
                      </time>
                      {savingsChecked.age && ` · ${savingsChecked.age}`}
                    </dd>
                  </div>
                )}
              </dl>
              <div className="row-links">
                {savings.source && (
                  <a
                    className="trust-link"
                    href={savings.source}
                    rel="noreferrer"
                  >
                    {t(locale, "rateNotice")}{" "}
                  </a>
                )}
                {savings.minimumSource && (
                  <a
                    className="trust-link"
                    href={savings.minimumSource}
                    rel="noreferrer"
                  >
                    {t(locale, "accountTerms")}{" "}
                  </a>
                )}
                {savings.belowMinimumFeeSource && (
                  <a
                    className="trust-link"
                    href={savings.belowMinimumFeeSource}
                    rel="noreferrer"
                  >
                    {t(locale, "belowMinimumFee")}{" "}
                  </a>
                )}
              </div>
            </>
          ) : (
            <>
              <p>
                {savings.note
                  ? local(locale, savings.note)
                  : t(locale, "noSavingsReading")}
              </p>
              {savings.source && (
                <a
                  className="trust-link"
                  href={savings.source}
                  rel="noreferrer"
                >
                  {t(locale, "publisherSite")}{" "}
                </a>
              )}
            </>
          )}
        </section>

        {/* Fixed Deposit breakdown */}
        <section
          className="cost-card"
          id="fd-breakdown"
          aria-labelledby="fd-card-heading"
        >
          <div className="cost-card-head">
            <h2 id="fd-card-heading">{t(locale, "oneYearDeposit")}</h2>
            <StatusBadge state={fixedDeposits.state} locale={locale} />
          </div>
          {fixedDeposits.observations.some((o) => o.status === "observed") ? (
            <>
              {fixedDeposits.observations
                .filter((o) => o.status === "observed")
                .map((obs, idx) => (
                  <div
                    key={idx}
                    className="panel-card panel-card-muted"
                    style={{ padding: 14 }}
                  >
                    <div
                      className="panel-header-row"
                      style={{ marginBottom: 6 }}
                    >
                      <strong
                        className="big-metric"
                        style={{ fontSize: "2rem" }}
                      >
                        {obs.annualRate
                          ? numberText(locale, obs.annualRate, 2) + "%"
                          : t(locale, "unknown")}
                      </strong>
                      <span className="status-pill status-pill-observed">
                        {obs.channel ?? (locale === "ne" ? "मानक" : "Standard")}
                      </span>
                    </div>
                    <dl className="line-list">
                      {obs.effectiveLabel && (
                        <div>
                          <dt>{t(locale, "effective")}</dt>
                          <dd>{obs.effectiveLabel}</dd>
                        </div>
                      )}
                      <div>
                        <dt>{t(locale, "payout")}</dt>
                        <dd>{t(locale, obs.payout ?? "maturity")}</dd>
                      </div>
                      <div>
                        <dt>{t(locale, "checkedLabel")}</dt>
                        <dd>{verificationDate(locale, obs.checkedOn)}</dd>
                      </div>
                    </dl>
                    {obs.excerpt && (
                      <p className="editorial-meta" style={{ marginTop: 8 }}>
                        {obs.excerpt}
                      </p>
                    )}
                  </div>
                ))}
              <p className="editorial-meta">{t(locale, "notRanked")}</p>
              {fixedDeposits.observations[0]?.source && (
                <a
                  className="trust-link"
                  href={fixedDeposits.observations[0].source}
                  rel="noreferrer"
                >
                  {t(locale, "officialSource")}{" "}
                </a>
              )}
            </>
          ) : (
            <>
              <p>
                {fixedDeposits.note
                  ? local(locale, fixedDeposits.note)
                  : t(locale, "termUnconfirmed")}
              </p>
              {id === "rastriya-banijya" && (
                <p
                  className="catch-paper"
                  style={{ padding: 12, borderRadius: 10 }}
                >
                  {t(locale, "rbbBoundary")}
                </p>
              )}
              {fixedDeposits.reason && (
                <p className="editorial-meta">{fixedDeposits.reason}</p>
              )}
              {fixedDeposits.observations[0]?.source && (
                <a
                  className="trust-link"
                  href={fixedDeposits.observations[0].source}
                  rel="noreferrer"
                >
                  {t(locale, "officialSource")}{" "}
                </a>
              )}
            </>
          )}
        </section>

        {/* Dollar Card breakdown */}
        <section
          className="cost-card"
          id="card-breakdown"
          aria-labelledby="card-breakdown-heading"
        >
          <div className="cost-card-head">
            <h2 id="card-breakdown-heading">{t(locale, "dollarCardFees")}</h2>
            <StatusBadge state={dollarCards.state} locale={locale} />
          </div>
          {dollarCards.readings.length > 0 ? (
            dollarCards.readings.map((reading) => (
              <div key={reading.product}>
                <p className="editorial-meta" style={{ marginBottom: 8 }}>
                  {reading.product} · {local(locale, reading.edition)}
                </p>
                <TariffDetails tariff={reading} locale={locale} />
              </div>
            ))
          ) : (
            <>
              <p>{t(locale, "noDecodedTariff")}</p>
              {scheduleLink && (
                <a
                  className="trust-link"
                  href={scheduleLink.url}
                  rel="noreferrer"
                >
                  {t(locale, "officialSchedule")}{" "}
                </a>
              )}
            </>
          )}
        </section>

        {/* Mobile Banking breakdown */}
        <section
          className="cost-card"
          id="mobile-breakdown"
          aria-labelledby="mobile-breakdown-heading"
        >
          <div className="cost-card-head">
            <h2 id="mobile-breakdown-heading">
              {t(locale, "mobileBankingFees")}
            </h2>
            <StatusBadge state={mobileBanking.state} locale={locale} />
          </div>
          {mobileBanking.readings.length > 0 ? (
            mobileBanking.readings.map((reading) => (
              <div key={reading.product}>
                <p className="editorial-meta" style={{ marginBottom: 8 }}>
                  {reading.product} · {local(locale, reading.edition)}
                </p>
                <TariffDetails tariff={reading} locale={locale} />
              </div>
            ))
          ) : (
            <>
              <p>{t(locale, "noDecodedTariff")}</p>
              {scheduleLink && (
                <a
                  className="trust-link"
                  href={scheduleLink.url}
                  rel="noreferrer"
                >
                  {t(locale, "officialSchedule")}{" "}
                </a>
              )}
            </>
          )}
        </section>
      </div>

      {/* Everyday usage + Other published terms */}
      <section
        className="panel-card"
        id="usage-breakdown"
        aria-labelledby="usage-heading"
      >
        <div className="panel-header-row">
          <h2 id="usage-heading">{t(locale, "everydayUsageTitle")}</h2>
          <Link
            className="trust-link"
            href={home + "/mobile-banking?view=everyday&bank=" + id}
          >
            {t(locale, "calculateCost")}
          </Link>
        </div>
        <dl className="line-list">
          <div>
            <dt>{t(locale, "atmOffUsFee")}</dt>
            <dd>
              {everydayUsage.atmOffUsPerWithdrawalNpr === null
                ? t(locale, "mobileFeeUnknown")
                : `${amountText(locale, String(everydayUsage.atmOffUsPerWithdrawalNpr))} (${t(locale, "perWithdrawal")})`}
            </dd>
          </div>
          <div>
            <dt>{t(locale, "mobileAnnualFee")}</dt>
            <dd>
              {everydayUsage.mobileAnnualRenewalNpr === null
                ? t(locale, "mobileFeeUnknown")
                : amountText(
                    locale,
                    String(everydayUsage.mobileAnnualRenewalNpr),
                  )}
            </dd>
          </div>
        </dl>
      </section>

      {otherTerms.length > 0 && (
        <section className="panel-card" aria-labelledby="other-terms-heading">
          <h2 id="other-terms-heading">{t(locale, "otherBankTerms")}</h2>
          <Fold label={t(locale, "showList")}>
            <dl className="line-list">
              {otherTerms.map((term) => (
                <div key={term.subject.en}>
                  <dt>{term.subject[locale]}</dt>
                  <dd style={{ textAlign: "left", maxWidth: "60ch" }}>
                    {term.detail[locale]}{" "}
                    <a href={term.url} rel="noreferrer">
                      {t(locale, "officialSource")}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="editorial-meta">
              {t(locale, "savingsChecked")}{" "}
              {verificationDate(locale, "2026-11-26")}
            </p>
          </Fold>
        </section>
      )}

      {/* Coverage gaps summary */}
      <section
        className="panel-card panel-card-muted"
        aria-labelledby="gaps-heading"
      >
        <div className="panel-header-row">
          <h2 id="gaps-heading">{t(locale, "gapsRecorded")}</h2>
          <span className="status-pill">
            {numberText(
              locale,
              bank.completeness.decodedProducts +
                bank.completeness.observedProducts,
            )}{" "}
            / {numberText(locale, bank.completeness.totalProducts)}
          </span>
        </div>
        {gaps.length === 0 ? (
          <p>{t(locale, "noGapsRecorded")}</p>
        ) : (
          <dl className="line-list">
            {gaps.map((gap) => (
              <div key={gap.product}>
                <dt>{local(locale, coverageLabels[gap.product])}</dt>
                <dd style={{ textAlign: "left" }}>
                  <StatusBadge state={gap.state} locale={locale} />{" "}
                  <span
                    className="editorial-meta"
                    style={{ marginInlineStart: 8 }}
                  >
                    {local(locale, gap.note)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* Complete official source directory */}
      <section
        className="panel-card"
        id="official-sources"
        aria-labelledby="sources-heading"
      >
        <div className="panel-header-row">
          <h2 id="sources-heading">{t(locale, "officialLinks")}</h2>
          <span className="editorial-meta">
            {numberText(locale, officialSources.length)}{" "}
            {t(locale, "sourceCount")}
          </span>
        </div>
        <Fold label={t(locale, "showList")}>
          <div className="source-chip-list">
            {officialSources.map((src) => (
              <a
                key={src.url + src.kind}
                className="source-chip"
                href={src.url}
                rel="noreferrer"
              >
                <span>
                  <strong>{local(locale, src.label)}</strong>
                  <small>{src.kind}</small>
                </span>
              </a>
            ))}
          </div>
        </Fold>
      </section>
      <section className="panel-card" aria-labelledby="glance-heading">
        <div className="panel-header-row">
          <h2 id="glance-heading">{t(locale, "atAGlance")}</h2>
          <span className="editorial-meta">{bank.aliases}</span>
        </div>
        <dl className="profile-facts" style={{ border: 0, padding: 0 }}>
          <div>
            <dt>{t(locale, "headOffice")}</dt>
            <dd>{bank.office[locale]}</dd>
          </div>
          <div>
            <dt>{t(locale, "workingArea")}</dt>
            <dd>{bank.area[locale]}</dd>
          </div>
          <div>
            <dt>
              {t(
                locale,
                breakdown.bank.jointOperation
                  ? "jointOperationDate"
                  : "operationDate",
              )}
            </dt>
            <dd>
              <time dateTime={breakdown.bank.operationDate}>
                {new Intl.DateTimeFormat(
                  locale === "ne" ? "ne-NP-u-ca-gregory" : "en-GB",
                  { dateStyle: "long", timeZone: "UTC" },
                ).format(new Date(breakdown.bank.operationDate))}
              </time>
            </dd>
          </div>
          <div>
            <dt>{t(locale, "paidUp")}</dt>
            <dd>{numberText(locale, breakdown.bank.paidUpCrore, 2)}</dd>
          </div>
        </dl>
        <div
          className="profile-actions"
          style={{ marginBottom: 0, marginTop: 16 }}
        >
          <Link href={home + "/branches?bank=" + bank.id}>
            {t(locale, "branchFinder")} (
            {numberText(locale, bank.coverage.branches)})
          </Link>
          {publisherLink && (
            <a href={publisherLink.url} rel="noreferrer">
              {local(locale, publisherLink.label)}{" "}
            </a>
          )}
          {scheduleLink && (
            <a href={scheduleLink.url} rel="noreferrer">
              {t(locale, "officialSchedule")}{" "}
            </a>
          )}
          {hasNoticeCheck && (
            <Link href={home + "/fixed-deposits?term=12&payout=maturity"}>
              {t(locale, "bankRates")}
            </Link>
          )}
          {grievanceSource && (
            <a href={grievanceSource.portalUrl} rel="noreferrer">
              {t(locale, "grievanceOfficerLink")}{" "}
            </a>
          )}
          {grievanceSource?.secondaryUrl && (
            <a href={grievanceSource.secondaryUrl} rel="noreferrer">
              {t(locale, "disputePortalLink")}{" "}
            </a>
          )}
        </div>
        <p className="registry-credit" style={{ marginTop: 12 }}>
          <a href={registrySource}>{t(locale, "registry")}</a> ·{" "}
          {t(locale, "registryEdition")}
        </p>
      </section>
    </Editorial>
  );
}
