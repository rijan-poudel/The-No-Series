import assert from "node:assert/strict";
import { test } from "node:test";
import { verificationDate } from "../src/ui/verification-date.ts";

test("verification date formats in English", () => {
  assert.equal(verificationDate("2026-11-17"), "17 Nov 2026");
  assert.equal(verificationDate("2026-11-23"), "23 Nov 2026");
});

test("a date beyond the supported BS table retains a Gregorian label", () => {
  assert.match(verificationDate("2044-04-13"), /13 Apr 2044/);
});
