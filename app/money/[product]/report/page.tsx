import { pageMetadata } from "../../../../src/ui/page-metadata";
import { notFound } from "next/navigation";
import { productSchema } from "../../../../src/domain/model";
import { productPath, t } from "../../../../src/ui/copy";
import { Editorial } from "../../../../src/ui/editorial";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ product: string }>;
}) {
  const { product } = await params;
  const parsed = productSchema.safeParse(product);
  if (!parsed.success) notFound();
  return pageMetadata({
    path: "/money/" + parsed.data + "/report",
    title: "report",
    description: "reportBody",
    subject: t(
      parsed.data === "fixed-deposits" ? "fixed" : "dollarCardFees",
    ),
  });
}

export default async function ReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ product: string }>;
  searchParams: Promise<{ offer?: string | string[] }>;
}) {
  const { product } = await params;
  const parsed = productSchema.safeParse(product);
  if (!parsed.success) notFound();
  const { offer } = await searchParams;
  const reference =
    typeof offer === "string" && /^[a-z\d-]{1,80}$/.test(offer)
      ? offer
      : undefined;
  return (
    <Editorial
      title={t("report")}
      back={productPath(parsed.data)}
    >
      {reference && <div className="editorial-meta">{reference}</div>}
      <section>
        <h2>{t("reportStatus")}</h2>
        <p>{t("reportBody")}</p>
      </section>
    </Editorial>
  );
}
