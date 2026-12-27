import assert from "node:assert/strict";
import { test } from "node:test";
import { rankMarker, rankTied } from "../src/domain/ranking.ts";

const row = (id: string, value: number) => ({ id, value });
const ranks = (rows: { id: string; value: number }[]) =>
  rankTied(
    rows,
    (item) => item.value,
    (item) => item.id,
  );

test("equal values share a rank and the lead, and the next rank follows them", () => {
  const rows = [
    row("a", 100),
    row("b", 100),
    row("c", 100),
    row("d", 250),
    row("e", 250),
    row("f", 300),
  ];
  const result = ranks(rows);
  assert.deepEqual([...result.lead], ["a", "b", "c"]);
  assert.deepEqual(
    rows.map((item) => result.rankOf(item)),
    [1, 1, 1, 4, 4, 6],
  );
});

test("ranks do not depend on the order the rows arrive in", () => {
  const result = ranks([
    row("f", 300),
    row("d", 250),
    row("a", 100),
    row("e", 250),
  ]);
  assert.deepEqual([...result.lead], ["a"]);
  assert.equal(result.rankOf(row("a", 100)), 1);
  assert.equal(result.rankOf(row("e", 250)), 2);
  assert.equal(result.rankOf(row("f", 300)), 4);
  assert.equal(result.rankOf(row("z", 0)), null);
});

test("a single row has not been compared, so it carries no rank or lead", () => {
  const single = ranks([row("a", 100)]);
  assert.equal(single.rankOf(row("a", 100)), null);
  assert.equal(single.lead.size, 0);
  assert.equal(ranks([]).lead.size, 0);
});

test("a list that ranks nothing leaves the marker out and a ranked list marks the rest", () => {
  assert.equal(rankMarker(ranks([row("a", 100)]), row("a", 100)), undefined);
  const two = ranks([row("a", 100), row("b", 200)]);
  assert.equal(rankMarker(two, row("a", 100)), 1);
  assert.equal(rankMarker(two, row("b", 200)), 2);
  assert.equal(rankMarker(two, row("z", 0)), null);
});
