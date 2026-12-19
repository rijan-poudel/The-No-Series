import { redirect } from "next/navigation";
import { appendSearchParams } from "../../../../src/ui/redirect-query";

export const dynamic = "force-dynamic";

export default async function BanksCompareRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  redirect(appendSearchParams("/money/compare", query));
}
