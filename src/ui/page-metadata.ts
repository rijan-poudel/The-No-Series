import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { t, type Label } from "./copy";

export const siteName = "The No Series";

/**
 * Search indexing is a launch decision. The unseeded build and previews stay
 * out of search results; set MONEY_INDEXING=1 on the approved deployment to
 * index it. The robots meta tag, robots.txt and the sitemap all read this.
 */
export const indexingEnabled = process.env.MONEY_INDEXING === "1";

/** The public origin of the deployed site, such as https://example.com. */
export const siteOrigin = (process.env.MONEY_SITE_ORIGIN ?? "").replace(
  /\/+$/,
  "",
);

export const robotsPolicy: NonNullable<Metadata["robots"]> = indexingEnabled
  ? { index: true, follow: true }
  : { index: false, follow: true };

export function siteUrl(path: string): string | undefined {
  return siteOrigin ? `${siteOrigin}${path}` : undefined;
}

export function languageAlternates(path: string) {
  return path;
}

/**
 * Title and description for a page. With `path`, the locale-less route such as
 * "/money/methodology", it also declares the canonical URL, the same page in
 * each language and the sharing card.
 */
export function pageMetadata(
  {
    path,
    title,
    description,
    subject,
  }: {
    path?: string;
    title: Label;
    description: Label;
    subject?: string;
  },
): Metadata {
  const fullTitle = [subject, t(title), siteName]
    .filter(Boolean)
    .join(" | ");
  const fullDescription = [subject, t(description)]
    .filter(Boolean)
    .join(" · ");
  if (!path) return { title: fullTitle, description: fullDescription };
  const canonical = languageAlternates(path);
  return {
    title: fullTitle,
    description: fullDescription,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName,
      url: canonical,
      title: fullTitle,
      description: fullDescription,
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: fullDescription,
    },
  };
}
