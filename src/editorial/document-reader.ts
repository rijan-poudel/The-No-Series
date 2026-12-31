import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { normalizeDigits } from "./auto-extract.ts";
import { readTariffPdf } from "./tariff-pdf.ts";
import { rows } from "./watch.ts";

const run = promisify(execFile);
const maxOcrPages = 12;
export function needsOcr(text: string) {
  return text.replace(/[^\p{L}\p{N}]/gu, "").length < 45;
}
export function cleanRateLineCount(text: string) {
  return normalizeDigits(text)
    .split(/[\r\n]+/)
    .filter((line) => /\b\d{1,2}\.\d{2}\s*%?\b/.test(line)).length;
}
export function fileKind(bytes: Buffer) {
  if (bytes.subarray(0, 5).toString() === "%PDF-") return "pdf";
  if (
    bytes.subarray(0, 3).toString("hex") === "ffd8ff" ||
    bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
  )
    return "image";
}
export async function readDocument(bytes: Buffer, kind: "pdf" | "image") {
  const dir = await mkdtemp(join(tmpdir(), "money-read-"));
  try {
    const file = join(dir, "document");
    await writeFile(file, bytes);
    const text = kind === "pdf" ? await readTariffPdf(file, (t) => t) : "";
    const pages = (text ?? "").replace(/\f$/, "").split("\f");
    const scanned: number[] = [];
    const missed: number[] = [];
    const deadline = Date.now() + 85000;
    const options = {
      timeout: kind === "image" ? 25000 : 15000,
      maxBuffer: 2 * 1024 * 1024,
      env: { ...process.env, OMP_THREAD_LIMIT: "1" },
    };
    for (const [i, body] of pages.entries()) {
      if (!needsOcr(body)) continue;
      if (
        scanned.length + missed.length >= maxOcrPages ||
        Date.now() > deadline
      ) {
        missed.push(i + 1);
        continue;
      }
      try {
        let input = file;
        if (kind === "pdf") {
          const page = String(i + 1);
          const prefix = join(dir, "scan");
          await run(
            "pdftoppm",
            [
              "-f",
              page,
              "-l",
              page,
              "-scale-to",
              "2400",
              "-gray",
              "-singlefile",
              file,
              prefix,
            ],
            options,
          );
          input = prefix + ".pgm";
        }
        // Keep --psm 6 as the default for Nepali rate-sheet images (tested more accurate
        // on Devanagari digits such as Shree Finance 3.80% vs 3.50% under --psm 3).
        // Two-column merged loan lines are filtered by EXCLUDE_RATE_LINE.
        let { stdout } = await run(
          "tesseract",
          [input, "stdout", "-l", "eng+nep", "--psm", "6"],
          options,
        );
        if (kind === "image" && needsOcr(stdout)) {
          const retry = await run(
            "tesseract",
            [input, "stdout", "-l", "eng+nep", "--psm", "3"],
            options,
          );
          if (!needsOcr(retry.stdout) || retry.stdout.length > stdout.length) {
            stdout = retry.stdout;
          }
        }
        // Nepali+English OCR mangles mixed Devanagari rate tables. When it finds
        // almost no clean decimal rate lines, retry in English layout mode and
        // keep it only if it actually recovers readable numeric columns.
        if (cleanRateLineCount(stdout) < 3) {
          const retry = await run(
            "tesseract",
            [input, "stdout", "-l", "eng", "--psm", "3"],
            options,
          );
          if (cleanRateLineCount(retry.stdout) >= 3) {
            stdout = retry.stdout;
          }
        }
        if (!stdout.trim()) throw Error();
        pages[i] = body + "\n" + stdout;
        scanned.push(i + 1);
      } catch {
        missed.push(i + 1);
      }
    }
    const fullText = pages.join("\f");
    const terms = rows(fullText, false);
    const lines = fullText
      .split(/[\r\n\f]+/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 2 && line.length <= 600);
    return {
      terms,
      lines,
      reader: kind,
      ocrPages: scanned,
      missedPages: missed,
      pageCount: pages.length,
      partial: missed.length > 0 || text === null,
    };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
