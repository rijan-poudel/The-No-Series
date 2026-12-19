import { permanentRedirect } from "next/navigation";

export default async function NeCatchAll({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const path = (await params).path.join("/");
  permanentRedirect("/money/" + path);
}
