# Money design direction

The site is an **English-only**, borderless editorial comparison utility for **59 institutions in Nepal** (20 Class A commercial banks, 17 Class B development banks, 15 Class C finance companies, and 7 multi-city cooperatives with mobile banking) under `/money`.

## Visual language ("Borderless Editorial, Zero Fluff")

- **Palette (light-only, `color-scheme: light`)**: No blue (`#3F31D9`, hover `#2500C2`), `#F2F2F4` paper canvas, `#FFFFFF` elevated surfaces, `#F0F0F0` subtle inputs/controls, `#0A0A0A` primary ink, `#525252` secondary ink, and subtle hairline dividers (`#E5E5E5` at 42–50% opacity) strictly inside unified surfaces. Semantic mint (`#DCFCE7` / `#166534` / `#16A34A` dot) marks best/free/verified values; tangerine (`#FFEDD5` / `#9A3412` / `#EA580C` dot) marks higher-cost/due-for-recheck values.
- **No outlines, no dark card blocks, no decorative pills**: Cards, callouts, and directory tables use tonal layering (`#FFFFFF` on `#F2F2F4`) with zero 1px outline borders and zero dark/black card blocks. Controls, inputs, selects, and filter tabs use `rounded-md` (`6px–8px`), and `<select>` controls include right padding (`32px`) so chevrons never overlap labels.
- **Typography**: Self-hosted `Space Grotesk` (headlines, titles, column headers), `Inter` (body, labels, controls), and `IBM Plex Mono` (reserved strictly for `28px` circular monogram avatars). Tabular lining numerals (`tabular-nums lining-nums`) apply to all rates, NPR amounts, dates, and counts.
- **Icons & copy**: Sentence case everywhere, zero marketing eyebrows, zero Devanagari/Nepali script in rendered UI, and crisp `lucide-react` icons instead of raw Unicode arrows.

## Shell & navigation

- **Zero navbar, zero bottom site footer**: No persistent top navigation bar or bottom site footer renders on any route.
- **Hub (`/money`)**: Prominent `[No] Money` logo centerpiece with live check date, elevated Bank Duel comparison bar right below the logo (`vs` orb swaps A/B, instant preview popover), three interactive category cards (`Park money`, `Pay in dollars`, `Bank from my phone`) with `Explore` cues and subtle hover/entrance motion (respecting `prefers-reduced-motion`), and a quiet single-row quick-links strip fitting within `100svh` on desktop (`>=768px`).
- **Inner screens**: Top row with `Back` button (white `rounded-md`, hovers to `#0A0A0A`) on the left and `[No] Money` on the right, followed by a bare editorial `<h1>` header directly on `#F2F2F4`.

## Screens (11 + developer route)

1. **No Money Hub (`/money`)**: Task cards with real repo-derived stats + Bank Duel dock.
2. **Park Money (`/money/fixed-deposits`)**: `12m FD` / `6m FD` / `3m FD` / `Savings` tabs, one filterable 37-bank table (search, class switcher, payout filter, sort, `Show all` toggle).
3. **Savings Accounts (`/money/savings`)**: `Quarterly payout unless noted`, one filterable table (search, class, `0 min only`, sort, expandable source/terms, balance checker).
4. **Pay in Dollars (`/money/dollar-cards`)**: `NRB cap: USD 500/yr · 4-yr validity`, one fee-event directory with Issuance / Reload / Renewal switcher, shared-amount groups, search and issuance tier, `Free reload` and `Free renewal` filters, plus a folded Year-1 estimate.
5. **Bank From My Phone (`/money/mobile-banking`)**: `IPS transfer: NPR 10 flat across banks`, one 37-bank table (search, class, annual fee tier, sort), folded everyday cost estimate.
6. **Compare 2 Banks (`/money/compare`)**: Centered heading, borderless duel selector with `#3F31D9` `vs` swap orb, `Bank A | Metric | Bank B` matrix highlighting strictly better same-unit values in `mint-ink`, folded detailed table.
7. **Bank Detail (`/money/banks/[id]`)**: Inline metadata header (`ADBL · Class A · Est. ... · branches`) + `Compare` & `Report issue`, 4-column Key Numbers strip, Savings table with `Verified`/`Due recheck` dots, balanced 2-column FD + Dollar Card cards, 4-column Mobile & everyday ATM strip, compact metadata footer.
8. **Branches & Help (`/money/branches`)**: `Nationwide coverage unless noted` + `Escalate via NRB Gunaso`, unified 37-bank table (search, class, coverage filter, sort; Regional shown inline; hover-revealed `Report` link), folded connectIPS branch-code search.
9. **Data Coverage (`/money/coverage`)**: Last sweep date, 4-column KPI strip, unified 37-bank matrix (search, class, verification status, sort), official tariff schedule links.
10. **Problems & NRB Gunaso (`/money/resolve`)**: Single borderless white 3-step escalation surface (`01`, `02`, `03`), checklists, debt calculators, Grievance Officers, tariff catch disclosures.
11. **Methodology (`/money/methodology`)**: 4 borderless bento cards (`Official tariff PDFs & notices`, `Standard individual tiers`, `Due-for-recheck flags`, `Inspect all 37 banks` linking to `/money/coverage`) plus privacy and mobile notes.
12. **Developer & Agent Access (`/money/agents`)**: Harmonized MCP endpoint, config, playground, and disclosures.

## Editorial honesty rules

- Never display invented or placeholder rates/fees on public routes. Missing, observed, verified zero (`Free`), and due-for-recheck states stay distinct.
- Never convert NPR to USD or rank fees from different units or channels against each other.
