import { notFound } from "next/navigation";
import { callMcpTool } from "../../../../src/mcp/client";
import { savingsBalance } from "../../../../src/domain/savings-balance";
import type { Copy } from "../../../../src/domain/model";
import { isLocale } from "../../../../src/ui/copy";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import type { McpListBanksOutput } from "../../../../src/ui/mcp-types";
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

  const missingMap = new Map(
    savingsData.missing.map((m) => [m.id, m.officialRatePage]),
  );

  const viewRows: SavingsViewRow[] = savingsData.rows.map((row) => {
    const dates = extraDates.get(row.id);
    return {
      ...row,
      minimumChecked: dates?.minimumChecked,
      belowMinimumFeeChecked: dates?.belowMinimumFeeChecked,
      officialRatePage: missingMap.get(row.id),
    };
  });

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
      editionLabel={savingsData.edition[locale]}
      totalBanks={listed.total}
    />
  );
}
