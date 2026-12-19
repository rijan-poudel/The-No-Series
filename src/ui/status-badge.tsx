import { CheckCircle2, Clock, AlertCircle, MinusCircle } from "lucide-react";
import type { CoverageState } from "../data/market";
import { t } from "./copy";

export function StatusBadge({
  state,
  labelOverride,
}: {
  state: CoverageState;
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
      ? "Read"
      : state === "observed"
        ? t("pendingReview")
        : state === "missing"
          ? t("termUnconfirmed")
          : state === "unavailable"
            ? t("noticeUnavailable")
            : state === "listed"
              ? "Listed"
              : t("decodeGap"));

  return (
    <span className={`status-pill status-pill-${state}`}>
      <Icon size={14} aria-hidden />
      <span>{text}</span>
    </span>
  );
}
