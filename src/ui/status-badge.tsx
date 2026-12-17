import { CheckCircle2, Clock, AlertCircle, MinusCircle } from "lucide-react";
import type { CoverageState } from "../data/market";
import { t, type Locale } from "./copy";

export function StatusBadge({
  state,
  locale,
  labelOverride,
}: {
  state: CoverageState;
  locale: Locale;
  labelOverride?: string;
}) {
  const Icon =
    state === "decoded" || state === "listed"
      ? CheckCircle2
      : state === "observed"
        ? Clock
        : state === "unavailable"
          ? AlertCircle
          : MinusCircle;

  const text =
    labelOverride ??
    (state === "decoded"
      ? locale === "ne"
        ? "व्याख्या गरिएको"
        : "Decoded"
      : state === "observed"
        ? t(locale, "pendingReview")
        : state === "missing"
          ? t(locale, "termUnconfirmed")
          : state === "unavailable"
            ? t(locale, "noticeUnavailable")
            : state === "listed"
              ? locale === "ne"
                ? "सूचीबद्ध"
                : "Listed"
              : t(locale, "decodeGap"));

  return (
    <span className={`status-pill status-pill-${state}`}>
      <Icon size={14} aria-hidden />
      <span>{text}</span>
    </span>
  );
}
