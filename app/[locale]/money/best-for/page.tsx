import { notFound, redirect } from "next/navigation";
import { isLocale, moneyPath } from "../../../../src/ui/copy";

export const dynamic = "force-dynamic";

export default async function BestForRedirect({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  redirect(moneyPath(locale) + "/fixed-deposits?term=12&payout=maturity");
}
