import { Info } from "lucide-react";

export function InfoTip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <details className="info-tip">
      <summary className="info-tip-trigger" aria-label={label} title={label}>
        <Info size={15} aria-hidden="true" />
      </summary>
      <div className="info-tip-panel">{children}</div>
    </details>
  );
}
