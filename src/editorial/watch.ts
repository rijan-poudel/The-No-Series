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
export function destination(
  href: string,
  seed: string,
  origins: ReadonlySet<string>,
) {
  try {
    const url = new URL(href.replace(/&amp;/gi, "&"), seed);
    if (
      url.protocol !== "https:" ||
      !origins.has(url.origin) ||
      url.username ||
      url.password ||
      url.href.length > 500
    )
      return;
    for (const [key, value] of url.searchParams) {
      if (
        !/^(id|fileId|documentId|t|year|month|page)$/i.test(key) ||
        !/^\d{1,16}$/.test(value)
      )
        return;
    }
    url.hash = "";
    return url;
  } catch {
    return;
  }
}

export function links(
  seed: string,
  html: string,
  origins: ReadonlySet<string> = new Set([new URL(seed).origin]),
) {
  const found = new Map<string, number>();
  for (const [, href, label] of clean(html).matchAll(
    /<a\s[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
  )) {
    try {
      const url = destination(href, seed, origins);
      if (!url) continue;
      const title =
        decodeURIComponent(url.pathname) + " " + label.replace(/<[^>]*>/g, " ");
      if (
        !/interest|deposit.rate|tariff|downloads?|notices?|service.cost|dollar.card|mobile.banking|नोटिस|सूचना|\bstc\b|charge|fee|terms.and.conditions|ब्याज|शुल्क|सर्त|शर्त/i.test(
          title,
        )
      )
        continue;
      if (url.href !== seed)
        found.set(
          url.href,
          Number(/\.pdf/i.test(url.pathname)) * 2 +
            Number(/interest|tariff|charge|fee|ब्याज|शुल्क/i.test(title)),
        );
    } catch {
      continue;
    }
  }
  return [...found].sort((a, b) => b[1] - a[1]).map(([url]) => url);
}
export type Visit = { url: string; trail: string[] };
export function itinerary(seeds: string[]) {
  const origins = new Set(seeds.map((seed) => new URL(seed).origin));
  const pending: Visit[] = [];
  const known = new Set<string>();
  function enqueue(candidates: string[], trail: string[]) {
    if (trail.length > 3) return;
    let added = 0;
    for (const href of candidates) {
      const url = destination(href, trail.at(-1) ?? href, origins)?.href;
      if (!url || known.has(url)) continue;
      known.add(url);
      pending.push({ url, trail });
      if (trail.length && ++added === 3) break;
    }
  }
  enqueue(seeds, []);
  return { origins, pending, enqueue };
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
