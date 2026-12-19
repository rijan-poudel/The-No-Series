import { permanentRedirect } from "next/navigation";

export default async function EnCatchAll({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const path = (await params).path.join("/");
  permanentRedirect("/money/" + path);
}
