import { createHash } from "node:crypto";

export type AutoStatus =
  "auto-observed" | "conflicted" | "missing" | "unavailable" | "stale";

export type AutoExtractedMetric = {
  value: string;
  unit: "%" | "NPR";
  locator: string;
  excerpt: string;
  effectiveLabel?: string;
};

export type AutoBankObservation = {
  bankId: string;
  sourceUrl: string;
  checkedOn: string;
  contentHash?: string;
  status: AutoStatus;
  reader: "html" | "pdf" | "image" | "browser" | "none";
  effectiveLabel?: string;
  fd12?: AutoExtractedMetric | null;
  savings?: AutoExtractedMetric | null;
  mobileAnnualNpr?: AutoExtractedMetric | null;
  latestMediaUrl?: string;
  note?: string;
  conflictValues?: string[];
  previousFd12?: string;
  previousSavings?: string;
};

export type AutoObservationsFile = {
  schemaVersion: 1;
  lastRunAt: string | null;
  runner: string;
  observations: Record<string, AutoBankObservation>;
};

export type AutoSyncStatus = {
  schemaVersion: 1;
  lastRunAt: string | null;
  lastSuccessAt: string | null;
  totalInstitutions: number;
  scanned: number;
  observed: number;
  conflicted: number;
  unavailable: number;
  changesDetected: number;
  freeStack: true;
  note: string;
};

const DEVANAGARI_DIGITS = "०१२३४५६७८९";
export function normalizeDigits(input: string): string {
  return input.replace(/[०-९]/g, (ch) => String(DEVANAGARI_DIGITS.indexOf(ch)));
}

function decodeEntities(raw: string): string {
  return raw
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#x25;|&percnt;/gi, "%")
    .replace(/&ge;|&#8805;/gi, "≥")
    .replace(/&le;|&#8804;/gi, "≤")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"');
}

function stripTags(raw: string): string {
  return normalizeDigits(
    decodeEntities(raw.replace(/<[^>]+>/g, " "))
      .replace(/\s+/g, " ")
      .trim(),
  );
}

export function stripHtmlToLines(html: string): string[] {
  const cleaned = html
    .replace(
      /<!--[\s\S]*?-->|<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1>/gi,
      " ",
    )
    .replace(/<\/?(?:tr|p|div|li|br|h[1-6]|section|article)\b[^>]*>/gi, "\n")
    .replace(/<\/?(?:td|th)\b[^>]*>/gi, " | ");

  return normalizeDigits(decodeEntities(cleaned.replace(/<[^>]*>/g, " ")))
    .split(/[\r\n\f]+/)
    .map((line) =>
      line
        .replace(/\s+/g, " ")
        .replace(/(?:\|\s*){2,}/g, "| ")
        .replace(/^\|\s*|\s*\|$/g, "")
        .trim(),
    )
    .filter((line) => line.length >= 4 && line.length <= 420);
}

export type ParsedTable = {
  heading: string;
  rows: string[][];
};

/**
 * Parses HTML <table> blocks preserving exact row/column structure and nearby heading context.
 */
export function parseHtmlTables(html: string): ParsedTable[] {
  const cleaned = html.replace(
    /<!--[\s\S]*?-->|<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1>/gi,
    " ",
  );
  const tables: ParsedTable[] = [];
  for (const match of cleaned.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)) {
    const start = match.index ?? 0;
    const before = stripTags(cleaned.slice(Math.max(0, start - 500), start));
    const heading = before.slice(-180);
    const rows: string[][] = [];
    for (const [, tr] of match[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const cells = [
        ...tr.matchAll(/<(?:td|th)\b[^>]*>([\s\S]*?)<\/(?:td|th)>/gi),
      ]
        .map((m) => stripTags(m[1]))
        .filter((cell) => cell.length > 0);
      if (cells.length > 0) rows.push(cells);
    }
    if (rows.length >= 1) tables.push({ heading, rows });
  }
  return tables;
}

const BS_MONTHS =
  "(?:baisakh|baishakh|jestha|ashar|ashadh|shrawan|bhadra|asoj|ashoj|kartik|mangsir|mangshir|mansir|poush|paush|push|magh|falgun|chaitra)";
const EN_MONTHS =
  "(?:january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)";

const EFFECTIVE_DATE_PATTERNS = [
  new RegExp(
    `(?:effective|applicable|with effect from|w\\.e\\.f\\.?|revised on)\\s*(?:from|date)?\\s*[:\\-–]*\\s*([^|;,]{4,52}\\b(?:20\\d{2})\\b)`,
    "i",
  ),
  new RegExp(
    `\\b(?:\\d{1,2}(?:st|nd|rd|th)?\\s+)?${BS_MONTHS}\\s*(?:\\d{1,2},?\\s*)?208\\d\\b`,
    "i",
  ),
  new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?\\s+${EN_MONTHS},?\\s+202\\d\\b`, "i"),
  new RegExp(`\\b${EN_MONTHS}\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+202\\d\\b`, "i"),
];

export function extractEffectiveLabel(
  lines: readonly string[],
): string | undefined {
  const isRecentYear = (label: string) => {
    const ad = label.match(/\b(20\d{2})\b/);
    if (ad && Number(ad[1]) < 2025) return false;
    const bs = label.match(/\b(20[78]\d)\b/);
    if (bs && Number(bs[1]) < 2082) return false;
    return true;
  };
  const cleanLabel = (raw: string) =>
    raw
      .replace(/^[:\s\-–,(]+/, "")
      .replace(/\b(?:from|date)\b\s*/i, "")
      .replace(/[()]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  for (const line of lines.slice(0, 220)) {
    const explicit = line.match(EFFECTIVE_DATE_PATTERNS[0]);
    if (explicit) {
      const label = cleanLabel(explicit[1] ?? explicit[0]);
      if (label.length >= 6 && label.length <= 60 && isRecentYear(label)) {
        return label;
      }
    }
  }
  for (const line of lines.slice(0, 220)) {
    if (
      /\b(?:news|tender|vacancy|blog|post|published|established|since|copyright|©|base\s*rate)\b/i.test(
        line,
      )
    ) {
      continue;
    }
    for (const pattern of EFFECTIVE_DATE_PATTERNS.slice(1)) {
      const match = line.match(pattern);
      if (match) {
        const label = cleanLabel(match[1] ?? match[0]);
        if (label.length >= 6 && label.length <= 60 && isRecentYear(label)) {
          return label;
        }
      }
    }
  }
  return undefined;
}

const PERCENT_PATTERN = /\b(\d{1,2}(?:\.\d{1,2})?)\s*%/g;
const EXCLUDE_RATE_LINE =
  /loan|credit|overdraft|base\s*rate|spread|margin|staff|penalty|penal|late\s*fee|premium|discount|cash\s*back|tax|tds|vat|service\s*charge|commission|renewal|issuance|reload|usd|dollar|eur|gbp|aud|inr|jpy|cny|foreign|fc(?:y)?\b|coupon|whichever|\bplus\b|\+|recurring|corporate|remittance|remit\b|lumsum|lump\s*sum|कर्जा|आधारदर|आधार\s*दर|प्रिमियम|प्रीमयम|धितो/i;
const EXCLUDE_MARKETING =
  /\b(?:earn|competitive|attractive|enjoy|flexible|starting\s*from|apply\s*now|open\s*now|free\s*passbook|easy\s*withdrawals?)\b|\bup\s*to\s*\d+(?:\.\d+)?\s*%/i;

function validPercent(raw: string, min: number, max: number): number | null {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

function parseCellRate(cell: string, min: number, max: number): number | null {
  const trimmed = cell.replace(/p\.?a\.?/gi, "").trim();
  const pct = trimmed.match(/^(\d{1,2}(?:\.\d{1,2})?)\s*%$/);
  if (pct) return validPercent(pct[1], min, max);
  if (/^\d{1,2}\.\d{2}$/.test(trimmed)) return validPercent(trimmed, min, max);
  return null;
}

function uniqueSorted(values: number[]): number[] {
  return [...new Set(values.map((v) => Number(v.toFixed(2))))].sort(
    (a, b) => a - b,
  );
}

function isBelowOneYear(text: string): boolean {
  return /(?:<\s*|\b(?:below|less\s*than|under|before)\s*)(?:1\s*year|one\s*year|12\s*months?)\b/i.test(
    text,
  );
}

function isAboveOneYear(text: string): boolean {
  return /\b(?:above|over|more\s*than|exceeding)\s*(?:1\s*year|1\s*years|one\s*year|12\s*months?)\b/i.test(
    text,
  );
}

function matchesOneYearTerm(text: string): boolean {
  if (isBelowOneYear(text) || isAboveOneYear(text)) return false;
  return (
    /≥\s*1\s*year\s*and\s*<\s*2\s*years?/i.test(text) ||
    /\b(?:1\s*year\b|one\s*year\b|12\s*months?\b|12\s*m\b|upto\s*1\s*year|up\s*to\s*1\s*year|3\s*months?\s*(?:to|[-–]|upto|up\s*to)\s*(?:1\s*year|12\s*months?|below\s*2\s*years?|below\s*3\s*years?|2\s*years?|3\s*years?|5\s*years?)|6\s*months?\s*(?:to|[-–]|upto|up\s*to)\s*(?:1\s*year|12\s*months?|below\s*2\s*years?|below\s*3\s*years?|2\s*years?|3\s*years?|5\s*years?)|above\s*6\s*months?\s*(?:to|[-–])\s*(?:1\s*year|12\s*months?)|1\s*year\s*(?:to|[-–]|upto|up\s*to)\s*(?:below\s*2|2\s*years?|3\s*years?|5\s*years?)|12\s*months?\s*(?:to|[-–])\s*(?:below\s*24|24\s*months?))/i.test(
      text,
    ) ||
    /1\s*वर्ष\s*(?:देखि|देखी|वा\s*सो\s*भन्दा\s*माथि)/.test(text)
  );
}

/**
 * In two-column bank PDFs (e.g. Standard Chartered), `pdftotext -layout` puts a deposit
 * row on the left and a lending/loan row on the right separated by 3+ spaces.
 * Trim to the left-hand column before applying loan/base-rate exclusions.
 */
function leftPdfColumn(line: string): string {
  const parts = line
    .split(/\s{3,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length < 2) return line;
  const loanIdx = parts.findIndex((p) =>
    /\b(?:base\s*rate|cash\s*credit|short\s*term\s*loan|term\s*loan|home\s*loan|personal\s*loan|auto\s*loan|working\s*capital|small\s*business\s*loan|import\s*loan|export\s*loan|overdraft)\b/i.test(
      p,
    ),
  );
  if (loanIdx > 0) return parts.slice(0, loanIdx).join("  ");
  return line;
}

function extractRowRates(line: string, min: number, max: number): number[] {
  const explicit = [...line.matchAll(PERCENT_PATTERN)]
    .map((m) => validPercent(m[1], min, max))
    .filter((n): n is number => n !== null);
  if (explicit.length > 0) return explicit;
  if (line.includes("|")) {
    return line
      .split("|")
      .map((c) => parseCellRate(c, min, max))
      .filter((n): n is number => n !== null);
  }
  // Support whitespace-separated PDF/OCR columns (e.g. "Normal Saving Account  2.75  As per Note 2")
  return line
    .split(/\s+/)
    .map((tok) => tok.replace(/[,)]+$/, ""))
    .filter((tok) => /^\d{1,2}\.\d{2}$/.test(tok))
    .map((tok) => validPercent(tok, min, max))
    .filter((n): n is number => n !== null);
}

/**
 * Some bank pages put term bands in column headers and the customer scope
 * ("Individual", "Institutional") in the first cell of each row. Read only
 * the exact one-year column on an explicit individual/NPR row.
 */
function extractTransposedFdCandidates(
  tables: readonly ParsedTable[],
  effectiveLabel?: string,
): { metric: AutoExtractedMetric | null; conflictValues?: string[] } {
  const matches: { rate: number; excerpt: string }[] = [];
  for (const table of tables) {
    const firstRowText = table.rows[0]?.join(" | ") ?? "";
    if (
      /\bfcy\b|foreign\s*currency|\busd\b|\beur\b|\bgbp\b|\baud\b|loan|credit|base\s*rate/i.test(
        firstRowText,
      )
    ) {
      continue;
    }
    const headerIdx = table.rows.findIndex(
      (row) =>
        row.length >= 3 &&
        !row.some((c) => parseCellRate(c, 0.5, 18) !== null) &&
        row.filter((c) => matchesOneYearTerm(c)).length >= 1,
    );
    if (headerIdx < 0) continue;
    const header = table.rows[headerIdx];
    const termCols = header
      .map((c, idx) => (matchesOneYearTerm(c) ? idx : -1))
      .filter((idx) => idx >= 0);
    if (!termCols.length) continue;
    const tableScope =
      table.heading + " " + firstRowText + " " + header.join(" | ");
    if (!/fixed\s*deposit|term\s*deposit|मुद्दती/i.test(tableScope)) continue;
    if (
      /\bfcy\b|foreign\s*currency|\busd\b|\beur\b|\bgbp\b|\baud\b/i.test(
        tableScope,
      )
    ) {
      continue;
    }

    for (const row of table.rows.slice(headerIdx + 1)) {
      const label = row[0] ?? "";
      if (
        !/^\s*(?:\(?[a-z0-9]+\)?\s*)?(?:individual|personal|व्यक्तिगत)\b/i.test(
          label,
        ) ||
        /institutional|non[-\s]?individual|remit|संस्थागत/i.test(row.join(" | "))
      ) {
        continue;
      }
      const rates = uniqueSorted(
        termCols
          .map((col) => parseCellRate(row[col] ?? "", 1.0, 18.0))
          .filter((n): n is number => n !== null),
      );
      if (rates.length === 1) {
        matches.push({
          rate: rates[0],
          excerpt: row.join(" | ").slice(0, 200),
        });
      } else if (rates.length > 1) {
        return {
          metric: null,
          conflictValues: rates.map((v) => v.toFixed(2)),
        };
      }
    }
  }
  if (!matches.length) return { metric: null };
  const distinct = uniqueSorted(matches.map((m) => m.rate));
  if (distinct.length > 1) {
    return {
      metric: null,
      conflictValues: distinct.map((v) => v.toFixed(2)),
    };
  }
  return {
    metric: {
      value: distinct[0].toFixed(2),
      unit: "%",
      locator: "Auto-extracted 12m individual NPR FD table column",
      excerpt: matches[0].excerpt,
      ...(effectiveLabel ? { effectiveLabel } : {}),
    },
  };
}

/**
 * Some retail FD tables list two NPR rate columns for the same term band:
 * "In person" and "Mobile App". Only the in-person column is the ordinary
 * counter rate; the app column is a channel-specific uplift.
 */
function extractInPersonFdCandidates(
  tables: readonly ParsedTable[],
  effectiveLabel?: string,
): { metric: AutoExtractedMetric | null; conflictValues?: string[] } {
  const matches: { rate: number; excerpt: string }[] = [];
  for (const table of tables) {
    const headerIdx = table.rows.findIndex(
      (row) =>
        row.length >= 2 &&
        !row.some((c) => parseCellRate(c, 0.5, 18) !== null) &&
        row.some(
          (c) => /in[-\s]?person/i.test(c) && /%|per\s*annum/i.test(c),
        ) &&
        row.some((c) => /mobile|app\b/i.test(c) && /%|per\s*annum/i.test(c)),
    );
    if (headerIdx < 0) continue;
    const header = table.rows[headerIdx];
    // When the term column has no header cell, rate headers start at column 0
    // while data rows start with the term band at column 0.
    const shift = /%|per\s*annum/i.test(header[0] ?? "") ? 1 : 0;
    const inPersonCol =
      header.findIndex((c) => /in[-\s]?person/i.test(c)) + shift;
    const rateCols = header
      .map((c, idx) =>
        /%|per\s*annum/i.test(c) && idx + shift !== inPersonCol
          ? idx + shift
          : -1,
      )
      .filter((idx) => idx >= 0);
    if (!rateCols.length) continue;
    // Only the immediately preceding section heading scopes these rate columns;
    // earlier rows in the same table may be unrelated remittance savings products.
    const precedingContext = table.rows
      .slice(Math.max(0, headerIdx - 3), headerIdx)
      .map((row) => row.join(" | "))
      .filter((text) => !/\d\.\d{2}/.test(text))
      .join(" ");
    if (
      !/individual/i.test(precedingContext) ||
      !/fixed\s*deposit|term\s*deposit/i.test(precedingContext) ||
      /institutional|fcy\b|foreign\s*currency|remit/i.test(precedingContext)
    ) {
      continue;
    }

    for (const row of table.rows.slice(headerIdx + 1)) {
      const joined = row.join(" | ");
      if (
        /institutional|fcy\b|foreign\s*currency|remit|loan|usd|eur|gbp/i.test(
          joined,
        )
      ) {
        break;
      }
      if (!matchesOneYearTerm(row[0] ?? "")) continue;
      const rates = [inPersonCol, ...rateCols].map((col) =>
        parseCellRate(row[col] ?? "", 1.0, 18.0),
      );
      if (rates.some((r) => r === null)) continue;
      matches.push({
        rate: rates[0] as number,
        excerpt: joined.slice(0, 200),
      });
    }
  }
  if (!matches.length) return { metric: null };
  const distinct = uniqueSorted(matches.map((m) => m.rate));
  if (distinct.length > 1) {
    return { metric: null, conflictValues: distinct.map((v) => v.toFixed(2)) };
  }
  return {
    metric: {
      value: distinct[0].toFixed(2),
      unit: "%",
      locator: "Auto-extracted 12m individual NPR in-person FD rate",
      excerpt: matches[0].excerpt,
      ...(effectiveLabel ? { effectiveLabel } : {}),
    },
  };
}

/**
 * Column-aware extraction across parsed HTML <table> blocks!
 * Reads header rows (`Individual`, `Institution`, `Remittance`, `Savings`) so multi-column
 * Nepali bank tables resolve to the EXACT individual NPR rate column without guessing.
 */
export function extractFromHtmlTables(
  tables: readonly ParsedTable[],
  effectiveLabel?: string,
): {
  fd12: { metric: AutoExtractedMetric | null; conflictValues?: string[] };
  savings: { metric: AutoExtractedMetric | null; conflictValues?: string[] };
  hasOneYearFdRow: boolean;
} {
  const fdCandidates: { rate: number; excerpt: string; score: number }[] = [];
  const savCandidates: { rate: number; excerpt: string; score: number }[] = [];
  let hasOneYearFdRow = false;

  for (const table of tables) {
    // Check the table's OWN first header row (not stray text from the previous table!)
    // so Nepal SBI's NPR FD table (preceded by an FCY note) and Reliance's FD table
    // (preceded by a "+1% remittance" footnote) are NOT wrongly discarded!
    const firstRowText = table.rows[0]?.join(" | ") ?? "";
    // "Deposit and Lending Interest Rates" is a mixed page title above a retail
    // savings table. Only skip lending when no deposit/saving scope appears in it.
    const hardSkip =
      /\bfcy\b|foreign\s*currency|\busd\b|\beur\b|\bgbp\b|\baud\b|loan\s*products?|credit\s*products?|emi\s*products?|base\s*rate|spread\s*rate/i.test(
        firstRowText,
      );
    const lendingOnly =
      /lending\s*interest/i.test(firstRowText) &&
      !/deposit|saving/i.test(firstRowText);
    if (hardSkip || lendingOnly) {
      continue;
    }
    const tableContext = table.heading + " " + firstRowText;
    // Skip tables whose heading is strictly loans/lending (and contains no deposit mention)
    if (
      /\b(?:loan\s*rates?|lending\s*interest|emi\s*product|credit\s*product)\b/i.test(
        table.heading,
      ) &&
      !/deposit|saving/i.test(table.heading)
    ) {
      continue;
    }

    let individualCol = -1;
    let institutionalOnlySection = false;
    let individualSection = /individual|personal/i.test(tableContext);
    let fdSection =
      /fixed\s*deposit|term\s*deposit|मुद्दती|periodic\s*savings/i.test(
        tableContext,
      );
    let remittanceSection = false;

    for (const row of table.rows) {
      const joined = row.join(" | ");
      // Detect column header row BEFORE sub-header detection so tables with a
      // "Personal-Remittance" or "Individual (Remit)" column don't get flagged as remittance-only!
      const hasRateInRow = row.some((c) => parseCellRate(c, 0.5, 18) !== null);
      if (
        !hasRateInRow &&
        row.some(
          (c) => /\b(?:individuals?|personal)\b/i.test(c) && !/remit/i.test(c),
        )
      ) {
        const idx = row.findIndex(
          (c) =>
            /\b(?:individuals?|personal)\b/i.test(c) &&
            !/remit|institutional|corporate/i.test(c),
        );
        if (idx >= 0) {
          individualCol = idx;
          individualSection = true;
          institutionalOnlySection = false;
          remittanceSection = false;
        }
        if (/fixed\s*deposit|term\s*deposit|मुद्दती/i.test(joined)) {
          fdSection = true;
        }
        continue;
      }

      // A single-cell "Individual-Remittance" section heading is not a retail
      // individual-rate scope. End the previous individual section before its
      // higher remittance rows so they cannot conflict with the ordinary rate.
      const hasNonRemittanceIndividualHeader = row.some(
        (cell) =>
          /\b(?:individuals?|personal)\b/i.test(cell) && !/remit/i.test(cell),
      );
      if (
        !hasRateInRow &&
        /remittance|remit\b/i.test(joined) &&
        !hasNonRemittanceIndividualHeader
      ) {
        remittanceSection = true;
        individualSection = false;
        individualCol = -1;
        continue;
      }

      // Detect sub-headers inside multi-section tables (like Nepal Bank / ADBL / Nabil / NMB)
      if (
        !hasRateInRow &&
        /\b(?:institutional|institution)\b/i.test(joined) &&
        !/individual/i.test(joined)
      ) {
        institutionalOnlySection = true;
        individualSection = false;
        continue;
      }
      if (
        /remittance|remit\b/i.test(joined) &&
        !/individual/i.test(joined) &&
        !/\d\.\d{2}/.test(joined)
      ) {
        remittanceSection = true;
        continue;
      }
      if (/fcy\s*fixed|foreign\s*currency/i.test(joined)) {
        fdSection = false;
        continue;
      }
      if (
        /fixed\s*deposit|term\s*deposit|मुद्दती/i.test(joined) &&
        row.length <= 4 &&
        !/\d\.\d{2}/.test(joined)
      ) {
        fdSection = true;
        institutionalOnlySection = false;
        remittanceSection = false;
      }

      if (EXCLUDE_MARKETING.test(joined)) continue;

      if (
        (fdSection ||
          /fixed\s*deposit|\bfd\b|periodic\s*savings|≥\s*1\s*year/i.test(
            joined,
          )) &&
        matchesOneYearTerm(joined)
      ) {
        hasOneYearFdRow = true;
      }

      // 1. Savings detection (general / normal / ordinary savings, English + Nepali)
      // Exclude "call/remittance/fixed" rows, NOT whole tables just because a heading mentions them.
      const savingsLabel = (row[0] ?? "").trim();
      // Plain "<Bank> Saving Account" / "CORPORATE SAVING A/C" / "Other Saving Account"
      // rows are the ordinary savings product even when the bank name itself contains
      // a word like "Corporate" that the general exclusion list rejects.
      const plainNamedSavings =
        /^(?:(?:[A-Z][a-z]+|CORPORATE)\s+)?(?:SAVING|SAVINGS)\s*(?:A\/C|ACCOUNT)$/i.test(
          savingsLabel,
        ) &&
        !/remit|staff|senior|student|golden|patron|shareholder|social\s*security|special|premium/i.test(
          savingsLabel,
        );
      if (
        (plainNamedSavings || !EXCLUDE_RATE_LINE.test(joined)) &&
        !/fixed\s*deposit|call\s*deposit|current\s*account/i.test(joined) &&
        (plainNamedSavings ||
          /(?:\b(?:normal|general|ordinary|samanya)\s*(?:saving|savings|bachat)\b)/i.test(
            joined,
          ) ||
          /(?:साधारण|सामान्य)\s*बचत/.test(joined))
      ) {
        const rateCells = row
          .map((c) => parseCellRate(c, 0.5, 12.0))
          .filter((n): n is number => n !== null);
        if (rateCells.length === 1) {
          savCandidates.push({
            rate: rateCells[0],
            excerpt: joined.slice(0, 200),
            score: /normal|general|साधारण|सामान्य/i.test(joined) ? 2 : 1,
          });
        }
      }

      // 2. Fixed Deposit 12-month individual NPR detection
      if (institutionalOnlySection || remittanceSection) continue;
      if (/institutional/i.test(joined) && !/individual/i.test(joined))
        continue;
      if (
        /loan|credit|overdraft|base\s*rate|spread|coupon|whichever|lumsum|lump\s*sum|remit/i.test(
          joined,
        )
      ) {
        continue;
      }
      if (/fcy\b|foreign\s*currency|usd|eur|gbp/i.test(joined)) continue;
      if (
        !fdSection &&
        !/fixed\s*deposit|\bfd\b|periodic\s*savings|≥\s*1\s*year/i.test(joined)
      ) {
        continue;
      }
      if (!matchesOneYearTerm(joined)) continue;

      let chosenRate: number | null = null;
      let score = 1;

      // Case A: Exact column index from table header (most reliable!)
      if (individualCol >= 0 && individualCol < row.length) {
        const colRate = parseCellRate(row[individualCol], 1.0, 18.0);
        if (colRate !== null) {
          chosenRate = colRate;
          score = 4;
        }
      }

      // Case B: One rate cell is only safe when this row or its section explicitly
      // scopes the product to individual/personal deposits. Otherwise an institutional
      // row with a one-year band can look exactly like a retail row.
      if (chosenRate === null) {
        const rates = row
          .map((c) => parseCellRate(c, 1.0, 18.0))
          .filter((n): n is number => n !== null);
        const isExplicitInd =
          /\bindividual\b|\bpersonal\b/i.test(joined) || individualSection;
        if (rates.length === 1 && isExplicitInd) {
          chosenRate = rates[0];
          score = 3;
        }
      }

      if (chosenRate !== null) {
        if (/\b1\s*year\b|\b12\s*month/i.test(joined)) score += 1;
        if (/cumulative/i.test(joined)) score -= 1;
        fdCandidates.push({
          rate: chosenRate,
          excerpt: joined.slice(0, 200),
          score,
        });
      }
    }
  }

  const pickBest = (
    items: { rate: number; excerpt: string; score: number }[],
    locator: string,
  ): { metric: AutoExtractedMetric | null; conflictValues?: string[] } => {
    if (!items.length) return { metric: null };
    const top = Math.max(...items.map((x) => x.score));
    const best = items.filter((x) => x.score === top);
    const distinct = uniqueSorted(best.map((x) => x.rate));
    if (distinct.length > 1) {
      return {
        metric: null,
        conflictValues: distinct.map((v) => v.toFixed(2)),
      };
    }
    return {
      metric: {
        value: distinct[0].toFixed(2),
        unit: "%",
        locator,
        excerpt: best[0].excerpt,
        ...(effectiveLabel ? { effectiveLabel } : {}),
      },
    };
  };

  const fd12 = pickBest(
    fdCandidates,
    "Auto-extracted 12m individual NPR FD table row",
  );
  const transposed = extractTransposedFdCandidates(tables, effectiveLabel);
  if (transposed.conflictValues && !fd12.metric && !fd12.conflictValues) {
    fd12.metric = null;
    fd12.conflictValues = transposed.conflictValues;
  } else if (transposed.metric && !fd12.metric && !fd12.conflictValues) {
    fd12.metric = transposed.metric;
  }
  if (!fd12.metric && !fd12.conflictValues) {
    const inPerson = extractInPersonFdCandidates(tables, effectiveLabel);
    if (inPerson.conflictValues) {
      fd12.conflictValues = inPerson.conflictValues;
    } else if (inPerson.metric) {
      fd12.metric = inPerson.metric;
    }
  }

  return {
    fd12,
    savings: pickBest(
      savCandidates,
      "Auto-extracted general savings table row",
    ),
    hasOneYearFdRow,
  };
}

export function extractFd12Candidate(
  lines: readonly string[],
  effectiveLabel?: string,
): { metric: AutoExtractedMetric | null; conflictValues?: string[] } {
  const matches: { rate: number; line: string; score: number }[] = [];
  let inInstitutionalSection = false;
  let inIndividualSection = false;
  let inFdSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = normalizeDigits(leftPdfColumn(lines[i]));
    if (
      /^\s*(?:\([a-z0-9]\)|\d+[.)])?\s*(?:fixed|term)\s*deposits?\b|मुद्दती\s*(?:बचत|निक्षेप)/i.test(
        line,
      )
    ) {
      inFdSection = true;
      inInstitutionalSection = false;
      inIndividualSection = /individual|personal|व्यक्तिगत/i.test(line);
    }
    if (
      /^\s*(?:\([a-z0-9]\)|\d+[.)])?\s*(?:institutional|institution|संस्थागत)\b|non[-\s]?individual/i.test(
        line,
      ) &&
      !/\bindividual\b|व्यक्तिगत/i.test(line.replace(/non[-\s]?individual/i, ""))
    ) {
      inInstitutionalSection = true;
      inIndividualSection = false;
      continue;
    }
    if (
      /^\s*(?:\([a-z0-9]\)|\d+[.)])?\s*(?:individual|personal|व्यक्तिगत)\b/i.test(
        line,
      ) &&
      !/remit|रेमिट्यान्स/i.test(line)
    ) {
      inInstitutionalSection = false;
      inIndividualSection = true;
    }

    if (inInstitutionalSection) continue;
    if (EXCLUDE_RATE_LINE.test(line) || EXCLUDE_MARKETING.test(line)) continue;
    if (!matchesOneYearTerm(line)) continue;

    const context = lines
      .slice(Math.max(0, i - 10), i + 1)
      .map((l) => normalizeDigits(leftPdfColumn(l)))
      .join(" ");
    const hasFdContext =
      inFdSection ||
      /fixed\s*deposit|\bfd\b|term\s*deposit|मुद्दती|periodic\s*savings/i.test(
        context,
      );
    if (!hasFdContext) continue;
    const isIndividual =
      inIndividualSection ||
      /individual|personal|व्यक्तिगत|general|normal/i.test(context);
    if (/institutional|संस्थागत/i.test(line) && !/individual|व्यक्तिगत/i.test(line))
      continue;

    const rates = extractRowRates(line, 1.0, 18.0);
    // Single rate is unambiguous; if a row has exactly two rates and the header
    // explicitly distinguishes Individual vs Remittance / Institutional (e.g.
    // "6 months to 5 years  2.75  3.75" or "1 Year  3.80%  2.80%"), take the first column.
    let chosen: number | null = null;
    if (rates.length === 1) {
      chosen = rates[0];
    } else if (
      rates.length === 2 &&
      isIndividual &&
      /(?:remittance|remit|institutional|institution|संस्थागत)/i.test(context)
    ) {
      chosen = rates[0];
    }
    if (chosen === null) continue;

    const score =
      (isIndividual ? 2 : 1) +
      (/\b1\s*year\b|\b12\s*month|1\s*वर्ष/i.test(line) ? 1 : 0) +
      (line.includes("|") ? 1 : 0);
    matches.push({ rate: chosen, line, score });
  }

  if (!matches.length) return { metric: null };
  const maxScore = Math.max(...matches.map((m) => m.score));
  const best = matches.filter((m) => m.score === maxScore);
  const distinct = uniqueSorted(best.map((m) => m.rate));

  if (distinct.length > 1) {
    return {
      metric: null,
      conflictValues: distinct.map((v) => v.toFixed(2)),
    };
  }

  return {
    metric: {
      value: distinct[0].toFixed(2),
      unit: "%",
      locator: "Auto-extracted 12m individual NPR FD row",
      excerpt: best[0].line.slice(0, 200),
      ...(effectiveLabel ? { effectiveLabel } : {}),
    },
  };
}

export function extractSavingsCandidate(
  lines: readonly string[],
  effectiveLabel?: string,
): { metric: AutoExtractedMetric | null; conflictValues?: string[] } {
  const matches: { rate: number; line: string }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = normalizeDigits(leftPdfColumn(lines[i]));
    if (EXCLUDE_RATE_LINE.test(line) || EXCLUDE_MARKETING.test(line)) continue;
    const isGeneralSaving =
      /\b(?:normal|general|ordinary|samanya|regular)\s*(?:saving|savings|bachat)(?:\s*(?:account|a\/c|deposit))?\b/i.test(
        line,
      ) || /(?:साधारण|सामान्य)\s*बचत/.test(line);
    if (
      /fixed\s*deposit|call\s*deposit|current\s*account/i.test(line) &&
      !isGeneralSaving
    )
      continue;
    if (!isGeneralSaving) continue;

    const rates = extractRowRates(line, 0.5, 12.0);
    if (rates.length === 1) {
      matches.push({ rate: rates[0], line });
      continue;
    }
    // Vertical OCR tables print one cell per line: product name, minimum
    // balance, then the rate. Accept only when the trailing lines are a single
    // decimal rate plus optional integer balance/minimum fields.
    if (rates.length === 0 && isGeneralSaving) {
      const following: string[] = [];
      for (const raw of lines.slice(i + 1, i + 4)) {
        const cell = normalizeDigits(leftPdfColumn(raw)).trim();
        if (
          !/^\d{1,2}\.\d{2}\s*%?$/.test(cell) &&
          !/^(?:(?:npr|rs\.?)\s*)?[\d,]+$/i.test(cell)
        ) {
          break;
        }
        following.push(cell);
      }
      const rateLines = following.filter((l) =>
        /^\d{1,2}\.\d{2}\s*%?$/.test(l),
      );
      if (rateLines.length === 1) {
        const rate = validPercent(
          rateLines[0].replace("%", "").trim(),
          0.5,
          12.0,
        );
        if (rate !== null) {
          matches.push({ rate, line: `${line} | ${rateLines[0]}` });
        }
      }
    }
  }

  if (!matches.length) return { metric: null };
  const distinct = uniqueSorted(matches.map((m) => m.rate));
  if (distinct.length > 1) {
    return {
      metric: null,
      conflictValues: distinct.map((v) => v.toFixed(2)),
    };
  }
  return {
    metric: {
      value: distinct[0].toFixed(2),
      unit: "%",
      locator: "Auto-extracted general savings row",
      excerpt: matches[0].line.slice(0, 200),
      ...(effectiveLabel ? { effectiveLabel } : {}),
    },
  };
}

export function extractMobileAnnualFeeCandidate(
  lines: readonly string[],
): AutoExtractedMetric | null {
  for (const line of lines) {
    if (EXCLUDE_MARKETING.test(line)) continue;
    if (
      !/mobile\s*banking|m[-\s]?banking|smart\s*banking|app\s*renewal/i.test(
        line,
      )
    )
      continue;
    if (!/annual|per\s*year|\/yr|yearly|renewal|subscription/i.test(line))
      continue;
    if (
      /international|abroad|roaming|foreign|sms\s*only|corporate|first\s*year|1st\s*year|initial\s*year|promotional|promo\b/i.test(
        line,
      )
    )
      continue;

    const nprMatches = [
      ...line.matchAll(/(?:npr|rs\.?)\s*([0-9][0-9,]{0,4})\b/gi),
    ];
    if (nprMatches.length > 1) continue;

    if (nprMatches.length === 0 && /\b(?:free|nil|zero)\b/i.test(line)) {
      return {
        value: "0",
        unit: "NPR",
        locator: "Auto-extracted mobile banking annual fee",
        excerpt: line.slice(0, 200),
      };
    }

    if (nprMatches.length === 1) {
      const value = Number(nprMatches[0][1].replace(/,/g, ""));
      if (Number.isInteger(value) && value >= 0 && value <= 5000) {
        return {
          value: String(value),
          unit: "NPR",
          locator: "Auto-extracted mobile banking annual fee",
          excerpt: line.slice(0, 200),
        };
      }
    }
  }
  return null;
}

/**
 * Finds the newest direct official interest-rate PDF/JPG/PNG URL referenced on a page.
 */
export function findLatestRateMediaUrl(
  html: string,
  baseUrl: string,
): string | undefined {
  // Require an explicit rate/interest/IR token in the filename or path so monthly
  // financial statements like "mangsir.jpg" (NMC Co-op) are not mistaken for rate sheets.
  const candidates = [
    ...html.matchAll(
      /(?:href|src)=["']([^"']*(?:intere?st(?:[\s_-]|%20)*rate|intrest(?:[\s_-]|%20)*rate|int(?:[\s_-]|%20)*rate|rate(?:[\s_-]|%20)*sheet|ir(?:[\s_-]|%20)*208\d|rates?[-_/].*(?:poush|paush|mangsir|mangshir|2083)|(?:poush|paush|mangsir|mangshir|2083).*(?:rate|interest))[^"']*\.(?:pdf|jpe?g|png))["']/gi,
    ),
  ]
    .map((m) => m[1])
    .filter(
      (u) =>
        !/(?:icon|header|banner|logo|3d|thumb|calendar|207\d|208[01]|-\d{2,4}x\d{2,4}\.)/i.test(
          u,
        ),
    );
  if (!candidates.length) return undefined;
  const preferred =
    candidates.find((u) => /poush|paush|20830901|2026\/12/i.test(u)) ??
    candidates.find((u) => /mangsir|20830801|2026\/11/i.test(u)) ??
    candidates[0];
  try {
    const resolved = new URL(preferred.replace(/&amp;/gi, "&"), baseUrl);
    const base = new URL(baseUrl);
    // Some official disclosure pages link rate PDFs over plain HTTP even though
    // the same host serves HTTPS; only upgrade same-host links so the bounded
    // fetcher can stay HTTPS-only.
    if (
      resolved.protocol === "http:" &&
      resolved.host.replace(/^www\./, "") === base.host.replace(/^www\./, "")
    ) {
      resolved.protocol = "https:";
    }
    return resolved.href;
  } catch {
    return undefined;
  }
}

/**
 * Anti-regression guard: flags implausible single-run jumps as conflicted
 * instead of silently overwriting the last known observation.
 */
export function analyzeDocumentLines(input: {
  bankId: string;
  sourceUrl: string;
  checkedOn: string;
  bytes: Buffer;
  lines: readonly string[];
  rawHtml?: string;
  reader: AutoBankObservation["reader"];
  previous?: AutoBankObservation;
}): AutoBankObservation {
  const contentHash = createHash("sha256").update(input.bytes).digest("hex");
  const effectiveLabel = extractEffectiveLabel(input.lines);
  const latestMediaUrl = input.rawHtml
    ? findLatestRateMediaUrl(input.rawHtml, input.sourceUrl)
    : undefined;

  // Prefer column-aware HTML <table> parser when rawHtml is available!
  const tableRes = input.rawHtml
    ? extractFromHtmlTables(parseHtmlTables(input.rawHtml), effectiveLabel)
    : null;
  const fd =
    tableRes?.hasOneYearFdRow ||
    tableRes?.fd12.metric ||
    tableRes?.fd12.conflictValues
      ? tableRes.fd12
      : extractFd12Candidate(input.lines, effectiveLabel);
  const sav =
    tableRes?.savings.metric || tableRes?.savings.conflictValues
      ? tableRes.savings
      : extractSavingsCandidate(input.lines, effectiveLabel);
  const mobile = extractMobileAnnualFeeCandidate(input.lines);

  const conflicts: string[] = [];
  if (fd.conflictValues?.length) {
    conflicts.push(
      `12m FD candidates disagree: ${fd.conflictValues.join("%, ")}%`,
    );
  }
  if (sav.conflictValues?.length) {
    conflicts.push(
      `Savings candidates disagree: ${sav.conflictValues.join("%, ")}%`,
    );
  }

  let safeFd = fd.metric;
  if (safeFd && input.previous?.fd12) {
    const delta = Math.abs(
      Number(safeFd.value) - Number(input.previous.fd12.value),
    );
    if (delta > 3.0) {
      conflicts.push(
        `12m FD jumped ${delta.toFixed(2)}pp (${input.previous.fd12.value}% -> ${safeFd.value}%)`,
      );
      safeFd = null;
    }
  }

  let safeSav = sav.metric;
  if (safeSav && input.previous?.savings) {
    const delta = Math.abs(
      Number(safeSav.value) - Number(input.previous.savings.value),
    );
    if (delta > 2.5) {
      conflicts.push(
        `Savings jumped ${delta.toFixed(2)}pp (${input.previous.savings.value}% -> ${safeSav.value}%)`,
      );
      safeSav = null;
    }
  }

  if (conflicts.length > 0 && !safeFd && !safeSav && !mobile) {
    return {
      bankId: input.bankId,
      sourceUrl: input.sourceUrl,
      checkedOn: input.checkedOn,
      contentHash,
      status: "conflicted",
      reader: input.reader,
      effectiveLabel,
      ...(latestMediaUrl ? { latestMediaUrl } : {}),
      note: conflicts.join("; "),
      conflictValues: conflicts,
      previousFd12: input.previous?.fd12?.value,
      previousSavings: input.previous?.savings?.value,
    };
  }

  if (!safeFd && !safeSav && !mobile) {
    const base = {
      bankId: input.bankId,
      sourceUrl: input.sourceUrl,
      checkedOn: input.checkedOn,
      contentHash,
      reader: input.reader,
      effectiveLabel,
      ...(latestMediaUrl ? { latestMediaUrl } : {}),
    };
    if (
      input.previous?.fd12 ||
      input.previous?.savings ||
      input.previous?.mobileAnnualNpr
    ) {
      return {
        ...base,
        status: "stale" as const,
        fd12: input.previous.fd12,
        savings: input.previous.savings,
        mobileAnnualNpr: input.previous.mobileAnnualNpr,
        note: "No current rate row found; previous observation preserved.",
      };
    }
    return {
      ...base,
      status: "missing" as const,
      note: latestMediaUrl
        ? "Latest rate sheet published as PDF/image; queued for OCR on GitHub Actions."
        : input.reader === "pdf" || input.reader === "image"
          ? "PDF/image read cleanly, no unambiguous 12m FD, general savings, or mobile annual fee row found."
          : "Page read cleanly, no unambiguous 12m FD, general savings, or mobile annual fee row found.",
    };
  }

  return {
    bankId: input.bankId,
    sourceUrl: input.sourceUrl,
    checkedOn: input.checkedOn,
    contentHash,
    status: conflicts.length > 0 ? "conflicted" : "auto-observed",
    reader: input.reader,
    effectiveLabel,
    fd12: safeFd,
    savings: safeSav,
    mobileAnnualNpr: mobile,
    ...(latestMediaUrl ? { latestMediaUrl } : {}),
    ...(conflicts.length > 0
      ? { note: conflicts.join("; "), conflictValues: conflicts }
      : {}),
    ...(input.previous?.fd12 &&
    safeFd &&
    input.previous.fd12.value !== safeFd.value
      ? { previousFd12: input.previous.fd12.value }
      : {}),
    ...(input.previous?.savings &&
    safeSav &&
    input.previous.savings.value !== safeSav.value
      ? { previousSavings: input.previous.savings.value }
      : {}),
  };
}
