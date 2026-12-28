import { pageMetadata } from "../../../../src/ui/page-metadata";
import { notFound } from "next/navigation";
import { productSchema } from "../../../../src/domain/model";
import { productPath, t } from "../../../../src/ui/copy";
import {
  EditorialHeader,
  StitchCard,
  StitchPage,
} from "../../../../src/ui/stitch-primitives";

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
    subject: t(parsed.data === "fixed-deposits" ? "fixed" : "dollarCardFees"),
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
    <StitchPage backHref={productPath(parsed.data)} narrow>
      <EditorialHeader
        title={t("report")}
        meta={reference ? `Reference: ${reference}` : undefined}
      />
      <StitchCard title={t("reportStatus")}>
        <p className="st-card-lead">{t("reportBody")}</p>
      </StitchCard>
    </StitchPage>
  );
}
