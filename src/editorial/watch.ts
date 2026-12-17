import { createHash } from "node:crypto";

const topics = {
  exception:
    /waiv|exempt|unless|subject to|excluding|penalt|premature|early withdrawal|non.refund|dormant|छुट|जरिवाना|सर्त|शर्त|अगावै/i,
  threshold: /minimum|maximum|up to|above|below|limit|न्यूनतम|अधिकतम|सीमा/i,
  recurring: /renew|annual fee|per year|monthly charge|नवीकरण|वार्षिक शुल्क/i,
  fee: /fee|tariff|charge|commission|reset|reload|issuance|शुल्क|दस्तुर/i,
  rate: /interest|deposit|saving|%|ब्याज|ब्याजदर|बचत|मुद्दती/i,
  date: /effective|applicable from|लागू|लागु/i,
};
function clean(html: string) {
  return html.replace(
    /<!--[\s\S]*?-->|<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,
    " ",
  );
}
export function links(seed: string, html: string) {
  const found = new Map<string, number>();
  for (const [, href, label] of clean(html).matchAll(
    /<a\s[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
  )) {
    try {
      const url = new URL(href, seed);
      if (
        url.origin !== new URL(seed).origin ||
        url.username ||
        url.password ||
        url.search ||
        url.href.length > 500
      )
        continue;
      url.hash = "";
      const title =
        decodeURIComponent(url.pathname) + " " + label.replace(/<[^>]*>/g, " ");
      if (
        !/interest|deposit.rate|tariff|\bstc\b|charge|fee|terms.and.conditions|ब्याज|शुल्क|सर्त|शर्त/i.test(
          title,
        )
      )
        continue;
      if (url.href !== seed)
        found.set(url.href, Number(/\.pdf$/i.test(url.pathname)));
    } catch {
      continue;
    }
  }
  return [...found].sort((a, b) => b[1] - a[1]).map(([url]) => url);
}
export function rows(text: string, html: boolean) {
  const body = html
    ? clean(text)
        .replace(/<\/?(?:tr|p|div|li|br|h[1-6])\b[^>]*>/gi, "\n")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;|&#160;/gi, " ")
        .replace(/&amp;/g, "&")
    : text;
  const matches = new Map<string, string>();
  for (const raw of body.split(/[\r\n\f]+/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    const tags = Object.entries(topics)
      .filter(([, pattern]) => pattern.test(line))
      .map(([tag]) => tag);
    if (tags.length && line.length <= 600) matches.set(line, tags.join(","));
  }
  return Object.fromEntries(matches);
}
export type Snapshot = {
  at: string;
  hash: string;
  terms: Record<string, string>;
};
export function compare(
  previous: Snapshot | undefined,
  bytes: Buffer,
  terms: Snapshot["terms"],
  at: string,
) {
  const hash = createHash("sha256").update(bytes).digest("hex");
  const before = previous?.terms ?? {};
  const added = Object.keys(terms).filter(
    (line) => !Object.hasOwn(before, line),
  );
  const removed = Object.keys(before).filter(
    (line) => !Object.hasOwn(terms, line),
  );
  if (!Object.keys(terms).length)
    return {
      status: "unreadable",
      hash,
      added: [],
      removed: [],
      next: previous,
    };
  return {
    status: !previous
      ? "new"
      : added.length || removed.length
        ? "terms-changed"
        : hash !== previous.hash
          ? "document-changed"
          : "unchanged",
    hash,
    added,
    removed,
    next: { at, hash, terms },
  };
}
