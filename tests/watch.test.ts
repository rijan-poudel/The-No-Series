import { test } from "node:test";
import assert from "node:assert/strict";
import { compare, coverageGaps, links, rows } from "../src/editorial/watch.ts";
test("watch restricts candidates to the publisher and prioritizes documents", () => {
  assert.deepEqual(
    links(
      "https://example.org/rates",
      `<a href="/charges">fees</a><script><a href="/fake">fee</a></script><a href="//other.org/rate.pdf">Interest</a><a href="/a.pdf#page=2">ब्याजदर</a><a href="/a.pdf">Tariff</a><a href="/token?x=1">fee</a>`,
    ),
    ["https://example.org/a.pdf", "https://example.org/charges"],
  );
});
test("condition changes survive a failed read and formatting drift", () => {
  const scan = (body: string, old?: ReturnType<typeof compare>["next"]) =>
    compare(old, Buffer.from(body), rows(body, true), "2026-01-10");
  const initial = scan(
    "<table><tr><td>Renewal</td><td>0</td></tr><tr><td>Waived unless dormant</td></tr></table>",
  );
  assert.equal(initial.status, "new");
  assert.equal(initial.next?.terms["Renewal 0"], "recurring");
  const failed = scan("captcha", initial.next);
  assert.equal(failed.status, "unreadable");
  const update = scan(
    "<p>Renewal   0</p><p>न्यूनतम मौज्दात १००</p>",
    failed.next,
  );
  assert.deepEqual(update.removed, ["Waived unless dormant"]);
  assert.deepEqual(update.added, ["न्यूनतम मौज्दात १००"]);
  assert.equal(update.status, "terms-changed");
  assert.equal(
    scan("Renewal 0\nन्यूनतम मौज्दात १००", update.next).status,
    "document-changed",
  );
  assert.deepEqual(rows("Savings 4%\nEffective 1 July", false), {
    "Savings 4%": "rate",
    "Effective 1 July": "date",
  });
});

import { completeByCost } from "../src/domain/usage-cost.ts";
test("fee comparison keeps ties and known zero, omits missing totals and preserves source order", () => {
  const data = [7, null, 0, 7].map((total, id) => ({
    estimate: { total },
    id,
  }));
  assert.deepEqual(
    completeByCost(data).map((r) => r.id),
    [2, 0, 3],
  );
  assert.equal(data[0].id, 0);
});

import { itinerary, destination } from "../src/editorial/watch.ts";
test("cross-host traversal stays within one bank's exact origins, terminates cycles and caps depth", () => {
  const root = "https://bank.example/";
  const cdn = "https://files.example/";
  const { origins, pending, enqueue } = itinerary([root, cdn]);
  const found = links(
    root,
    '<a href="/downloads">Downloads</a><a href="https://files.example/notice.pdf?id=18">Interest</a><a href="https://bank.example.evil/fees">fee</a>',
    origins,
  );
  assert.deepEqual(found, [cdn + "notice.pdf?id=18", root + "downloads"]);
  enqueue(found, [root]);
  enqueue([root, cdn + "fee"], [root, root + "downloads"]);
  enqueue([cdn + "latest.pdf"], [root, root + "downloads", cdn + "fee"]);
  enqueue(
    [cdn + "too-deep"],
    [root, root + "downloads", cdn + "fee", cdn + "latest.pdf"],
  );
  assert.equal(pending.length, 6);
  assert.equal(pending.at(-1)?.trail.length, 3);
  for (const bad of [
    "http://bank.example/",
    "//user@bank.example/",
    "//127.0.0.1",
    "/file?token=secret",
    "//files.example:8080/",
  ])
    assert.equal(destination(bad, root, origins), undefined);
});

import { fileKind, needsOcr } from "../src/editorial/document-reader.ts";
test("new names, embedded notices and signed document links stay scoped and clean", () => {
  const start = "https://nmb.com.np/interest-rate";
  const origins = new Set(["https://nmb.com.np", "https://media.nmb.com.np"]);
  const secret = new Map<string, string>();
  const urls = links(
    start,
    `<iframe src="/new-2027.pdf"></iframe>
<img alt="Deposit interest" src="/media/photo.jpeg">
<a href="https://media.nmb.com.np/nmbcms/downloads/abc.pdf?X-Amz-Signature=fake">Tariff</a>
<a href="https://unlisted.invalid/file.pdf">Tariff</a>
<a href="/dormant-account.pdf">Download</a><a href="/feedback">Feedback</a>`,
    origins,
    secret,
  );
  assert.equal(urls.length, 3);
  assert.ok(urls.includes("https://nmb.com.np/new-2027.pdf"));
  assert.ok(urls.includes("https://nmb.com.np/media/photo.jpeg"));
  assert.ok(!JSON.stringify(urls).includes("fake"));
  assert.equal(secret.size, 1);
});
test("partial OCR cannot replace the last complete snapshot", () => {
  assert.equal(fileKind(Buffer.from("%PDF-1.7")), "pdf");
  assert.equal(fileKind(Buffer.from("ffd8ff", "hex")), "image");
  assert.equal(needsOcr("Page 1"), true);
  assert.equal(
    needsOcr("Text from a fictional savings account with a minimum balance"),
    false,
  );
  const previous = {
    at: "2026-01-01",
    hash: "old",
    terms: { "annual fee 20": "fee" },
  };
  const current = compare(
    previous,
    Buffer.from("sample"),
    { "annual fee 30": "fee" },
    "2026-02-01",
    true,
  );
  assert.equal(current.status, "partial");
  assert.deepEqual(current.removed, []);
  assert.equal(current.next, previous);
});

test("publisher sitemap recovers moved tariff routes without following other origins", () => {
  const root = "https://bank.example";
  assert.deepEqual(
    links(
      root + "/sitemap.xml",
      `<urlset><url><loc>${root}/personal/new-interest-rates</loc></url><url><loc>https://other.example/fees</loc></url><url><loc>${root}/jobs</loc></url></urlset>`,
    ),
    [root + "/personal/new-interest-rates"],
  );
  assert.deepEqual(
    rows(
      "Interest notice https://example.org/doc?X-Amz-Signature=fictional",
      false,
    ),
    {},
  );
});

test("coverage distinguishes numeric candidates from menus and incomplete reads", () => {
  assert.deepEqual(
    coverageGaps([
      {
        bank: "menu",
        status: "new",
        terms: rows("Interest rates\nEffective 2026", false),
      },
      { bank: "scan", status: "partial", terms: rows("Fee 25", false) },
      { bank: "ok", status: "unavailable" },
      { bank: "ok", status: "unchanged", terms: rows("शुल्क २५", false) },
    ]),
    ["menu", "scan"],
  );
});
