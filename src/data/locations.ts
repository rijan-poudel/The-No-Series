import entries from "./ips-branches.json" with { type: "json" };
import { banks, type BankEntry } from "./banks.ts";
import { institutionMeta } from "./institution-meta.ts";

export type LocationOption = {
  id: string;
  label: string;
  province: string;
  /** Tokens searched in IPS branch names, head offices, known cities, and regional licensed areas. */
  matchTokens: readonly string[];
  /** Province aliases matched strictly against regional licensed area descriptions. */
  areaTokens: readonly string[];
};

export const popularLocations: readonly LocationOption[] = [
  {
    id: "kathmandu",
    label: "Kathmandu",
    province: "Bagmati",
    matchTokens: [
      "kathmandu",
      "ktm",
      "new road",
      "newroad",
      "baneshwor",
      "kalanki",
      "chabahil",
      "koteshwor",
      "lazimpat",
      "balaju",
      "putalisadak",
      "thapathali",
      "durbarmarg",
      "durbar marg",
      "kamaladi",
      "maharajgunj",
      "gongabu",
      "kirtipur",
      "jorpati",
    ],
    areaTokens: ["bagmati", "kathmandu"],
  },
  {
    id: "lalitpur",
    label: "Lalitpur (Patan)",
    province: "Bagmati",
    matchTokens: [
      "lalitpur",
      "patan",
      "pulchowk",
      "kupondole",
      "jawalakhel",
      "lagankhel",
      "satdobato",
      "imadol",
      "kumaripati",
      "chapagaun",
    ],
    areaTokens: ["bagmati", "lalitpur"],
  },
  {
    id: "bhaktapur",
    label: "Bhaktapur",
    province: "Bagmati",
    matchTokens: [
      "bhaktapur",
      "suryabinayak",
      "thimi",
      "madhyapur",
      "sallaghari",
      "kamalbinayak",
    ],
    areaTokens: ["bagmati", "bhaktapur"],
  },
  {
    id: "pokhara",
    label: "Pokhara (Kaski)",
    province: "Gandaki",
    matchTokens: [
      "pokhara",
      "kaski",
      "lekhnath",
      "bagar",
      "chipledhunga",
      "mahendrapool",
      "lakeside",
      "prithvichowk",
    ],
    areaTokens: ["gandaki", "kaski"],
  },
  {
    id: "biratnagar",
    label: "Biratnagar (Morang)",
    province: "Koshi",
    matchTokens: [
      "biratnagar",
      "morang",
      "urlabari",
      "rangeli",
      "belbari",
      "sundarharaicha",
    ],
    areaTokens: ["koshi", "morang"],
  },
  {
    id: "birtamod",
    label: "Birtamod / Damak (Jhapa)",
    province: "Koshi",
    matchTokens: [
      "birtamod",
      "birtamode",
      "damak",
      "jhapa",
      "bhadrapur",
      "kakarbhitta",
      "kakadvitta",
      "mechinagar",
      "dhulabari",
      "gauradaha",
    ],
    areaTokens: ["koshi", "jhapa"],
  },
  {
    id: "butwal",
    label: "Butwal / Bhairahawa",
    province: "Lumbini",
    matchTokens: [
      "butwal",
      "rupandehi",
      "bhairahawa",
      "siddharthanagar",
      "tilottama",
      "manigram",
      "devdaha",
    ],
    areaTokens: ["lumbini", "rupandehi"],
  },
  {
    id: "chitwan",
    label: "Bharatpur (Chitwan)",
    province: "Bagmati",
    matchTokens: [
      "chitwan",
      "bharatpur",
      "narayangarh",
      "ratnanagar",
      "tandi",
      "parsa",
      "geetanagar",
    ],
    areaTokens: ["bagmati", "chitwan"],
  },
  {
    id: "nawalpur",
    label: "Gaindakot / Kawasoti (Nawalpur)",
    province: "Gandaki",
    matchTokens: [
      "nawalpur",
      "nawalparasi",
      "gaindakot",
      "kawasoti",
      "devchuli",
      "rajahar",
      "madhyabindu",
      "chormara",
      "danda",
    ],
    areaTokens: ["gandaki", "nawalparasi", "nawalpur"],
  },
  {
    id: "dharan",
    label: "Dharan / Itahari (Sunsari)",
    province: "Koshi",
    matchTokens: ["dharan", "itahari", "sunsari", "duhabi", "inaruwa"],
    areaTokens: ["koshi", "sunsari"],
  },
  {
    id: "dhangadhi",
    label: "Dhangadhi / Lamki (Kailali)",
    province: "Sudurpashchim",
    matchTokens: [
      "dhangadhi",
      "kailali",
      "lamki",
      "tikapur",
      "attariya",
      "sukhad",
      "bhajani",
      "godawari",
    ],
    areaTokens: ["sudurpashchim", "kailali"],
  },
  {
    id: "birgunj",
    label: "Birgunj (Parsa)",
    province: "Madhesh",
    matchTokens: ["birgunj", "birganj", "parsa", "jitpur", "simara"],
    areaTokens: ["madhesh", "parsa"],
  },
  {
    id: "janakpur",
    label: "Janakpur (Dhanusha)",
    province: "Madhesh",
    matchTokens: ["janakpur", "dhanusha", "dhanusa"],
    areaTokens: ["madhesh", "dhanusha", "dhanusa"],
  },
  {
    id: "nepalgunj",
    label: "Nepalgunj (Banke)",
    province: "Lumbini",
    matchTokens: ["nepalgunj", "nepalganj", "banke", "kohalpur"],
    areaTokens: ["lumbini", "banke"],
  },
  {
    id: "hetauda",
    label: "Hetauda (Makwanpur)",
    province: "Bagmati",
    matchTokens: ["hetauda", "makwanpur", "makawanpur", "palung"],
    areaTokens: ["bagmati", "makwanpur", "makawanpur"],
  },
  {
    id: "kavre",
    label: "Banepa / Dhulikhel (Kavre)",
    province: "Bagmati",
    matchTokens: ["kavre", "banepa", "dhulikhel", "panauti", "panchkhal"],
    areaTokens: ["bagmati", "kavre"],
  },
  {
    id: "ilam",
    label: "Ilam",
    province: "Koshi",
    matchTokens: ["ilam", "fikal", "fikkal", "phikkal"],
    areaTokens: ["koshi", "ilam"],
  },
  {
    id: "kanchanpur",
    label: "Mahendranagar (Kanchanpur)",
    province: "Sudurpashchim",
    matchTokens: [
      "kanchanpur",
      "mahendranagar",
      "bhimdatta",
      "belauri",
      "punarbas",
    ],
    areaTokens: ["sudurpashchim", "kanchanpur"],
  },
];

type IpsEntry = {
  code: string;
  sourceName: string;
  branches: Record<string, string>;
};

const ipsIndex: Readonly<Partial<Record<string, IpsEntry>>> = entries;

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().trim();
}

export type LocationMatchKind =
  "branch-listed" | "service-area" | "head-office" | "licensed-only";

export type LocationMatch = {
  bank: BankEntry;
  matchKind: LocationMatchKind;
  ipsBranchCount: number;
  totalIpsBranches: number;
  isHeadOffice: boolean;
  sampleBranches: string[];
  mobileApp?: string;
  serviceCenterNote?: string;
};

export function findLocationOption(
  idOrQuery: string,
): LocationOption | undefined {
  const q = normalize(idOrQuery);
  if (!q) return undefined;
  return (
    popularLocations.find((loc) => loc.id === q) ??
    popularLocations.find(
      (loc) =>
        normalize(loc.label).includes(q) ||
        loc.matchTokens.some((token) => token === q),
    )
  );
}

/**
 * Matches institutions to a Nepal city/district/province strictly from recorded evidence:
 * 1. NCHL-IPS branch rows (exact branch name match)
 * 2. Institution head office address
 * 3. Published cooperative / finance city coverage (institutionMeta.knownCities)
 * 4. Licensed operating area (marked clearly as "licensed-only" when no branch row exists)
 */
export function matchInstitutionsByLocation(locationIdOrQuery: string): {
  location: LocationOption | null;
  query: string;
  matches: LocationMatch[];
} {
  const raw = locationIdOrQuery.trim();
  if (!raw) return { location: null, query: "", matches: [] };
  const option = findLocationOption(raw);
  const tokens = option ? option.matchTokens : [normalize(raw)].filter(Boolean);
  const areaTokens = option ? option.areaTokens : tokens;

  const matches: LocationMatch[] = [];

  for (const bank of banks) {
    const ips = ipsIndex[bank.id];
    const branchNames = ips ? Object.values(ips.branches) : [];
    const matchedBranches = branchNames.filter((name) => {
      const n = normalize(name);
      return tokens.some((token) => n.includes(token));
    });
    const officeLower = normalize(bank.office);
    const isHeadOffice = tokens.some((token) => officeLower.includes(token));

    const meta = institutionMeta[bank.id];
    const inKnownCities = Boolean(
      meta?.knownCities?.some((city) => {
        const c = normalize(city);
        return tokens.some((token) => c.includes(token) || token.includes(c));
      }),
    );

    const areaLower = normalize(bank.area);
    const isNationwide = areaLower === "nationwide";
    const inRegionalArea =
      !isNationwide && areaTokens.some((token) => areaLower.includes(token));

    if (
      matchedBranches.length === 0 &&
      !isHeadOffice &&
      !inKnownCities &&
      !isNationwide &&
      !inRegionalArea
    ) {
      continue;
    }

    const matchKind: LocationMatchKind =
      matchedBranches.length > 0
        ? "branch-listed"
        : isHeadOffice
          ? "head-office"
          : inKnownCities || inRegionalArea
            ? "service-area"
            : "licensed-only";

    matches.push({
      bank,
      matchKind,
      ipsBranchCount: matchedBranches.length,
      totalIpsBranches: branchNames.length,
      isHeadOffice,
      sampleBranches: matchedBranches.slice(0, 3),
      mobileApp: meta?.mobileApp,
      serviceCenterNote: meta?.serviceCenterNote,
    });
  }

  const rank: Record<LocationMatchKind, number> = {
    "branch-listed": 0,
    "head-office": 1,
    "service-area": 2,
    "licensed-only": 3,
  };

  matches.sort((a, b) => {
    if (rank[a.matchKind] !== rank[b.matchKind]) {
      return rank[a.matchKind] - rank[b.matchKind];
    }
    if (b.ipsBranchCount !== a.ipsBranchCount) {
      return b.ipsBranchCount - a.ipsBranchCount;
    }
    return a.bank.name.localeCompare(b.bank.name, "en");
  });

  return { location: option ?? null, query: raw, matches };
}

/** Concise location chips for a single bank detail page. */
export function locationsForBank(bankId: string): {
  label: string;
  count: number;
}[] {
  const bank = banks.find((b) => b.id === bankId);
  if (!bank) return [];
  const ips = ipsIndex[bankId];
  const branchNames = ips ? Object.values(ips.branches) : [];
  const meta = institutionMeta[bank.id];

  if (branchNames.length > 0) {
    return popularLocations
      .map((loc) => ({
        label: loc.label.split(" (")[0],
        count: branchNames.filter((name) => {
          const n = normalize(name);
          return loc.matchTokens.some((token) => n.includes(token));
        }).length,
      }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }

  if (meta?.knownCities?.length) {
    return meta.knownCities.slice(0, 6).map((city) => ({
      label: city,
      count: 0,
    }));
  }

  return [];
}
