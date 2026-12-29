import assert from "node:assert/strict";
import { test } from "node:test";
import { banks, findBanks } from "../src/data/banks.ts";
import { resolveBank } from "../src/data/market.ts";
import { discoverSources, sourceSeeds } from "../src/editorial/discovery.ts";

test("bank registry covers A, B, C classes and cooperatives and matches acronyms and Nepali aliases", () => {
  assert.equal(banks.filter(({ kind }) => kind === "commercial").length, 20);
  assert.equal(banks.filter(({ kind }) => kind === "development").length, 17);
  assert.equal(banks.filter(({ kind }) => kind === "finance").length, 15);
  assert.equal(banks.filter(({ kind }) => kind === "cooperative").length, 7);
  assert.equal(banks.length, 59);
  assert.equal(new Set(banks.map(({ id }) => id)).size, banks.length);
  assert.equal(findBanks("NMB")[0]?.id, "nmb");
  assert.equal(findBanks("कृषि")[0]?.id, "adbl");
  assert.equal(findBanks("Shine res")[0]?.id, "shine-resunga");
  assert.equal(findBanks("kisan")[0]?.id, "kisan-coop");
  assert.equal(findBanks("vyccu")[0]?.id, "vyccu-coop");
  assert.deepEqual(findBanks("unknown"), []);
  assert.deepEqual(findBanks("  ! "), []);
});

test("bank resolution needs an id, a full name or a whole alias", () => {
  assert.equal(resolveBank("nepal-sbi").record?.bank.id, "nepal-sbi");
  assert.equal(resolveBank("Nepal SBI Bank").record?.bank.id, "nepal-sbi");
  assert.equal(resolveBank("ADBL").record?.bank.id, "adbl");
  assert.equal(resolveBank("कृषि").record?.bank.id, "adbl");
  assert.equal(resolveBank("shine").record?.bank.id, "shine-resunga");
  assert.equal(resolveBank("resung").record?.bank.id, "shine-resunga");
  // A fragment of an alias used to resolve to whichever bank listed it first
  assert.equal(resolveBank("ne").record, undefined);
  assert.equal(resolveBank("bank").record, undefined);
  assert.ok(resolveBank("bank").candidates.length > 1);
});

test("discovery prioritizes evidence and ignores foreign origins and duplicate links", () => {
  const seed = sourceSeeds.nmb[1];
  const rows = discoverSources(
    "nmb",
    seed,
    [
      '<a href="/interest-rate">Interest rate</a>',
      '<a href="/docs/current.pdf#page=2">Tariff schedule</a>',
      '<a href="/docs/current.pdf">Tariff</a>',
      '<a href="https://example.invalid/tariff.pdf">Tariff</a>',
    ].join(""),
  );
  assert.deepEqual(
    rows.map(({ kind, priority }) => [kind, priority]),
    [
      ["tariff", 3],
      ["rate", 1],
    ],
  );
  assert.equal(rows[0]?.discoveredOn, seed);
  assert.equal(discoverSources("nmb", "https://example.invalid", "").length, 0);
});
