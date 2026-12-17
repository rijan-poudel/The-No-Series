import Link from "next/link";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import { BankDirectory } from "../../../../src/ui/bank-directory";
import { Editorial } from "../../../../src/ui/editorial";
import { isLocale, moneyPath, t } from "../../../../src/ui/copy";
import type { McpListBanksOutput } from "../../../../src/ui/mcp-types";
import { pageMetadata } from "../../../../src/ui/page-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata(locale, "chooseBank", "searchHint");
}

export default async function BanksPage({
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
  const listed = await callMcpTool<McpListBanksOutput>("money_list_banks", {
    limit: 100,
  });

  return (
    <Editorial
      locale={locale}
      title={t(locale, "chooseBank")}
      eyebrow={t(locale, "all37BanksLabel")}
      lede={t(locale, "directoryIntro")}
      actions={
        <Link className="trust-link" href={moneyPath(locale) + "/branches"}>
          {t(locale, "branchFinder")} →
        </Link>
      }
    >
      <BankDirectory
        locale={locale}
        banks={listed.banks}
        initialQuery={query}
      />
      <p className="registry-credit">
        <a href={listed.registrySource}>{t(locale, "registry")}</a> ·{" "}
        {t(locale, "registryEdition")}
      </p>
    </Editorial>
  );
}
