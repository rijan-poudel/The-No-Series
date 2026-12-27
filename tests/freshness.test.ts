import assert from "node:assert/strict";
import { test } from "node:test";
import { banks } from "../src/data/banks.ts";
import { dollarCardScenarioTariffs } from "../src/data/dollar-card-scenarios.ts";
import { everydayTariffs } from "../src/data/everyday-tariffs.ts";
import { readingsForBank } from "../src/data/tariffs.ts";
import { editionDates } from "../src/editorial/edition-dates.ts";
import {
  readingDateRows,
  readingDatesReport,
} from "../scripts/reading-dates.ts";
import {
  ageInMonths,
  freshness,
  statedDay,
  type EvidenceDates,
} from "../src/domain/freshness.ts";
import { digits, type Copy } from "../src/domain/model.ts";

const TODAY = "2026-12-27";

// The freshness of a reading that states a usable date.
function dated(dates: EvidenceDates, today: string = TODAY, maxDays?: number) {
  const result = freshness(dates, today, maxDays);
  assert.notEqual(result.basis, "none");
  return result as Exclude<typeof result, { basis: "none" }>;
}

test("a stated date resolves to the earliest day it can mean", () => {
  assert.deepEqual(statedDay("2026-11-24"), {
    precision: "day",
    calendar: "gregorian",
    earliest: "2026-11-24",
  });
  assert.deepEqual(statedDay("2026-09"), {
    precision: "month",
    calendar: "gregorian",
    earliest: "2026-09-01",
  });
  // Mangsir 1, 2083 is 17 November 2026 on the published calendar.
  assert.deepEqual(statedDay("bs:2083-08"), {
    precision: "month",
    calendar: "bikram",
    earliest: "2026-11-17",
  });
  assert.deepEqual(statedDay("bs:2083-02-05"), {
    precision: "day",
    calendar: "bikram",
    earliest: "2026-05-19",
  });
});

test("a stated date that is not well formed resolves to nothing", () => {
  for (const value of [
    "",
    "November 2026",
    "2026-9",
    "2026-13",
    "2026-02-30",
    "2026-11-24T00:00:00Z",
    "bs:2083-13",
    "bs:2083-04-32",
    "bs:2083-4",
    // A Gregorian year written as Bikram Sambat.
    "bs:1999-01",
  ]) {
    assert.equal(statedDay(value), null, value);
  }
});

test("a reading without a usable date is undated", () => {
  assert.deepEqual(freshness({}, TODAY), { basis: "none", state: "undated" });
  assert.deepEqual(
    freshness({ publishedOn: "yesterday", checkedOn: "2026-13" }, TODAY),
    { basis: "none", state: "undated" },
  );
});

test("a check date is used before a publication date", () => {
  const dates: EvidenceDates = {
    publishedOn: "2023-09-18",
    checkedOn: "2026-11-24",
  };
  assert.equal(dated(dates).basis, "checked");
  assert.equal(dated(dates).state, "fresh");
  assert.equal(dated({ publishedOn: "2023-09-18" }).state, "aged");
});

test("a month counts from its first day, so its age is never understated", () => {
  assert.deepEqual(dated({ publishedOn: "2026-09" }), {
    basis: "published",
    asOf: "2026-09",
    precision: "month",
    calendar: "gregorian",
    earliestDay: "2026-09-01",
    ageDays: 117,
    state: "aged",
  });
  // Shrawan 2082 begins on 17 July 2025.
  assert.equal(dated({ publishedOn: "bs:2082-04" }).ageDays, 528);
});

test("a day inside the window is fresh and the first day outside it is aged", () => {
  const checked = { checkedOn: "2026-11-24" } satisfies EvidenceDates;
  assert.equal(dated(checked, "2026-11-30").ageDays, 6);
  // The engine keeps a verification on the last day of its window.
  assert.equal(dated(checked, "2027-02-22").ageDays, 90);
  assert.equal(dated(checked, "2027-02-22").state, "fresh");
  assert.equal(dated(checked, "2027-02-23").state, "aged");
  // The rate window is shorter than the tariff window.
  assert.equal(dated(checked, TODAY, 31).state, "aged");
});

test("a date that has not been reached yet has no age", () => {
  // A demonstration build keeps a fixed clock earlier than some check dates.
  assert.deepEqual(dated({ checkedOn: "2026-12-07" }, "2026-11-23"), {
    basis: "checked",
    asOf: "2026-12-07",
    precision: "day",
    calendar: "gregorian",
    earliestDay: "2026-12-07",
    ageDays: 0,
    state: "fresh",
  });
});

test("an age is given in whole months, never less than one", () => {
  assert.equal(ageInMonths(117), 4);
  assert.equal(ageInMonths(528), 17);
  assert.equal(ageInMonths(1201), 39);
  assert.equal(ageInMonths(91), 3);
  assert.equal(ageInMonths(10), 1);
});

test("an edition label states its dates in every form the catalog uses", () => {
  const cases: [string, Record<string, string>][] = [
    [
      "Bank service charges, checked 24 November 2026",
      { checkedOn: "2026-11-24" },
    ],
    ["Checked 24 November 2026", { checkedOn: "2026-11-24" }],
    ["17 September 2026 tariff", { publishedOn: "2026-09-17" }],
    ["September 2026 tariff", { publishedOn: "2026-09" }],
    ["1 June 2026 service charges", { publishedOn: "2026-06-01" }],
    ["Schedule of Charges (eff. 1 June 2026)", { publishedOn: "2026-06-01" }],
    [
      "Standard Tariff of Charges (eff. Bhadra 2083)",
      { publishedOn: "bs:2083-05" },
    ],
    ["FY 2083/84 tariff (eff. Shrawan 2083)", { publishedOn: "bs:2083-04" }],
    ["Shrawan 2082 (August 2025) tariff", { publishedOn: "bs:2082-04" }],
    ["Asadh 2083 (2026) tariff", { publishedOn: "bs:2083-03" }],
    [
      "Fee, Commission, Charges & Rates (2083-02-05)",
      { publishedOn: "2026-05-19" },
    ],
    ["Effective 18 Baisakh 2082", { publishedOn: "2025-05-01" }],
    ["Standard Tariff of Charges", {}],
    ["Fiscal 2083 tariff", {}],
    ["31 June 2026 tariff", {}],
  ];
  for (const [label, expected] of cases) {
    assert.deepEqual(editionDates(label), expected, label);
    for (const date of Object.values(expected))
      assert.ok(statedDay(date), `${label}: ${date}`);
  }
});

test("every stored date is the one its label states", () => {
  const entries: [string, EvidenceDates & { edition: Copy }][] = [];
  for (const [id, tariff] of Object.entries(everydayTariffs))
    if (tariff) entries.push([`everyday ${id}`, tariff]);
  for (const tariff of dollarCardScenarioTariffs)
    entries.push([`card scenario ${tariff.bankId}`, tariff]);
  for (const bank of banks)
    for (const [index, reading] of readingsForBank(bank.id).entries())
      entries.push([`reading ${bank.id} ${index}`, reading]);

  const sorted = (dates: EvidenceDates) =>
    JSON.stringify(
      Object.entries(dates)
        .filter(([, value]) => value !== undefined)
        .sort(),
    );
  const numbers = (text: string) => (digits(text).match(/\d+/g) ?? []).sort();
  const problems: string[] = [];

  for (const [name, { edition, publishedOn, checkedOn }] of entries) {
    const stored = sorted({ publishedOn, checkedOn });
    const label = sorted(editionDates(edition.en));
    if (stored !== label)
      problems.push(`${name}: stored ${stored}, label ${label}`);
    if (stored === "[]") problems.push(`${name}: no date`);
    if (numbers(edition.en).join() !== numbers(edition.ne).join())
      problems.push(`${name}: the two labels state different dates`);
    for (const [field, value] of Object.entries({ publishedOn, checkedOn })) {
      if (value !== undefined && !statedDay(value))
        problems.push(`${name}: ${field} ${value} is not well formed`);
    }
  }

  assert.deepEqual(problems, []);
  // 26 everyday tariffs, 17 card scenarios and 8 hand-coded readings, then
  // the readings derived from them. Each states exactly one date.
  assert.ok(entries.length > 51);
  for (const [, dates] of entries)
    assert.equal(
      [dates.publishedOn, dates.checkedOn].filter(Boolean).length,
      1,
    );
});

test("the reading-dates worklist reports aged banks oldest first", () => {
  const rows = readingDateRows(TODAY);
  assert.equal(rows.length, 27);
  assert.equal(rows.filter((row) => row.state === "aged").length, 14);
  assert.equal(rows.filter((row) => row.state === "fresh").length, 13);
  assert.equal(rows.filter((row) => row.state === "undated").length, 0);
  for (const row of rows) {
    assert.ok(statedDay(row.oldest), `${row.id}: ${row.oldest}`);
    assert.ok(Object.keys(row.cells).length > 0, row.id);
  }
  const report = readingDatesReport(TODAY);
  assert.match(
    report,
    /27 banks have a tariff-type reading: 13 inside the window, 14 aged\./,
  );
  const lines = report.split("\n").filter((line) => line.startsWith("| "));
  // Header, separator, then 27 banks with Prime (2023-09-18) first.
  assert.equal(lines.length, 29);
  assert.match(lines[2], /^\| Prime Commercial Bank \|/);
  assert.match(lines[2], /\| 2023-09-18 \| 1196 days \| aged \|$/);
});
