import type { NormalizedFee } from "../../../src/data/market";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../src/mcp/client";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { MoneyHome } from "../../../src/ui/home";
import { isLocale } from "../../../src/ui/copy";
import type { McpListBanksOutput } from "../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata(locale, "homeTitle", "homeIntro");
}

export default async function Money({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [listed, events] = await Promise.all([
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    callMcpTool<{ fees: NormalizedFee[] }>("money_list_fees", { limit: 500 }),
  ]);
  return <MoneyHome locale={locale} banks={listed.banks} fees={events.fees} />;
}
