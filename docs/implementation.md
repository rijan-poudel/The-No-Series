# Implementation decisions

The blueprint starts with USD cards. The Money brief leads with fixed deposits. The app features fixed deposits and implements the first dollar-card milestone as a second entry from the same landing page. Both use the same trust model. Institutional and foreign-currency deposit choices return an explicit coverage message. The route tree is ready to serve as a standalone Money product. Host and DNS decisions remain open.

| Screen    | 390 CSS px                                                          | 1440 CSS px                                                                     |
| --------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Discovery | One main action, then a stacked calculation guide and product links | Headline and action beside a calculation guide. Secondary product choices below |
| Setup     | Stacked flow with inputs and expandable assumptions                 | Form next to the assumptions panel                                              |
| Results   | Stacked result groups with a visible catch and expanding detail     | Same groups, larger figure row and comparison board                             |
| Sources   | Single column for publisher, locator, dates and excerpt             | Same readable width with a return path to the prior result                      |

Browser navigation preserves the current visit’s inputs and pins in memory. A fresh document starts a fresh visit. A URL hash identifies the comparison view. The label set includes Nepali controls and error text, with locally bundled fonts for both scripts. A native-language review is a release gate.

## Architecture and acceptance checks

One Next.js App Router app serves localized pages and a typed POST API. The domain engine receives a scenario, release and explicit clock. The published projection uses a read-only PostgreSQL view over PostgREST. It checks the current pointer with caching disabled. The same view exposes a revoked flag and omits the revoked manifest. A missing configuration yields empty coverage, an invalid response or connection failure yields a recoverable 503, and an explicit revocation yields a distinct result.

| Requirement                                                                            | Verification                                               |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| FD eligibility, dates, schedules and calculations                                      | `tests/engine.test.ts`                                     |
| Dollar-card app and branch fees, known subtotal, recurring fee timing                  | `tests/engine.test.ts`                                     |
| Transient scenario and localized navigation                                            | `tests/e2e/journey.spec.ts`, `tests/e2e/public.spec.ts`    |
| Source validation, revocation, fixture exclusion and read-only projection              | `tests/repository.test.ts`, `scripts/check-production.mjs` |
| Detect changed and missing statements, require independent approval, withhold conflict | `tests/workflow.test.ts`, `scripts/review-demo.ts`         |
| Transactional pointer, revocation and audit/outbox writes                              | `db/test_evidence.sql`                                     |
| English and Nepali render and browser accessibility                                    | `scripts/check-production.mjs`, Playwright/axe journeys    |

## Calculation contract

Amounts and rates are decimal strings. Dates are Gregorian ISO strings interpreted for offer applicability using Asia/Kathmandu. Effective intervals are start-inclusive and end-exclusive. Principal and term ranges carry explicit inclusivity. Rate offers need evidence for every declared fact. Ambiguous, stale, expired, changed, overlapping, future and disputed rows stay outside ranking.

The supported accrual basis is contract months divided by 12. Maturity is reached by adding calendar months to the opening date and clamping to the last day of a shorter month. Per-event interest and withholding use half-up rounding to two decimals. Compounding and payout are modeled separately. The engine withholds ranking if missing tax or fees makes net interest unknown. Missing periodic withholding can also make gross compounding unknown. Quarterly stubs remain uncalculated.

For the fictional APR of 6.20% on NPR 100,000 over twelve months, four payments gross NPR 1,550 each. With fictional 5% withholding, each pays NPR 1,472.50. Net interest is NPR 5,890, final payment with principal is NPR 101,472.50 and receipts total NPR 105,890. Withdrawal simulation supports one explicitly modeled repricing method in the engine. Current fixture results show withdrawal policy, with calculation unavailable.

Dollar-card cost uses known issuance, the recurring charge with explicit start year, and selected channel top-ups. Transaction costs, FX, closure and unknown future tariffs are outside this estimate. App and branch charges are evaluated independently. Mixed card formats and different deposit payout schedules have separate rank groups. The default orders net interest descending or cost ascending, then uses stable identifiers. An optional name sort stays within groups.

## Launch risks and open gates

| Issue                                              | Release condition                                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Official notices can change under the same URL     | Establish access rights, parse approved HTML/PDF sources, and monitor content and semantic fingerprints       |
| Official terms can conflict or omit key conditions | Independent approvals, separate publishing actor, field-level citations, verified dates, conflict suppression |
| Tax and FX affect actual outcomes                  | Qualified review of applicable tax rules and each explicit FX rule                                            |
| Data infrastructure is unprovisioned               | Verify PostgreSQL migration, provision authentication and roles, rehearse revocation and restore              |
| Reports need an owner and destination              | Connect an approved channel with abuse controls and a named triage owner                                      |
| Browser and language quality still needs review    | Run Playwright, axe, screen-reader, narrow-width and cold-cache checks. Obtain native language review         |
| Brand, legal and ownership decisions               | Confirm domain, code and data licenses, collection rights, reviewers and incident owners                      |

## 24 November 2026 update

Deposit setup now offers 3, 6, 12 and 24 month presets alongside custom month entry. Presets change only the scenario field. The comparison still evaluates the exact selected term against reviewed offer boundaries. The visible pressed state follows the typed value, including Devanagari numerals.

## 18 December 2026 update

Amounts accept leading zeros at every entry point. `normalizeAmount` returns the canonical form, so `0499` and `00.50` reach the engine as `499` and `0.50`. The savings page resolves a requested bank before comparing and answers 404 for an unknown or repeated `bank` parameter instead of failing.

Bank resolution needs an id, a full name or a whole alias. A fragment of an alias is ambiguous and names its candidates. It used to return the first bank whose aliases contained the text.

`money_get_methodology` and the methodology resource state the freshness windows, the Nepal time zone and the rounding and year-basis rules the engine enforces. The live-notice parser reads the 31-day limit from the same constant as ranking.

The dollar-card cost estimator works in exact decimal and rounds half-up at the same two points as before, so a payment fee of exactly half a cent now rounds up. A loan prepayment reports no rate saving or break-even, because it has no replacement loan. Numeric query parameters on the problems guide accept a plain decimal only, so an empty field falls back to its default instead of becoming zero.

Pages make fewer engine calls. The mobile-banking page reads each bank's readings from the comparison and the publisher link from its estimate, taking it from 81 calls to 29. The savings comparison returns each reading's check dates, which removes five calls per request. A bank profile reads its bank once per request. The compare page fetches live notices only when the selected pair includes a notice bank.

| Open decision                                             | What it changes                                     |
| --------------------------------------------------------- | --------------------------------------------------- |
| Card payment fees: round each payment or the annual total | Small payments on the year-1 cost estimator         |
| Everyday ATM fees that include a free monthly tier        | Excel's estimate currently charges every withdrawal |
| Staleness of catalog readings and observed rates          | The 31-day rule applies to release offers only      |

## 19 December 2026 update

The problems guide opens with seven checklists and three cost checks. Its five bank-by-bank rule tables and the grievance directory are closed disclosures. Their headings stay outside, so `#loan-catches` and `#grievance-directory` remain link targets. A cost check shows a result only after its form has been submitted. The result sits beside the form with one fact per row. The guide no longer has an intro paragraph or a jump list.

The coverage matrix, a bank profile's other published terms and official links, and the developer page's tool catalogue and prompts are closed disclosures. Bank profiles no longer render a second row of section links under the action chips. Their coverage-gap rows name the product in the page language instead of showing `savings` or `fixed-deposits`.

The branch finder gives a run of rows for one bank a single bank cell, so the bank name and code appear once per group. The first row of the group still carries the bank name.

In the two-bank comparison a fee cell keeps the amount, the event and a link to the source section. The product name appears only when a cell mixes two readings. The dated edition is in the link's accessible name and hover text, and each source is listed once per bank in the sources row. The generic fee-schedule link appears only when no reading already links to that URL.

`DemoNotice` renders the fictional-data notice on the four product pages, the two-bank comparison and bank profiles. Before this change a demo build showed fictional fees under real bank names on the mobile-banking and savings pages, the comparison and bank profiles without a notice. The mobile-banking, savings, comparison and bank profile pages read the release kind from `money_get_status`. The disclosures and the result gating do not depend on demo data, and in an unseeded production build the notice does not render.

The chart header shows the average and the number of banks, in place of a best-value chip and a hover strip. The average rounds to whole units when the bars are whole. Fixed-deposit rows no longer repeat the check date or the payout note under every result. The mobile-banking and dollar-card lists open with six rows.

The developer page fits at 390 pixels in both scripts. Its tool select is constrained to its column, code snippets scroll inside themselves, and on every editorial page a wide section no longer stretches the others. Three demo browser journeys cover these points: narrow reference pages with disclosures closed and open, the notice on each page with fictional figures, and a cost check that shows a result only once it has been run.

## 27 December 2026 update

The dollar-card fee list no longer numbers rows by their position in the tariff file. A published card fee compares only with fees in its own unit, and a published zero leads its event. `orderFlatCardFees` orders the list and its chart: zeros first, then the compared unit from the lowest amount, then other units. Ties share the lead. A fee outside the compared units shows no rank. The list used to sort USD fees at an invented 135 NPR and to mark its first row best, so for per-payment fees a 1% charge read as best beside three banks that publish a free transaction.

The Year-1 estimator reads the declared `flatNpr` payment fee and honors a free first load stated on issuance. Its result names each event whose fee is unlisted (`missing`), the issuance and reload fees per currency (`flatNpr`, `flatUsd`), the currency of those fees (`pricedIn`) and the currency of a complete estimate (`unit`). `orderCardScenarios` lists estimates complete in NPR, then complete in USD, then complete in both, then incomplete ones from the lowest known amount. Ranks and the lead go only to complete NPR estimates, and only when at least two exist. NPR is never converted to USD.

The estimator's chart is titled "Issuance and reload fees in NPR" and draws every card priced in NPR whose issuance and reload fees are known. It used to drop a card whose per-payment fee is unlisted although its NPR fees were known, and to mark a card priced in USD as best at NPR 0. A row with an unlisted fee shows its known fees beside an "Incomplete" badge, and the two-bank table shows the same fees with the state in the cell. `confirmedMoney` returns nothing when either currency of a fee is unconfirmed, so an unknown component can no longer appear as a zero in the other currency.

Everyday estimates read one source for the Nepal ATM fee and the mobile annual charge. A bank's curated everyday tariff answers first. Without one, its decoded mobile-banking schedule and the earlier two-bank ATM list do. `usageCost` used to read only the schedule and the two-bank list, so the default `money_estimate_usage_cost` answer reported no Nepal ATM fee for 22 banks whose fee the curated tariff publishes, and no annual charge for Everest, whose reading carries the charge without an annual-basis tag. Narayani has no curated tariff, so its decoded schedule now supplies the NPR 300 annual charge to the itemized estimate as it already did to the bank profile.

`money_compare_banks` returns a fee's channel as `channel`. It used to publish a channel under `basis` whenever a fee had no billing basis, so 28 PIN-reset and counter-reload fees read as if "branch" or "self-service" were a billing basis. No fee carries both fields today. The tool catalogue states the estimator's `reloads`, `payments` and `avgUsd` inputs and the everyday estimate's inputs, which the server already accepted. The estimator's `warning` says that scenario fees are not converted or ranked across currencies.

Every list ranks by value through one rule, `rankTied`. Equal values share a rank and the next value takes the rank after them, so three banks at one rate are rank 1 and the next is rank 4. Fewer than two comparable rows carry no rank, and a list that ranks nothing leaves the rank marker out instead of printing a dash in every row. `rankMarker` applies that to a row. The everyday-cost list used to number its rows in catalog order, so the cheapest bank could show as rank 7 or sit on a later page. It now stands from the lowest complete cost, and the incomplete estimates follow it without a rank. Savings rates, registration and annual mobile-banking charges and the fixed-deposit observed and notice lists mark every tied leader, where each used to mark its first row only.

The all-events and PIN-reset lists on the mobile-banking page carry no rank. Their rows are different fees or different channels, so they cannot be compared. The fixed-deposit observed and notice lists never ranked, and now show no marker.

The two-bank comparison reads the curated annual mobile-banking charge when a bank's decoded schedule tags none, through `curatedMobileAnnual`. The cell carries the tariff's edition, section and source. The comparison used to show Everest's annual charge as unconfirmed while the estimator reported NPR 300.

With an answer, the everyday estimator sits in the two-column top fold that the fixed-deposit and dollar-card pages use: the answer card on the left and the form that produced it on the right. The form names the bank on its own row and takes the three counts and the three optional fees on one row each. The bank list used to truncate to "Banks with relevan" on desktop. Without an answer the form stays full width, and on a phone the form follows the answer.

The savings answer card read "Minimum unconfirmed · Minimum unconfirmed" when the leading account had no published minimum and a balance was entered. It states it once. The planned-balance field now widens with the page, so its placeholder reads in full on desktop.

| Open decision                  | What it changes                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------ |
| A lead when most banks tie     | Card issuance shows ten banks at NPR 500, so the first page of the fee list is all leaders |
| `counterOnly` on a card tariff | It states where a card is issued and has no cost effect. The tariff note carries it        |

## Reading dates, 27 December 2026

Every tariff-type reading states the date its edition label already states, as `publishedOn` or `checkedOn`: 26 everyday tariffs, 17 card scenarios and 8 hand-coded readings, and the readings derived from them. A check date is the day the page was read on the bank's site. A publication date is the date the bank's document carries. A reading states the one its label states and never both, and neither is inferred from the other.

Each date keeps the precision that was stated. A day is an ISO day. A Gregorian month is written `YYYY-MM`. A Bikram Sambat month is written `bs:YYYY-MM`, because neither calendar's month matches the other's. `editionDates` in `src/editorial/edition-dates.ts` reads the label forms the catalog uses, and it produced the stored dates from the English labels. A unit test fails when a stored date differs from its label, when the two language labels state different numbers, or when a stored date is not well formed.

`freshness` in `src/domain/freshness.ts` resolves a stated date to the earliest day it can mean and gives the basis, the age in days from the site's today, and a state of fresh or aged against the verification window. The window is the methodology's, 90 days for tariffs and 31 for rates, with the engine's boundary: the last day is still valid. A check date is used before a publication date. A date that today has not reached yet has an age of zero, which a demonstration build needs because its clock is fixed at 23 November 2026 and some readings were checked after that.

The answer card takes one `dated` note with a basis, and prints the basis in words. The Phone & ATM lead and the dollar-card lead printed the edition under "Checked:", so a schedule read "Checked: Shrawan 2082 (August 2025) tariff" with no check behind it. The fixed-deposit notice lead printed its effective date under "Checked:". They now read "Published: Shrawan 2082", "Checked: 24 Nov 2026" or "Effective: 2026-11-01". A month stays a month: "Sept 2026" and "सेप्टेम्बर २०२६", "Shrawan 2082" and "साउन २०८२". Once a reading is older than its window the card adds its age in months, in full weight: "Published: Shrawan 2082 · 16 months ago". The everyday answer card, which showed no date, and the bank profile's savings row state theirs. A reading without a check date no longer falls back to its edition under "Checked". Which reading leads is unchanged by this work: an aged reading still leads, and its card says how old it is.

The pages pass the service clock to the views as `today`. It is the Nepal day from `money_get_status`, so a demonstration build counts from its fixed date and the public build from the real one.

`readings` in the MCP output carry the dates, and so does each fee event. `money_compare_mobile_banking` and `money_compare_dollar_cards` return `asOf` and, on every row, `evidence` with the basis, the stated date, its precision and calendar, the earliest day, the age in days and the state. A row without a reading reports `undated` rather than no field. The server's instructions have a fourth rule about these dates.

Three definitions moved so that result pages stop loading the schema library in the browser. `digits` and `normalizeAmount` are in `src/domain/amount-text.ts` and `depositTerms` is in `src/domain/deposit-terms.ts`. The savings view reached the schemas through the balance helper, and the fixed-deposit and dollar-card view through the term list. The old import paths still work through re-exports. The savings page and the fixed-deposit and dollar-card page each lost about 13 KiB gzip. A production check now fails when a result page ships the schema library, and the route budget covers the Phone & ATM and savings pages as well.

Not done: a stored review state per reading. Nothing in the catalog records which decoded readings had an independent review, so a field for it would be invented. That is the next slice of the evidence model.

| Open decision     | What it changes                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An aged lead      | A reading older than 90 days still leads its list and its card states the age. Stepping it down changes the first bank a reader sees                     |
| Nepali wording    | "प्रकाशित", "लागू मिति (ईस्वी)", "महिना अगाडि" and "वर्ष अगाडि" need a native review before a public release                                             |
| Footer check date | Every page footer stamps the single hard-coded `catalogVersion` (`2026-11-28` in `src/data/market.ts`), which now sits beside per-reading dates on cards |
