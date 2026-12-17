import { indicators } from "../src/editorial/regulator.ts";
import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";

import { setTimeout as pause } from "node:timers/promises";
import { bankPublishers } from "../src/data/bank-publishers.ts";
import { savingsReadings } from "../src/data/savings.ts";
import { bankCardSources } from "../src/data/bank-card-sources.ts";
import {
  tariffCatalog,
  supplementalTariffs,
} from "../src/data/tariff-catalog.ts";
import { fileKind, readDocument } from "../src/editorial/document-reader.ts";
import {
  renderPublisher,
  plans,
  closeBrowser,
} from "../src/editorial/publisher-pages.ts";
import {
  coverageGaps,
  destination,
  itinerary,
  compare,
  links,
  rows,
  type Snapshot,
} from "../src/editorial/watch.ts";

const at = new Date().toISOString();
const directory = "bank-watch";
await mkdir(directory, { recursive: true });
const file = directory + "/state.json";
const state: Record<string, Snapshot> = JSON.parse(
  await readFile(file, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "{}";
    throw error;
  }),
);
const results: { bank: string; url: string; status: string }[] = [];
async function capture(
  start: string,
  origins: ReadonlySet<string>,
  ephemeral: Map<string, string>,
  tabs?: string[],
) {
  if (tabs) {
    try {
      const page = await renderPublisher(start, origins, tabs);
      if (
        /requested URL was rejected|access denied|verify you are human/i.test(
          page.html,
        )
      )
        throw Error("blocked");
      const terms = rows(page.html, true);
      const documents = links(
        page.url,
        page.html + page.navigation,
        origins,
        ephemeral,
      );
      if (Object.keys(terms).length || documents.length)
        return {
          terms,
          documents,
          reader: "browser",
          bytes: Buffer.from(JSON.stringify({ terms, documents })),
          redirects: page.url === start ? [] : [page.url],
          partial: false,
        };
    } catch (error) {
      if (error instanceof Error && error.message === "blocked") throw error;
    }
  }

  const signal = AbortSignal.timeout(15000);
  let url = start;
  const redirects: string[] = [];
  const request = () =>
    fetch(ephemeral.get(url) ?? url, {
      redirect: "manual",
      signal,
      headers: { "User-Agent": "NoSeriesBankMonitor/1.0" },
    });
  let response = await request();
  while ([301, 302, 303, 307, 308].includes(response.status)) {
    await response.body?.cancel();
    const location = response.headers.get("location");
    const next = location && destination(location, url, origins);
    if (
      !next ||
      redirects.length >= 3 ||
      redirects.includes(next.href) ||
      next.href === start
    )
      throw Error();
    url = next.href;
    redirects.push(url);
    response = await request();
  }
  if (!response.ok || !response.body) throw Error("http-" + response.status);
  const parts: Uint8Array[] = [];
  let size = 0;
  const reader = response.body.getReader();
  while (true) {
    const { done, value: chunk } = await reader.read();
    if (done) break;
    size += chunk.length;
    if (size > 12 * 1024 * 1024) {
      await reader.cancel();
      throw Error();
    }
    parts.push(chunk);
  }
  const bytes = Buffer.concat(parts);
  const kind = fileKind(bytes);
  if (kind)
    return {
      redirects,
      bytes,
      ...(await readDocument(bytes, kind)),
      documents: [],
    };
  if (
    new URL(url).pathname === "/sitemap.xml" &&
    /<urlset\b/i.test(bytes.subarray(0, 2048).toString())
  ) {
    return {
      redirects,
      bytes,
      reader: "sitemap",
      partial: false,
      terms: {},
      documents: links(url, bytes.toString(), origins),
    };
  }
  if (!response.headers.get("content-type")?.includes("text/html"))
    throw Error();
  const html = bytes.toString();
  if (/<title>Request Rejected|requested URL was rejected/i.test(html))
    throw Error("blocked");
  return {
    redirects,
    bytes,
    reader: "html",
    partial: false,
    terms: rows(html, true),
    documents: links(url, html, origins, ephemeral),
  };
}
async function scan(bank: string, seed: string) {
  const savings = savingsReadings[bank as keyof typeof savingsReadings];
  const plan = plans[bank as keyof typeof plans];
  const ephemeral = new Map<string, string>();
  const seeds = [
    ...(plan?.pages ?? []),
    ...(plan
      ? [
          new URL("/", plan.pages[0]).href,
          new URL("/sitemap.xml", plan.pages[0]).href,
        ]
      : []),
    seed,
    tariffCatalog[bank],
    supplementalTariffs[bank as keyof typeof supplementalTariffs],
    savings?.source,
    savings?.minimumSource,
    bankCardSources[bank as keyof typeof bankCardSources]?.[1],
    new URL("/", seed).href,
  ].filter((url): url is string => !!url);
  const { origins, pending, enqueue } = itinerary(seeds);
  for (const host of plan?.hosts ?? []) origins.add("https://" + host);
  for (let index = 0; index < Math.min(14, pending.length); index++) {
    const { url, trail } = pending[index];
    if (index) await pause(1000);
    const key = bank + " " + url;
    const previous = state[key];
    try {
      const { bytes, terms, documents, redirects, ...meta } = await capture(
        url,
        origins,
        ephemeral,
        plan &&
          (new URL(url).pathname === "/" ||
            plan.pages.includes(url) ||
            (trail.length && !/\.(?:pdf|png|jpe?g)(?:$|[?/])/i.test(url)))
          ? (plan.tabs ?? [])
          : undefined,
      );
      enqueue(documents, [...trail, url]);
      const { next, ...delta } = compare(
        previous,
        bytes,
        terms,
        at,
        meta.partial,
      );
      if (next) state[key] = next;
      const report = {
        bank,
        url,
        trail,
        previousAt: previous?.at,
        previousHash: previous?.hash,
        ...delta,
        status: meta.reader === "sitemap" ? "index" : delta.status,
        ...meta,
        redirects,
        documents,
        terms,
      };
      results.push(report);
    } catch (error) {
      const reason =
        error instanceof Error && /^(blocked|http-\d{3})$/.test(error.message)
          ? error.message
          : error instanceof Error && error.name === "TimeoutError"
            ? "timeout"
            : "fetch-or-format";
      const failure = {
        bank,
        url,
        status: "unavailable",
        reason,
        trail,
        previousAt: previous?.at,
      };
      results.push(failure);
    }
  }
}
const selected = process.argv.slice(2);
const pending = Object.entries(bankPublishers).filter(
  ([id]) => !selected.length || selected.includes(id),
);
if (!pending.length) throw Error("No matching publisher");
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (pending.length) {
      const [bank, { url }] = pending.shift()!;
      await scan(bank, url);
    }
  }),
);
await closeBrowser();
const gaps = coverageGaps(results);
const regulatory = await indicators(gaps, state, at);
const backups = regulatory
  .filter((r) => "row" in r && r.row)
  .map((r) => r.bank);
const missing = gaps.filter((bank) => !backups.includes(bank));
await writeFile(file, JSON.stringify(state));
await writeFile(
  directory + "/report.json",
  JSON.stringify({ at, gaps, regulatory, missing, results }, null, 2),
);
const summary = [
  "## Bank document watch",
  at,
  "Review only. No prices published.",
  "No numeric fee, threshold or rate candidates in complete reads — " +
    (gaps.join(", ") || "none"),
  "NRB indicators only (no retail confirmation) — " +
    (backups.join(", ") || "none"),
  "No usable source — " + (missing.join(", ") || "none"),
  ...Object.entries(Object.groupBy(results, (r) => r.status)).map(
    ([status, list]) =>
      "- " +
      status +
      " (" +
      list!.length +
      ") " +
      [...new Set(list!.map((r) => r.bank))].join(", "),
  ),
].join("\n");
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY)
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
if (
  results.every((r) =>
    ["unavailable", "unreadable", "partial", "index"].includes(r.status),
  )
)
  process.exitCode = 1;
