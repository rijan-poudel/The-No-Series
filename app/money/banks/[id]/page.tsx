import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { callMcpTool } from "../../../../src/mcp/client";
import {
  coverageLabels,
  type CostBreakdown,
} from "../../../../src/data/market";
import { grievanceSourceForBank } from "../../../../src/data/bank-catches";
import { savingsChecked } from "../../../../src/data/savings";
import { readingCheckedOn } from "../../../../src/data/checked-on";
import { nepalDate } from "../../../../src/domain/model";
import type { BankEntry } from "../../../../src/data/banks";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import { verificationDate } from "../../../../src/ui/verification-date";
import { RecheckNote } from "../../../../src/ui/freshness";
import {
  amountText,
  local,
  moneyPath,
  numberText,
  t,
} from "../../../../src/ui/copy";
import { TariffDetails } from "../../../../src/ui/tariff-reading";
import { Editorial } from "../../../../src/ui/editorial";
import { Fold } from "../../../../src/ui/fold";
import { StatusBadge } from "../../../../src/ui/status-badge";
import { DemoNotice } from "../../../../src/ui/results-primitives";
import type {
  McpBankSummary,
  McpStatusOutput,
} from "../../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

type GetBankOutput = {
  bank: McpBankSummary;
  breakdown: CostBreakdown;
  registrySource: string;
  hasNoticeCheck: boolean;
};

// Metadata and the page both need the bank: read it once per request
const readBank = cache((id: string) =>
  callMcpTool<GetBankOutput>("money_get_bank", { bank: id }),
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  try {
    const data = await readBank(id);
    return pageMetadata({
      path: "/money/banks/" + data.bank.id,
      title: "bankFeesTitle",
      description: "searchHint",
      subject: data.bank.name,
    });
  } catch {
    notFound();
  }
}

export default async function BankPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const today = nepalDate(new Date());

  let data: GetBankOutput;
  try {
    data = await readBank(id);
  } catch {
    notFound();
  }

  const { bank, breakdown, registrySource, hasNoticeCheck } = data;
  const status = await callMcpTool<McpStatusOutput>("money_get_status");
  const home = "/money";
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

  const publisherLink = officialSources.find(
    (s) => s.kind === "rates" || s.kind === "deposits" || s.kind === "website",
  );
  const scheduleLink = officialSources.find((s) => s.kind === "tariff");
  const grievanceSource = grievanceSourceForBank(bank.id as BankEntry["id"]);

  return (
    <Editorial
      title={bank.name}
      eyebrow={t(
        bank.kind === "commercial" ? "commercialBank" : "developmentBank",
      )}
      back={home + "/coverage"}
      actions={
        <>
          <Link className="filter-chip" href={home + "/compare?a=" + id}>
            {t("intentCompare")}
          </Link>
          <Link
            className="filter-chip"
            href={home + "/mobile-banking?view=everyday&bank=" + id}
          >
            {t("usageCost")}
          </Link>
          <Link className="filter-chip" href={home + "/savings?bank=" + id}>
            {t("savingsAccounts")}
          </Link>
          <Link className="filter-chip" href={home + "/resolve"}>
            {t("resolveLink")}
          </Link>
        </>
      }
    >
      {status.release.kind === "demo" && <DemoNotice />}

      <div className="cost-breakdown-grid">
        <section
          className="cost-card"
          id="savings-breakdown"
          aria-labelledby="savings-card-heading"
        >
          <div className="cost-card-head">
            <h2 id="savings-card-heading">{t("savingsAccounts")}</h2>
            <StatusBadge state={savings.state} />
          </div>
          {savings.state === "decoded" && savings.annualPercent ? (
            <>
              <div className="big-metric">
                {numberText(savings.annualPercent, 2)}
                <span className="rate-percent">%</span>
              </div>
              <dl className="line-list">
                <div>
                  <dt>{t("accountLabel")}</dt>
                  <dd>{savings.account}</dd>
                </div>
                <div>
                  <dt>{t("minimumLabel")}</dt>
                  <dd>
                    {savings.minimumNpr == null
                      ? t("balanceUnknown")
                      : amountText(savings.minimumNpr)}
                  </dd>
                </div>
                {savings.belowMinimumFeeNpr !== undefined && (
                  <div>
                    <dt>{t("belowMinimumFee")}</dt>
                    <dd>{amountText(savings.belowMinimumFeeNpr)}</dd>
                  </div>
                )}
                <div>
                  <dt>{t("checkedLabel")}</dt>
                  <dd>
                    {savings.checked
                      ? verificationDate(savings.checked)
                      : savings.edition}
                    {savings.checked && (
                      <RecheckNote
                        checkedOn={savings.checked}
                        kind="rate"
                        today={today}
                      />
                    )}
                  </dd>
                </div>
              </dl>
              <div className="row-links">
                {savings.source && (
                  <a
                    className="trust-link"
                    href={savings.source}
                    rel="noreferrer"
                  >
                    {t("rateNotice")}{" "}
                  </a>
                )}
                {savings.minimumSource && (
                  <a
                    className="trust-link"
                    href={savings.minimumSource}
                    rel="noreferrer"
                  >
                    {t("accountTerms")}{" "}
                  </a>
                )}
                {savings.belowMinimumFeeSource && (
                  <a
                    className="trust-link"
                    href={savings.belowMinimumFeeSource}
                    rel="noreferrer"
                  >
                    {t("belowMinimumFee")}{" "}
                  </a>
                )}
              </div>
            </>
          ) : (
            <>
              <p>
                {savings.note ? local(savings.note) : t("noSavingsReading")}
              </p>
              {savings.source && (
                <a
                  className="trust-link"
                  href={savings.source}
                  rel="noreferrer"
                >
                  {t("publisherSite")}{" "}
                </a>
              )}
            </>
          )}
        </section>

        <section
          className="cost-card"
          id="fd-breakdown"
          aria-labelledby="fd-card-heading"
        >
          <div className="cost-card-head">
            <h2 id="fd-card-heading">{t("oneYearDeposit")}</h2>
            <StatusBadge state={fixedDeposits.state} />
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
                          ? numberText(obs.annualRate, 2) + "%"
                          : t("unknown")}
                      </strong>
                      <span className="status-pill status-pill-observed">
                        {obs.channel ?? "Standard"}
                      </span>
                    </div>
                    <dl className="line-list">
                      {obs.effectiveLabel && (
                        <div>
                          <dt>{t("effective")}</dt>
                          <dd>{obs.effectiveLabel}</dd>
                        </div>
                      )}
                      <div>
                        <dt>{t("payout")}</dt>
                        <dd>{t(obs.payout ?? "maturity")}</dd>
                      </div>
                      <div>
                        <dt>{t("checkedLabel")}</dt>
                        <dd>
                          {verificationDate(obs.checkedOn)}
                          <RecheckNote
                            checkedOn={obs.checkedOn}
                            kind="rate"
                            today={today}
                          />
                        </dd>
                      </div>
                    </dl>
                    {obs.excerpt && (
                      <p className="editorial-meta" style={{ marginTop: 8 }}>
                        {obs.excerpt}
                      </p>
                    )}
                  </div>
                ))}
              <p className="editorial-meta">{t("notRanked")}</p>
              {fixedDeposits.observations[0]?.source && (
                <a
                  className="trust-link"
                  href={fixedDeposits.observations[0].source}
                  rel="noreferrer"
                >
                  {t("officialSource")}{" "}
                </a>
              )}
            </>
          ) : (
            <>
              <p>
                {fixedDeposits.note ? local(fixedDeposits.note) : t("termUnconfirmed")}
              </p>
              {id === "rastriya-banijya" && (
                <p
                  className="catch-paper"
                  style={{ padding: 12, borderRadius: 10 }}
                >
                  {t("rbbBoundary")}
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
                  {t("officialSource")}{" "}
                </a>
              )}
            </>
          )}
        </section>

        <section
          className="cost-card"
          id="card-breakdown"
          aria-labelledby="card-breakdown-heading"
        >
          <div className="cost-card-head">
            <h2 id="card-breakdown-heading">{t("dollarCardFees")}</h2>
            <StatusBadge state={dollarCards.state} />
          </div>
          {dollarCards.readings.length > 0 ? (
            dollarCards.readings.map((reading) => (
              <div key={reading.product}>
                <p className="editorial-meta" style={{ marginBottom: 8 }}>
                  {reading.product} · {local(reading.edition)}
                  <RecheckNote
                    checkedOn={readingCheckedOn(reading)}
                    kind="tariff"
                    today={today}
                  />
                </p>
                <TariffDetails tariff={reading} />
              </div>
            ))
          ) : (
            <>
              <p>{t("noDecodedTariff")}</p>
              {scheduleLink && (
                <a
                  className="trust-link"
                  href={scheduleLink.url}
                  rel="noreferrer"
                >
                  {t("officialSchedule")}{" "}
                </a>
              )}
            </>
          )}
        </section>

        <section
          className="cost-card"
          id="mobile-breakdown"
          aria-labelledby="mobile-breakdown-heading"
        >
          <div className="cost-card-head">
            <h2 id="mobile-breakdown-heading">
              {t("mobileBankingFees")}
            </h2>
            <StatusBadge state={mobileBanking.state} />
          </div>
          {mobileBanking.readings.length > 0 ? (
            mobileBanking.readings.map((reading) => (
              <div key={reading.product}>
                <p className="editorial-meta" style={{ marginBottom: 8 }}>
                  {reading.product} · {local(reading.edition)}
                  <RecheckNote
                    checkedOn={readingCheckedOn(reading)}
                    kind="tariff"
                    today={today}
                  />
                </p>
                <TariffDetails tariff={reading} />
              </div>
            ))
          ) : (
            <>
              <p>{t("noDecodedTariff")}</p>
              {scheduleLink && (
                <a
                  className="trust-link"
                  href={scheduleLink.url}
                  rel="noreferrer"
                >
                  {t("officialSchedule")}{" "}
                </a>
              )}
            </>
          )}
        </section>
      </div>

      <section
        className="panel-card"
        id="usage-breakdown"
        aria-labelledby="usage-heading"
      >
        <div className="panel-header-row">
          <h2 id="usage-heading">{t("everydayUsageTitle")}</h2>
          <Link
            className="trust-link"
            href={home + "/mobile-banking?view=everyday&bank=" + id}
          >
            {t("calculateCost")}
          </Link>
        </div>
        <dl className="line-list">
          <div>
            <dt>{t("atmOffUsFee")}</dt>
            <dd>
              {everydayUsage.atmOffUsPerWithdrawalNpr === null
                ? t("mobileFeeUnknown")
                : `${amountText(String(everydayUsage.atmOffUsPerWithdrawalNpr))} (${t("perWithdrawal")})`}
            </dd>
          </div>
          <div>
            <dt>{t("mobileAnnualFee")}</dt>
            <dd>
              {everydayUsage.mobileAnnualRenewalNpr === null
                ? t("mobileFeeUnknown")
                : amountText(
                    String(everydayUsage.mobileAnnualRenewalNpr),
                  )}
            </dd>
          </div>
        </dl>
      </section>

      {otherTerms.length > 0 && (
        <section className="panel-card" aria-labelledby="other-terms-heading">
          <h2 id="other-terms-heading">{t("otherBankTerms")}</h2>
          <Fold label={t("showList")}>
            <dl className="line-list">
              {otherTerms.map((term) => (
                <div key={term.subject}>
                  <dt>{term.subject}</dt>
                  <dd style={{ textAlign: "left", maxWidth: "60ch" }}>
                    {term.detail}{" "}
                    <a href={term.url} rel="noreferrer">
                      {t("officialSource")}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="editorial-meta">
              {t("savingsChecked")}{" "}
              {verificationDate(savingsChecked)}
              <RecheckNote
                checkedOn={savingsChecked}
                kind="rate"
                today={today}
              />
            </p>
          </Fold>
        </section>
      )}

      <section
        className="panel-card panel-card-muted"
        aria-labelledby="gaps-heading"
      >
        <div className="panel-header-row">
          <h2 id="gaps-heading">{t("gapsRecorded")}</h2>
          <span className="status-pill">
            {numberText(
              bank.completeness.decodedProducts +
                bank.completeness.observedProducts,
            )}{" "}
            / {numberText(bank.completeness.totalProducts)}
          </span>
        </div>
        {gaps.length === 0 ? (
          <p>
            {t("allCategoriesStart")}{" "}
            {numberText(bank.completeness.totalProducts)}{" "}
            {t("allCategoriesRest")}
          </p>
        ) : (
          <dl className="line-list">
            {gaps.map((gap) => (
              <div key={gap.product}>
                <dt>{local(coverageLabels[gap.product])}</dt>
                <dd style={{ textAlign: "left" }}>
                  <StatusBadge state={gap.state} />{" "}
                  <span
                    className="editorial-meta"
                    style={{ marginInlineStart: 8 }}
                  >
                    {local(gap.note)}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section
        className="panel-card"
        id="official-sources"
        aria-labelledby="sources-heading"
      >
        <div className="panel-header-row">
          <h2 id="sources-heading">{t("officialLinks")}</h2>
          <span className="editorial-meta">
            {numberText(officialSources.length)}{" "}
            {t("sourceCount")}
          </span>
        </div>
        <Fold label={t("showList")}>
          <div className="source-chip-list">
            {officialSources.map((src) => (
              <a
                key={src.url + src.kind}
                className="source-chip"
                href={src.url}
                rel="noreferrer"
              >
                <span>
                  <strong>{local(src.label)}</strong>
                  <small>{src.kind}</small>
                </span>
              </a>
            ))}
          </div>
        </Fold>
      </section>
      <section className="panel-card" aria-labelledby="glance-heading">
        <div className="panel-header-row">
          <h2 id="glance-heading">{t("atAGlance")}</h2>
          <span className="editorial-meta">{bank.aliases}</span>
        </div>
        <dl className="profile-facts" style={{ border: 0, padding: 0 }}>
          <div>
            <dt>{t("headOffice")}</dt>
            <dd>{bank.office}</dd>
          </div>
          <div>
            <dt>{t("workingArea")}</dt>
            <dd>{bank.area}</dd>
          </div>
          <div>
            <dt>
              {t(
                breakdown.bank.jointOperation
                  ? "jointOperationDate"
                  : "operationDate",
              )}
            </dt>
            <dd>
              <time dateTime={breakdown.bank.operationDate}>
                {new Intl.DateTimeFormat("en-GB", {
                  dateStyle: "long",
                  timeZone: "UTC",
                }).format(new Date(breakdown.bank.operationDate))}
              </time>
            </dd>
          </div>
          <div>
            <dt>{t("paidUp")}</dt>
            <dd>{numberText(breakdown.bank.paidUpCrore, 2)}</dd>
          </div>
        </dl>
        <div
          className="profile-actions"
          style={{ marginBottom: 0, marginTop: 16 }}
        >
          <Link href={home + "/branches?bank=" + bank.id}>
            {t("branchFinder")} (
            {numberText(bank.coverage.branches)})
          </Link>
          {publisherLink && (
            <a href={publisherLink.url} rel="noreferrer">
              {local(publisherLink.label)}{" "}
            </a>
          )}
          {scheduleLink && (
            <a href={scheduleLink.url} rel="noreferrer">
              {t("officialSchedule")}{" "}
            </a>
          )}
          {hasNoticeCheck && (
            <Link href={home + "/fixed-deposits?term=12&payout=maturity"}>
              {t("bankRates")}
            </Link>
          )}
          {grievanceSource && (
            <a href={grievanceSource.portalUrl} rel="noreferrer">
              {t("grievanceOfficerLink")}{" "}
            </a>
          )}
          {grievanceSource?.secondaryUrl && (
            <a href={grievanceSource.secondaryUrl} rel="noreferrer">
              {t("disputePortalLink")}{" "}
            </a>
          )}
        </div>
        <p className="registry-credit" style={{ marginTop: 12 }}>
          <a href={registrySource}>{t("registry")}</a> ·{" "}
          {t("registryEdition")}
        </p>
      </section>
    </Editorial>
  );
}
