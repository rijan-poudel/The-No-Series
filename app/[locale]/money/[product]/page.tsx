import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import { banks } from "../../../../src/data/banks";
import { fixedDepositObservations } from "../../../../src/data/fd-observations";
import { savingsChecked, savingsEdition, savingsReadings } from "../../../../src/data/savings";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import {
  productSchema,
  digits,
  type Release,
} from "../../../../src/domain/model";
import {
  depositTerms,
  editorialPicks,
  readPriority,
} from "../../../../src/domain/picks";
import type { CardScenarioResult } from "../../../../src/domain/card-scenario";
import type {
  McpListBanksOutput,
  McpLiveNoticesOutput,
  McpStatusOutput,
} from "../../../../src/ui/mcp-types";
import type { CardCompareRow } from "../../../../src/ui/guide";
import {
  ParkMoneyView,
  type LiveNoticeItem,
  type ObservedFdItem,
  type ParkDirectoryBank,
  type ParkSavingsItem,
} from "../../../../src/ui/park-money-view";
import { DollarCardsView } from "../../../../src/ui/dollar-cards-view";
import { isLocale } from "../../../../src/ui/copy";

export const dynamic = "force-dynamic";

type Pick = ReturnType<typeof editorialPicks>["rows"][number];

type FindBestOutput = {
  release: {
    kind: Release["kind"];
    revoked: boolean;
    unavailable: boolean;
  };
  editorial: {
    leaders: Pick[];
    rows: Pick[];
  };
  observed?: ObservedFdItem[];
};

type CompareCardsOutput = {
  rows: (CardCompareRow & { fees: unknown[] })[];
  scenarioResults?: CardScenarioResult[];
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; product: string }>;
}) {
  const { locale, product } = await params;
  return pageMetadata(
    locale,
    product === "fixed-deposits" ? "fdTitle" : "cardFeeTitle",
    product === "fixed-deposits" ? "fdDescription" : "methodEditorialCardText",
  );
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; product: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, product } = await params;
  const parsed = productSchema.safeParse(product);
  if (!isLocale(locale) || !parsed.success) notFound();
  const query = await searchParams;
  const parsedChoice = readPriority(parsed.data, query);

  const str = (key: string) =>
    typeof query[key] === "string" ? query[key] : undefined;

  if (parsed.data === "fixed-deposits") {
    const term =
      parsedChoice?.product === "fixed-deposits"
        ? parsedChoice.term
        : (depositTerms.find((v) => String(v) === str("term")) ?? 12);
    const payout =
      parsedChoice?.product === "fixed-deposits"
        ? parsedChoice.payout
        : str("payout") === "quarterly"
          ? "quarterly"
          : "maturity";

    const [best, status] = await Promise.all([
      callMcpTool<FindBestOutput>("money_find_best", {
        product: "fixed-deposits",
        term,
        payout,
        includeObserved: true,
      }),
      callMcpTool<McpStatusOutput>("money_get_status"),
    ]);

    const releaseKind = best.release.kind;
    const releaseRevoked = best.release.revoked;
    const unavailable = best.release.unavailable;
    const verifiedRows = best.editorial.rows;
    const leaderIds = best.editorial.leaders.map((l) => l.offer.id);

    const liveNoticeRes =
      releaseKind === "public" && !releaseRevoked && !verifiedRows.length
        ? await callMcpTool<McpLiveNoticesOutput>("money_get_live_notices", {
            term,
          })
        : null;

    const notices: LiveNoticeItem[] = liveNoticeRes
      ? liveNoticeRes.notices
          .filter(
            (row): row is { bank: string; effective: string; rate: string } =>
              Boolean(row.rate),
          )
          .map(({ bank, effective, rate }) => ({
            bank,
            bankName: liveNoticeRes.banks[bank]?.name ?? bank,
            url: liveNoticeRes.banks[bank]?.url ?? "",
            effective,
            rate,
          }))
      : [];

    // Build complete 37-bank real directory for Park Money (with observed FD + savings)
    const directoryBanks: ParkDirectoryBank[] = banks.map((bank) => {
      const obsList = fixedDepositObservations[bank.id] ?? [];
      const matchingObs = obsList
        .filter((o) => {
          if (o.status !== "observed" || !o.annualRate) return false;
          if (o.minimumMonths != null && term < o.minimumMonths) return false;
          if (o.maximumMonths != null && term > o.maximumMonths) return false;
          return true;
        })
        .sort((a, b) => Number(b.annualRate) - Number(a.annualRate))[0];
      const fallbackStatus = obsList[0]?.status ?? "missing";
      const sav = savingsReadings[bank.id];
      return {
        id: bank.id,
        name: bank.name,
        kind: bank.kind,
        fdRate: matchingObs?.annualRate ?? null,
        fdMinNpr: matchingObs?.minimumNpr ?? null,
        fdPayout: matchingObs?.payout ?? null,
        fdStatus: matchingObs ? "observed" : fallbackStatus,
        fdSource: matchingObs?.source ?? obsList[0]?.source ?? null,
        fdChecked: matchingObs?.checkedOn ?? obsList[0]?.checkedOn ?? null,
        fdEffective: matchingObs?.effectiveLabel ?? null,
        savRate: sav?.annualPercent ?? null,
        savMinNpr: sav?.minimumNpr ?? null,
        savAccount: sav?.account ?? null,
        savSource: sav?.source ?? null,
      };
    });

    const savingsItems: ParkSavingsItem[] = banks.flatMap((bank) => {
      const sav = savingsReadings[bank.id];
      if (!sav) return [];
      return [
        {
          id: bank.id,
          name: bank.name,
          kind: bank.kind,
          account: sav.account,
          annualPercent: sav.annualPercent,
          minimumNpr: sav.minimumNpr,
          belowMinimumFeeNpr: sav.belowMinimumFeeNpr ?? null,
          source: sav.source,
          checkedOn: savingsChecked,
          edition: savingsEdition,
        },
      ];
    });

    return (
      <ParkMoneyView
        locale={locale}
        term={term}
        payout={payout}
        releaseKind={releaseKind}
        releaseRevoked={releaseRevoked}
        unavailable={unavailable}
        verifiedRows={verifiedRows}
        leaderIds={leaderIds}
        observed={best.observed ?? []}
        notices={notices}
        directoryBanks={directoryBanks}
        savingsItems={savingsItems}
        today={status.dataAsOf.clock}
      />
    );
  }

  // Dollar Cards ("Pay in dollars")
  const fee =
    parsedChoice?.product === "dollar-cards"
      ? parsedChoice.fee
      : str("fee") === "app"
        ? "app"
        : str("fee") === "branch"
          ? "branch"
          : "issuance";
  const form =
    parsedChoice?.product === "dollar-cards"
      ? parsedChoice.form
      : str("form") === "physical"
        ? "physical"
        : "virtual";

  const cform = str("cform") === "physical" ? "physical" : "virtual";
  const cchannel = str("cchannel") === "branch" ? "branch" : "app";
  const creloadsRaw = str("creloads") ?? "4";
  const cpaymentsRaw = str("cpayments") ?? "12";
  const cavgRaw = str("cavg") ?? "15";
  const creloadsNum = Number(digits(creloadsRaw).trim());
  const cpaymentsNum = Number(digits(cpaymentsRaw).trim());
  const cavgNum = Number(digits(cavgRaw).trim());
  const validCardScenario =
    /^\d{1,3}$/.test(digits(creloadsRaw).trim()) &&
    creloadsNum <= 120 &&
    /^\d{1,3}$/.test(digits(cpaymentsRaw).trim()) &&
    cpaymentsNum <= 500 &&
    /^\d+(?:\.\d{1,2})?$/.test(digits(cavgRaw).trim()) &&
    cavgNum >= 0 &&
    cavgNum <= 500;

  const [best, cardData, listedBanks, status] = await Promise.all([
    callMcpTool<FindBestOutput>("money_find_best", {
      product: "dollar-cards",
      fee,
      form,
    }),
    callMcpTool<CompareCardsOutput>("money_compare_dollar_cards", {
      form: cform,
      channel: cchannel,
      reloads: validCardScenario ? creloadsNum : 4,
      payments: validCardScenario ? cpaymentsNum : 12,
      avgUsd: validCardScenario ? cavgNum : 15,
    }),
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    callMcpTool<McpStatusOutput>("money_get_status"),
  ]);

  const cardRows = cardData.rows.filter((row) => row.state === "decoded");
  const bankNames = Object.fromEntries(
    listedBanks.banks.map((b) => [b.id, b.name]),
  );

  return (
    <DollarCardsView
      locale={locale}
      initialFee={fee}
      initialForm={form}
      releaseKind={best.release.kind}
      verifiedRows={best.editorial.rows}
      leaderIds={best.editorial.leaders.map((l) => l.offer.id)}
      cardRows={cardRows}
      scenarioQuery={{
        cform: str("cform"),
        cchannel: str("cchannel"),
        creloads: str("creloads"),
        cpayments: str("cpayments"),
        cavg: str("cavg"),
        valid: validCardScenario,
      }}
      scenarioResults={cardData.scenarioResults ?? []}
      bankNames={bankNames}
      today={status.dataAsOf.clock}
    />
  );
}
