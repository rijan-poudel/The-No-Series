const SPECIAL_MONOGRAMS: Record<string, string> = {
  nepal: "NBL",
  adbl: "ADB",
  nabil: "NAB",
  nimb: "NIM",
  "standard-chartered": "SCB",
  himalayan: "HBL",
  "nepal-sbi": "SBI",
  everest: "EBL",
  "nic-asia": "NIC",
  nmb: "NMB",
  "global-ime": "GIB",
  "laxmi-sunrise": "LSB",
  siddhartha: "SBL",
  sanima: "SAN",
  citizens: "CZB",
  prabhu: "PRB",
  prime: "PCB",
  kumari: "KBL",
  machhapuchchhre: "MBL",
  "rastriya-banijya": "RBB",
  muktinath: "MNB",
  garima: "GBB",
  kamana: "KSB",
  "kamana-sewa": "KSB",
  mahalaxmi: "MLB",
  jyoti: "JBB",
  shangrila: "SDB",
  sangrila: "SDB",
  shine: "SRB",
  "shine-resunga": "SRB",
  lumbini: "LBB",
  "kisan-coop": "KIS",
  "vyccu-coop": "VYC",
  "sahara-coop": "SAH",
  "nmc-coop": "NMC",
  "bindhyabasini-coop": "BIN",
  "navajeevan-coop": "NVJ",
  "mechi-coop": "MCH",
  "icfc-finance": "ICF",
  "manjushree-finance": "MFL",
  "goodwill-finance": "GWF",
  "pokhara-finance": "PFL",
  "gurkhas-finance": "GFL",
  "samriddhi-finance": "SFC",
  "central-finance": "CFC",
  "best-finance": "BFC",
  "shree-finance": "SIF",
  "guheshwori-finance": "GMF",
  "reliance-finance": "RFL",
  "progressive-finance": "PRF",
  "janaki-finance": "JFL",
  "multipurpose-finance": "MPF",
  "nepal-finance": "NFL",
};

export function bankMonogram(id: string, name: string): string {
  if (SPECIAL_MONOGRAMS[id]) return SPECIAL_MONOGRAMS[id];
  const words = name
    .replace(/[^a-zA-Z\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(
      (w) =>
        ![
          "bank",
          "limited",
          "nepal",
          "development",
          "bikash",
          "bikas",
          "finance",
          "company",
          "cooperative",
          "coop",
          "co",
          "op",
          "saccos",
          "sahakari",
          "multipurpose",
          "bahuuddeshiya",
        ].includes(w.toLowerCase()),
    );
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  const base = words[0] ?? name.replace(/[^a-zA-Z]/g, "");
  if (base.length >= 2) return base.slice(0, 2).toUpperCase();
  const fromId = id.replace(/[^a-zA-Z]/g, "");
  return fromId.slice(0, 2).toUpperCase() || "BK";
}

export function BankMonogram({
  id,
  name,
  tone = "blue",
}: {
  id: string;
  name: string;
  tone?: "blue" | "mint" | "tangerine" | "neutral";
}) {
  const code = bankMonogram(id, name);
  const cls =
    tone === "blue" ? "st-monogram" : `st-monogram st-monogram-${tone}`;
  return (
    <span className={cls} aria-hidden="true">
      {code}
    </span>
  );
}

export function BankAvatar({
  id,
  name,
  highlight = false,
  size = "md",
}: {
  id: string;
  name: string;
  highlight?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const code = bankMonogram(id, name);
  return (
    <span
      className={`bank-avatar bank-avatar-${size}${highlight ? " bank-avatar-best" : ""}`}
      aria-hidden="true"
    >
      {code}
    </span>
  );
}
