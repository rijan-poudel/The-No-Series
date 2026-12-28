import { banks } from "../../src/data/banks";
import { fixedDepositObservations } from "../../src/data/fd-observations";
import { catalogVersion, marketSummary } from "../../src/data/market";
import {
  decodedCardTariffs,
  decodedMobileTariffs,
} from "../../src/data/tariffs";
import { everydayTariffs } from "../../src/data/everyday-tariffs";
import { pageMetadata } from "../../src/ui/page-metadata";
import { MoneyHome, type HubDuelBank } from "../../src/ui/home";
import { numberText } from "../../src/ui/copy";

export const revalidate = 3600;

export async function generateMetadata() {
  return pageMetadata({
    path: "/money",
    title: "homeTitle",
    description: "homeIntro",
  });
}

function shortBankName(name: string) {
  return name
    .replace(" Bank Nepal", "")
    .replace(" Bank Limited", "")
    .replace(" Bank Ltd", "")
    .replace(" Bank International", "")
    .replace(" Commercial Bank", "")
    .replace(" Development Bank", "")
    .replace(" Bikas Bank", "")
    .replace(" Bank", "");
}

function matchesTerm(
  o: { minimumMonths?: number | null; maximumMonths?: number | null },
  term: number,
) {
  if (o.minimumMonths == null) {
    return o.maximumMonths === term;
  }
  if (term < o.minimumMonths) return false;
  if (o.maximumMonths != null && term > o.maximumMonths) return false;
  return true;
}

export default async function Money() {
  const cardByBank = new Map<string, { value: number; unit: "NPR" | "USD" }>();
  for (const reading of decodedCardTariffs) {
    const issue =
      reading.reading.charges.find(
        (c) => c.cardFee?.event === "issuance" && c.unit === "NPR",
      ) ??
      reading.reading.charges.find(
        (c) => c.cardFee?.event === "issuance" && c.unit === "USD",
      );
    if (issue && (issue.unit === "NPR" || issue.unit === "USD")) {
      const val = Number(issue.value);
      if (Number.isFinite(val)) {
        const prev = cardByBank.get(reading.id);
        if (!prev || (prev.unit === issue.unit && val < prev.value)) {
          cardByBank.set(reading.id, { value: val, unit: issue.unit });
        }
      }
    }
  }

  const mobileByBank = new Map<string, number>();
  for (const reading of decodedMobileTariffs) {
    const annual = reading.reading.charges.find(
      (c) => c.annualBasis && c.unit === "NPR",
    );
    if (annual) {
      const val = Number(annual.value);
      if (Number.isFinite(val)) {
        const prev = mobileByBank.get(reading.id);
        if (prev === undefined || val < prev) {
          mobileByBank.set(reading.id, val);
        }
      }
    }
  }
  for (const bank of banks) {
    if (!mobileByBank.has(bank.id)) {
      const curated = everydayTariffs[bank.id]?.mobileAnnualNpr;
      if (typeof curated === "number" && Number.isFinite(curated)) {
        mobileByBank.set(bank.id, curated);
      }
    }
  }

  const fdByBank = new Map<string, string>();
  let maxFd = 0;
  for (const bank of banks) {
    const obs = fixedDepositObservations[bank.id] ?? [];
    const twelveMonth = obs
      .filter((o) => o.status === "observed" && o.annualRate && matchesTerm(o, 12))
      .sort((a, b) => Number(b.annualRate) - Number(a.annualRate))[0];
    if (twelveMonth?.annualRate) {
      fdByBank.set(bank.id, twelveMonth.annualRate);
      const n = Number(twelveMonth.annualRate);
      if (n > maxFd) maxFd = n;
    }
  }

  const nprCardVals = [...cardByBank.values()]
    .filter((c) => c.unit === "NPR")
    .map((c) => c.value);
  const minCard = nprCardVals.length ? Math.min(...nprCardVals) : null;
  const maxCard = nprCardVals.length ? Math.max(...nprCardVals) : null;

  const mobVals = [...mobileByBank.values()];
  const minMob = mobVals.length ? Math.min(...mobVals) : null;

  const parkStat =
    maxFd > 0
      ? `Up to ${numberText(maxFd, 2)}% · 12m FD`
      : `${marketSummary.institutions.total} banks`;

  const dollarStat =
    minCard !== null && maxCard !== null
      ? `NPR ${numberText(minCard)}–${numberText(maxCard)} issuance`
      : `${marketSummary.coverage.dollarCards} decoded`;

  const mobileStat =
    minMob !== null
      ? `From NPR ${numberText(minMob)}/yr · ${marketSummary.coverage.mobileBanking} decoded`
      : `${marketSummary.coverage.mobileBanking} decoded`;

  const duelBanks: HubDuelBank[] = banks.map((b) => {
    const card = cardByBank.get(b.id);
    return {
      id: b.id,
      name: b.name,
      shortName: shortBankName(b.name),
      fd12: fdByBank.get(b.id) ?? null,
      usdIssuance: card ? String(card.value) : null,
      usdIssuanceUnit: card ? card.unit : null,
      mobileAnnual: mobileByBank.has(b.id)
        ? String(mobileByBank.get(b.id))
        : null,
    };
  });

  return (
    <MoneyHome
      bankCount={marketSummary.institutions.total}
      checkedDate={catalogVersion}
      parkStat={parkStat}
      dollarStat={dollarStat}
      mobileStat={mobileStat}
      duelBanks={duelBanks}
    />
  );
}
