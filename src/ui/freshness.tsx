"use client";

import { createContext, useContext } from "react";
import { verificationFreshness, type EvidenceKind } from "../domain/freshness";
import { t } from "./copy";
import { InfoTip } from "./info-tip";

const TodayContext = createContext("");

/**
 * The Nepal-calendar day the server rendered this page. Client components read
 * it instead of the clock so a freshness marker cannot differ between the
 * server's HTML and hydration.
 */
export function TodayProvider({
  today,
  children,
}: {
  today: string;
  children: React.ReactNode;
}) {
  return (
    <TodayContext.Provider value={today}>{children}</TodayContext.Provider>
  );
}

function useToday() {
  // Components rendered outside the provider fall back to the UTC day.
  return useContext(TodayContext) || new Date().toISOString().slice(0, 10);
}

/**
 * Flags a check date that has passed the methodology's validity window.
 * Renders nothing while the date is current; `today` lets a server component
 * supply the day it rendered with.
 */
export function RecheckNote({
  checkedOn,
  kind,
  today,
}: {
  checkedOn: string | undefined;
  kind: EvidenceKind;
  today?: string;
}) {
  const contextToday = useToday();
  const state = verificationFreshness(checkedOn, kind, today ?? contextToday);
  if (state !== "due-for-recheck") return null;
  return (
    <span className="recheck-note">
      <span className="recheck-pill">{t("dueForRecheck")}</span>
      <InfoTip label={t("dueForRecheck")}>
        <p>{t("dueForRecheckInfo")}</p>
      </InfoTip>
    </span>
  );
}
