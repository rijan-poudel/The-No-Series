import type { MetadataRoute } from "next";
import { indexingEnabled, siteOrigin } from "../src/ui/page-metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    // Crawling stays allowed while indexing is off: pages carry a noindex meta
    // tag until launch, and a crawler has to be able to read it.
    rules: [{ userAgent: "*", allow: "/" }],
    ...(indexingEnabled && siteOrigin
      ? { sitemap: siteOrigin + "/sitemap.xml" }
      : {}),
  };
}
