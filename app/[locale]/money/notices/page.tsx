import { notFound, redirect } from "next/navigation";
import { depositTerms } from "../../../../src/domain/picks";
import { isLocale, moneyPath } from "../../../../src/ui/copy";

export const dynamic = "force-dynamic";

export default async function NoticesRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ term?: string | string[] }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const term = depositTerms.find((value) => String(value) === query.term) ?? 12;
  redirect(`${moneyPath(locale)}/fixed-deposits?term=${term}&payout=maturity`);
}
