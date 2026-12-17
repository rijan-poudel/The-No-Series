import { test } from "node:test";
import assert from "node:assert/strict";
import { reportLink, indicatorRow } from "../src/editorial/regulator.ts";
test("regulator reports stay scoped to the department and origin", () => {
  const html =
    '<a href="https://bad.test/bsd/mid-july-2025/"></a><a href="/fisd/july-development-banks/"></a><a href="/bsd/2083-mid-april-2026/"></a>';
  assert.equal(
    reportLink(html, true),
    "https://www.nrb.org.np/fisd/july-development-banks/",
  );
  assert.equal(
    reportLink(html, false),
    "https://www.nrb.org.np/bsd/2083-mid-april-2026/",
  );
});
test("regulator rows require a unique bank and indicator headings", () => {
  const row = "Machhapuchhre Bank 1.00 2.00 3.00 4.00 5.00";
  const text = "Base Spread\nRate\n" + row;
  assert.equal(indicatorRow(text, "machhapuchchhre"), row);
  assert.equal(indicatorRow(row, "machhapuchchhre"), undefined);
  assert.equal(indicatorRow(text, "garima"), undefined);
  assert.equal(indicatorRow(text + "\n" + row, "machhapuchchhre"), undefined);
});
