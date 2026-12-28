import { permanentRedirect } from "next/navigation";
import { appendSearchParams } from "../../../src/ui/redirect-query";

export default async function NeCatchAll({
  params,
  searchParams,
}: {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [resolvedParams, query] = await Promise.all([params, searchParams]);
  const segments = resolvedParams.path;
  const trimmed = segments[0] === "money" ? segments.slice(1) : segments;
  const target = trimmed.length ? "/money/" + trimmed.join("/") : "/money";
  permanentRedirect(appendSearchParams(target, query));
}
