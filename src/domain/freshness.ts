import { bsToAdIso, isValidBsDate } from "@inicrea/bikram-sambat-core";
import { methodology } from "./methodology.ts";

// A date as a reading states it, kept at the precision that was stated: an ISO
// day ("2026-11-24"), an ISO month ("2026-09"), or a Bikram Sambat month or
// day written "bs:2082-04" or "bs:2083-02-05".
export type StatedDate = string;

// The dates a reading states about itself. A check date is the day the
// publication was read on the bank's site. A publication date is the date the
// bank's document carries. Neither is inferred from the other.
export type EvidenceDates = {
  publishedOn?: StatedDate;
  checkedOn?: StatedDate;
};

export type DateBasis = "checked" | "published";
export type DatePrecision = "day" | "month";

export type StatedDay = {
  precision: DatePrecision;
  calendar: "gregorian" | "bikram";
  // The earliest ISO day the stated date can mean.
  earliest: string;
};

export type Freshness =
  | { basis: "none"; state: "undated" }
  | {
      basis: DateBasis;
      // The stated date, in its original precision.
      asOf: StatedDate;
      precision: DatePrecision;
      calendar: "gregorian" | "bikram";
      earliestDay: string;
      // Whole days from the earliest day to today, never below zero.
      ageDays: number;
      // Aged once the date is older than the verification window.
      state: "fresh" | "aged";
    };

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_MONTH = /^(\d{4})-(\d{2})$/;
const BIKRAM = /^bs:(\d{4})-(\d{2})(?:-(\d{2}))?$/;
const DAY_MS = 86_400_000;

// The same test the calendarDate schema makes, written out because result
// pages run this module in the browser and must not load the schema library.
const isIsoDay = (value: string) => {
  const date = new Date(value + "T00:00:00Z");
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

// Resolve a stated date to the earliest day it can mean, or null when it is
// not well formed.
export function statedDay(value: string): StatedDay | null {
  const bikram = BIKRAM.exec(value);
  if (bikram) {
    const [year, month] = [Number(bikram[1]), Number(bikram[2])];
    const day = bikram[3] === undefined ? 1 : Number(bikram[3]);
    // A Bikram Sambat year below 2000 is a Gregorian year written by mistake.
    if (year < 2000 || !isValidBsDate({ year, month, day })) return null;
    return {
      precision: bikram[3] === undefined ? "month" : "day",
      calendar: "bikram",
      earliest: bsToAdIso({ year, month, day }),
    };
  }
  if (ISO_MONTH.test(value)) {
    const first = `${value}-01`;
    return isIsoDay(first)
      ? { precision: "month", calendar: "gregorian", earliest: first }
      : null;
  }
  if (ISO_DAY.test(value) && isIsoDay(value)) {
    return { precision: "day", calendar: "gregorian", earliest: value };
  }
  return null;
}

// How old a reading's own dates say it is. A check date says more than a
// publication date, so it is used when the reading states both. `today` is an
// ISO day.
export function freshness(
  dates: EvidenceDates,
  today: string,
  maxDays: number = methodology.tariffMaxDays,
): Freshness {
  const stated: readonly [DateBasis, StatedDate | undefined][] = [
    ["checked", dates.checkedOn],
    ["published", dates.publishedOn],
  ];
  for (const [basis, value] of stated) {
    const day = value ? statedDay(value) : null;
    if (!value || !day) continue;
    const ageDays = Math.max(
      0,
      Math.floor((Date.parse(today) - Date.parse(day.earliest)) / DAY_MS),
    );
    return {
      basis,
      asOf: value,
      precision: day.precision,
      calendar: day.calendar,
      earliestDay: day.earliest,
      ageDays,
      state: ageDays > maxDays ? "aged" : "fresh",
    };
  }
  return { basis: "none", state: "undated" };
}

// An age in whole months for readers, never below one.
export function ageInMonths(ageDays: number) {
  return Math.max(1, Math.round(ageDays / 30.4375));
}
