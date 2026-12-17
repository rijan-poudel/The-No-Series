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
import { tariffCatalog } from "../src/data/tariff-catalog.ts";
import { readTariffPdf } from "../src/editorial/tariff-pdf.ts";
import { compare, links, rows, type Snapshot } from "../src/editorial/watch.ts";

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
async function capture(url: string) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: { "User-Agent": "NoSeriesBankMonitor/1.0" },
  });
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
      return { bytes, terms: rows(text ?? "", false), documents: [] };
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }
  if (!response.headers.get("content-type")?.includes("text/html"))
    throw Error();
  const html = bytes.toString();
  return { bytes, terms: rows(html, true), documents: links(url, html) };
}
async function scan(bank: string, seed: string) {
  const queue = [
    ...new Set(
      [seed, tariffCatalog[bank]].filter((url): url is string => !!url),
    ),
  ];
  const roots = queue.length;
  for (const [index, url] of queue.entries()) {
    if (index) await pause(1000);
    const key = bank + " " + url;
    const previous = state[key];
    try {
      const { bytes, terms, documents } = await capture(url);
      if (index < roots)
        queue.push(...documents.filter((d) => !queue.includes(d)).slice(0, 3));
      const { next, ...delta } = compare(previous, bytes, terms, at);
      if (next) state[key] = next;
      const report = {
        bank,
        url,
        previousAt: previous?.at,
        previousHash: previous?.hash,
        ...delta,
        documents,
        terms,
      };
      results.push(report);
    } catch {
      const failure = {
        bank,
        url,
        status: "unavailable",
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
