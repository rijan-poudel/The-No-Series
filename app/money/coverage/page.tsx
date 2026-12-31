import { callMcpTool } from "../../../src/mcp/client";
import type { BankKind } from "../../../src/data/banks";
import { autoSyncStatus, type CoverageState } from "../../../src/data/market";
import { supplementalTariffs } from "../../../src/data/tariff-catalog";
import { verificationFreshness } from "../../../src/domain/freshness";
import { nepalDate } from "../../../src/domain/model";
import { verificationDate } from "../../../src/ui/verification-date";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { numberText, t } from "../../../src/ui/copy";
import Link from "next/link";
import {
  CoverageDirectory,
  type CoverageDirectoryRow,
} from "../../../src/ui/coverage-directory";
import {
  EditorialHeader,
  StitchCard,
  StitchDemoBanner,
  StitchDisclosure,
  StitchLinkAction,
  StitchPage,
} from "../../../src/ui/stitch-primitives";
import type { McpStatusOutput } from "../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

type CoverageMatrixRow = {
  id: string;
  name: string;
  kind: BankKind;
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

function CoverageMetric({
  label,
  count,
  total,
  href,
  tone,
}: {
  label: string;
  count: number;
  total: number;
  href: string;
  tone: "mint" | "blue" | "violet";
}) {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <Link
      className={`coverage-metric coverage-metric-${tone}`}
      href={href}
      aria-label={`${label}: ${numberText(count)} of ${numberText(total)} institutions`}
    >
      <span className="coverage-metric-head" aria-hidden="true">
        <span>{label}</span>
        <strong>
          {numberText(count)}
          <small>/{numberText(total)}</small>
        </strong>
      </span>
      <span
        className="coverage-meter"
        role="progressbar"
        aria-label={`${label} coverage`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={count}
      >
        <span style={{ width: `${percent}%` }} />
      </span>
    </Link>
  );
}

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/coverage",
    title: "coverageTitle",
    description: "coverageDescription",
  });
}

export default async function Coverage() {
  const today = nepalDate(new Date());
  const [statusData, coverageData] = await Promise.all([
    callMcpTool<McpStatusOutput>("money_get_status"),
    callMcpTool<CoverageOutput>("money_get_coverage"),
  ]);

  const { release, summary, dataAsOf } = statusData;
  const demo = release.kind === "demo";
  const sweepDate = dataAsOf.clock;
  const totalBanks = summary.institutions.total;
  const { fdChecks, tariffCatalog } = coverageData;

  const dirRows: CoverageDirectoryRow[] = coverageData.matrix.map((row) => {
    const checked = fdChecks[row.id]?.date ?? dataAsOf.fixedDepositChecks;
    const isDue =
      verificationFreshness(checked, "rate", today) === "due-for-recheck";
    const allDecodedOrObserved =
      row.savings === "decoded" &&
      (row.fixedDeposits === "observed" || row.fixedDeposits === "decoded") &&
      row.dollarCards === "decoded" &&
      row.mobileBanking === "decoded";
    const freshness: CoverageDirectoryRow["freshness"] = isDue
      ? "due-recheck"
      : allDecodedOrObserved
        ? "verified"
        : "missing";

    return {
      id: row.id,
      name: row.name,
      kind: row.kind,
      savings: row.savings,
      fixedDeposits: row.fixedDeposits,
      dollarCards: row.dollarCards,
      mobileBanking: row.mobileBanking,
      branches: row.branches,
      freshness,
    };
  });

  return (
    <StitchPage
      backHref="/money"
      demoBanner={demo ? <StitchDemoBanner /> : undefined}
    >
      <EditorialHeader
        title="Data coverage"
        meta={`${numberText(totalBanks)} institutions · checked ${verificationDate(sweepDate)}${autoSyncStatus.lastRunAt ? ` · sources scanned ${verificationDate(autoSyncStatus.lastRunAt.slice(0, 10))}` : ""}`}
        right={
          <StitchLinkAction
            href="/money/methodology"
            variant="surface"
            size="sm"
          >
            How we check
          </StitchLinkAction>
        }
      />

      <div className="coverage-metrics" aria-label="Product coverage">
        <CoverageMetric
          label="Savings decoded"
          count={summary.coverage.savings}
          total={totalBanks}
          tone="mint"
          href="/money/savings"
        />
        <CoverageMetric
          label="FD observed"
          count={summary.coverage.fixedDepositsObserved}
          total={totalBanks}
          tone="blue"
          href="/money/fixed-deposits?term=12&payout=maturity"
        />
        <CoverageMetric
          label="Dollar cards"
          count={summary.coverage.dollarCards}
          total={totalBanks}
          tone="violet"
          href="/money/dollar-cards?fee=issuance&form=virtual"
        />
        <CoverageMetric
          label="Mobile banking"
          count={summary.coverage.mobileBanking}
          total={totalBanks}
          tone="blue"
          href="/money/mobile-banking"
        />
      </div>

      <CoverageDirectory rows={dirRows} />

      <StitchDisclosure
        title={t("officialSchedule")}
        count={numberText(Object.keys(tariffCatalog).length)}
      >
        <div className="st-info-links" style={{ marginTop: 12 }}>
          {coverageData.matrix
            .filter((bank) => tariffCatalog[bank.id])
            .map((bank) => (
              <a
                key={bank.id}
                href={tariffCatalog[bank.id]}
                rel="noreferrer"
                className="st-info-chip"
              >
                {bank.name}
              </a>
            ))}
        </div>
        <p className="st-card-meta" style={{ marginTop: 14 }}>
          Supplemental PDFs:{" "}
          {Object.entries(supplementalTariffs).map(([bankId, url], idx) => (
            <span key={bankId}>
              {idx > 0 ? " · " : ""}
              <a href={url} rel="noreferrer" className="st-link-blue">
                {coverageData.matrix.find((b) => b.id === bankId)?.name ??
                  bankId}
              </a>
            </span>
          ))}
        </p>
      </StitchDisclosure>

      <StitchCard muted title="Evidence policy">
        <p className="st-card-meta">{t("sourcePolicy")}</p>
      </StitchCard>
    </StitchPage>
  );
}
