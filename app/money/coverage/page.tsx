import { callMcpTool } from "../../../src/mcp/client";
import type { BankKind } from "../../../src/data/banks";
import { autoSyncStatus, type CoverageState } from "../../../src/data/market";
import { supplementalTariffs } from "../../../src/data/tariff-catalog";
import { verificationFreshness } from "../../../src/domain/freshness";
import { nepalDate } from "../../../src/domain/model";
import { verificationDate } from "../../../src/ui/verification-date";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { numberText, t } from "../../../src/ui/copy";
import {
  CoverageDirectory,
  type CoverageDirectoryRow,
} from "../../../src/ui/coverage-directory";
import {
  EditorialHeader,
  StitchCard,
  StitchDemoBanner,
  StitchDisclosure,
  StitchKeyCell,
  StitchKeyStrip,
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
        meta={`Last full sweep: ${verificationDate(sweepDate)} · ${numberText(totalBanks)} institutions (${numberText(summary.institutions.commercial)} A · ${numberText(summary.institutions.development)} B · ${numberText(summary.institutions.finance)} C · ${numberText(summary.institutions.cooperative)} Co-ops)${autoSyncStatus.lastRunAt ? ` · Auto-sync: ${autoSyncStatus.lastRunAt.slice(0, 10)}` : ""}`}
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

      <StitchKeyStrip columns={4}>
        <StitchKeyCell
          label="Savings decoded"
          value={`${numberText(summary.coverage.savings)} / ${numberText(totalBanks)}`}
          sub="Individual NPR accounts"
          tone="mint"
          href="/money/savings"
        />
        <StitchKeyCell
          label="FD observed"
          value={`${numberText(summary.coverage.fixedDepositsObserved)} / ${numberText(totalBanks)}`}
          sub="Dated bank notices"
          tone="blue"
          href="/money/fixed-deposits?term=12&payout=maturity"
        />
        <StitchKeyCell
          label="Dollar cards"
          value={`${numberText(summary.coverage.dollarCards)} / ${numberText(totalBanks)}`}
          sub="Decoded schedules"
          href="/money/dollar-cards?fee=issuance&form=virtual"
        />
        <StitchKeyCell
          label="Mobile banking"
          value={`${numberText(summary.coverage.mobileBanking)} / ${numberText(totalBanks)}`}
          sub="Decoded tariffs"
          href="/money/mobile-banking"
        />
      </StitchKeyStrip>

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
