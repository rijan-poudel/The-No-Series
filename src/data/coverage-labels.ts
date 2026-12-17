import type { Copy } from "../domain/model.ts";
import type { CoverageState } from "./market.ts";
export const coverageStateLabels: Record<CoverageState, Copy> = {
  decoded: {
    en: "Decoded from a published schedule",
    ne: "प्रकाशित सूचीबाट व्याख्या गरिएको",
  },
  observed: {
    en: "Notice captured · review pending",
    ne: "सूचना संकलित · समीक्षा बाँकी",
  },
  missing: { en: "Row missing from the notice", ne: "सूचनामा हरफ भेटिएन" },
  unavailable: {
    en: "Source unavailable on recheck",
    ne: "पुनः जाँचमा स्रोत उपलब्ध भएन",
  },
  "not-captured": {
    en: "No dated source captured yet",
    ne: "मिति खुलेको स्रोत अझै संकलन भएको छैन",
  },
  listed: { en: "Listed in the register", ne: "सूचीमा समावेश" },
};
