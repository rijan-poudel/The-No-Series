import { Info } from "lucide-react";
import Link from "next/link";

import { t, type Locale } from "./copy";
import { CategorySwitcherBar } from "./results-primitives";

export function Editorial({
  locale,
  title,
  eyebrow,
  lede,
  back,
  actions,
  activeCategory,
  children,
}: {
  locale: Locale;
  title: string;
  eyebrow?: string;
  lede?: string;
  back?: string;
  actions?: React.ReactNode;
  activeCategory?: "fixed" | "savings" | "dollar" | "mobile" | "compare";
  children: React.ReactNode;
}) {
  return (
    <div className="container editorial workspace-page">
      {activeCategory && (
        <CategorySwitcherBar locale={locale} active={activeCategory} />
      )}
      {/* A return path only where a page sits below another one */}
      {back && (
        <div className="page-top-bar">
          <div className="trail">
            <Link href={back}>{t(locale, "back")}</Link>
          </div>
        </div>
      )}
      <header className="page-hero-head">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <div className="heading-tools">
          <h1>{title}</h1>
          {lede && (
            <details className="guide-info">
              <summary
                aria-label={locale === "ne" ? "थप जानकारी" : "More information"}
              >
                <Info size={21} aria-hidden />
              </summary>
              <p className="page-lede">{lede}</p>
            </details>
          )}
        </div>
      </header>
      {actions && <div className="page-top-actions">{actions}</div>}
      <div className="page-stack">{children}</div>
    </div>
  );
}
