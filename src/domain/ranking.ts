// Ranks and the lead for rows that share one compared value, where the lowest
// value is best. Equal values share a rank and the next value takes the rank
// after them, so two leaders are both rank 1 and the next row is rank 3.
// Fewer than two rows carry no rank and no lead, because nothing has been
// compared. Rows that cannot be compared are left out before calling this.
export function rankTied<T>(
  rows: readonly T[],
  valueOf: (row: T) => number,
  idOf: (row: T) => string,
): { rankOf: (row: T) => number | null; lead: Set<string> } {
  if (rows.length < 2) return { rankOf: () => null, lead: new Set<string>() };
  const values = rows.map(valueOf);
  const lowest = Math.min(...values);
  const position = new Map(
    rows.map((row, index) => [
      idOf(row),
      1 + values.filter((value) => value < values[index]).length,
    ]),
  );
  return {
    rankOf: (row) => position.get(idOf(row)) ?? null,
    lead: new Set(rows.filter((row) => valueOf(row) === lowest).map(idOf)),
  };
}

// The rank a row shows. A list that ranks nothing leaves the marker out
// instead of marking every row as unranked.
export function rankMarker<T>(
  ranks: { lead: Set<string>; rankOf: (row: T) => number | null },
  row: T,
): number | null | undefined {
  return ranks.lead.size > 0 ? ranks.rankOf(row) : undefined;
}
