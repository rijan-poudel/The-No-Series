import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readTariffPdf } from "./tariff-pdf.ts";
import { compare, type Snapshot } from "./watch.ts";

const origin = "https://www.nrb.org.np";
const names: Record<string, RegExp> = {
  machhapuchchhre: /mach+apuc+h+re\s+bank/i,
  siddhartha: /siddhartha\s+bank/i,
  nmb: /\bNMB\s+bank/i,
  garima: /garima\s+bikas\s+bank/i,
};
export function reportLink(html: string, development: boolean) {
  for (const [, href] of html.matchAll(/href=["']([^"']+)["']/gi)) {
    const path = href.replace(/^https:\/\/www\.nrb\.org\.np/, "");
    if (
      (development
        ? /^\/fisd\/[\w-]*development-banks?\/$/i
        : /^\/bsd\/[\w-]*mid-[\w-]*\d{4}\/$/i
      ).test(path)
    )
      return origin + path;
  }
}
export function indicatorRow(text: string, bank: string) {
  if (
    !/\bbase\b/i.test(text) ||
    !/\brate\b/i.test(text) ||
    !/spread/i.test(text)
  )
    return;
  const candidates = text
    .split("\n")
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter(
      (line) =>
        names[bank]?.test(line) && (line.match(/\d+\.\d+/g)?.length ?? 0) >= 5,
    );
  if (candidates.length === 1) return candidates[0];
}
async function download(
  url: string,
  depth = 0,
): Promise<{ url: string; bytes: Buffer }> {
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  if (response.status >= 300 && response.status < 400 && depth < 3) {
    await response.body?.cancel();
    const next = new URL(response.headers.get("location") ?? "", url);
    if (
      next.origin !== origin ||
      next.username ||
      next.password ||
      next.search ||
      !next.pathname.startsWith("/contents/uploads/")
    )
      throw Error();
    return download(next.href, depth + 1);
  }
  if (!response.ok || !response.body) throw Error();
  const parts: Uint8Array[] = [];
  let size = 0;
  const reader = response.body.getReader();
  while (true) {
    const { value: part, done } = await reader.read();
    if (done) break;
    size += part.length;
    if (size > 12 * 1024 * 1024) {
      await reader.cancel();
      throw Error();
    }
    parts.push(part);
  }
  return { url, bytes: Buffer.concat(parts) };
}
export async function indicators(
  gaps: string[],
  state: Record<string, Snapshot>,
  at: string,
) {
  const records = [];
  for (const dev of [false, true]) {
    const banks = gaps.filter(
      (bank) => Object.hasOwn(names, bank) && (bank === "garima") === dev,
    );
    if (!banks.length) continue;
    const index =
      origin +
      "/category/" +
      (dev
        ? "key-financial-highlights/?department=fisd"
        : "key-financial-indicators/?department=bsd");
    const directory = await mkdtemp(join(tmpdir(), "nrb-"));
    let stage = "index";
    try {
      const listing = await download(index);
      const report = reportLink(listing.bytes.toString(), dev);
      if (!report) throw Error();
      stage = "pdf";
      const { url, bytes } = await download(report);
      if (bytes.subarray(0, 5).toString() !== "%PDF-") throw Error();
      const file = join(directory, "report.pdf");
      await writeFile(file, bytes);
      stage = "table";
      const text = await readTariffPdf(file, (t) => t);
      if (!text) throw Error();
      for (const bank of banks) {
        const row = indicatorRow(text, bank);
        const key = "nrb " + bank;
        const { next, ...delta } = compare(
          state[key],
          bytes,
          row ? { [row]: "regulatory indicators" } : {},
          at,
        );
        if (next) state[key] = next;
        records.push({ bank, index, report, url, row, ...delta });
      }
    } catch {
      for (const bank of banks)
        records.push({ bank, index, status: "unavailable", stage });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  }
  return records;
}
