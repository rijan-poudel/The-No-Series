import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import {
  savingsBalance,
  minimumStatus,
} from "../../../../src/domain/savings-balance";
import { verificationDate } from "../../../../src/ui/verification-date";
import type { Copy } from "../../../../src/domain/model";
import {
  amountText,
  isLocale,
  moneyPath,
  numberText,
  t,
} from "../../../../src/ui/copy";
import { Editorial } from "../../../../src/ui/editorial";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import type { McpListBanksOutput } from "../../../../src/ui/mcp-types";

export const dynamic = "force-dynamic";

type CompareSavingsOutput = {
  edition: Copy;
  checked: string;
  withReading: number;
  withoutReading: number;
  rows: {
    id: string;
    name: string;
    state: string;
    account?: string;
    annualPercent?: string;
    minimumNpr: string | null;
    belowMinimumFeeNpr?: string;
    checked?: string;
    source?: string;
    minimumSource?: string;
    belowMinimumFeeSource?: string;
  }[];
  missing: {
    id: string;
    name: string;
    state: string;
    officialRatePage?: string;
  }[];
};

type GetBankSavings = {
  breakdown: {
    savings: {
      minimumChecked?: string;
      belowMinimumFeeChecked?: string;
    };
  };
};

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return pageMetadata((await params).locale, "savingsAccounts", "savingsGoal");
}

export default async function Savings({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<{
    bank?: string;
    balance?: string | string[];
    view?: string;
  }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { bank: id, balance: value, view } = await searchParams;
  const {
    text: balanceText,
    amount: normalized,
    invalid: invalidBalance,
  } = savingsBalance(value);

  const [listed, savingsData] = await Promise.all([
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    callMcpTool<CompareSavingsOutput>("money_compare_savings", {
      ...(id ? { banks: [id] } : {}),
      ...(normalized ? { balance: normalized } : {}),
    }),
  ]);

  const selected = listed.banks.find((bank) => bank.id === id);
  if (id && !selected) notFound();

  const extraDates = new Map<
    string,
    { minimumChecked?: string; belowMinimumFeeChecked?: string }
  >();
  if (
    savingsData.rows.some((r) => r.minimumSource || r.belowMinimumFeeSource)
  ) {
    const detailed = await Promise.all(
      savingsData.rows
        .filter((r) => r.minimumSource || r.belowMinimumFeeSource)
        .map(async (r) => {
          const detail = await callMcpTool<GetBankSavings>("money_get_bank", {
            bank: r.id,
            locale,
          });
          return [r.id, detail.breakdown.savings] as const;
        }),
    );
    for (const [bankId, info] of detailed) {
      extraDates.set(bankId, info);
    }
  }

  const allSavingsRows = selected
    ? savingsData.rows
    : savingsData.rows.filter((row) => row.state === "decoded");
  const base = moneyPath(locale);
  const comparison = new URLSearchParams({ product: "savingsAccounts" });
  if (selected) comparison.set("a", selected.id);
  if (normalized) comparison.set("balance", normalized);
  const baseQuery = new URLSearchParams();
  if (selected) baseQuery.set("bank", selected.id);
  if (normalized) baseQuery.set("balance", normalized);

  const currentView =
    normalized &&
    !selected &&
    (view === "balanceFits" ||
      view === "balanceShort" ||
      view === "balanceUnknown")
      ? view
      : "allAccounts";

  function filterLink(key: string) {
    const q = new URLSearchParams(baseQuery);
    if (key !== "allAccounts") q.set("view", key);
    return base + "/savings?" + q + "#accounts";
  }

  const statusFor = (row: (typeof allSavingsRows)[number]) =>
    minimumStatus(normalized ?? "0", row.minimumNpr);

  const visible =
    selected || currentView !== "allAccounts"
      ? currentView === "allAccounts"
        ? allSavingsRows
        : allSavingsRows.filter((row) => statusFor(row) === currentView)
      : [];

  return (
    <Editorial
      locale={locale}
      title={t(locale, "savingsAccounts")}
      eyebrow={`${savingsData.edition[locale]} · ${verificationDate(locale, savingsData.checked)}`}
      lede={`${t(locale, "savingsGoal")} ${t(locale, "savingsCoverage")} ${numberText(locale, savingsData.withReading)} / ${numberText(locale, listed.total)}.`}
    >
      <form className="pair-form" action={base + "/savings#accounts"}>
        <label>
          {t(locale, "mobileFeeBank")}
          <select name="bank" defaultValue={selected?.id ?? ""}>
            <option value="">{t(locale, "availableAccounts")}</option>
            {listed.banks.map((bank) => (
              <option key={bank.id} value={bank.id}>
                {bank.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(locale, "myBalance")}
          <input
            name="balance"
            inputMode="decimal"
            maxLength={30}
            defaultValue={balanceText}
          />
        </label>
        <button>{t(locale, "showAccounts")}</button>
      </form>

      {invalidBalance && <p role="alert">{t(locale, "balanceInvalid")}</p>}

      <section
        className="panel-card"
        id="accounts"
        tabIndex={-1}
        aria-label={t(locale, "savingsAccounts")}
      >
        {normalized && !selected && (
          <>
            <p className="editorial-meta">{t(locale, "balanceFilterIntro")}</p>
            <nav className="fee-view" aria-label={t(locale, "balanceFilters")}>
              {(
                [
                  "balanceFits",
                  "balanceShort",
                  "balanceUnknown",
                  "allAccounts",
                ] as const
              ).map((key) => (
                <a
                  key={key}
                  aria-current={key === currentView ? "page" : undefined}
                  href={filterLink(key)}
                >
                  {t(locale, key)}{" "}
                  <span>
                    {numberText(
                      locale,
                      key === "allAccounts"
                        ? allSavingsRows.length
                        : allSavingsRows.filter((row) => statusFor(row) === key)
                            .length,
                    )}
                  </span>
                </a>
              ))}
            </nav>
          </>
        )}

        {!selected && !normalized ? (
          <p>{t(locale, "savingsStart")}</p>
        ) : visible.length === 0 && currentView === "allAccounts" ? (
          <p>{t(locale, "balanceFilterPrompt")}</p>
        ) : visible.length === 0 ? (
          <p>
            {t(locale, "emptyBalanceGroup")}{" "}
            <a href={filterLink("allAccounts")}>{t(locale, "allAccounts")}</a>
          </p>
        ) : (
          <div
            className="savings-scroll"
            tabIndex={0}
            role="region"
            aria-label={t(locale, "accountTerms")}
          >
            <table className="mobile-fee-table">
              <caption>{t(locale, "accountTerms")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t(locale, "mobileFeeBank")}</th>
                  <th scope="col">{t(locale, "yearlyRate")}</th>
                  <th scope="col">{t(locale, "savingsMinimum")}</th>
                  {normalized && (
                    <th scope="col">{t(locale, "balanceStatus")}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => {
                  const dates = extraDates.get(row.id);
                  const missingInfo = savingsData.missing.find(
                    (m) => m.id === row.id,
                  );
                  return (
                    <tr key={row.id}>
                      <th scope="row">
                        <a href={base + "/banks/" + row.id}>{row.name}</a>
                        {row.account && <small>{row.account}</small>}
                        {!selected && (
                          <small>
                            <a
                              aria-label={
                                t(locale, "compareWithBank") + " " + row.name
                              }
                              href={
                                base +
                                "/banks/compare?" +
                                new URLSearchParams({
                                  ...Object.fromEntries(comparison),
                                  a: row.id,
                                })
                              }
                            >
                              {t(locale, "intentCompare")}
                            </a>
                          </small>
                        )}
                      </th>
                      {row.state === "decoded" && row.annualPercent ? (
                        <>
                          <td>
                            {numberText(locale, row.annualPercent, 2)}%
                            {row.source && (
                              <small>
                                <a href={row.source}>
                                  {t(locale, "rateNotice")}
                                </a>
                              </small>
                            )}
                          </td>
                          <td>
                            {row.minimumNpr === null
                              ? t(locale, "mobileFeeUnknown")
                              : amountText(locale, row.minimumNpr)}
                            {row.minimumSource && (
                              <small>
                                <a href={row.minimumSource}>
                                  {t(locale, "accountTerms")}
                                  {dates?.minimumChecked &&
                                    " · " +
                                      verificationDate(
                                        locale,
                                        dates.minimumChecked,
                                      )}
                                </a>
                              </small>
                            )}
                            {row.belowMinimumFeeNpr !== undefined && (
                              <small>
                                <a href={row.belowMinimumFeeSource}>
                                  {t(locale, "belowMinimumFee")} ·{" "}
                                  {amountText(locale, row.belowMinimumFeeNpr)}
                                  {dates?.belowMinimumFeeChecked &&
                                    " · " +
                                      verificationDate(
                                        locale,
                                        dates.belowMinimumFeeChecked,
                                      )}
                                </a>
                              </small>
                            )}
                          </td>
                          {normalized && (
                            <td>
                              {t(
                                locale,
                                minimumStatus(normalized, row.minimumNpr),
                              )}
                            </td>
                          )}
                        </>
                      ) : (
                        <td colSpan={normalized ? 3 : 2}>
                          {t(locale, "noSavingsReading")}{" "}
                          {missingInfo?.officialRatePage && (
                            <a href={missingInfo.officialRatePage}>
                              {t(locale, "publisherSite")}
                            </a>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <a className="trust-link" href={base + "/banks/compare?" + comparison}>
        {t(locale, "compareSavings")} →
      </a>

      {selected?.id === "nepal" && (
        <section className="panel-card">
          <h2>{t(locale, "openingDocs")}</h2>
          <p>{t(locale, "nepalOpening")}</p>
          <a href="https://nepalbank.com.np/personal/products/saving-account/normal-saving-account">
            {t(locale, "accountRequirements")}
          </a>
        </section>
      )}

      {!selected && savingsData.missing.length > 0 && (
        <details className="panel-card panel-card-muted">
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>
            {t(locale, "missingBanksTitle")} (
            {numberText(locale, savingsData.missing.length)})
          </summary>
          <ul className="bank-list" style={{ marginTop: 12 }}>
            {savingsData.missing.map((bank) => (
              <li key={bank.id}>
                <a href={base + "/banks/" + bank.id}>{bank.name}</a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Editorial>
  );
}
