# Money product memory

This file records durable product decisions for future work.

- No is an all-in-one bank-information site. Give the fee and its trigger in the page. Put evidence and secondary terms behind disclosures. Readers make their own decisions.
- Start with fee and bank search. Keep the two-bank selectors below the finder. Suggest at most five banks while typing in the single-bank search and show four product links. Readers can start from a task without already choosing a bank.
- The wordmark is No, without a period. Use the approved brand blue `#3F31D9` for the mark, primary action and selected options.
- The relevant comparison unit is a fee event with its scope and conditions. Keep issuance distinct from renewal. Separate counter reloads from app reloads. Preserve amounts, periods, currency, limits and unknowns.
- Read customer discussions to discover questions. Use official bank publications for amounts. A captured document does not establish that it is the latest schedule. The [tariff intake notes](tariff-materials.md) and archival index record coverage and gaps.
- Keep bank lists and additional context on demand. Do not use rankings to fill missing evidence.

## Current focus

Expand decoded coverage from the official archive. The mobile-banking feature now covers Nepal Bank, Nepal SBI and Everest. Nepal Bank's undated HTML service schedule is labeled by the date checked, while Nepal SBI's schedule carries its published date. Customers can see the difference between registration and recurring charges in one visit.

Compare archive runs to prioritize changes in amounts or conditions. A failed fetch or parser mismatch should trigger review without altering the public fee.

The mobile banking guide keeps the annual-fee comparison folded. Account-specific billing and unconfirmed annual amounts stay visible when the comparison opens. The weekly GitHub tariff scan saves a review report, with the checked-in index as its baseline.

The mobile banking comparison now puts sign-up and annual charges side by side inside one disclosure. The data tags the exact published fee event and billing basis. Missing charges remain unconfirmed, and a published zero is shown explicitly.

Verification covered the production build and both Chromium suites, including keyboard opening, English fee states, and the Nepali table at 360 pixels with reduced motion.

The mobile banking guide also offers a collapsed PIN reset comparison. It preserves separate self-service and branch charges where the tariff names them, distinguishes an unspecified method from an unconfirmed charge, and reuses the published bank breakdown.

The PIN reset comparison passed the production checks and both Chromium suites, including keyboard operation and the Nepali reduced-motion layout at 360 pixels.

Bank names in the mobile banking comparisons link to the corresponding breakdown on the same page. Opening a comparison link reveals the bank details and keeps the official reference behind Sources.

The production checks and both Chromium suites passed. The public test verifies that a keyboard-activated comparison link opens the bank breakdown and places focus on its heading.

The dollar-card guide groups reviewed readings by issuance, reload, payment and renewal in a folded comparison. The fee event stays attached to its application scope, native currency and any minimum. A renewal charge does not establish an annual billing cycle. Readers can open the bank breakdown for source and product terms.

Research priorities came from reports of branch-only loading, contradictory renewal prices and unexpected payment fees. Treat these threads as question discovery. Carry the same structure into savings and ATM research by separating an opening deposit from an ongoing minimum balance, and an own-bank ATM withdrawal from another bank's ATM withdrawal. Credit-card research should separate annual fees, late-payment fees and interest. Fixed-deposit comparisons need the published term and withdrawal rule before interpreting the rate. [Dollar card discussion](https://www.reddit.com/r/technepal/comments/1vv38hx/anyone_here_who_uses_ecom_carddollar_card_of/) · [Hidden-fee discussion](https://www.reddit.com/r/Nepal/comments/1edxn5x)

The November 25 directory exposes all 20 commercial and 17 development banks by class. Profiles and the two-bank comparison use head offices and licensed working areas from the mid-October 2026 NRB register. A licensed area describes geographic scope. It does not establish branch availability. The comparison preserves fee events, editions and source links, alongside available 3-, 6-, 12- and 24-month published notices. Ranked recommendations still require an approved release.

Comparison links can preselect a bank and product. Coverage lists the dated breakdowns separately from official tariff entry points. The comparison worksheet offers the selected banks’ official sources even when a comparable amount is unavailable.

Savings-account notices and account-term pages have their own bounded source monitor. It fingerprints the distinct rate and minimum-balance sources but cannot alter what the reader sees. A changed document is a manual evidence-review trigger; it is not proof that a listed rate, zero minimum or account condition remains current.

The savings journey does not open with a table of institutions. A reader can name a bank they already use, or enter a planned balance and choose one explicit minimum-balance group. The page then reveals only that group; it does not turn a balance into a best-bank ranking.

Savings extraction uses narrow, bank-specific adapters. Everest General Savings, NMB Go-Green and Laxmi Sunrise Savings have strict tested wording for a minimum balance. A parser mismatch produces an unconfirmed candidate, not a guessed value or a new public term.

Keep a required minimum balance separate from the charge for falling below it. Nepal Bank’s Normal Saving row now carries both: NPR 500 required balance and a separately sourced NPR 0 insufficient-minimum-balance fee. Do not infer either fact from the other.

User research across `r/Nepal`, `r/technepal`, `r/NepalSocial` (1,658 collected Reddit submissions; 763 title-matched banking posts), 22 Google Play app reviews (`docs/user-research/raw/app-reviews.json`, a local file kept out of the repository), and NRB Gunaso guidance identified seven recurring problem clusters documented in [bank-user-problems.md](user-research/bank-user-problems.md). In response:

- Everyday account costs (`/usage-cost`) cover 14 verified banks (`nepal`, `everest`, `nepal-sbi`, `nic-asia`, `global-ime`, `siddhartha`, `laxmi-sunrise`, `nmb`, `sanima`, `citizens`, `adbl`, `prabhu`, `sangrila`, `saptakoshi`) with inline tariff notes across domestic off-us ATM withdrawals, India ATM withdrawals, mobile banking/SMS annual charges, debit card annual/installment fees, e-commerce annual fees and branch PIN resets, while keeping unconfirmed or amount-dependent charges visibly incomplete.
- The dollar-card guide (`/dollar-cards`) adds a multi-event Year 1 cost estimator across 10 decoded schedules in native NPR and USD alongside NRB's one-card-per-PAN, switching and >USD 500 education-transfer rules.
- A bilingual Problems & NRB Gunaso guide (`/resolve`) pairs seven practical checklists (ATM no-cash debits, stuck wallet/connectIPS loads, unexpected fees, Cyber/KYC freezes, overseas OTP/SIM roaming, cheque bounces/minor cheques, and inward SWIFT SHA/BEN Nostro / 5% TDS) with verified premature FD, inward remittance, cheque-return/account-closure, credit-card, and loan administration/prepayment/swap/valuation catch tables (up to 14 banks), interactive minimum-due vs fixed payoff, custom-admin loan-swap break-even, and ADBL-tier upfront valuation calculators (`src/domain/debt-math.ts`), plus verified Grievance Officer / dispute links across 14 banks (also linked on `/banks/[id]`).

## December index and annual fees

The bilingual index puts bank lookup next to four product links. The receipt selector counts matching card and mobile fee events. The calendar opens the edition and section, and the source control opens the original bank publication. A direct link opens annual usage. Keep the entire site blue and neutral. The annual view orders complete estimates for the selected events and links to conditions in the full table. Unknown totals stay in the table. The daily document watch produces private working files locally and GitHub review artifacts, separate from the public read path.

## Ranking and fee sources

Lists rank by value. Equal values share a rank and the lead, a list that ranks nothing shows no rank marker, and fees of different events or channels are not ranked against each other. A published card fee compares only with fees in its own unit, and a published zero leads its event. The site never converts NPR to USD, so it does not order them against each other.

The everyday-cost list stands from the lowest complete cost. With an answer, the estimator sits beside the form that produced it.

The Year-1 card estimator ranks only complete NPR estimates, and only when two or more exist. It lists cards priced in USD in their own currency, and when a fee is unlisted it shows the fees that are known beside an Incomplete label. Its chart covers issuance and reload fees in NPR. An earlier version numbered rows by their position in the tariff file and let a card priced in USD appear as NPR 0.

Everyday estimates read a bank's curated tariff first and fall back to its decoded schedule, so the bank profile, both estimates and the two-bank comparison give the same fee.

## Reading dates

A reading states only the date its own label states. A check date is the day the page was read on the bank's site. A publication date is the date the bank's document carries. The site never turns one into the other, and a reading whose label gives no check date never shows one.

A date keeps the precision that was stated. A month stays a month: "Sept 2026", "Shrawan 2082". The site does not pick a day for the bank.

A lead card names its date's basis, as Checked, Published or Effective, and adds the age in months once the reading is older than the verification window. As of 27 December 2026, 14 of the 27 banks with a mobile-banking reading are older than 90 days, and ADBL's Shrawan 2082 schedule leads three lists. Whether an aged reading should still lead is an open decision; until it is made, the card says how old the evidence is and the order does not change.

Nepali month names for Gregorian dates are written in the code, in the spelling the catalog's labels use. Do not ask the browser's formatter for them: a browser with a reduced locale dataset answers in English.

Result pages keep the schema library out of the browser. Put a value or helper that a page needs in the browser into a module without it, as `digits`, `normalizeAmount` and `depositTerms` are, and leave a re-export at the old path.
