"use client";

import { FileText, ListFilter, CalendarDays } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { NormalizedFee } from "../data/market";
import { BankSearch, type SearchBankItem } from "./bank-search";
import { moneyPath, numberText, t, type Locale } from "./copy";

function words(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

export function FeeFinder({
  locale,
  fees,
  banks,
  children,
}: {
  locale: Locale;
  fees: NormalizedFee[];
  banks: SearchBankItem[];
  children: React.ReactNode;
}) {
  const ne = locale === "ne";
  const [query, search] = useState("");
  const [index, select] = useState(0);
  const result = useRef<HTMLElement>(null);
  const terms = words(query).split(" ").filter(Boolean);
  const names = new Map(banks.map((b) => [b.id, b.aliases]));
  const matches = fees.filter((fee) => {
    const text = words(
      [
        fee.bankName,
        names.get(fee.bankId),
        fee.product,
        fee.event,
        fee.event === "annual"
          ? "renewal yearly नवीकरण"
          : fee.event === "reload"
            ? "top up"
            : "",
        fee.scope,
        fee.channel,
        fee.reading.product,
        fee.eventLabel.en,
        fee.eventLabel.ne,
        t(
          locale,
          fee.product === "mobile-banking"
            ? "mobileBankingFees"
            : "dollarCardFees",
        ),
      ].join(" "),
    );
    return terms.every((term) => text.includes(term));
  });
  const example = matches.findIndex(
    (f) => f.event === "payment" && f.minimumUsd,
  );
  if (!terms.length && example > 0)
    matches.unshift(...matches.splice(example, 1));
  const position = matches.length ? index % matches.length : 0;
  const fee = matches[position];
  const home = moneyPath(locale);
  const show = () => result.current?.focus();
  return (
    <section className="finder">
      <div className="finder-start">
        <h1>{t(locale, "decodeTariff")}</h1>
        <BankSearch
          locale={locale}
          banks={banks}
          feeCount={matches.length}
          showFee={show}
          onQuery={(value) => {
            search(value);
            select(0);
          }}
        />
        {children}
      </div>
      <article
        className="fee-print"
        tabIndex={-1}
        ref={result}
        aria-label={ne ? "शुल्क विवरण" : "Fee details"}
      >
        {fee ? (
          <>
            <div aria-live="polite" aria-atomic="true">
              <div className="print-bank">
                <Link href={home + "/banks/" + fee.bankId}>{fee.bankName}</Link>
              </div>
              <p>{fee.reading.product}</p>
              <h2>{fee.eventLabel[locale]}</h2>
              <strong className="print-amount">
                {fee.unit !== "percent" && fee.unit + " "}
                {numberText(locale, fee.value)}
                {fee.unit === "percent" && "%"}
              </strong>
              {fee.minimumUsd && (
                <strong>
                  {ne ? "न्यूनतम" : "Minimum"} USD{" "}
                  {numberText(locale, fee.minimumUsd)}
                </strong>
              )}
              <p className="fine-print">{fee.catch[locale]}</p>
            </div>
            <div className="print-tools">
              <a
                href={fee.reading.source}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={
                  ne ? "बैंकको स्रोत नयाँ ट्याबमा" : "Bank source in new tab"
                }
              >
                <FileText size={18} aria-hidden />
                {ne ? "स्रोत" : "Source"}
              </a>
              <details key={fee.id} className="edition">
                <summary
                  aria-label={
                    ne ? "स्रोतको मिति र खण्ड" : "Source date and section"
                  }
                >
                  <CalendarDays aria-hidden size={19} />
                </summary>
                <small>
                  {fee.reading.edition[locale]} · {fee.reading.section}
                </small>
              </details>
              {matches.length > 1 && (
                <label className="fee-switch">
                  <ListFilter size={18} aria-hidden />
                  {numberText(locale, position + 1)} /{" "}
                  {numberText(locale, matches.length)}
                  <select
                    aria-label={ne ? "शुल्क छान्नुहोस्" : "Choose a fee"}
                    value={position}
                    onChange={(event) => select(Number(event.target.value))}
                  >
                    {matches.map((item, i) => (
                      <option value={i} key={i}>
                        {item.bankName} · {item.eventLabel[locale]} ·{" "}
                        {item.reading.product}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </>
        ) : (
          <div>
            <h2>{ne ? "मिल्ने शुल्क भेटिएन" : "No matching fee"}</h2>
            <p>
              {ne
                ? "विवरण नहुनुको अर्थ निःशुल्क होइन।"
                : "A missing fee doesn’t mean the service is free."}
            </p>
            <Link href={home + "/banks?q=" + encodeURIComponent(query)}>
              {t(locale, "allBanks")}
            </Link>
          </div>
        )}
      </article>
    </section>
  );
}
