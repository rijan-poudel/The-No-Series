import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import {
  productSchema,
  digits,
  type Release,
} from "../../../../src/domain/model";
import { editorialPicks, readPriority } from "../../../../src/domain/picks";
import type { CardScenarioResult } from "../../../../src/domain/card-scenario";
import type {
  McpListBanksOutput,
  McpLiveNoticesOutput,
} from "../../../../src/ui/mcp-types";
import {
  CategoryGuide,
  type CardCompareRow,
  type ObservedFdRow,
} from "../../../../src/ui/guide";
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
  observed?: ObservedFdRow[];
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
  const choice = readPriority(parsed.data, query);

  const str = (key: string) =>
    typeof query[key] === "string" ? query[key] : undefined;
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

  const [best, cardData, listedBanks] = await Promise.all([
    choice
      ? callMcpTool<FindBestOutput>("money_find_best", {
          ...choice,
          includeObserved: true,
        })
      : parsed.data === "fixed-deposits"
        ? callMcpTool<FindBestOutput>("money_find_best", {
            product: "fixed-deposits",
            term: 12,
            payout: "maturity",
            includeObserved: true,
          })
        : Promise.resolve(null),
    parsed.data === "dollar-cards"
      ? callMcpTool<CompareCardsOutput>("money_compare_dollar_cards", {
          form: cform,
          channel: cchannel,
          reloads: validCardScenario ? creloadsNum : 4,
          payments: validCardScenario ? cpaymentsNum : 12,
          avgUsd: validCardScenario ? cavgNum : 15,
        })
      : Promise.resolve(null),
    parsed.data === "dollar-cards"
      ? callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 })
      : Promise.resolve(null),
  ]);

  const releaseKind = best?.release.kind ?? "public";
  const releaseRevoked = best?.release.revoked ?? false;
  const unavailable = best?.release.unavailable ?? false;
  const results = choice && best ? best.editorial : null;

  const liveNoticeRes =
    choice?.product === "fixed-deposits" &&
    releaseKind === "public" &&
    !releaseRevoked &&
    !results?.rows.length
      ? await callMcpTool<McpLiveNoticesOutput>("money_get_live_notices", {
          term: choice.term,
        })
      : null;

  const notices = liveNoticeRes
    ? liveNoticeRes.notices
        .filter(
          (row): row is { bank: string; effective: string; rate: string } =>
            Boolean(row.rate),
        )
        .map(({ bank, effective, rate }) => ({ bank, effective, rate }))
    : null;

  const cardRows = cardData
    ? cardData.rows.filter((row) => row.state === "decoded")
    : undefined;

  const bankNames = Object.fromEntries(
    (listedBanks?.banks ?? []).map((b) => [b.id, b.name]),
  );

  return (
    <CategoryGuide
      locale={locale}
      product={parsed.data}
      choice={choice}
      results={results}
      notices={notices}
      noticeBanks={liveNoticeRes?.banks}
      observed={best?.observed}
      cardRows={cardRows}
      scenarioQuery={{
        cform: str("cform"),
        cchannel: str("cchannel"),
        creloads: str("creloads"),
        cpayments: str("cpayments"),
        cavg: str("cavg"),
      }}
      scenarioResults={cardData?.scenarioResults}
      bankNames={bankNames}
      releaseKind={releaseKind}
      releaseRevoked={releaseRevoked}
      unavailable={unavailable}
    />
  );
}
