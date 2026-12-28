# Money design direction

The site is an **English-only** editorial comparison guide to Nepal banking products built around the five Google Stitch screens under `/money`.

## Visual language

- **Brand & semantic accents**: No blue (`#3F31D9`, hover `#2500C2`), semantic mint (`#DCFCE7` surface / `#166534` ink / `#16A34A` dot) for best tiers, free verified fees, and comparison winners, and semantic tangerine (`#FFEDD5` surface / `#9A3412` ink / `#EA580C` dot) for higher-cost fee tiers.
- **Neutral tonal surfaces (light-only)**: `#F2F2F4` page background, `#FFFFFF` elevated cards, `#F0F0F0` subtle alternating rows and pills, `#0A0A0A` high-contrast primary actions, column header bars, #1 podium card, and bank duel selectors. Dark mode is intentionally removed so every screen renders in one consistent light theme (`color-scheme: light`).
- **Typography**: Self-hosted `Space Grotesk` (display/headings), `Inter` (body/UI), and `IBM Plex Mono` (badges/metadata/tabular figures). Tabular lining numerals (`font-variant-numeric: tabular-nums lining-nums`) are used wherever rates or amounts appear.
- **Elevation & radii**: Borderless tonal cards (`16px` radius), pill controls (`9999px`), compact inputs/selects (`8px`), brand mark (`4px`), soft ambient shadows, and crisp `2–3px` keyboard focus rings. Reduced motion disables hover/transition animations.

## Core five screens

1. **No Money Hub (`/money`)**: Zero-chrome **100vh desktop** screen (no vertical scrolling at 1280×720 / 1366×768 / 1440×900) with the `[No] Money` mark, one headline question, three compact 3D graphic task cards (`Park money`, `Pay in dollars`, `Bank from my phone`) showing live repo-derived summary figures, and the floating Bank Duel capsule with an instant preview popover and methodology/links popover. Stacks naturally on mobile (`<768px`).
2. **Park Money (`/money/fixed-deposits`)**: Contextual `← Back` row, graphic hero card with `12m FD` / `6m FD` / `3m FD` / `Savings` filters, Top 3 podium (`#1` high-contrast dark card), search and bank-class filter bar (`All`, `Commercial`, `Development`), grouped 37-bank Class B / Class A directory with `Show all 37`, and folded savings/penalty/sources disclosures.
3. **Pay in Dollars (`/money/dollar-cards`)**: Contextual `← Back` row, graphic hero with NRB cap pill and `Lowest issuance` / `Lowest reload` toggles, Top 3 podium ranking strictly flat NPR fees (never mixing USD), grouped fee-tier cards (including USD/unconfirmed), and folded Year-1 cost estimator + NRB rules disclosures.
4. **Bank From My Phone (`/money/mobile-banking`)**: Contextual `← Back` row, graphic hero with `All banks` / `Free annual fee` filters, Lowest annual cost podium, grouped 37-bank directory (decoded + pending) with `RecheckNote` freshness indicators and color legend, invalid-withdrawal error banner, and folded everyday annual cost summary + NRB guide disclosures.
5. **Compare 2 Banks (`/money/compare`)**: Contextual `← Back` row, centered heading, high-contrast duel selector bar with swap button (disabling the selected bank in the counterpart selector), 8-row winner matrix (`12m FD`, `Savings`, `USD Issuance`, `USD Reload`, `USD Renewal`, `Mobile/yr`, `Mobile Sign-up`, `PIN Reset`) awarding mint wins only when both values exist in the same unit/channel, plus a folded detailed table preserving `product`, `fees=both/gaps`, `balance` checks, channel-specific PIN resets, and `Official bank sources`.

## Editorial honesty rules

- Never display invented or placeholder rates/fees on public routes. Clearly label `Unconfirmed` / `Pending` / `Unavailable` values and keep verified `NPR 0` distinct as `Free`.
- Never convert NPR to USD or rank fees from different units or channels against each other.
- Flag schedules past the verification window without guessing newer amounts.
- Secondary reference tools (`/savings`, `/resolve`, `/coverage`, `/branches`, `/methodology`, `/banks/[id]`, `/agents`) harmonize with the Stitch palette and typography while remaining cleanly accessible from the Hub info popover and inner-page footer.
