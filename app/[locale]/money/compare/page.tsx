import { notFound } from "next/navigation";
import { banks } from "../../../../src/data/banks";
import { bankPublishers } from "../../../../src/data/bank-publishers";
import { fixedDepositObservations } from "../../../../src/data/fd-observations";
import { savingsReadings } from "../../../../src/data/savings";
import {
  decodedCardTariffs,
  decodedMobileTariffs,
} from "../../../../src/data/tariffs";
import {
  minimumStatus,
  savingsBalance,
} from "../../../../src/domain/savings-balance";
import { curatedMobileAnnual } from "../../../../src/domain/usage-cost";
import { callMcpTool } from "../../../../src/mcp/client";
import {
  CompareBanksStitch,
  type CompareBankData,
} from "../../../../src/ui/compare-stitch";
import { isLocale, local } from "../../../../src/ui/copy";
import type { McpStatusOutput } from "../../../../src/ui/mcp-types";
import { pageMetadata } from "../../../../src/ui/page-metadata";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  return pageMetadata((await params).locale, "intentCompare", "pairIntro");
}

export default async function ComparePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const status = await callMcpTool<McpStatusOutput>("money_get_status");

  const str = (k: string) =>
    typeof query[k] === "string" ? (query[k] as string) : undefined;
  const focusProduct = str("product");
  const feesFilter = str("fees");
  const termInput = str("term") ?? "12";
  const bal = savingsBalance(query.balance);

  const cardMap = new Map(decodedCardTariffs.map((r) => [r.id, r.reading]));
  const mobMap = new Map(decodedMobileTariffs.map((r) => [r.id, r.reading]));

  const compareData: CompareBankData[] = banks.map((bank) => {
    const obsList = fixedDepositObservations[bank.id] ?? [];
    const fd12Obs = obsList
      .filter((o) => {
        if (o.status !== "observed" || !o.annualRate) return false;
        if (o.minimumMonths != null && 12 < o.minimumMonths) return false;
        if (o.maximumMonths != null && 12 > o.maximumMonths) return false;
        return true;
      })
      .sort((a, b) => Number(b.annualRate) - Number(a.annualRate))[0];

    const sav = savingsReadings[bank.id];
    const card = cardMap.get(bank.id);
    const mob = mobMap.get(bank.id);

    const issuance =
      card?.charges.find(
        (c) => c.cardFee?.event === "issuance" && c.unit === "NPR",
      ) ?? card?.charges.find((c) => c.cardFee?.event === "issuance");
    const reload =
      card?.charges.find(
        (c) => c.cardFee?.event === "reload" && c.unit === "NPR",
      ) ?? card?.charges.find((c) => c.cardFee?.event === "reload");
    const renewal =
      card?.charges.find(
        (c) => c.cardFee?.event === "renewal" && c.unit === "NPR",
      ) ?? card?.charges.find((c) => c.cardFee?.event === "renewal");

    const mobAnnual = mob?.charges.find(
      (c) => c.annualBasis && c.unit === "NPR",
    );
    const curatedAnnual = curatedMobileAnnual(bank.id);
    const mobSignup = mob?.charges.find(
      (c) => c.registrationBasis && c.unit === "NPR",
    );
    const pinReset = mob?.charges.find(
      (c) => c.pinResetChannel && c.unit === "NPR",
    );
    const pinResetEntries = (mob?.charges ?? [])
      .filter((c) => c.pinResetChannel && c.unit === "NPR")
      .map((c) => ({
        event: local(locale, c.event),
        value: Number(c.value),
        channel: c.pinResetChannel ?? "unspecified",
      }));

    const sources: { label: string; url: string }[] = [];
    if (fd12Obs?.source) {
      sources.push({
        label: locale === "ne" ? "मुद्दती निक्षेप सूचना" : "FD rate notice",
        url: fd12Obs.source,
      });
    }
    if (sav?.source && sav.source !== fd12Obs?.source) {
      sources.push({
        label: locale === "ne" ? "बचत खाता सूचना" : "Savings notice",
        url: sav.source,
      });
    }
    if (sav?.minimumSource && sav.minimumSource !== sav.source) {
      sources.push({
        label:
          locale === "ne" ? "न्यूनतम मौज्दात स्रोत" : "Minimum balance source",
        url: sav.minimumSource,
      });
    }
    if (card?.source) {
      sources.push({
        label: locale === "ne" ? "डलर कार्ड शुल्क सूची" : "Dollar card tariff",
        url: card.source,
      });
    }
    if (mob?.source && mob.source !== card?.source) {
      sources.push({
        label:
          locale === "ne" ? "मोबाइल बैंकिङ शुल्क सूची" : "Mobile banking tariff",
        url: mob.source,
      });
    }

    const publisher = (
      bankPublishers as Readonly<
        Record<string, { url?: string } | string | undefined>
      >
    )[bank.id];
    const officialUrl =
      typeof publisher === "string" ? publisher : (publisher?.url ?? null);

    let savBalanceStatus: "fits" | "short" | "unknown" | null = null;
    if (bal.amount && !bal.invalid) {
      const st = minimumStatus(bal.amount, sav?.minimumNpr);
      savBalanceStatus =
        st === "balanceFits"
          ? "fits"
          : st === "balanceShort"
            ? "short"
            : "unknown";
    }

    return {
      id: bank.id,
      name: bank.name,
      kind: bank.kind,
      office: local(locale, bank.office),
      area: local(locale, bank.area),
      officialUrl,
      fd12: fd12Obs?.annualRate ? Number(fd12Obs.annualRate) : null,
      fd12Label: fd12Obs?.effectiveLabel ?? null,
      sav: sav ? Number(sav.annualPercent) : null,
      savAccount: sav?.account ?? null,
      savMinNpr: sav?.minimumNpr ?? null,
      savBalanceStatus,
      usdIssuance: issuance ? Number(issuance.value) : null,
      usdIssuanceUnit:
        issuance?.unit === "NPR" || issuance?.unit === "USD"
          ? issuance.unit
          : null,
      usdReload: reload ? Number(reload.value) : null,
      usdReloadUnit:
        reload?.unit === "NPR" ||
        reload?.unit === "USD" ||
        reload?.unit === "percent"
          ? reload.unit
          : null,
      usdRenewal: renewal ? Number(renewal.value) : null,
      usdRenewalUnit:
        renewal?.unit === "NPR" || renewal?.unit === "USD"
          ? renewal.unit
          : null,
      mobileYr: mobAnnual
        ? Number(mobAnnual.value)
        : curatedAnnual !== null
          ? curatedAnnual.amount
          : null,
      mobileSignup: mobSignup ? Number(mobSignup.value) : null,
      pinReset: pinReset ? Number(pinReset.value) : null,
      pinResetChannel: pinReset?.pinResetChannel ?? null,
      pinResetEntries,
      sources,
    };
  });

  const paramA = str("a") ?? str("left");
  const paramB = str("b") ?? str("right");

  const leftId =
    compareData.find((b) => b.id === paramA)?.id ??
    compareData.find((b) => b.id === "nabil")?.id ??
    compareData[0]?.id ??
    "";
  const rightId =
    compareData.find((b) => b.id === paramB && b.id !== leftId)?.id ??
    compareData.find((b) => b.id === "global-ime" && b.id !== leftId)?.id ??
    compareData.find((b) => b.id !== leftId)?.id ??
    "";

  const balanceClean = bal.amount && !bal.invalid ? bal.amount : undefined;
  const directCompareUrl =
    balanceClean && focusProduct
      ? `/${locale}/money/compare?a=${leftId}&b=${rightId}&product=${focusProduct}&term=${termInput}&balance=${balanceClean}#results`
      : undefined;

  return (
    <CompareBanksStitch
      locale={locale}
      banks={compareData}
      leftId={leftId}
      rightId={rightId}
      isDemo={status.release.kind === "demo"}
      focusProduct={focusProduct}
      feesFilter={feesFilter}
      balanceInput={balanceClean}
      termInput={termInput}
      directCompareUrl={directCompareUrl}
    />
  );
}
