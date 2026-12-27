import { permanentRedirect } from "next/navigation";

export default async function EnCatchAll({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const segments = (await params).path;
  const trimmed = segments[0] === "money" ? segments.slice(1) : segments;
  permanentRedirect(trimmed.length ? "/money/" + trimmed.join("/") : "/money");
}
