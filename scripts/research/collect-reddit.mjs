// Collect bank-related Reddit submissions and comments for product research.
// Uses the public PullPush Reddit archive because reddit.com blocks direct
// fetches from this environment. Raw output is research material only; it is
// never published or treated as evidence for a bank figure.
//
// Usage: node scripts/research/collect-reddit.mjs
// Output: docs/user-research/raw/{submissions,comments}.json

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
const OUT = resolve(ROOT, "docs/user-research/raw");
const API = "https://api.pullpush.io/reddit/search";

const SUBMISSION_TERMS = [
  "bank",
  "banking",
  "bank account",
  "mobile banking",
  "bank app",
  "ATM",
  "debit card",
  "credit card",
  "dollar card",
  "cheque",
  "remittance",
  "interest rate",
  "fixed deposit",
  "savings account",
  "loan",
  "NRB",
  "bank charge",
  "service charge",
  "KYC",
  "PIN",
  "transaction failed",
  "money deducted",
];
const COMMENT_TERMS = [
  "bank charge",
  "bank fee",
  "mobile banking",
  "ATM",
  "bank app",
  "dollar card",
  "cheque",
  "NRB",
  "service charge",
  "interest rate",
  "loan",
  "remittance",
  "KYC",
  "OTP",
  "transaction failed",
  "branch",
  "minimum balance",
  "customer service",
];
const SUBREDDITS = ["Nepal", "technepal"];
const AFTER = Math.floor(Date.UTC(2022, 0, 1) / 1000);
const CONCURRENCY = 3;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, tries = 3) {
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(40_000) });
      if (res.status === 429) {
        await sleep(2_000 * attempt);
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (attempt === tries) throw error;
      await sleep(1_200 * attempt);
    }
  }
  return { data: [] };
}

const clean = (text = "") =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\r/g, "")
    .trim();

const BANK_WORDS =
  /bank|banking|atm|cheque|check|card|remit|deposit|interest|loan|nrb|rastra|finance|connectips|esewa|khalti|wallet|transaction|transfer|kyc|account|branch|nabil|nimb|global\s*(ime|bank)|prabhu|sanima|nic\s*asia|everest|siddhartha|laxmi|kumari|civil|machhapuchhre|muktinath|garima|kamana|nepal\s*bank|rbb|rastriya|adb|nbl|himalayan|standard\s*chartered|scb|citizen|prime|sunrise|agricultural|nepal\s*sbi|sbi/i;

async function pool(tasks) {
  const results = [];
  let cursor = 0;
  async function worker() {
    while (cursor < tasks.length) {
      const index = cursor++;
      results[index] = await tasks[index]();
      process.stderr.write(
        `\r${results.filter(Boolean).length}/${tasks.length} requests   `,
      );
      await sleep(500);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return results;
}

async function main() {
  await mkdir(OUT, { recursive: true });

  const submissionJobs = SUBREDDITS.flatMap((subreddit) =>
    SUBMISSION_TERMS.map(
      (term) => () =>
        fetchJson(
          `${API}/submission/?q=${encodeURIComponent(term)}` +
            `&subreddit=${subreddit}&size=100&sort=desc&sort_type=score&after=${AFTER}`,
        ),
    ),
  );
  const submissionPages = await pool(submissionJobs);
  const seen = new Map();
  for (const page of submissionPages) {
    for (const post of page?.data ?? []) {
      if (seen.has(post.id)) continue;
      const text = clean(post.selftext ?? "");
      if (!BANK_WORDS.test(`${post.title ?? ""} ${text}`)) continue;
      seen.set(post.id, {
        id: post.id,
        subreddit: post.subreddit,
        title: clean(post.title ?? ""),
        text: text.slice(0, 4_000),
        score: post.score ?? 0,
        comments: post.num_comments ?? 0,
        created: post.created_utc,
        url: `https://www.reddit.com${post.permalink}`,
        flair: post.link_flair_text ?? "",
      });
    }
  }
  const submissions = [...seen.values()].sort((a, b) => b.score - a.score);
  await writeFile(
    resolve(OUT, "submissions.json"),
    JSON.stringify(submissions, null, 1),
  );
  process.stderr.write(`\nSubmissions kept: ${submissions.length}\n`);

  const topForComments = submissions
    .filter((post) => post.comments >= 3)
    .slice(0, 45);
  const commentJobs = [
    ...SUBREDDITS.flatMap((subreddit) =>
      COMMENT_TERMS.map(
        (term) => () =>
          fetchJson(
            `${API}/comment/?q=${encodeURIComponent(term)}` +
              `&subreddit=${subreddit}&size=100&sort=desc&sort_type=score&after=${AFTER}`,
          ),
      ),
    ),
    ...topForComments.map(
      (post) => () =>
        fetchJson(
          `${API}/comment/?link_id=t3_${post.id}&size=100&sort=desc&sort_type=score`,
        ),
    ),
  ];
  const commentPages = await pool(commentJobs);
  const commentSeen = new Set();
  const comments = [];
  for (const page of commentPages) {
    for (const comment of page?.data ?? []) {
      if (commentSeen.has(comment.id)) continue;
      const body = clean(comment.body ?? "");
      if (body.length < 50) continue;
      if (/^\[(removed|deleted)\]/.test(body)) continue;
      if (!BANK_WORDS.test(body)) continue;
      commentSeen.add(comment.id);
      comments.push({
        postId: (comment.link_id ?? "").replace(/^t3_/, ""),
        subreddit: comment.subreddit,
        score: comment.score ?? 0,
        body: body.slice(0, 2_500),
        url: `https://www.reddit.com${comment.permalink ?? ""}`,
        created: comment.created_utc,
      });
    }
  }
  comments.sort((a, b) => b.score - a.score);
  await writeFile(
    resolve(OUT, "comments.json"),
    JSON.stringify(comments, null, 1),
  );
  process.stderr.write(`\nComments kept: ${comments.length}\n`);
}

await main();
