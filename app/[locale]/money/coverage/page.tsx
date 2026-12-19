import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import type { CoverageState } from "../../../../src/data/market";
import { verificationDate } from "../../../../src/ui/verification-date";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import { isLocale, moneyPath, numberText, t } from "../../../../src/ui/copy";
import { BankDirectory } from "../../../../src/ui/bank-directory";
import { Editorial } from "../../../../src/ui/editorial";
import { Fold } from "../../../../src/ui/fold";
import { StatusBadge } from "../../../../src/ui/status-badge";
import type {
  McpListBanksOutput,
  McpStatusOutput,
} from "../../../../src/ui/mcp-types";
import type { Copy } from "../../../../src/domain/model";

export const dynamic = "force-dynamic";

type CoverageMatrixRow = {
  id: string;
  name: string;
  kind: "commercial" | "development";
  savings: CoverageState;
  fixedDeposits: CoverageState;
  dollarCards: CoverageState;
  mobileBanking: CoverageState;
  branches: number;
  schedule: CoverageState;
};

type CoverageOutput = {
  matrix: CoverageMatrixRow[];
  tariffCatalog: Record<string, string | undefined>;
  registrySource: string;
  fdChecks: Record<string, { date?: string } | undefined>;
};

type CompareTariffOutput = {
  rows: {
    id: string;
    name: string;
    state: CoverageState;
    edition?: Copy;
  }[];
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata(locale, "coverageTitle", "coverageDescription");
}

export default async function Coverage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";

  const [statusData, coverageData, cardData, mobileData, listed] =
    await Promise.all([
      callMcpTool<McpStatusOutput>("money_get_status"),
      callMcpTool<CoverageOutput>("money_get_coverage"),
      callMcpTool<CompareTariffOutput>("money_compare_dollar_cards"),
      callMcpTool<CompareTariffOutput>("money_compare_mobile_banking"),
      callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    ]);

  const { release, summary, dataAsOf } = statusData;
  const demo = release.kind === "demo";
  const unavailable = release.unavailable;
  const date = dataAsOf.clock;
  const home = moneyPath(locale);

  const { tariffCatalog, fdChecks: checks } = coverageData;
  const decodedCards = cardData.rows.filter((r) => r.state === "decoded");
  const decodedMobiles = mobileData.rows.filter((r) => r.state === "decoded");

  return (
    <Editorial
      locale={locale}
      title={t(locale, "coverageTitle")}
      eyebrow={t(locale, "all37BanksLabel")}
      lede={t(locale, "statusNote")}
      actions={
        <div className="row-links">
          <Link className="btn btn-secondary btn-sm" href={home + "/branches"}>
            {t(locale, "branchFinder")}
          </Link>
          {demo && (
            <Link
              className="btn btn-secondary btn-sm"
              href={home + "/review-lab"}
            >
              {locale === "ne"
                ? "स्रोत समीक्षा अभ्यास"
                : "Source review walkthrough"}
            </Link>
          )}
        </div>
      }
    >
      {demo && <div className="demo-banner">{t(locale, "demo")}</div>}

      <section className="panel-card">
        <h2>{t(locale, "scope")}</h2>
        <p>
          {t(
            locale,
            unavailable
              ? "coverageOffline"
              : release.revoked
                ? "revoked"
                : demo
                  ? "demoScope"
                  : release.approvedOffers
                    ? "approvedScope"
                    : "publicScope",
          )}
        </p>
        <dl className="line-list" style={{ marginTop: 12 }}>
          <div>
            <dt>{t(locale, "reviewed")}</dt>
            <dd>{numberText(locale, release.institutions)}</dd>
          </div>
          <div>
            <dt>{t(locale, "asOf")}</dt>
            <dd>
              <time dateTime={date}>{date}</time>
            </dd>
          </div>
          <div>
            <dt>{t(locale, "savingsReadings")}</dt>
            <dd>
              {numberText(locale, summary.coverage.savings)} /{" "}
              {numberText(locale, summary.institutions.total)}
            </dd>
          </div>
          <div>
            <dt>{t(locale, "depositChecks")}</dt>
            <dd>
              {numberText(locale, summary.coverage.fixedDepositsObserved)} /{" "}
              {numberText(locale, summary.institutions.total)}
            </dd>
          </div>
          <div>
            <dt>{t(locale, "cardTariffs")}</dt>
            <dd>
              {numberText(locale, summary.coverage.dollarCards)} /{" "}
              {numberText(locale, summary.institutions.total)}
            </dd>
          </div>
          <div>
            <dt>{t(locale, "mobileTariffs")}</dt>
            <dd>
              {numberText(locale, summary.coverage.mobileBanking)} /{" "}
              {numberText(locale, summary.institutions.total)}
            </dd>
          </div>
        </dl>
        <p className="editorial-meta">{t(locale, "furtherScope")}</p>
      </section>

      {/* Merged 37-Bank Directory */}
      <section className="panel-card" aria-labelledby="directory-heading">
        <div className="panel-header-row">
          <h2 id="directory-heading">{t(locale, "allBanks")}</h2>
          <span className="editorial-meta">
            {numberText(locale, listed.banks.length)}{" "}
            {t(locale, "banksNav").toLowerCase()}
          </span>
        </div>
        <BankDirectory
          locale={locale}
          banks={listed.banks}
          initialQuery={query}
        />
      </section>

      <section className="panel-card" aria-labelledby="matrix-heading">
        <div className="panel-header-row">
          <h2 id="matrix-heading">{t(locale, "everyBank")}</h2>
          <span className="editorial-meta">
            {numberText(locale, coverageData.matrix.length)}{" "}
            {t(locale, "banksNav").toLowerCase()}
          </span>
        </div>
        <Fold label={t(locale, "showList")}>
          <div className="coverage-matrix-wrap">
            <table className="mobile-fee-table">
              <thead>
                <tr>
                  <th scope="col">{t(locale, "mobileFeeBank")}</th>
                  <th scope="col">{t(locale, "savingsNav")}</th>
                  <th scope="col">{t(locale, "fixed")}</th>
                  <th scope="col">{t(locale, "cards")}</th>
                  <th scope="col">{locale === "ne" ? "मोबाइल" : "Mobile"}</th>
                  <th scope="col">{t(locale, "navBranches")}</th>
                </tr>
              </thead>
              <tbody>
                {coverageData.matrix.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">
                      <Link href={home + "/banks/" + row.id}>{row.name}</Link>
                      <small>
                        {t(
                          locale,
                          row.kind === "commercial"
                            ? "commercialFilter"
                            : "developmentFilter",
                        )}
                      </small>
                    </th>
                    <td>
                      <StatusBadge state={row.savings} locale={locale} />
                    </td>
                    <td>
                      <StatusBadge state={row.fixedDeposits} locale={locale} />
                    </td>
                    <td>
                      <StatusBadge state={row.dollarCards} locale={locale} />
                    </td>
                    <td>
                      <StatusBadge state={row.mobileBanking} locale={locale} />
                    </td>
                    <td>{numberText(locale, row.branches)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Fold>
      </section>

      <section className="panel-card">
        <h2>{t(locale, "fdMarket")}</h2>
        {(
          [
            ["observed", "pendingReview"],
            ["missing", "termUnconfirmed"],
            ["unavailable", "noticeUnavailable"],
          ] as const
        ).map(([status, label]) => {
          const group = coverageData.matrix.filter(
            (row) => row.fixedDeposits === status,
          );
          return (
            <details className="directory-group" key={status}>
              <summary>
                {t(locale, label)}{" "}
                <span>{numberText(locale, group.length)}</span>
              </summary>
              <ul className="bank-list">
                {group.map((bank) => {
                  const checkDate =
                    checks[bank.id as keyof typeof checks]?.date ??
                    dataAsOf.fixedDepositChecks ??
                    date;
                  return (
                    <li key={bank.id}>
                      <a href={home + "/banks/" + bank.id}>
                        {bank.name}
                        <small>{verificationDate(locale, checkDate)}</small>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </section>

      <section className="panel-card">
        <h2>{t(locale, "availableBreakdowns")}</h2>
        {(
          [
            ["dollarCardFees", decodedCards, "dollarCardFees"],
            ["mobileBankingFees", decodedMobiles, "mobileBankingFees"],
          ] as const
        ).map(([label, rows, product]) => (
          <details className="directory-group" key={label}>
            <summary>
              {t(locale, label)} <span>{numberText(locale, rows.length)}</span>
            </summary>
            <ul className="bank-list">
              {rows.map(({ id, name, edition }) => (
                <li key={id}>
                  <a href={home + "/compare?a=" + id + "&product=" + product}>
                    {name}
                    {edition && <small>{edition[locale]}</small>}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <details className="directory-group">
          <summary>
            {t(locale, "officialSchedule")}{" "}
            <span>{numberText(locale, Object.keys(tariffCatalog).length)}</span>
          </summary>
          <ul className="bank-list">
            {coverageData.matrix
              .filter((bank) => tariffCatalog[bank.id])
              .map((bank) => (
                <li key={bank.id}>
                  <a href={tariffCatalog[bank.id]}>{bank.name}</a>
                </li>
              ))}
          </ul>
        </details>
      </section>

      <section className="panel-card">
        <h2>{t(locale, "evidence")}</h2>
        <p>{t(locale, "sourcePolicy")}</p>
        <div className="row-links" style={{ marginTop: 10 }}>
          {!demo && (
            <Link
              href={home + "/fixed-deposits?term=12&payout=maturity"}
              className="trust-link"
            >
              {t(locale, "bankNotices")}
            </Link>
          )}
          <a
            className="trust-link"
            href="https://www.nrb.org.np/departments/bfr/"
            rel="noreferrer"
          >
            {t(locale, "banks")}
          </a>
        </div>
      </section>
    </Editorial>
  );
}
