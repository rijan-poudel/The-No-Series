import { notFound } from "next/navigation";
import type { MetadataRoute } from "next";
import { banks } from "../src/data/banks";
import { catalogVersion } from "../src/data/catalog-version";
import { indexingEnabled, siteOrigin } from "../src/ui/page-metadata";

const guides = [
  "",
  "/fixed-deposits",
  "/dollar-cards",
  "/mobile-banking",
  "/savings",
  "/compare",
  "/coverage",
  "/methodology",
  "/branches",
  "/resolve",
  "/agents",
];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexingEnabled || !siteOrigin) notFound();
  const routes = [
    ...guides.map((guide) => "/money" + guide),
    ...banks.map((bank) => "/money/banks/" + bank.id),
  ];
  const lastModified = new Date(catalogVersion + "T00:00:00Z");
  return routes.map((route) => ({
    url: `${siteOrigin}${route}`,
    lastModified,
  }));
}
