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

// Signed NMB download tokens are used for this fetch only. Never persist them.
export function links(
  seed: string,
  html: string,
  origins: ReadonlySet<string> = new Set([new URL(seed).origin]),
  ephemeral = new Map<string, string>(),
) {
  const found = new Map<string, number>();
  const topic =
    /interest|deposit.rate|tariff|tarrif|(?:^|[^a-z])stc|charge|fees?\b|terms.and.conditions|ब्याज|शुल्क|सर्त|शर्त/i;
  const listing = topic.test(new URL(seed).pathname);
  const body = clean(html);
  function add(raw: string, label: string) {
    try {
      const candidate = new URL(raw.replace(/&amp;/gi, "&"), seed);
      if (
        candidate.origin === "https://media.nmb.com.np" &&
        origins.has(candidate.origin) &&
        !candidate.username &&
        !candidate.password &&
        /^\/nmbcms\/downloads\/[a-zA-Z0-9_-]+\.pdf$/i.test(
          candidate.pathname,
        ) &&
        candidate.searchParams.has("X-Amz-Signature") &&
        candidate.href.length < 4000
      ) {
        candidate.hash = "";
        const signed = candidate.href;
        candidate.search = "";
        ephemeral.set(candidate.href, signed);
      }
      const url = destination(candidate.href, seed, origins);
      if (!url || url.href === seed) return;
      const path = decodeURIComponent(url.pathname);
      const title = path + " " + label.replace(/<[^>]*>/g, " ");
      if (
        /dormant|non.operative|privacy|prospectus|correspondent.bank|calendar|nostro.account|account.opening|csr.report|annual.report|application.form|logo|calculator|feedback/i.test(
          title,
        )
      )
        return;
      const file = /\.(pdf|png|jpe?g)(?:$|\/)/i.test(path);
      const relevant = topic.test(title);
      if (
        !relevant &&
        !(
          file &&
          listing &&
          (/\.pdf/i.test(path) || /notice|rate|download/i.test(title))
        ) &&
        !/downloads?|notices?|service.cost|dollar.card|mobile.banking|नोटिस|सूचना/i.test(
          title,
        )
      )
        return;
      const score =
        Number(file) * 4 + Number(relevant) * 2 + Number(/\.pdf/i.test(path));
      found.set(url.href, Math.max(found.get(url.href) ?? 0, score));
    } catch {
      return;
    }
  }
  // Public XML sitemaps often retain the replacement route after a page moves.
  if (/<urlset\b/i.test(body)) {
    for (const [, href] of body.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi))
      add(href, "");
  }
  for (const [, href, label] of body.matchAll(
    /<a\s[^>]*?\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
  ))
    add(href, label);
  for (const [tag, href] of body.matchAll(
    /<(?:iframe|embed|object|img)\b[^>]*?\b(?:src|data-src|data)\s*=\s*["']([^"']+)["'][^>]*>/gi,
  )) {
    if (!/\.(?:pdf|png|jpe?g)(?:[?#]|$)/i.test(href)) continue;
    add(href, tag.match(/(?:title|alt)=["']([^"']+)/i)?.[1] ?? "");
  }
  return [...found]
    .sort((a, b) => b[1] - a[1])
    .map(([url]) => url)
    .slice(0, 60);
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
    if (/x-amz-(signature|credential|security-token)/i.test(line)) continue;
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
  partial = false,
) {
  const hash = createHash("sha256").update(bytes).digest("hex");
  const before = previous?.terms ?? {};
  const added = Object.keys(terms).filter(
    (line) => !Object.hasOwn(before, line),
  );
  const removed = Object.keys(before).filter(
    (line) => !Object.hasOwn(terms, line),
  );
  if (partial || !Object.keys(terms).length)
    return {
      status: partial ? "partial" : "unreadable",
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

export function coverageGaps(
  results: {
    bank: string;
    status: string;
    terms?: Snapshot["terms"];
  }[],
) {
  const covered = new Set<string>();
  for (const result of results) {
    if (
      ["partial", "unavailable", "unreadable", "index"].includes(result.status)
    )
      continue;
    if (
      Object.entries(result.terms ?? {}).some(
        ([line, tags]) =>
          /\p{N}/u.test(line) && /rate|fee|recurring|threshold/.test(tags),
      )
    )
      covered.add(result.bank);
  }
  return [...new Set(results.map((r) => r.bank))].filter(
    (bank) => !covered.has(bank),
  );
}
