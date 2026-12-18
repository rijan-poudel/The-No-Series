import { notFound, redirect } from "next/navigation";
import { isLocale, moneyPath } from "../../../../src/ui/copy";
import { appendSearchParams } from "../../../../src/ui/redirect-query";

export const dynamic = "force-dynamic";

export default async function UsageCostRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  redirect(
    appendSearchParams(moneyPath(locale) + "/mobile-banking", query, {
      view: "everyday",
    }),
  );
}
