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
  prime: "PCBL",
  kumari: "KBL",
  machhapuchchhre: "MBL",
  "rastriya-banijya": "RBB",
  muktinath: "MNB",
  garima: "GBB",
  kamana: "KSB",
  mahalaxmi: "MLB",
  jyoti: "JBB",
  shangrila: "SDB",
  sangrila: "SDB",
  shine: "SRB",
  lumbini: "LBB",
};

export function bankMonogram(id: string, name: string): string {
  if (SPECIAL_MONOGRAMS[id]) return SPECIAL_MONOGRAMS[id];
  const words = name
    .replace(/[^a-zA-Z\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(
      (w) =>
        !["bank", "limited", "nepal", "development", "bikash"].includes(
          w.toLowerCase(),
        ),
    );
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  const base = words[0] ?? name.replace(/[^a-zA-Z]/g, "");
  if (base.length >= 2) return base.slice(0, 2).toUpperCase();
  const fromId = id.replace(/[^a-zA-Z]/g, "");
  return fromId.slice(0, 2).toUpperCase() || "BK";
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
