"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { moneyPath, t, type Locale } from "./copy";

export function QuickPair({
  locale,
  banks,
}: {
  locale: Locale;
  banks: { id: string; name: string }[];
}) {
  const [pair, setPair] = useState(["", ""]);
  return (
    <form
      className="quick-pair"
      action={moneyPath(locale) + "/banks/compare#results"}
    >
      {(["a", "b"] as const).map((name, i) => (
        <label key={name}>
          {t(locale, i === 0 ? "firstBank" : "secondBank")}
          <select
            name={name}
            required
            value={pair[i]}
            onChange={(event) =>
              setPair(
                pair.map((value, index) =>
                  index === i ? event.target.value : value,
                ),
              )
            }
          >
            <option value="">{t(locale, "chooseBank")}</option>
            {banks.map((bank) => (
              <option
                key={bank.id}
                value={bank.id}
                disabled={bank.id === pair[1 - i]}
              >
                {bank.name}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button>
        {t(locale, "intentCompare")}
        <ArrowRight size={18} aria-hidden />
      </button>
    </form>
  );
}
