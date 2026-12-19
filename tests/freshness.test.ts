import assert from "node:assert/strict";
import { test } from "node:test";
import { verificationFreshness } from "../src/domain/freshness.ts";
import { methodology } from "../src/domain/methodology.ts";
import {
  checkedOnFromLabel,
  readingCheckedOn,
} from "../src/data/checked-on.ts";
import { catalogVersion } from "../src/data/catalog-version.ts";
import { allFeeEvents, bankRecords } from "../src/data/market.ts";

const dayMs = 86_400_000;
const daysLater = (day: string, count: number) =>
  new Date(Date.parse(day + "T00:00:00Z") + count * dayMs)
    .toISOString()
    .slice(0, 10);

test("a check date is current up to its window and due for recheck the day after", () => {
  const checked = "2026-11-28";
  for (const [kind, window] of [
    ["tariff", methodology.tariffMaxDays],
    ["rate", methodology.rateMaxDays],
  ] as const) {
    assert.equal(verificationFreshness(checked, kind, checked), "current");
    assert.equal(
      verificationFreshness(checked, kind, daysLater(checked, window)),
      "current",
    );
    assert.equal(
      verificationFreshness(checked, kind, daysLater(checked, window + 1)),
      "due-for-recheck",
    );
  }
  // The tariff window is the longer one, so a rate is flagged sooner.
  assert.equal(
    verificationFreshness(checked, "tariff", daysLater(checked, 60)),
    "current",
  );
  assert.equal(
    verificationFreshness(checked, "rate", daysLater(checked, 60)),
    "due-for-recheck",
  );
});

test("a missing, malformed or future check date cannot support a figure", () => {
  const today = "2026-12-19";
  assert.equal(verificationFreshness(undefined, "tariff", today), "undated");
  assert.equal(verificationFreshness("", "tariff", today), "undated");
  assert.equal(
    verificationFreshness("24 November 2026", "tariff", today),
    "undated",
  );
  // 30 February is not a calendar day.
  assert.equal(verificationFreshness("2026-02-30", "tariff", today), "undated");
  assert.equal(
    verificationFreshness("2026-12-20", "tariff", today),
    "due-for-recheck",
  );
  assert.equal(
    verificationFreshness("2026-11-28", "tariff", "not a day"),
    "undated",
  );
});

test("a check date printed in an edition label is read, and other labels inherit the catalog date", () => {
  assert.equal(
    checkedOnFromLabel("Bank service charges, checked 24 November 2026"),
    "2026-11-24",
  );
  assert.equal(
    checkedOnFromLabel("Standard Tariff of Charges, checked 7 December 2026"),
    "2026-12-07",
  );
  assert.equal(checkedOnFromLabel("Checked 21 November 2026"), "2026-11-21");
  assert.equal(checkedOnFromLabel("September 2026 tariff"), undefined);
  assert.equal(checkedOnFromLabel("Effective 18 Baisakh 2082"), undefined);
  // 32 November is not a day, so the label yields no date.
  assert.equal(checkedOnFromLabel("checked 32 November 2026"), undefined);

  const label = "Bank service charges, checked 24 November 2026";
  assert.equal(readingCheckedOn({ edition: label }), "2026-11-24");
  // An explicit date wins over the label, and the catalog date fills a label
  // that names only the bank's publication period.
  assert.equal(
    readingCheckedOn({ edition: label, checkedOn: "2026-12-07" }),
    "2026-12-07",
  );
  assert.equal(
    readingCheckedOn({ edition: "September 2026 tariff" }),
    catalogVersion,
  );
});

test("every published fee reading carries a real check date", () => {
  const fees = allFeeEvents();
  assert.ok(fees.length > 0);
  for (const fee of fees) {
    // Judging a date against itself only passes for a real calendar day.
    assert.equal(
      verificationFreshness(
        fee.reading.checkedOn,
        "tariff",
        fee.reading.checkedOn,
      ),
      "current",
      fee.id,
    );
  }
  const readings = bankRecords.flatMap((record) => [
    ...record.dollarCards.readings,
    ...record.mobileBanking.readings,
  ]);
  assert.ok(readings.length > 0);
  for (const reading of readings) {
    assert.equal(
      verificationFreshness(reading.checkedOn, "tariff", reading.checkedOn),
      "current",
      reading.product,
    );
    assert.equal(reading.checkedOn, readingCheckedOn(reading), reading.product);
  }
});
