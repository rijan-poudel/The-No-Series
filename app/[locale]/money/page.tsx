import { notFound } from "next/navigation";
import { callMcpTool } from "../../../src/mcp/client";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { MoneyHome } from "../../../src/ui/home";
import { isLocale } from "../../../src/ui/copy";
import type { McpStatusOutput } from "../../../src/ui/mcp-types";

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
  const status = await callMcpTool<McpStatusOutput>("money_get_status");
  const { summary } = status;
  return (
    <MoneyHome
      locale={locale}
      bankCount={summary.institutions.total}
      savingsCount={summary.coverage.savings}
      fdCount={summary.coverage.fixedDepositsObserved}
      cardCount={summary.coverage.dollarCards}
      mobileCount={summary.coverage.mobileBanking}
    />
  );
}
