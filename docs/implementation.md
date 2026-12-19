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
