import { redirect } from "next/navigation";
import { depositTerms } from "../../../src/domain/picks";

export const dynamic = "force-dynamic";

export default async function NoticesRedirect({
  searchParams,
}: {
  searchParams: Promise<{ term?: string | string[] }>;
}) {
  const query = await searchParams;
  const term = depositTerms.find((value) => String(value) === query.term) ?? 12;
  redirect(`/money/fixed-deposits?term=${term}&payout=maturity`);
}
