import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import { savingsBalance } from "../../../../src/domain/savings-balance";
import type { Copy } from "../../../../src/domain/model";
import { isLocale } from "../../../../src/ui/copy";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import type {
  McpListBanksOutput,
  McpStatusOutput,
} from "../../../../src/ui/mcp-types";
import {
  SavingsView,
  type SavingsViewRow,
} from "../../../../src/ui/savings-view";

export const dynamic = "force-dynamic";

type CompareSavingsOutput = {
  edition: Copy;
  checked: string;
  withReading: number;
  withoutReading: number;
  rows: SavingsViewRow[];
  missing: {
    id: string;
    name: string;
    state: string;
    officialRatePage?: string;
  }[];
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
    bank?: string | string[];
    balance?: string | string[];
  }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { bank: id, balance: value } = await searchParams;
  const {
    text: balanceText,
    amount: normalized,
    invalid: invalidBalance,
  } = savingsBalance(value);

  // Resolve the bank before the comparison so an unknown or repeated ?bank=
  // is a 404 rather than an engine input error
  const [listed, status] = await Promise.all([
    callMcpTool<McpListBanksOutput>("money_list_banks", { limit: 100 }),
    callMcpTool<McpStatusOutput>("money_get_status"),
  ]);
  const selected =
    typeof id === "string"
      ? listed.banks.find((bank) => bank.id === id)
      : undefined;
  if (id && !selected) notFound();

  const savingsData = await callMcpTool<CompareSavingsOutput>(
    "money_compare_savings",
    {
      ...(selected ? { banks: [selected.id] } : {}),
      ...(normalized ? { balance: normalized } : {}),
    },
  );

  const officialRatePage = new Map(
    savingsData.missing.map((m) => [m.id, m.officialRatePage]),
  );

  const viewRows: SavingsViewRow[] = savingsData.rows.map((row) => ({
    ...row,
    officialRatePage: officialRatePage.get(row.id),
  }));

  return (
    <SavingsView
      locale={locale}
      rows={viewRows}
      selectedBank={
        selected ? { id: selected.id, name: selected.name } : undefined
      }
      balanceText={balanceText}
      normalizedBalance={normalized}
      invalidBalance={invalidBalance}
      checkedDate={savingsData.checked}
      releaseKind={status.release.kind}
      today={status.dataAsOf.clock}
    />
  );
}
