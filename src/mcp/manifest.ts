export const mcpServerInfo = {
  name: "no-series-money",
  title: "No. 01 — Money",
  version: "0.2.0",
  websiteUrl: "https://the-no-series.example/money",
} as const;

export const mcpInstructions = `No. 01 — Money is a read-only catalog of Nepali retail bank rates and fees.

Start with money_get_status, then use money_list_banks or money_get_bank. Every registered bank is present, including banks with no decoded schedule. A missing product is a coverage gap, never a zero.

Rules for answering:
1. Never invent or infer an amount. If a field is null, absent, marked "unconfirmed" or covered by a gap, say so.
2. Separate three evidence states:
   - "decoded": a published bank schedule has been read into line items.
   - "observed" (fixed deposits only): a dated official notice row has been captured but has not passed independent review; it is not a ranked offer.
   - gap: missing, unavailable or not-captured. Do not rank gaps as free.
3. Cite the source URL and edition returned with each amount. The bank's official page is evidence; this server is the index.
4. A decoded reading states its own dates: checkedOn is the day it was read on the bank's site, publishedOn is the date the bank's document carries. Each keeps the precision that was stated: an ISO day, an ISO month (YYYY-MM) or a Bikram Sambat month (bs:YYYY-MM). A reading states one or the other, never both dates as one. Comparison rows add evidence with the basis, ageDays counted from asOf, and state, which is "aged" once the date is older than the verification window (31 days for rates, 90 for tariffs). Say when a figure rests on an aged or undated reading.
5. Amounts are decimal strings and keep their published unit (NPR, USD or percent). NPR uses lakh/crore grouping in the UI, but tool output is machine-readable.
6. Fixed-deposit reviewed picks come from the approved release. If no approved offers exist, do not describe observed rows as the best rate.
7. Savings rates are point-in-time notice readings. A minimum balance is separate from a fee for falling below it.
8. Dollar-card and mobile-banking fees are per event and may be per account or per card. App, branch/counter and cross-border scopes are different.
9. Branch records come from NCHL-IPS and do not establish opening hours or services.

Prefer task tools over dumping the whole catalog: money_compare_savings, money_compare_mobile_banking, money_compare_dollar_cards, money_compare_fixed_deposits, money_compare_banks, money_find_best.`;

export type ToolCatalogEntry = {
  name: string;
  title: string;
  category: "discovery" | "costs" | "compare" | "evidence" | "utility";
  description: string;
  inputs: string;
  returns: string;
  example: string;
};

export const toolCatalog: readonly ToolCatalogEntry[] = [
  {
    name: "money_get_status",
    title: "Status and freshness",
    category: "discovery",
    description:
      "Return catalog version, institution counts, product coverage, check dates, approved-offer readiness and the server's evidence rules.",
    inputs: "none",
    returns: "summary counts, dataAsOf, release readiness, warnings",
    example: "{}",
  },
  {
    name: "money_list_banks",
    title: "List or search every bank",
    category: "discovery",
    description:
      "List all 37 Class A and B institutions with per-product coverage. Filter by name/acronym, class, product or whether data exists.",
    inputs:
      "query?, kind? (commercial|development), product? (savings|fixed-deposits|dollar-cards|mobile-banking), hasData?, limit?",
    returns: "total, returned, bank summaries with coverage and completeness",
    example: '{"query":"NMB"}',
  },
  {
    name: "money_get_bank",
    title: "One bank, complete profile",
    category: "costs",
    description:
      "Resolve a bank by id, English name or acronym and return its register facts, product coverage, every decoded fee, fixed-deposit observations, other published terms, official sources and explicit gaps.",
    inputs: "bank (id/name/acronym)",
    returns: "bank summary + full CostBreakdown",
    example: '{"bank":"everest"}',
  },
  {
    name: "money_get_fee_breakdown",
    title: "Cost breakdown by product",
    category: "costs",
    description:
      "Return the line-item cost breakdown for one bank and optional product. Missing products remain explicit gaps.",
    inputs:
      "bank, product? (savings|fixed-deposits|dollar-cards|mobile-banking)",
    returns: "scoped CostBreakdown",
    example: '{"bank":"nmb","product":"mobile-banking"}',
  },
  {
    name: "money_list_fees",
    title: "Search normalized fee events",
    category: "costs",
    description:
      "List normalized card and mobile-banking fee events across decoded bank schedules. Filter by bank, product, event, channel or unit.",
    inputs:
      "bank?, product? (dollar-cards|mobile-banking), event?, channel?, unit?, limit?",
    returns:
      "fee events with amount, unit, basis, edition, section, source, and the publishedOn or checkedOn date of the reading each came from",
    example: '{"product":"mobile-banking","event":"annual"}',
  },
  {
    name: "money_compare_banks",
    title: "Side-by-side bank comparison",
    category: "compare",
    description:
      "Compare 2–5 banks across all four products or one product. Each column includes its coverage state, value, source and edition; gaps are not omitted.",
    inputs:
      "banks: string[2..5], product? (savings|fixed-deposits|dollar-cards|mobile-banking)",
    returns: "sections with per-bank columns and rows",
    example: '{"banks":["nmb","everest"],"product":"savings"}',
  },
  {
    name: "money_compare_savings",
    title: "Compare savings accounts",
    category: "compare",
    description:
      "Return named NPR savings accounts with annual rate, minimum balance, below-minimum fee, sources and a balance-fit check. Every bank without a reading is listed separately.",
    inputs: "banks?, balance? (NPR decimal), filter? (fits|short|unknown|all)",
    returns: "rows, missing banks, edition/check dates, warning",
    example: '{"balance":"10000","filter":"fits"}',
  },
  {
    name: "money_compare_mobile_banking",
    title: "Compare mobile banking fees",
    category: "compare",
    description:
      "Compare decoded registration, annual, PIN reset and other mobile banking charges. Banks without a decoded schedule are listed as gaps.",
    inputs: "banks?",
    returns:
      "per-bank fees, catch, source, withFees/withoutFees counts; each row's readings carry publishedOn or checkedOn and evidence gives the basis, ageDays from asOf and state (fresh, aged or undated)",
    example: '{"banks":["nepal","nepal-sbi","everest"]}',
  },
  {
    name: "money_compare_dollar_cards",
    title: "Compare dollar card fees",
    category: "compare",
    description:
      "Compare decoded dollar-card issuance, reload, payment and renewal charges across USD/NPR units, with scope and source. Undecoded banks remain gaps.",
    inputs:
      "banks?, form? (virtual|physical), channel? (app|branch|counter), reloads? (0–120), payments? (0–500), avgUsd? (0–500)",
    returns:
      "per-bank fees, catch, source, withFees/withoutFees counts, and each row's publishedOn or checkedOn date with its evidence basis, ageDays from asOf and state; a usage pattern adds scenarioResults with native NPR and USD fees, a null total for each unlisted fee and its missing events. Totals are not converted or ranked across currencies.",
    example: '{"form":"virtual"}',
  },
  {
    name: "money_compare_fixed_deposits",
    title: "Fixed-deposit rates and reviewed estimates",
    category: "compare",
    description:
      "Run the reviewed comparison engine for a term and payout, and separately return dated official-notice observations for every bank. Observed rows are pending review and are never ranked as winners.",
    inputs:
      "amount? (default 100000), months? (1–120), payout? (any|maturity|quarterly), customer?, includeObserved?",
    returns: "reviewed Comparison + observed rows + warning",
    example: '{"amount":"100000","months":12,"payout":"maturity"}',
  },
  {
    name: "money_find_best",
    title: "Reviewed leaders for a use",
    category: "compare",
    description:
      "Return reviewed leaders and all reviewed rows for a fixed-deposit term/payout or a card fee/form. If no approved offers exist, says so and optionally returns unreviewed observations.",
    inputs: "product, term?+payout? or fee?+form?, includeObserved?",
    returns: "reviewed leaders/rows, optional observed list, warning",
    example: '{"product":"dollar-cards","fee":"issuance","form":"virtual"}',
  },
  {
    name: "money_estimate_usage_cost",
    title: "Estimate a year of everyday fees",
    category: "compare",
    description:
      "Estimate annual domestic off-us ATM withdrawal fees and optional mobile banking renewal. A null subtotal means an applicable fee is unconfirmed.",
    inputs:
      "bank, withdrawals? (0–365), includeMobileRenewal?, indiaWithdrawals? (0–50), includeDebit?, includeEcom?, pinResets? (0–10), everyday?",
    returns:
      "atm, renewal, total, source, scope, warning; an everyday estimate adds indiaAtm, debit, ecom and pinReset",
    example:
      '{"bank":"nepal-sbi","withdrawals":12,"includeMobileRenewal":true}',
  },
  {
    name: "money_search_branches",
    title: "Search bank branches",
    category: "evidence",
    description:
      "Search 5,953 NCHL-IPS branch records by bank, branch name or code. Paginated.",
    inputs: "bank?, query?, page?",
    returns: "total, pages, current, rows with bank and branch codes",
    example: '{"bank":"nepal","query":"pokhara"}',
  },
  {
    name: "money_get_coverage",
    title: "Coverage matrix",
    category: "evidence",
    description:
      "Return the complete 37-bank coverage matrix for savings, fixed deposits, dollar cards and mobile banking, plus per-bank branch and schedule coverage. Use it to audit gaps.",
    inputs: "bank?, product?",
    returns: "summary counts + matrix or one bank's coverage entries",
    example: '{"product":"fixed-deposits"}',
  },
  {
    name: "money_get_sources",
    title: "Official source directory",
    category: "evidence",
    description:
      "Return official bank publisher, tariff, card, notice, savings and branch links, or resolve a reviewed source citation detail by product and citationId.",
    inputs: "bank?, product?, citationId?",
    returns: "official sources with kind and URL, or citation detail",
    example: '{"bank":"nic-asia"}',
  },
  {
    name: "money_get_live_notices",
    title: "Checked fixed-deposit notices",
    category: "evidence",
    description:
      "Return checked fixed-deposit notice bank URLs and live notice readings (optionally filtered by bank or term).",
    inputs: "bank?, term?",
    returns: "banks dictionary, supported terms and notice rows",
    example: '{"term":12}',
  },
  {
    name: "money_get_methodology",
    title: "Calculation and review method",
    category: "evidence",
    description:
      "Return the versioned methodology used for eligibility, freshness, rounding, withholding and ranking.",
    inputs: "none",
    returns: "methodology object",
    example: "{}",
  },
  {
    name: "money_search",
    title: "Search banks, fees and terms",
    category: "utility",
    description:
      "Free-text search across bank names, decoded fee events and official source labels. Use when the caller does not know the exact bank id or product.",
    inputs: "query, limit?",
    returns: "matching banks, fee events and source labels",
    example: '{"query":"PIN reset"}',
  },
  {
    name: "money_get_catalog",
    title: "Full machine-readable catalog",
    category: "utility",
    description:
      "Return the complete snapshot: summary, coverage matrix, all banks, all decoded fees and all official sources. Prefer narrower tools for normal answers.",
    inputs: "none",
    returns: "catalog snapshot",
    example: "{}",
  },
] as const;

export const promptCatalog = [
  {
    name: "review-bank-costs",
    title: "Review one bank's costs",
    description:
      "Walk an agent through a complete, evidence-aware cost review for a single bank.",
    args: "bank (id or name)",
  },
  {
    name: "choose-savings-account",
    title: "Shortlist savings accounts",
    description:
      "Compare savings rates and minimum balances for a planned balance without treating gaps as zero.",
    args: "balance? (NPR)",
  },
  {
    name: "check-fixed-deposit",
    title: "Check a fixed-deposit rate",
    description:
      "Compare reviewed offers and dated observations for a term and payout.",
    args: "amount?, months?, payout?",
  },
  {
    name: "audit-coverage",
    title: "Audit market coverage",
    description:
      "Report exactly which of the 37 banks have decoded, observed or missing data for each product.",
    args: "product?",
  },
  {
    name: "explain-fee",
    title: "Explain a published fee",
    description:
      "Explain one fee event with its scope, basis, catch and source.",
    args: "bank, product?, event?",
  },
] as const;
