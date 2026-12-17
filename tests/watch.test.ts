import { test } from "node:test";
import assert from "node:assert/strict";
import { compare, links, rows } from "../src/editorial/watch.ts";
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
