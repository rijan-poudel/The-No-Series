"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { moneyPath, t } from "./copy";

export function BrandMark() {
  return (
    <span className="st-brand">
      <span className="st-brand-mark" aria-hidden="true">
        No
      </span>
      <span className="st-brand-name">Money</span>
    </span>
  );
}

export function StitchBackRow({ backHref }: { backHref?: string }) {
  const home = moneyPath();
  return (
    <div className="st-back-row">
      <Link href={backHref ?? home} className="st-back-btn">
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back</span>
      </Link>
      <Link
        href={home}
        className="st-brand"
        aria-label={`${t("home")} · The No Series`}
      >
        <span className="st-brand-mark" aria-hidden="true">
          No
        </span>
        <span className="st-brand-name">Money</span>
      </Link>
    </div>
  );
}

/**
 * Zero traditional navbar and zero bottom site footer across the entire app.
 * Every screen renders its own editorial top row (or centered Hub header).
 */
export function SiteShell({
  children,
}: {
  ranked?: boolean;
  checkedDate?: string;
  bankCount?: number;
  children: React.ReactNode;
}) {
  return (
    <>
      <a className="skip" href="#content">
        {t("skip")}
      </a>
      <main id="content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
