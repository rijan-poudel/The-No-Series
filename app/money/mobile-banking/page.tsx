import { callMcpTool } from "../../../src/mcp/client";
import { notFound } from "next/navigation";
import {
  everydayBankIds,
  type EverydayTariff,
} from "../../../src/data/everyday-tariffs";
import type { NormalizedFee } from "../../../src/data/market";
import type { TariffReading } from "../../../src/data/tariffs";
import { digits, type Copy } from "../../../src/domain/model";
import { completeByCost } from "../../../src/domain/usage-cost";
import {
  MobileBankingView,
  type EverydayEstimateItem,
  type MobileDecodedBank,
} from "../../../src/ui/mobile-banking-view";
import type {
  McpListBanksOutput,
  McpStatusOutput,
} from "../../../src/ui/mcp-types";
import { pageMetadata } from "../../../src/ui/page-metadata";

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
    readings: readonly TariffReading[];
    fees: NormalizedFee[];
    catch?: Copy;
    source?: string;
  }[];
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
  publisher?: string;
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

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/mobile-banking",
    title: "mobileBankingFees",
    description: "methodMobileText",
  });
}

export default async function MobileBanking({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const fields = await searchParams;
  const initialView =
    fields.view === "everyday" || fields.atm !== undefined || fields.bank
      ? "everyday"
      : "mobile";

  const [data, listed, status] = await Promise.all([
    callMcpTool<CompareMobileOutput>("money_compare_mobile_banking"),
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    callMcpTool<McpStatusOutput>("money_get_status"),
  ]);

  const kindById = new Map(listed.banks.map((b) => [b.id, b.kind]));
  const appById = new Map(listed.banks.map((b) => [b.id, b.mobileApp]));

  // Each comparison row already carries the bank's readings
  const decodedDetails: MobileDecodedBank[] = data.rows.flatMap((row) => {
    const reading = row.readings[0];
    return row.state === "decoded" && reading
      ? [
          {
            id: row.id,
            name: row.name,
            kind: kindById.get(row.id) ?? "commercial",
            mobileApp: appById.get(row.id),
            reading,
          },
        ]
      : [];
  });

  const missingBanks = data.rows
    .filter((r) => r.state !== "decoded")
    .map((r) => ({
      id: r.id,
      name: r.name,
      kind: kindById.get(r.id) ?? "development",
      mobileApp: appById.get(r.id),
    }));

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
          const estimate = await callMcpTool<UsageEstimateOutput>(
            "money_estimate_usage_cost",
            {
              bank: b.id,
              withdrawals: atmInput.count,
              indiaWithdrawals: indiaInput.count,
              includeMobileRenewal: mobile,
              includeDebit: debit,
              includeEcom: ecom,
              pinResets: pinInput.count,
              everyday: true,
            },
          );
          return {
            bank: { id: b.id, name: b.name },
            estimate,
            publisher: estimate.publisher,
          };
        }),
      )
    : [];

  const everydayComplete = completeByCost(everydayEstimates);

  return (
    <MobileBankingView
      initialView={initialView}
      decodedDetails={decodedDetails}
      missingBanks={missingBanks}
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
      releaseKind={status.release.kind}
    />
  );
}
