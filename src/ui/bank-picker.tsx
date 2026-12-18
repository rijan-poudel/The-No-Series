"use client";

import { ArrowLeftRight, Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { BankAvatar } from "./bank-avatar";
import { moneyPath, numberText, t, type Locale } from "./copy";

export const pairProducts = [
  "all",
  "fixed",
  "savingsAccounts",
  "dollarCardFees",
  "mobileBankingFees",
] as const;

export type PairProduct = (typeof pairProducts)[number];

export type PickerBankOption = {
  id: string;
  name: string;
  aliases: string;
  kind: "commercial" | "development";
  coverage: PairProduct[];
};

function normalizeQuery(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

function BankSlotPicker({
  locale,
  label,
  slotKey,
  selectedId,
  otherId,
  options,
  product,
  onSelect,
}: {
  locale: Locale;
  label: string;
  slotKey: "a" | "b";
  selectedId: string;
  otherId: string;
  options: PickerBankOption[];
  product: PairProduct;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();
  const labelId = useId();

  const selectedBank = options.find((b) => b.id === selectedId);

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    const matches = q
      ? options.filter((bank) => {
          const hay = normalizeQuery(`${bank.name} ${bank.aliases} ${bank.id}`);
          return q.split(" ").every((token) => hay.includes(token));
        })
      : options;

    // Sort covered banks for this product first, keeping original order inside each group
    return [...matches].sort((x, y) => {
      const xCov =
        product === "all"
          ? x.coverage.length > 0
          : x.coverage.includes(product);
      const yCov =
        product === "all"
          ? y.coverage.length > 0
          : y.coverage.includes(product);
      if (xCov !== yCov) return xCov ? -1 : 1;
      return 0;
    });
  }, [options, query, product]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  function openPicker() {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  function closePicker(restoreFocus = true) {
    setOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }

  function choose(bank: PickerBankOption) {
    if (bank.id === otherId) return;
    onSelect(bank.id);
    closePicker(true);
  }

  const activeOption = filtered[activeIndex];

  return (
    <div className="bank-slot" ref={containerRef}>
      <span id={labelId} className="bank-slot-label">
        {label}
      </span>
      <input type="hidden" name={slotKey} value={selectedId} />

      <div className="bank-slot-trigger-wrap">
        <button
          ref={triggerRef}
          type="button"
          className={`bank-slot-trigger${selectedBank ? " bank-slot-filled" : ""}`}
          aria-labelledby={labelId}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? listboxId : undefined}
          onClick={() => (open ? closePicker(false) : openPicker())}
        >
          {selectedBank ? (
            <span className="bank-slot-selected">
              <BankAvatar
                id={selectedBank.id}
                name={selectedBank.name}
                size="md"
              />
              <span className="bank-slot-name-col">
                <strong>{selectedBank.name}</strong>
                <small>
                  {t(
                    locale,
                    selectedBank.kind === "commercial"
                      ? "commercialBank"
                      : "developmentBank",
                  )}
                </small>
              </span>
            </span>
          ) : (
            <span className="bank-slot-placeholder">
              <span
                className="bank-avatar bank-avatar-md bank-avatar-empty"
                aria-hidden="true"
              >
                ?
              </span>
              <span>{t(locale, "chooseBankPlaceholder")}</span>
            </span>
          )}
          <ChevronDown
            size={18}
            className={open ? "chevron-rotated" : ""}
            aria-hidden="true"
          />
        </button>

        {selectedBank && (
          <button
            type="button"
            className="bank-slot-clear"
            aria-label={`${t(locale, "clearBank")} ${selectedBank.name}`}
            onClick={() => onSelect("")}
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <div className="bank-picker-popover">
          <div className="bank-picker-search">
            <Search size={15} aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={listboxId}
              aria-activedescendant={
                activeOption ? `${listboxId}-${activeOption.id}` : undefined
              }
              aria-label={t(locale, "searchBankToPick")}
              placeholder={t(locale, "searchBankToPick")}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIndex((i) => Math.max(0, i - 1));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (activeOption && activeOption.id !== otherId) {
                    choose(activeOption);
                  }
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  closePicker(true);
                }
              }}
            />
          </div>

          <ul
            id={listboxId}
            role="listbox"
            aria-label={label}
            className="bank-picker-listbox"
          >
            {filtered.length === 0 ? (
              <li className="bank-picker-empty">
                {t(locale, "noMatchingBanks")}
              </li>
            ) : (
              filtered.map((bank, idx) => {
                const disabled = bank.id === otherId;
                const isSelected = bank.id === selectedId;
                const isActive = idx === activeIndex;
                const hasCoverage =
                  product === "all"
                    ? bank.coverage.length > 0
                    : bank.coverage.includes(product);
                return (
                  <li
                    key={bank.id}
                    id={`${listboxId}-${bank.id}`}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={disabled}
                    className={`bank-picker-option${isActive ? " is-active" : ""}${
                      isSelected ? " is-selected" : ""
                    }${disabled ? " is-disabled" : ""}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      if (!disabled) choose(bank);
                    }}
                  >
                    <BankAvatar
                      id={bank.id}
                      name={bank.name}
                      highlight={isSelected}
                      size="sm"
                    />
                    <span className="bank-picker-opt-text">
                      <strong>{bank.name}</strong>
                      <small>
                        {hasCoverage
                          ? locale === "ne"
                            ? "डेटा उपलब्ध"
                            : "Data available"
                          : t(
                              locale,
                              bank.kind === "commercial"
                                ? "commercialBank"
                                : "developmentBank",
                            )}
                      </small>
                    </span>
                    {isSelected && (
                      <Check
                        size={16}
                        className="bank-picker-check"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

export function BankPickerForm({
  locale,
  options,
  initialProduct,
  first,
  second,
  term,
  terms,
  balance,
}: {
  locale: Locale;
  options: PickerBankOption[];
  initialProduct: PairProduct;
  first: string;
  second: string;
  term: number;
  terms: readonly number[];
  balance: string;
}) {
  const [product, setProduct] = useState<PairProduct>(initialProduct);
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);

  const showTerm = product === "all" || product === "fixed";
  const showBalance = product === "all" || product === "savingsAccounts";

  return (
    <form
      className="compare-picker-card"
      action={moneyPath(locale) + "/compare#results"}
    >
      <div className="compare-slots-row">
        <BankSlotPicker
          locale={locale}
          label={t(locale, "firstBank")}
          slotKey="a"
          selectedId={a}
          otherId={b}
          options={options}
          product={product}
          onSelect={setA}
        />

        <button
          type="button"
          className="swap-banks-btn"
          aria-label={t(locale, "swapBanks")}
          disabled={!a && !b}
          onClick={() => {
            setA(b);
            setB(a);
          }}
        >
          <ArrowLeftRight size={18} aria-hidden="true" />
        </button>

        <BankSlotPicker
          locale={locale}
          label={t(locale, "secondBank")}
          slotKey="b"
          selectedId={b}
          otherId={a}
          options={options}
          product={product}
          onSelect={setB}
        />
      </div>

      <div className="compare-options-row">
        <label className="compare-field">
          <span>{t(locale, "focusProduct")}</span>
          <select
            name="product"
            value={product}
            onChange={(e) => setProduct(e.target.value as PairProduct)}
          >
            {pairProducts.map((key) => (
              <option key={key} value={key}>
                {t(locale, key === "all" ? "allProducts" : key)}
              </option>
            ))}
          </select>
        </label>

        {showTerm && (
          <label className="compare-field">
            <span>{t(locale, "term")}</span>
            <select name="term" defaultValue={term}>
              {terms.map((value) => (
                <option key={value} value={value}>
                  {numberText(locale, value)} {t(locale, "months")}
                </option>
              ))}
            </select>
          </label>
        )}

        {showBalance && (
          <label className="compare-field">
            <span>{t(locale, "myBalance")}</span>
            <input
              name="balance"
              inputMode="decimal"
              maxLength={30}
              defaultValue={balance}
              placeholder="1,00,000"
            />
          </label>
        )}

        <button
          type="submit"
          className="btn btn-primary compare-submit-btn"
          disabled={!a || !b || a === b}
        >
          {t(locale, "intentCompare")}
        </button>
      </div>
    </form>
  );
}
