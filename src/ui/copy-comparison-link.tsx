"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { t } from "./copy";

export function CopyComparisonLink({
  path,
}: {
  path: string;
}) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState("");
  async function copy() {
    const url = new URL(path, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setManual("");
    } catch {
      setCopied(false);
      setManual(url);
    }
  }
  return (
    <div className="copy-comparison">
      <button type="button" onClick={copy}>
        <Link2 size={16} aria-hidden />
        {t("copyComparison")}
      </button>
      <span role="status">{copied ? t("linkCopied") : ""}</span>
      {manual && (
        <label>
          {t("copyManually")}
          <input
            type="url"
            readOnly
            value={manual}
            ref={(field) => {
              if (field) {
                field.focus();
                field.select();
              }
            }}
          />
        </label>
      )}
    </div>
  );
}
