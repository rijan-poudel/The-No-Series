import { Info } from "lucide-react";

import { CategorySwitcherBar } from "./results-primitives";
import { StitchBackRow } from "./shell";

export function Editorial({
  title,
  eyebrow,
  lede,
  back,
  actions,
  activeCategory,
  children,
}: {
  title: string;
  eyebrow?: string;
  lede?: string;
  back?: string;
  actions?: React.ReactNode;
  activeCategory?: "fixed" | "savings" | "dollar" | "mobile" | "compare";
  children: React.ReactNode;
}) {
  return (
    <div className="container editorial workspace-page st-editorial">
      {activeCategory && (
        <CategorySwitcherBar active={activeCategory} />
      )}
      {/* A return path only where a page sits below another one */}
      {back && (
        <StitchBackRow backHref={back} />
      )}
      <header className="page-hero-head">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <div className="heading-tools">
          <h1>{title}</h1>
          {lede && (
            <details className="guide-info">
              <summary
                aria-label="More information"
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
