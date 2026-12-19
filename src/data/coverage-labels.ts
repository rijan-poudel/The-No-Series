import type { Copy } from "../domain/model.ts";
import type { CoverageState } from "./market.ts";
export const coverageStateLabels: Record<CoverageState, Copy> = {
  decoded: "Read from a published schedule",
  observed: "From a dated notice · review pending",
  missing: "Row missing from the notice",
  unavailable: "Source unavailable on recheck",
  "not-captured": "No dated source read yet",
  listed: "Listed in the register",
};
