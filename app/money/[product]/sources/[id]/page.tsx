import { cache } from "react";
import { pageMetadata } from "../../../../../src/ui/page-metadata";
import { notFound } from "next/navigation";

import { callMcpTool } from "../../../../../src/mcp/client";
import { priorityQuery, readPriority } from "../../../../../src/domain/picks";
import {
  productSchema,
  type Citation,
  type Product,
  type Release,
} from "../../../../../src/domain/model";
import { t } from "../../../../../src/ui/copy";
import {
  EditorialHeader,
  StitchCard,
  StitchDemoBanner,
  StitchKvList,
  StitchLinkAction,
  StitchPage,
} from "../../../../../src/ui/stitch-primitives";

export const dynamic = "force-dynamic";

type SourceParams = { product: string; id: string };

type ReviewedSourceOutput = {
  reviewedSource: {
    release: { kind: Release["kind"]; revoked: boolean };
    references: { offer: unknown; reason?: string }[];
    citation: Citation;
    source: Release["sources"][number];
    product: Product;
  };
};

const reviewedSource = cache(async (product: string, id: string) => {
  const parsed = productSchema.safeParse(product);
  if (!parsed.success) notFound();
  try {
    const res = await callMcpTool<ReviewedSourceOutput>("money_get_sources", {
      product: parsed.data,
      citationId: id,
    });
    return res.reviewedSource;
  } catch {
    notFound();
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<SourceParams>;
}) {
  const { product, id } = await params;
  const { citation } = await reviewedSource(product, id);
  return pageMetadata({
    path: "/money/" + product + "/sources/" + id,
    title: "viewEvidence",
    description: "sourceDescription",
    subject: citation.title,
  });
}

export default async function SourcePage({
  params,
  searchParams,
}: {
  params: Promise<SourceParams>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { product, id } = await params;
  const {
    release,
    references,
    citation,
    source,
    product: category,
  } = await reviewedSource(product, id);
  const priority = readPriority(category, await searchParams);
  const query = priority ? priorityQuery(priority) : "";
  return (
    <StitchPage
      backHref={"/money/" + category + query}
      narrow
      demoBanner={release.kind === "demo" ? <StitchDemoBanner /> : undefined}
    >
      <EditorialHeader title={citation.title} meta={source.publisher} />

      {references.every(({ reason }) => reason !== undefined) && (
        <div className="st-notice-banner" role="status">
          {t("referenceOnly")}
        </div>
      )}

      <StitchCard title="Evidence record">
        <StitchKvList
          items={[
            { key: "publisher", label: t("publisher"), value: source.publisher },
            { key: "locator", label: t("locator"), value: citation.locator },
            {
              key: "effective",
              label: t("effective"),
              value: (
                <time dateTime={citation.effective}>{citation.effective}</time>
              ),
            },
            {
              key: "verified",
              label: t("verified"),
              value: (
                <time dateTime={citation.verified}>{citation.verified}</time>
              ),
            },
          ]}
        />
        <blockquote
          style={{
            margin: 0,
            padding: "12px 16px",
            borderRadius: 8,
            background: "var(--surface-low)",
            fontSize: 14,
            lineHeight: "21px",
            color: "var(--ink-primary)",
          }}
        >
          {citation.excerpt}
        </blockquote>
        {source.url?.startsWith("https://") && (
          <div>
            <StitchLinkAction
              href={source.url}
              variant="primary"
              size="sm"
              external
            >
              {t("officialSource")}
            </StitchLinkAction>
          </div>
        )}
      </StitchCard>
    </StitchPage>
  );
}
