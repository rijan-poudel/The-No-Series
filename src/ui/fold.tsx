import { ChevronDown } from "lucide-react";

/** Reference content most visits do not need open: bank-by-bank tables,
 *  catalogues and link lists. A section heading stays outside it, so a link to
 *  the section still lands on something visible. */
export function Fold({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <details className="fold">
      <summary>
        <span>{label}</span>
        <ChevronDown size={16} className="fold-chevron" aria-hidden="true" />
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
