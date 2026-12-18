import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import {
  everydayBankIds,
  type EverydayTariff,
} from "../../../../src/data/everyday-tariffs";
import type { CostBreakdown, NormalizedFee } from "../../../../src/data/market";
import type { TariffReading } from "../../../../src/data/tariffs";
import { digits, type Copy } from "../../../../src/domain/model";
import { completeByCost } from "../../../../src/domain/usage-cost";
import { isLocale } from "../../../../src/ui/copy";
import {
  MobileBankingView,
  type EverydayEstimateItem,
  type MobileDecodedBank,
} from "../../../../src/ui/mobile-banking-view";
import type { McpListBanksOutput } from "../../../../src/ui/mcp-types";
import { pageMetadata } from "../../../../src/ui/page-metadata";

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

type GetBankOutput = {
  breakdown: CostBreakdown & {
    mobileBanking: {
      readings: readonly TariffReading[];
    };
  };
};

type UsageEstimateOutput = {
  ok: true;
  bank: { id: string; name: string };
  atm: number | null;
  indiaAtm: number | null;
  renewal: number | null;
  debit: number | null;
  ecom: number | null;
  pinReset: number | null;
  total: number | null;
  tariff?: EverydayTariff;
  source?: string;
};

function parseWhole(
  value: string | string[] | undefined,
  fallback: string,
  max: number,
) {
  const raw = value ?? fallback;
  if (typeof raw !== "string") return { raw: "", count: NaN, valid: false };
  const normalized = digits(raw.trim());
  const count = Number(normalized);
  const valid = /^\d{1,3}$/.test(normalized) && count <= max;
  return { raw, count, valid };
}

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
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const fields = await searchParams;
  const initialView =
    fields.view === "everyday" || fields.atm !== undefined || fields.bank
      ? "everyday"
      : "mobile";

  const [data, listed] = await Promise.all([
    callMcpTool<CompareMobileOutput>("money_compare_mobile_banking"),
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
  ]);

  const decodedRows = data.rows.filter((r) => r.state === "decoded");
  const decodedDetails: MobileDecodedBank[] = (
    await Promise.all(
      decodedRows.map(async (row) => {
        const full = await callMcpTool<GetBankOutput>("money_get_bank", {
          bank: row.id,
          locale,
        });
        const reading = full.breakdown.mobileBanking.readings[0];
        return reading ? { id: row.id, name: row.name, reading } : null;
      }),
    )
  ).filter((x): x is MobileDecodedBank => x !== null);

  const missingBanks = data.rows
    .filter((r) => r.state !== "decoded")
    .map((r) => ({ id: r.id, name: r.name }));

  // Everyday usage estimator params
  const submitted = fields.atm !== undefined;
  const atmInput = parseWhole(fields.atm, "12", 365);
  const indiaInput = parseWhole(fields.india, "0", 50);
  const pinInput = parseWhole(fields.pin, "0", 10);

  const mobile = submitted ? fields.mobile === "yes" : true;
  const debit = fields.debit === "yes";
  const ecom = fields.ecom === "yes";

  const selectedBank = listed.banks.find((b) => b.id === fields.bank);
  if (fields.bank && !selectedBank) notFound();

  const targetBanks = selectedBank
    ? [selectedBank]
    : listed.banks.filter((b) =>
        (everydayBankIds as readonly string[]).includes(b.id),
      );

  const allValid = atmInput.valid && indiaInput.valid && pinInput.valid;

  const everydayEstimates: EverydayEstimateItem[] = allValid
    ? await Promise.all(
        targetBanks.map(async (b) => {
          const [estimate, detail] = await Promise.all([
            callMcpTool<UsageEstimateOutput>("money_estimate_usage_cost", {
              bank: b.id,
              withdrawals: atmInput.count,
              indiaWithdrawals: indiaInput.count,
              includeMobileRenewal: mobile,
              includeDebit: debit,
              includeEcom: ecom,
              pinResets: pinInput.count,
              everyday: true,
            }),
            callMcpTool<GetBankOutput>("money_get_bank", {
              bank: b.id,
              locale,
            }),
          ]);
          const publisher = detail.breakdown.officialSources.find(
            (s) =>
              s.kind === "rates" ||
              s.kind === "deposits" ||
              s.kind === "website",
          )?.url;
          return {
            bank: { id: b.id, name: b.name },
            estimate,
            publisher,
          };
        }),
      )
    : [];

  const everydayComplete = completeByCost(everydayEstimates);

  return (
    <MobileBankingView
      locale={locale}
      initialView={initialView}
      decodedDetails={decodedDetails}
      missingBanks={missingBanks}
      totalBanks={data.rows.length}
      everydayInput={{
        atmRaw: atmInput.raw,
        indiaRaw: indiaInput.raw,
        pinRaw: pinInput.raw,
        atmCount: atmInput.count,
        indiaCount: indiaInput.count,
        pinCount: pinInput.count,
        mobile,
        debit,
        ecom,
        atmValid: atmInput.valid,
        indiaValid: indiaInput.valid,
        pinValid: pinInput.valid,
      }}
      everydayEstimates={everydayEstimates}
      everydayComplete={everydayComplete}
      allBanks={listed.banks.map((b) => ({ id: b.id, name: b.name }))}
      selectedBankId={selectedBank?.id}
    />
  );
}
