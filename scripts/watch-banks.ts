import {
  mkdir,
  mkdtemp,
  readFile,
  writeFile,
  rm,
  appendFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { bankPublishers } from "../src/data/bank-publishers.ts";
import { savingsReadings } from "../src/data/savings.ts";
import { bankCardSources } from "../src/data/bank-card-sources.ts";
import {
  tariffCatalog,
  supplementalTariffs,
} from "../src/data/tariff-catalog.ts";
import { readTariffPdf } from "../src/editorial/tariff-pdf.ts";
import {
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
async function capture(start: string, origins: ReadonlySet<string>) {
  const signal = AbortSignal.timeout(15000);
  let url = start;
  const redirects: string[] = [];
  const request = () =>
    fetch(url, {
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
  if (!response.ok || !response.body) throw Error();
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
  if (bytes.subarray(0, 5).toString() === "%PDF-") {
    const dir = await mkdtemp(join(tmpdir(), "watch-"));
    try {
      const path = join(dir, "source.pdf");
      await writeFile(path, bytes);
      const text = await readTariffPdf(path, (t) => t);
      return {
        redirects,
        bytes,
        terms: rows(text ?? "", false),
        documents: [],
      };
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
  if (!response.headers.get("content-type")?.includes("text/html"))
    throw Error();
  const html = bytes.toString();
  return {
    redirects,
    bytes,
    terms: rows(html, true),
    documents: links(url, html, origins),
  };
}
async function scan(bank: string, seed: string) {
  const savings = savingsReadings[bank as keyof typeof savingsReadings];
  const seeds = [
    seed,
    tariffCatalog[bank],
    supplementalTariffs[bank as keyof typeof supplementalTariffs],
    savings?.source,
    savings?.minimumSource,
    bankCardSources[bank as keyof typeof bankCardSources]?.[1],
    new URL("/", seed).href,
  ].filter((url): url is string => !!url);
  const { origins, pending, enqueue } = itinerary(seeds);
  for (let index = 0; index < Math.min(14, pending.length); index++) {
    const { url, trail } = pending[index];
    if (index) await pause(1000);
    const key = bank + " " + url;
    const previous = state[key];
    try {
      const { bytes, terms, documents, redirects } = await capture(
        url,
        origins,
      );
      enqueue(documents, [...trail, url]);
      const { next, ...delta } = compare(previous, bytes, terms, at);
      if (next) state[key] = next;
      const report = {
        bank,
        url,
        trail,
        previousAt: previous?.at,
        previousHash: previous?.hash,
        ...delta,
        redirects,
        documents,
        terms,
      };
      results.push(report);
    } catch {
      const failure = {
        bank,
        url,
        status: "unavailable",
        trail,
        previousAt: previous?.at,
      };
      results.push(failure);
    }
  }
}
const pending = Object.entries(bankPublishers);
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (pending.length) {
      const [bank, { url }] = pending.shift()!;
      await scan(bank, url);
    }
  }),
);
await writeFile(file, JSON.stringify(state));
await writeFile(
  directory + "/report.json",
  JSON.stringify({ at, results }, null, 2),
);
const summary = [
  "## Bank document watch",
  at,
  "Review only. No prices published.",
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
if (results.every((r) => ["unavailable", "unreadable"].includes(r.status)))
  process.exitCode = 1;
