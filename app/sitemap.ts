import { notFound } from "next/navigation";
import type { MetadataRoute } from "next";
import { banks } from "../src/data/banks";
import { catalogVersion } from "../src/data/catalog-version";
import { indexingEnabled, siteOrigin } from "../src/ui/page-metadata";

// Reader-facing routes that exist in both languages. Routes that only redirect
// to one of these, and the local-only review walkthrough, are left out.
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
];

export default function sitemap(): MetadataRoute.Sitemap {
  // A sitemap needs absolute URLs, so it exists only once the site is allowed
  // to be indexed and its public origin is configured.
  if (!indexingEnabled || !siteOrigin) notFound();
  const routes = [
    ...guides.map((guide) => "/money" + guide),
    ...banks.map((bank) => "/money/banks/" + bank.id),
  ];
  // Every page changes only when the catalog is rechecked or a release ships.
  const lastModified = new Date(catalogVersion + "T00:00:00Z");
  return ["en", "ne"].flatMap((locale) =>
    routes.map((route) => ({
      url: `${siteOrigin}/${locale}${route}`,
      lastModified,
      alternates: {
        languages: {
          en: `${siteOrigin}/en${route}`,
          ne: `${siteOrigin}/ne${route}`,
        },
      },
    })),
  );
}
