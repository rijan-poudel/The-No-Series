// Prints, for each bank, the date its tariff-type readings state and how old
// that makes them on a given day, oldest first. It is a re-check worklist.
// Read-only: no network, no writes, and it changes no reading.
//   node scripts/reading-dates.ts [--today YYYY-MM-DD]
import { banks } from "../src/data/banks.ts";
import { dollarCardScenarioTariffs } from "../src/data/dollar-card-scenarios.ts";
import { everydayTariffs } from "../src/data/everyday-tariffs.ts";
import { readingsForBank } from "../src/data/tariffs.ts";
import {
  freshness,
  type EvidenceDates,
  type Freshness,
} from "../src/domain/freshness.ts";
import { methodology } from "../src/domain/methodology.ts";
import { calendarDate, nepalDate } from "../src/domain/model.ts";

// The dated documents the site shows for a bank, in column order.
const KINDS = [
  "Everyday tariff",
  "Card schedule",
  "Card scenario",
  "Mobile schedule",
] as const;
type Kind = (typeof KINDS)[number];

function documentsFor(bankId: string): Partial<Record<Kind, EvidenceDates>> {
  const readings = readingsForBank(bankId);
  const card = readings.find((reading) => reading.subject !== "mobile-banking");
  // A bank's own mobile schedule comes before the one derived from its
  // everyday tariff, so the first one states the date that matters.
  const mobile = readings.find(
    (reading) => reading.subject === "mobile-banking",
  );
  const scenario = dollarCardScenarioTariffs.find(
    (tariff) => tariff.bankId === bankId,
  );
  return {
    "Everyday tariff": everydayTariffs[bankId as keyof typeof everydayTariffs],
    "Card schedule": card,
    ...(scenario ? { "Card scenario": scenario } : {}),
    "Mobile schedule": mobile,
  };
}

// The stored form of a date, as an editor writes it.
function stated(fresh: Freshness): string {
  return fresh.basis === "none" ? "no date" : `${fresh.basis} ${fresh.asOf}`;
}

export type ReadingDateRow = {
  id: string;
  bank: string;
  cells: Partial<Record<Kind, string>>;
  // The earliest day among the bank's dated documents.
  oldest: string;
  ageDays: number;
  state: Freshness["state"];
};

export function readingDateRows(today: string): ReadingDateRow[] {
  return banks.flatMap((bank) => {
    const documents = Object.entries(documentsFor(bank.id)).flatMap(
      ([kind, document]) =>
        document ? [[kind as Kind, document] as const] : [],
    );
    if (!documents.length) return [];
    const dated = documents.flatMap(([kind, document]) => {
      const fresh = freshness(document, today);
      return fresh.basis === "none" ? [] : [{ kind, fresh }];
    });
    // A bank is as old as its oldest dated document.
    const oldest = dated.length
      ? dated.reduce((a, b) =>
          b.fresh.earliestDay < a.fresh.earliestDay ? b : a,
        )
      : undefined;
    return [
      {
        id: bank.id,
        bank: bank.name,
        cells: Object.fromEntries(
          documents.map(([kind, document]) => [
            kind,
            stated(freshness(document, today)),
          ]),
        ),
        oldest: oldest?.fresh.earliestDay ?? "",
        ageDays: oldest?.fresh.ageDays ?? 0,
        state: oldest?.fresh.state ?? "undated",
      },
    ];
  });
}

export function readingDatesReport(today: string) {
  const order = { aged: 0, undated: 1, fresh: 2 } as const;
  const rows = readingDateRows(today).sort(
    (a, b) =>
      order[a.state] - order[b.state] ||
      a.oldest.localeCompare(b.oldest) ||
      a.bank.localeCompare(b.bank),
  );
  const count = (state: Freshness["state"]) =>
    rows.filter((row) => row.state === state).length;
  return [
    `Reading dates on ${today}. A reading is aged once its date is older than ${methodology.tariffMaxDays} days.`,
    "",
    `${rows.length} banks have a tariff-type reading: ${count("fresh")} inside the window, ${count("aged")} aged${count("undated") ? `, ${count("undated")} without a date` : ""}.`,
    "",
    `| Bank | ${KINDS.join(" | ")} | Oldest day | Age | State |`,
    `| --- | ${KINDS.map(() => "---").join(" | ")} | --- | --- | --- |`,
    ...rows.map(
      (row) =>
        `| ${row.bank} | ${KINDS.map((kind) => row.cells[kind] ?? "").join(" | ")} | ${row.oldest} | ${row.ageDays} days | ${row.state} |`,
    ),
  ].join("\n");
}

if (import.meta.main) {
  const flag = process.argv.indexOf("--today");
  const given = flag >= 0 ? process.argv[flag + 1] : undefined;
  if (given && !calendarDate.safeParse(given).success) {
    console.error("Usage: node scripts/reading-dates.ts [--today YYYY-MM-DD]");
    process.exit(2);
  }
  console.log(readingDatesReport(given ?? nepalDate(new Date())));
}
