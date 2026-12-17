// Collect Google Play review summaries for Nepali banking apps through the
// public Chrome-Stats mirror. The page exposes Google's own review summary plus
// a sample of recent reviews without signing in.
//
// Usage: node scripts/research/collect-app-reviews.mjs
// Output: docs/user-research/raw/app-reviews.json

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = resolve(ROOT, "docs/user-research/raw");

const APPS = [
  ["com.f1soft.nabilmbank", "Nabil Bank"],
  ["com.f1soft.nicasiamobilebanking", "NIC Asia"],
  ["com.nmb.mobile", "NMB Bank"],
  ["com.f1soft.sanimamobilebanking", "Sanima Bank"],
  ["com.f1soft.kumarimobilebanking", "Kumari Bank"],
  ["com.f1soft.muktinathmobilebanking", "Muktinath Bank"],
  ["com.f1soft.citizensmobilebanking", "Citizens Bank"],
  ["com.f1soft.nepalmobilebanking", "Nepal Bank"],
  ["com.f1soft.rastriyabanijyamobilebanking", "Rastriya Banijya Bank"],
  ["com.f1soft.banksmart.siddhartha", "Siddhartha Bank"],
  ["com.f1soft.banksmart.adbl", "Agricultural Development Bank"],
  ["com.everestbankltd.mbanking", "Everest Bank"],
  ["com.ebl.eblconnect", "Everest Bank Connect"],
  ["com.laxmibank.mobilemoney", "Laxmi Sunrise Bank"],
  ["com.sc.mobilebanking.np", "Standard Chartered Nepal"],
  ["com.YONONPMobileApp", "Nepal SBI"],
  ["com.swifttechnology.globalsmart", "Global IME Bank"],
  ["com.f1soft.kistmobilebanking.activities.main", "KIST Bank"],
  ["com.f1soft.megafonebank.activities.starter", "Mega Bank"],
  ["com.infodev.nchl_android", "connectIPS"],
  ["com.f1soft.esewa", "eSewa"],
  ["com.khalti", "Khalti"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const decode = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(p|li|h2|h3|div)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();

function section(text, start, end) {
  const from = text.indexOf(start);
  if (from < 0) return "";
  const to = end ? text.indexOf(end, from + start.length) : -1;
  return text.slice(from + start.length, to < 0 ? undefined : to).trim();
}

async function fetchPage(id, tries = 4) {
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    const res = await fetch(`https://chrome-stats.com/d/${id}/reviews`, {
      signal: AbortSignal.timeout(45_000),
      headers: { "user-agent": "Mozilla/5.0 research script" },
    });
    if (res.status === 429 || res.status >= 500) {
      await sleep(2_000 * attempt);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  }
  return "";
}

await mkdir(OUT, { recursive: true });
const rows = [];
for (const [id, label] of APPS) {
  try {
    const html = await fetchPage(id);
    const text = decode(html);
    const rating = section(text, "Total ratings", "Rating count");
    const ratingCount = section(text, "Rating count:", "Recent rating average");
    const summary = section(text, "Review summary", "Pros");
    const pros = section(text, "Pros", "Cons");
    const cons = section(text, "Cons", "User Reviews");
    const reviews = section(text, "User Reviews", "Upgrade to see all");
    rows.push({
      id,
      label,
      rating: rating.replace(/\s+/g, " ").slice(0, 40),
      ratingCount: ratingCount.replace(/\s+/g, " ").slice(0, 40),
      summary,
      pros,
      cons,
      reviews: reviews.slice(0, 6_000),
    });
    process.stderr.write(`\r${label}${" ".repeat(20)}`);
  } catch (error) {
    rows.push({ id, label, error: String(error) });
    process.stderr.write(`\r${label} failed: ${error}\n`);
  }
  await sleep(1_200);
}
await writeFile(
  resolve(OUT, "app-reviews.json"),
  JSON.stringify(rows, null, 1),
);
process.stderr.write(`\nWrote ${rows.length} app review pages.\n`);
