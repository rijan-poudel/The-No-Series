import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import type { NormalizedFee } from "../../../../src/data/market";
import type { TariffReading } from "../../../../src/data/tariffs";
import type { Copy } from "../../../../src/domain/model";
import {
  amountText,
  isLocale,
  local,
  moneyPath,
  numberText,
  t,
} from "../../../../src/ui/copy";
import { MobileBankLink } from "../../../../src/ui/mobile-bank-link";
import { Editorial } from "../../../../src/ui/editorial";
import { TariffDetails } from "../../../../src/ui/tariff-reading";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import { StatusBadge } from "../../../../src/ui/status-badge";

export const dynamic = "force-dynamic";

type CompareMobileOutput = {
  scope: string;
  withFees: number;
  withoutFees: number;
  rows: {
    id: string;
    name: string;
    state: "decoded" | "not-captured";
    edition?: Copy;
    fees: NormalizedFee[];
    catch?: Copy;
    source?: string;
  }[];
};

type GetBankReadings = {
  breakdown: {
    mobileBanking: {
      readings: readonly TariffReading[];
    };
  };
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata(locale, "mobileBankingFees", "methodMobileText");
}

export default async function MobileBanking({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const data = await callMcpTool<CompareMobileOutput>(
    "money_compare_mobile_banking",
  );
  const decodedRows = data.rows.filter((r) => r.state === "decoded");
  const decodedDetails = await Promise.all(
    decodedRows.map(async (row) => {
      const full = await callMcpTool<GetBankReadings>("money_get_bank", {
        bank: row.id,
        locale,
      });
      return {
        id: row.id,
        name: row.name,
        reading: full.breakdown.mobileBanking.readings[0],
      };
    }),
  );

  const missingRows = data.rows.filter((r) => r.state !== "decoded");

  return (
    <Editorial
      locale={locale}
      title={t(locale, "mobileBankingFees")}
      eyebrow={`${numberText(locale, data.withFees)} / ${numberText(locale, data.rows.length)} ${locale === "ne" ? "बैंक व्याख्या" : "banks decoded"}`}
      lede={t(locale, "methodMobileText")}
      back={moneyPath(locale)}
      actions={
        <Link className="trust-link" href={moneyPath(locale) + "/usage-cost"}>
          {t(locale, "usageCost")} →
        </Link>
      }
    >
      <section className="panel-card">
        <details
          className="paper-disclosure"
          style={{ marginTop: 0, borderTop: 0 }}
        >
          <summary>
            {t(locale, "compareMobileFees")}
            <ChevronDown size={16} aria-hidden />
          </summary>
          <table
            className="mobile-fee-table"
            aria-label={t(locale, "mobileBankingFees")}
          >
            <thead>
              <tr>
                <th scope="col">{t(locale, "mobileFeeBank")}</th>
                <th scope="col">{t(locale, "mobileSignupFee")}</th>
                <th scope="col">{t(locale, "mobileAnnualFee")}</th>
              </tr>
            </thead>
            <tbody>
              {decodedDetails.map(({ id, name, reading }) => (
                <tr key={id}>
                  <th scope="row">
                    <MobileBankLink id={id} name={name} />
                  </th>
                  {(["registrationBasis", "annualBasis"] as const).map(
                    (basis) => {
                      const fee = reading?.charges.find(
                        (charge) => charge[basis] && charge.unit === "NPR",
                      );
                      return (
                        <td key={basis}>
                          {fee
                            ? amountText(locale, fee.value, "NPR")
                            : t(locale, "mobileFeeUnknown")}
                          {fee?.[basis] === "per-account" && (
                            <small>{t(locale, "feePerAccount")}</small>
                          )}
                        </td>
                      );
                    },
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </details>

        <details className="paper-disclosure">
          <summary>
            {t(locale, "comparePinReset")}
            <ChevronDown size={16} aria-hidden />
          </summary>
          <dl className="line-list tariff-lines">
            {decodedDetails.map(({ id, name, reading }) => {
              const resets =
                reading?.charges.filter(
                  (charge) => charge.pinResetChannel && charge.unit === "NPR",
                ) ?? [];
              return (
                <div key={id}>
                  <dt>
                    <MobileBankLink id={id} name={name} />
                  </dt>
                  <dd>
                    {resets.length === 0 && t(locale, "mobileFeeUnknown")}
                    {resets.map((fee) => (
                      <div key={fee.pinResetChannel}>
                        <small>
                          {fee.pinResetChannel === "unspecified"
                            ? t(locale, "pinResetChannelUnknown")
                            : local(locale, fee.event)}
                        </small>
                        <span>{amountText(locale, fee.value, "NPR")}</span>
                      </div>
                    ))}
                  </dd>
                </div>
              );
            })}
          </dl>
        </details>

        <div className="decoded-card-list">
          {decodedDetails.map(
            ({ id, name, reading }) =>
              reading && (
                <details key={id}>
                  <summary
                    className="mobile-fee-target"
                    id={`mobile-fees-${id}`}
                  >
                    {name} <ChevronDown size={16} aria-hidden />
                  </summary>
                  <TariffDetails tariff={reading} locale={locale} />
                </details>
              ),
          )}
        </div>
      </section>

      <details className="panel-card panel-card-muted">
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>
          {t(locale, "missingBanksTitle")} (
          {numberText(locale, missingRows.length)})
        </summary>
        <div className="preview-bank-grid" style={{ marginTop: 14 }}>
          {missingRows.map((bank) => (
            <Link
              key={bank.id}
              className="preview-bank-item"
              href={moneyPath(locale) + "/banks/" + bank.id}
            >
              <strong>{bank.name}</strong>
              <StatusBadge state="not-captured" locale={locale} />
            </Link>
          ))}
        </div>
      </details>
    </Editorial>
  );
}
