import { notFound } from "next/navigation";
import { callMcpTool } from "../../../src/mcp/client";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { MoneyHome } from "../../../src/ui/home";
import { isLocale } from "../../../src/ui/copy";
import type {
  McpListBanksOutput,
  McpStatusOutput,
} from "../../../src/ui/mcp-types";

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
  const [status, listed] = await Promise.all([
    callMcpTool<McpStatusOutput>("money_get_status"),
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
  ]);
  return <MoneyHome locale={locale} status={status} banks={listed.banks} />;
}
