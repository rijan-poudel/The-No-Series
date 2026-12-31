import { mkdir, readFile, writeFile, appendFile } from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";
import { banks } from "../src/data/banks.ts";
import { bankPublishers } from "../src/data/bank-publishers.ts";
import { fileKind, readDocument } from "../src/editorial/document-reader.ts";
import { destination, links } from "../src/editorial/watch.ts";
import {
  plans,
  renderPublisher,
  closeBrowser,
} from "../src/editorial/publisher-pages.ts";
import {
  analyzeDocumentLines,
  stripHtmlToLines,
  type AutoBankObservation,
  type AutoObservationsFile,
  type AutoSyncStatus,
} from "../src/editorial/auto-extract.ts";

const OBS_PATH = "src/data/auto-observations.json";
const STATUS_PATH = "src/data/auto-sync-status.json";
const MAX_BYTES = 12 * 1024 * 1024;
const TIMEOUT_MS = 15_000;
const CONCURRENCY = 4;
const USE_BROWSER = process.env.AUTO_SYNC_BROWSER === "1";

async function readJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

function allowOriginsFor(urlStr: string, extraHosts: readonly string[] = []) {
  const origin = new URL(urlStr).origin;
  const set = new Set([
    origin,
    origin.replace("://www.", "://"),
    origin.replace("://", "://www."),
  ]);
  for (const host of extraHosts) set.add(`https://${host}`);
  return set;
}

async function fetchAllowlisted(
  startUrl: string,
  origins: ReadonlySet<string>,
  referer?: string,
): Promise<{ url: string; bytes: Buffer; contentType: string }> {
  let url = startUrl;
  const redirects: string[] = [];

  for (;;) {
    let response: Response;
    for (let attempt = 0; ; attempt++) {
      try {
        response = await fetch(url, {
          redirect: "manual",
          signal: AbortSignal.timeout(TIMEOUT_MS),
          headers: {
            "User-Agent": "NoSeriesBankMonitor/1.0",
            Accept:
              "text/html,application/xhtml+xml,application/pdf,image/png,image/jpeg,*/*;q=0.5",
            ...(referer ? { Referer: referer } : {}),
          },
        });
        if (attempt === 0 && [502, 503, 504].includes(response.status)) {
          await response.body?.cancel();
          await pause(1200);
          continue;
        }
        break;
      } catch (err) {
        if (attempt === 0) {
          await pause(1200);
          continue;
        }
        throw err;
      }
    }
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      await response.body?.cancel();
      const location = response.headers.get("location");
      const next = location && destination(location, url, origins);
      if (
        !next ||
        redirects.length >= 3 ||
        redirects.includes(next.href) ||
        next.href === startUrl
      ) {
        throw new Error("redirect-blocked");
      }
      url = next.href;
      redirects.push(url);
      continue;
    }
    if (!response.ok || !response.body) {
      throw new Error(`http-${response.status}`);
    }
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BYTES) {
        await reader.cancel();
        throw new Error("size-limit");
      }
      chunks.push(value);
    }
    return {
      url,
      bytes: Buffer.concat(chunks),
      contentType: response.headers.get("content-type") ?? "",
    };
  }
}

async function analyzePayload(
  bankId: string,
  url: string,
  bytes: Buffer,
  contentType: string,
  checkedOn: string,
  previous: AutoBankObservation | undefined,
): Promise<{
  obs: AutoBankObservation;
  discoveredLinks: string[];
  html?: string;
}> {
  const kind = fileKind(bytes);
  if (kind) {
    const doc = await readDocument(bytes, kind);
    const lines = doc.lines?.length ? doc.lines : Object.keys(doc.terms ?? {});
    if (doc.partial || lines.length === 0) {
      return {
        obs: {
          ...(previous ?? { bankId, sourceUrl: url }),
          checkedOn,
          status: previous?.fd12 || previous?.savings ? "stale" : "unavailable",
          reader: kind,
          note: "Document read was partial or empty; previous data preserved if available.",
        },
        discoveredLinks: [],
      };
    }
    return {
      obs: analyzeDocumentLines({
        bankId,
        sourceUrl: url,
        checkedOn,
        bytes,
        lines,
        reader: kind,
        previous,
      }),
      discoveredLinks: [],
    };
  }

  if (!/html|xhtml|text\/plain/i.test(contentType)) {
    return {
      obs: {
        ...(previous ?? { bankId, sourceUrl: url }),
        checkedOn,
        status: previous?.fd12 || previous?.savings ? "stale" : "unavailable",
        reader: "none",
        note: `Unsupported content type: ${contentType || "unknown"}`,
      },
      discoveredLinks: [],
    };
  }

  const html = bytes.toString("utf8");
  if (
    /<title>Request Rejected|requested URL was rejected|verify you are human|cf-browser-verification/i.test(
      html,
    )
  ) {
    return {
      obs: {
        ...(previous ?? { bankId, sourceUrl: url }),
        checkedOn,
        status: previous?.fd12 || previous?.savings ? "stale" : "unavailable",
        reader: "html",
        note: "Site returned an anti-bot or access-denied page; previous data preserved.",
      },
      discoveredLinks: [],
    };
  }

  const lines = stripHtmlToLines(html);
  const obs = analyzeDocumentLines({
    bankId,
    sourceUrl: url,
    checkedOn,
    bytes,
    lines,
    rawHtml: html,
    reader: "html",
    previous,
  });

  const discoveredLinks = links(url, html, allowOriginsFor(url));
  return { obs, discoveredLinks, html };
}

async function scanOne(
  bankId: string,
  sourceUrl: string,
  checkedOn: string,
  previous: AutoBankObservation | undefined,
): Promise<AutoBankObservation> {
  const plan = plans[bankId as keyof typeof plans];
  const origins = allowOriginsFor(sourceUrl, plan?.hosts ?? []);

  try {
    // 1. Direct fast HTTPS fetch
    const fetched = await fetchAllowlisted(sourceUrl, origins);
    let { obs, discoveredLinks } = await analyzePayload(
      bankId,
      fetched.url,
      fetched.bytes,
      fetched.contentType,
      checkedOn,
      previous,
    );
    if (obs.status === "auto-observed" && obs.fd12 && obs.savings) return obs;

    // 2. Follow up to 2 high-score discovered interest-rate / tariff links (1 hop),
    // always prioritizing any direct latestMediaUrl PDF/JPG discovered on the page.
    // Skip tenders, RFPs, vacancies, AGM/dividend notices so unrelated pages never pollute sourceUrl.
    const extraLinks = discoveredLinks
      .filter((link) =>
        /(?:interest|deposit|saving|tariff|charge|rate|\.(pdf|png|jpe?g)(?:$|\?))/i.test(
          link,
        ),
      )
      .filter(
        (link) =>
          !/(?:rfp|tender|procurement|vacancy|career|auction|agm|bonus|dividend|backup|vendor|quotation)/i.test(
            link,
          ),
      );
    const followCandidates = [
      ...(obs.latestMediaUrl ? [obs.latestMediaUrl] : []),
      ...extraLinks,
    ]
      .filter((link, idx, arr) => {
        if (arr.indexOf(link) !== idx) return false;
        try {
          return origins.has(new URL(link).origin);
        } catch {
          return false;
        }
      })
      .slice(0, 3);

    for (const nextUrl of followCandidates) {
      await pause(400);
      try {
        const sub = await fetchAllowlisted(
          nextUrl,
          allowOriginsFor(nextUrl, plan?.hosts ?? []),
          fetched.url,
        );
        const subRes = await analyzePayload(
          bankId,
          sub.url,
          sub.bytes,
          sub.contentType,
          checkedOn,
          previous,
        );
        if (
          subRes.obs.status === "auto-observed" &&
          (!obs.fd12 || !obs.savings || !obs.mobileAnnualNpr)
        ) {
          const { note: _staleNote, ...obsWithoutNote } = obs;
          obs = {
            ...obsWithoutNote,
            status: "auto-observed",
            sourceUrl:
              !obs.fd12 && subRes.obs.fd12
                ? subRes.obs.sourceUrl
                : obs.sourceUrl,
            fd12: obs.fd12 ?? subRes.obs.fd12,
            savings: obs.savings ?? subRes.obs.savings,
            mobileAnnualNpr: obs.mobileAnnualNpr ?? subRes.obs.mobileAnnualNpr,
            effectiveLabel: obs.effectiveLabel ?? subRes.obs.effectiveLabel,
            reader: subRes.obs.reader,
          };
        } else if (nextUrl === obs.latestMediaUrl && obs.status === "missing") {
          // The listing page only links the latest dated sheet; carry its verified
          // readings forward instead of discarding a successful OCR/HTML read.
          const fd12 = obs.fd12 ?? subRes.obs.fd12;
          const savings = obs.savings ?? subRes.obs.savings;
          const mobileAnnualNpr =
            obs.mobileAnnualNpr ?? subRes.obs.mobileAnnualNpr;
          const hasMetrics = Boolean(fd12 || savings || mobileAnnualNpr);
          obs = {
            ...obs,
            status:
              subRes.obs.conflictValues && !fd12 && !savings
                ? "conflicted"
                : hasMetrics
                  ? "auto-observed"
                  : "missing",
            sourceUrl:
              (subRes.obs.fd12 && !obs.fd12) ||
              (subRes.obs.savings && !obs.savings)
                ? subRes.obs.sourceUrl
                : obs.sourceUrl,
            reader: subRes.obs.reader,
            effectiveLabel: obs.effectiveLabel ?? subRes.obs.effectiveLabel,
            fd12,
            savings,
            mobileAnnualNpr,
            conflictValues: hasMetrics ? undefined : subRes.obs.conflictValues,
            note: subRes.obs.note
              ? `Media sheet (${subRes.obs.reader}): ${subRes.obs.note}`
              : undefined,
          };
        }
      } catch (err) {
        if (nextUrl === obs.latestMediaUrl && obs.status === "missing") {
          const reason = err instanceof Error ? err.message : "fetch-failed";
          obs = {
            ...obs,
            note: `Media sheet fetch failed (${reason}): ${obs.latestMediaUrl}`,
          };
        }
      }
    }

    // 3. Optional headless Chromium fallback for JS-rendered pages (enabled in GitHub Actions)
    if (
      USE_BROWSER &&
      plan &&
      obs.status !== "auto-observed" &&
      (obs.status === "stale" || !obs.fd12 || !obs.savings)
    ) {
      try {
        const rendered = await renderPublisher(
          plan.pages[0] ?? sourceUrl,
          origins,
          plan.tabs ?? [],
        );
        if (
          !/requested URL was rejected|access denied|verify you are human/i.test(
            rendered.html,
          )
        ) {
          const browserObs = analyzeDocumentLines({
            bankId,
            sourceUrl: rendered.url,
            checkedOn,
            bytes: Buffer.from(rendered.html, "utf8"),
            lines: stripHtmlToLines(rendered.html),
            rawHtml: rendered.html,
            reader: "browser",
            previous,
          });
          if (browserObs.status === "auto-observed") return browserObs;
        }
      } catch {
        // Keep direct result on browser fallback failure
      }
    }

    return obs;
  } catch (err) {
    const reason = err instanceof Error ? err.message : "fetch-failed";
    // On transient network errors (not HTTP 403/404 or anti-bot pages), try Playwright fallback
    // if configured for this institution in GitHub Actions.
    if (
      USE_BROWSER &&
      plan &&
      !/^http-4\d\d$|^redirect-blocked$/i.test(reason)
    ) {
      try {
        const rendered = await renderPublisher(
          plan.pages[0] ?? sourceUrl,
          origins,
          plan.tabs ?? [],
        );
        if (
          !/requested URL was rejected|access denied|verify you are human/i.test(
            rendered.html,
          )
        ) {
          const browserObs = analyzeDocumentLines({
            bankId,
            sourceUrl: rendered.url,
            checkedOn,
            bytes: Buffer.from(rendered.html, "utf8"),
            lines: stripHtmlToLines(rendered.html),
            rawHtml: rendered.html,
            reader: "browser",
            previous,
          });
          if (browserObs.status === "auto-observed") return browserObs;
        }
      } catch {
        // Fall through to honest stale/unavailable preservation
      }
    }
    // Preserve conflicted state across transient fetch failures instead of hiding it under "stale".
    const nextStatus =
      previous?.status === "conflicted"
        ? "conflicted"
        : previous?.fd12 || previous?.savings
          ? "stale"
          : "unavailable";
    return {
      ...(previous ?? { bankId, sourceUrl }),
      checkedOn,
      status: nextStatus,
      reader: "none",
      note:
        previous?.status === "conflicted" && previous.note
          ? `${previous.note} (recheck failed: ${reason})`
          : `Transient fetch error (${reason}); previous observation retained if present.`,
    };
  }
}

async function main() {
  const now = new Date();
  const checkedOn = now.toISOString().slice(0, 10);
  const runAt = now.toISOString();

  const existing = await readJson<AutoObservationsFile>(OBS_PATH, {
    schemaVersion: 1,
    lastRunAt: null,
    runner: "github-actions",
    observations: {},
  });

  const filterIds = process.argv.slice(2).filter(Boolean);
  const queue = banks.filter(
    (b) => filterIds.length === 0 || filterIds.includes(b.id),
  );
  if (queue.length === 0) throw new Error("No matching institutions to scan");

  let observed = 0;
  let conflicted = 0;
  let unavailable = 0;
  let changesDetected = 0;

  const updated: Record<string, AutoBankObservation> = {
    ...existing.observations,
  };

  try {
    await Promise.all(
      Array.from({ length: CONCURRENCY }, async () => {
        while (queue.length) {
          const bank = queue.shift()!;
          const pub = bankPublishers[bank.id];
          if (!pub) continue;
          const entryUrl =
            pub.kind === "website"
              ? (plans[bank.id as keyof typeof plans]?.pages[0] ?? pub.url)
              : pub.url;
          const prev = existing.observations[bank.id];
          const next = await scanOne(bank.id, entryUrl, checkedOn, prev);
          if (next.status === "auto-observed") observed++;
          else if (next.status === "conflicted") conflicted++;
          else if (next.status === "unavailable" || next.status === "stale")
            unavailable++;

          const changed =
            !prev ||
            prev.fd12?.value !== next.fd12?.value ||
            prev.savings?.value !== next.savings?.value ||
            prev.mobileAnnualNpr?.value !== next.mobileAnnualNpr?.value;
          if (changed && next.status === "auto-observed") changesDetected++;

          updated[bank.id] = next;
          await pause(300);
        }
      }),
    );
  } finally {
    await closeBrowser();
  }

  const sortedObservations = Object.fromEntries(
    Object.keys(updated)
      .sort()
      .map((k) => [k, updated[k]]),
  );

  const nextObsFile: AutoObservationsFile = {
    schemaVersion: 1,
    lastRunAt: runAt,
    runner: process.env.GITHUB_ACTIONS ? "github-actions" : "local-cli",
    observations: sortedObservations,
  };

  const nextStatus: AutoSyncStatus = {
    schemaVersion: 1,
    lastRunAt: runAt,
    lastSuccessAt: observed > 0 || filterIds.length === 0 ? runAt : null,
    totalInstitutions: banks.length,
    scanned: filterIds.length || banks.length,
    observed,
    conflicted,
    unavailable,
    changesDetected,
    freeStack: true,
    note: "Automated observations extracted from official publisher pages. Marked distinct from human-reviewed Verified rates.",
  };

  await mkdir("src/data", { recursive: true });
  await writeFile(OBS_PATH, JSON.stringify(nextObsFile, null, 2) + "\n");
  await writeFile(STATUS_PATH, JSON.stringify(nextStatus, null, 2) + "\n");

  const summary = [
    "## Automated Market Sync",
    `- Run: ${runAt}`,
    `- Institutions scanned: ${nextStatus.scanned} / ${banks.length}`,
    `- Auto-observed: ${observed}`,
    `- Conflicted (held back for safety): ${conflicted}`,
    `- Unavailable / stale: ${unavailable}`,
    `- Value changes detected: ${changesDetected}`,
  ].join("\n");
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
  }
}

await main();
