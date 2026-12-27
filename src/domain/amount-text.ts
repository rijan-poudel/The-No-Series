// Reading an amount a reader typed. This module has no dependencies so that
// pages can use it in the browser without loading the scenario schemas.

export const digits = (input: string) =>
  input.replace(/[०-९]/g, (digit) => String("०१२३४५६७८९".indexOf(digit)));

export function normalizeAmount(input: string) {
  const normalized = digits(input.trim());
  const plain = /^\d{1,11}(\.\d{1,2})?$/;
  const grouped =
    /^(?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{1,2})?$/;
  if (!plain.test(normalized) && !grouped.test(normalized)) return undefined;
  const amount = normalized
    .replaceAll(",", "")
    // "0499" and "00.50" are the amounts "499" and "0.50"; keep the canonical
    // form so every consumer that accepts amounts agrees on what is valid
    .replace(/^0+(?=\d)/, "")
    .replace(/^0+(?=\.)/, "0");
  return plain.test(amount) && !/^0+(\.0+)?$/.test(amount) ? amount : undefined;
}
