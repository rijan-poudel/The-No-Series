import assert from "node:assert/strict";
import { test } from "node:test";
import {
  locationsForBank,
  matchInstitutionsByLocation,
} from "../src/data/locations.ts";

test("location matcher finds cooperatives and banks in Kailali, Nawalpur, and Jhapa", () => {
  const dhangadhi = matchInstitutionsByLocation("dhangadhi");
  assert.ok(dhangadhi.matches.some((m) => m.bank.id === "kisan-coop"));
  assert.ok(dhangadhi.matches.some((m) => m.bank.id === "navajeevan-coop"));
  const kisan = dhangadhi.matches.find((m) => m.bank.id === "kisan-coop")!;
  assert.equal(kisan.matchKind, "head-office");
  assert.equal(kisan.mobileApp, "Kisan Smart");

  const nawalpur = matchInstitutionsByLocation("nawalpur");
  assert.ok(nawalpur.matches.some((m) => m.bank.id === "vyccu-coop"));
  assert.equal(
    nawalpur.matches.find((m) => m.bank.id === "vyccu-coop")?.matchKind,
    "head-office",
  );

  const birtamod = matchInstitutionsByLocation("birtamod");
  assert.ok(birtamod.matches.some((m) => m.bank.id === "sahara-coop"));
  assert.ok(birtamod.matches.some((m) => m.bank.id === "nmc-coop"));
});

test("location matcher prioritizes verified IPS branch matches over licensed-only", () => {
  const pokhara = matchInstitutionsByLocation("pokhara");
  assert.ok(pokhara.matches.length > 0);
  const first = pokhara.matches[0];
  assert.equal(first.matchKind, "branch-listed");
  assert.ok(first.ipsBranchCount > 0);
  assert.ok(locationsForBank("nepal").some((l) => l.label === "Kathmandu"));
  assert.ok(locationsForBank("kisan-coop").some((l) => l.label === "Lamki"));
});
