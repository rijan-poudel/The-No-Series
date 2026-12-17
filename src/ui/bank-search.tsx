"use client";

import { Search } from "lucide-react";
import { useId, useRef, useState } from "react";
import { moneyPath, t, type Locale } from "./copy";

export type SearchBankItem = {
  id: string;
  name: string;
  aliases: string;
};

const normalize = (value: string) =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();

export function matchBanks<T extends SearchBankItem>(
  items: readonly T[],
  input: string,
): T[] {
  const query = normalize(input.slice(0, 100));
  if (!query) return [];
  const tokens = query.split(" ");
  return items
    .flatMap((bank) => {
      const name = normalize(bank.name);
      const aliases = normalize(bank.aliases).split(" ");
      const words = [...name.split(" "), ...aliases];
      if (
        !tokens.every((token) => words.some((word) => word.startsWith(token)))
      )
        return [];
      const score =
        name === query || aliases.includes(query)
          ? 0
          : name.startsWith(query)
            ? 1
            : 2;
      return [{ bank, score }];
    })
    .sort((a, b) => a.score - b.score)
    .map(({ bank }) => bank);
}

export function BankSearch({
  locale,
  banks,
  query = "",
  onQuery,
  feeCount,
  showFee,
}: {
  locale: Locale;
  banks: readonly SearchBankItem[];
  query?: string;
  feeCount?: number;
  showFee?: () => void;
  onQuery?: (text: string) => void;
}) {
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const suggestions = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState(query);
  const [open, setOpen] = useState(false);
  const path = moneyPath(locale) + "/banks";
  const matches = open ? matchBanks(banks, value).slice(0, 5) : [];

  return (
    <form
      action={path}
      onSubmit={(event) => {
        if (showFee && feeCount) {
          event.preventDefault();
          setOpen(false);
          showFee();
        }
      }}
      className="bank-search bank-search-live"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && value.trim()) {
          event.preventDefault();
          input.current?.focus();
          setOpen(false);
        }
      }}
    >
      <label className="search-prompt visually-hidden" htmlFor={inputId}>
        {showFee
          ? locale === "ne"
            ? "बैंक वा शुल्क खोज्नुहोस्"
            : "Search by bank or fee"
          : t(locale, "searchHint")}
      </label>
      <input
        id={inputId}
        ref={input}
        type="search"
        name="q"
        maxLength={100}
        required
        placeholder={
          showFee
            ? locale === "ne"
              ? "बैंक, कार्ड, नवीकरण…"
              : "Bank or fee…"
            : t(locale, "searchExample")
        }
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          onQuery?.(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          const first = suggestions.current?.querySelector("a");
          if (event.key === "ArrowDown" && first) {
            event.preventDefault();
            first.focus();
          }
        }}
      />
      <button
        type="submit"
        aria-label={
          showFee
            ? locale === "ne"
              ? "खोज्नुहोस्"
              : "Search"
            : t(locale, "bankSearchAction")
        }
      >
        <Search size={21} aria-hidden />
      </button>
      <div role="status" className="bank-search-status">
        {open && value.trim() && !feeCount && !matches.length
          ? t(locale, "noBanksFound")
          : ""}
      </div>
      {matches.length > 0 && (
        <ul
          className="bank-suggestions"
          ref={suggestions}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            const links = Array.from(event.currentTarget.querySelectorAll("a"));
            const index = links.findIndex((link) => link === event.target);
            if (index < 0) return;
            event.preventDefault();
            if (event.key === "ArrowUp" && index === 0) input.current?.focus();
            else
              links[
                Math.min(
                  links.length - 1,
                  index + (event.key === "ArrowUp" ? -1 : 1),
                )
              ]?.focus();
          }}
        >
          {matches.map(({ id, name }) => (
            <li key={id}>
              <a href={path + "/" + id}>{name}</a>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
