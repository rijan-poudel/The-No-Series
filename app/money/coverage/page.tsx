import Link from "next/link";
import { callMcpTool } from "../../../src/mcp/client";
import type { CoverageState } from "../../../src/data/market";
import { verificationDate } from "../../../src/ui/verification-date";
import { RecheckNote } from "../../../src/ui/freshness";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { numberText, t } from "../../../src/ui/copy";
import { BankDirectory } from "../../../src/ui/bank-directory";
import { Editorial } from "../../../src/ui/editorial";
import { Fold } from "../../../src/ui/fold";
import { StatusBadge } from "../../../src/ui/status-badge";
import type {
  McpListBanksOutput,
  McpStatusOutput,
} from "../../../src/ui/mcp-types";
import type { Copy } from "../../../src/domain/model";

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

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/coverage",
    title: "coverageTitle",
    description: "coverageDescription",
  });
}

export default async function Coverage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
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

  const { tariffCatalog, fdChecks: checks } = coverageData;
  const decodedCards = cardData.rows.filter((r) => r.state === "decoded");
  const decodedMobiles = mobileData.rows.filter((r) => r.state === "decoded");

  return (
    <Editorial
      title={t("coverageTitle")}
      eyebrow={`${t("allBanksPrefix")} ${numberText(listed.banks.length)} ${t("banksUnit")}`}
      lede={t("statusNote")}
      actions={
        <div className="row-links">
          <Link className="btn btn-secondary btn-sm" href="/money/branches">
            {t("branchFinder")}
          </Link>
          {demo && (
            <Link
              className="btn btn-secondary btn-sm"
              href="/money/review-lab"
            >
              {t("reviewTitle")}
            </Link>
          )}
        </div>
      }
    >
      {demo && <div className="demo-banner">{t("demo")}</div>}

      <section className="panel-card">
        <h2>{t("scope")}</h2>
        <p>
          {t(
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
            <dt>{t("reviewed")}</dt>
            <dd>{numberText(release.institutions)}</dd>
          </div>
          <div>
            <dt>{t("asOf")}</dt>
            <dd>
              <time dateTime={date}>{date}</time>
            </dd>
          </div>
          <div>
            <dt>{t("savingsReadings")}</dt>
            <dd>
              {numberText(summary.coverage.savings)} /{" "}
              {numberText(summary.institutions.total)}
            </dd>
          </div>
          <div>
            <dt>{t("depositChecks")}</dt>
            <dd>
              {numberText(summary.coverage.fixedDepositsObserved)} /{" "}
              {numberText(summary.institutions.total)}
            </dd>
          </div>
          <div>
            <dt>{t("cardTariffs")}</dt>
            <dd>
              {numberText(summary.coverage.dollarCards)} /{" "}
              {numberText(summary.institutions.total)}
            </dd>
          </div>
          <div>
            <dt>{t("mobileTariffs")}</dt>
            <dd>
              {numberText(summary.coverage.mobileBanking)} /{" "}
              {numberText(summary.institutions.total)}
            </dd>
          </div>
        </dl>
        <p className="editorial-meta">{t("furtherScope")}</p>
      </section>

      {/* Merged 37-Bank Directory */}
      <section className="panel-card" aria-labelledby="directory-heading">
        <div className="panel-header-row">
          <h2 id="directory-heading">{t("allBanks")}</h2>
          <span className="editorial-meta">
            {numberText(listed.banks.length)}{" "}
            {t("banksNav").toLowerCase()}
          </span>
        </div>
        <BankDirectory
          banks={listed.banks}
          initialQuery={query}
        />
      </section>

      <section className="panel-card" aria-labelledby="matrix-heading">
        <div className="panel-header-row">
          <h2 id="matrix-heading">{t("everyBank")}</h2>
          <span className="editorial-meta">
            {numberText(coverageData.matrix.length)}{" "}
            {t("banksNav").toLowerCase()}
          </span>
        </div>
        <Fold label={t("showList")}>
          <div className="coverage-matrix-wrap">
            <table className="mobile-fee-table">
              <caption>{t("everyBank")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("mobileFeeBank")}</th>
                  <th scope="col">{t("savingsNav")}</th>
                  <th scope="col">{t("fixed")}</th>
                  <th scope="col">{t("cards")}</th>
                  <th scope="col">Mobile</th>
                  <th scope="col">{t("navBranches")}</th>
                </tr>
              </thead>
              <tbody>
                {coverageData.matrix.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">
                      <Link href={"/money/banks/" + row.id}>{row.name}</Link>
                      <small>
                        {t(
                          row.kind === "commercial"
                            ? "commercialFilter"
                            : "developmentFilter",
                        )}
                      </small>
                    </th>
                    <td>
                      <StatusBadge state={row.savings} />
                    </td>
                    <td>
                      <StatusBadge state={row.fixedDeposits} />
                    </td>
                    <td>
                      <StatusBadge state={row.dollarCards} />
                    </td>
                    <td>
                      <StatusBadge state={row.mobileBanking} />
                    </td>
                    <td>{numberText(row.branches)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Fold>
      </section>

      <section className="panel-card">
        <h2>{t("fdMarket")}</h2>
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
                {t(label)}{" "}
                <span>{numberText(group.length)}</span>
              </summary>
              <ul className="bank-list">
                {group.map((bank) => {
                  const checkDate =
                    checks[bank.id as keyof typeof checks]?.date ??
                    dataAsOf.fixedDepositChecks ??
                    date;
                  return (
                    <li key={bank.id}>
                      <a href={"/money/banks/" + bank.id}>
                        {bank.name}
                        <small>
                          {verificationDate(checkDate)}
                          <RecheckNote
                            checkedOn={checkDate}
                            kind="rate"
                            today={date}
                          />
                        </small>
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
        <h2>{t("availableBreakdowns")}</h2>
        {(
          [
            ["dollarCardFees", decodedCards, "dollarCardFees"],
            ["mobileBankingFees", decodedMobiles, "mobileBankingFees"],
          ] as const
        ).map(([label, rows, product]) => (
          <details className="directory-group" key={label}>
            <summary>
              {t(label)} <span>{numberText(rows.length)}</span>
            </summary>
            <ul className="bank-list">
              {rows.map(({ id, name, edition }) => (
                <li key={id}>
                  <a href={"/money/compare?a=" + id + "&product=" + product}>
                    {name}
                    {edition && <small>{edition}</small>}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <details className="directory-group">
          <summary>
            {t("officialSchedule")}{" "}
            <span>{numberText(Object.keys(tariffCatalog).length)}</span>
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
        <h2>{t("evidence")}</h2>
        <p>{t("sourcePolicy")}</p>
        <div className="row-links" style={{ marginTop: 10 }}>
          {!demo && (
            <Link
              href="/money/fixed-deposits?term=12&payout=maturity"
              className="trust-link"
            >
              {t("bankNotices")}
            </Link>
          )}
          <a
            className="trust-link"
            href="https://www.nrb.org.np/departments/bfr/"
            rel="noreferrer"
          >
            {t("banks")}
          </a>
        </div>
      </section>
    </Editorial>
  );
}
