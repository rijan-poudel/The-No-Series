# Verification record

23 November 2026 · No. 01 — Money

| Check | Observed result |
|---|---|
| npm clean install from checked-in lock and local cache | Passed. Local Node 26.13.0 and npm 11.20.0. The project targets Node 24 for CI and Vercel |
| `npm run format:check`, `npm run typecheck` | Passed |
| `npm test` | 28 passed covering arithmetic, eligibility, evidence, fixture separation, repository failures and editorial approvals |
| `npm run review:demo` | Passed. Two independent approvals, a separate publishing actor, a new fixture release and suppression of a conflicting rate |
| `npm run review:intake` | Passed. Two official rate observations staged and one source flagged for recheck. Zero publications |
| `npm run build` | Passed with Next.js 15.5.25 |
| `npm run test:production` | 5 passed covering the compiled API, request validation, production JavaScript excludes fictional and staged records, English and Nepali server rendering, and the compressed JS budget |
| Initial first-party production JavaScript | Landing 112.1 KiB, comparison 130.8 KiB. Summed gzip size of unique route and locale layout chunks in Next’s build manifest. Budget 180 KiB |
| Browser, accessibility, zoom and screenshots | Playwright and axe tests are included. Local sandbox denied binding the test port and prevented Chromium startup. Browser and visual results remain unverified |
| LCP, INP and CLS | Browser lab and field measurements remain unverified |
| PostgreSQL migration and integration | Migration, test transaction and CI configuration are included. PostgreSQL runtime and credentials were unavailable locally |
| Vercel preview | Team access listing succeeded. Project creation returned HTTP 403 for the scoped account. No matching project or authenticated Vercel CLI was available |
| Public dataset | Unseeded. Zero live reviewed offers. The offline fixed-deposit pilot has two rate observations and one source awaiting recheck |
| Publication and source ingestion | Local fixture workflow and database integration boundary verified at code level. Live bank ingestion, authenticated editorial operations and report submission remain pending |

Synthetic fixture manifest SHA-256 is `9479862cd4ab4508e81085a54091a27dbdc00498c7a11952d442dc6a26fad877` over the UTF-8 JSON serialization of `demoRelease()`. The preview mode remains local-development only, and an enabled demo flag in a production process still yields public empty coverage.

The project started in a workspace without a git repository or linked deployment. Production publication, domain changes and data-provider provisioning remain pending.

## 24 November 2026 · Agent setup and comparison update

- Chromium demo suite passed all five journeys. Coverage includes desktop English, 390 px Nepali, 320 px with 200% root text size, axe checks, source inspection, pinned results, card channel selection, request recovery and the editorial walkthrough.
- The browser initially rendered Latin digits in Nepali results despite the locale extension. Explicit display conversion resolved it. The recovery test now targets the comparison form's alert.
- The unseeded public Chromium suite passed its fixture-isolation journey.
- Local verification used Node 26.13.0 and dependencies copied from the previous local install. The production target remains Node 24. The new temporary offline package cache lacked the packages needed for a clean install.
- No live data or hosting was activated. Hosted review, automated ingestion, database integration and native-language review remain open.
- Final release checks passed formatting, TypeScript, 30 automated tests, the fictional editorial walkthrough, production build and 5 built-production checks. The release tests measured 112.2 KiB for the landing route and 130.9 KiB for the comparison route, both gzip and within the 180 KiB budget.

## Catch-first editorial redesign

The redesigned public journey passed 32 automated tests, 5 production checks, 4 fictional-data Chromium journeys and 1 production Chromium journey. Browser coverage includes the homepage, deposit pick and sources, app versus branch fees, language switching with the choice intact, reduced motion, and a 320 px viewport with 200% root text. Public coverage is still empty. Fixture picks appear only in the local demo.

## Production operations checks

The production build, 35 automated tests, five compiled production checks and the Chromium production journey passed. The new tests cover readiness as offers expire or a release is withdrawn, uncached HTTP 503 from an unseeded build and distinguishable notice fingerprints. Source monitoring used controlled responses. Live scheduling, database access and approved offers remain rollout dependencies.

### Bilingual editorial review, 25 November 2026

The review starts at the homepage and follows a 12-month deposit with interest at maturity. The production render checks cover localized metadata, the independence footer, noindex and fixture isolation. The demo browser suite now captures the English homepage, fictional FD results and a Nepali 390 × 844 form. It checks that both selected controls appear in the mobile viewport. CI retains the PNGs in the money-page-screenshots artifact.

Local verification used Node 24.22.3 and the release checks. Both browser suites stopped before navigation when the workspace denied the local listening ports. Browser screenshots, keyboard focus, reduced motion and mobile placement for this revision still need a browser-enabled run.

The visual-review browser suite now also checks that the selected editorial webfont loads in each language. The demo artifacts include a standalone lead-card image. The 390 × 844 default controls, fully visible submit action and keyboard focus checks continue to cover the Nepali form.

The screenshot suite captures the English and Nepali homepage at 1366 × 900 and 390 × 844, verifies the 690 px shared column at 1024, 1366 and 1920 px, and checks the Nepali result against its ISO verification date. Date regression tests cover the published Mangsir boundary and the Gregorian fallback past the converter’s range.

## 25 November 2026 · Directory and bank comparison

Node 24.22.3 passed the release workflow, including 53 unit tests and five compiled production checks. In-process rendering checked the Nepali Green Development Bank profile and publisher correction, class directory, unseeded goal rankings and Everest versus Nepal SBI comparison. The separate November 25 intake validated six observations and one channel-dependent case with zero publications. Both Playwright configurations were attempted and stopped before navigation because binding 127.0.0.1 on ports 3210 and 3211 returned EPERM. Keyboard, visual, narrow-width and reduced-motion verification for these changes remains pending. Deployment and independent approval of product offers remain open.

## 25 November 2026 · Product filters and channel-specific intake

On Node 24.22.3 the release workflow passed 54 unit tests and five compiled production checks. The server render check exercises each of the 37 profiles in both languages, the product-specific two-bank table and links from Coverage. The current intake contains 13 observations for 11 banks. The other 26 registry entries remain in the editorial follow-up list. Both browser suites again stopped at local server startup with EPERM. A separate headless Chromium launch also exited before loading a page. Visual and keyboard checks remain open alongside independent offer review and deployment.

## 26 November 2026 · Choosing comparable banks

The product selector groups banks by the available fee readings or tracked deposit notices and keeps the full directory selectable. A fee-only comparison hides the term field. Search suggestions support Up, Down and Escape, and an empty search displays localized feedback. The compiled render check covers the notice group. The public browser suite includes narrow-screen selection and keyboard lookup cases. Local Chromium exited during launch before browser assertions ran.

The two-bank results now filter fee categories by whether each bank has a published figure. Conditions, currency, billing basis and the source edition stay with each amount. Compiled page checks exercise both fee filters and a Nepali pair without shared fee data.

## Homepage visual audit — 28 November 2026

Scope covers the English and Nepali Money homepages and their shared navigation. Local verification used Node 24.22.3. The release command passed formatting, type checking, 57 tests, the editorial walkthrough, the production build and five production checks. Production HTML was exercised for both languages through Next's in-process request handler. The design scanner reported zero findings on home.tsx, product-mark.tsx, shell.tsx and bank-search.tsx. That scanner does not render pages.

OVERRIDE: #0F766E → #3F31D9 [brand: docs/product-memory.md and app/styles.css]

NO-PROOF: user supplied none

| Pre-delivery item | Result | Evidence |
| --- | --- | --- |
| Brand colour | PASS | The wordmark, primary button and keyboard ring use the established brand token documented above. |
| Gradient budget | PASS | The masthead, page, search controls, marks and product list use solid fills in app/styles.css. |
| Display face, weights and scale | PASS | Instrument Serif and Tiro Devanagari Hindi supply the headline and 25 px index titles. Text and controls use regular, medium and bold weights. |
| Text and control contrast | PASS | Calculated light-palette WCAG ratios are 15.95 for headline on canvas, 6.46 for muted copy on the hovered row, 7.24 for placeholder text on white and 7.92 for button text on brand blue. |
| Measures, section spacing and full-bleed break | PASS | The white masthead spans the viewport. The shared 690 px grid contains a 15ch headline, 54ch introduction, search form and compact index. |
| Repeated grid and hierarchy | PASS | home.tsx renders one search action and a vertical product index. Each row leads with the product title. |
| Radius scale | PASS | The product row hover uses 4 px corners and search controls use 6 px. The wordmark has its existing stamp shape. |
| Scaling, glass and emoji | PASS | ProductMark uses four filled SVG paths. Home row hover changes only background colour. |
| Copy and action labels | PASS | Localized copy names the country, products, search action and directory. The search field supplies a real example bank name. |
| Metrics and social proof | PASS | The homepage displays no metrics or testimonials. NO-PROOF: user supplied none |
| Sample labelling | N-A | The homepage presents navigation and bank lookup. Sample offers belong to the demo results route. |
| Semantic landmarks and language (P0) | PASS | shell.tsx contains header, main, navigation and footer. The locale layout sets html lang. The production bilingual render check passed. |
| Real controls (P0) | PASS | Bank search uses a native form, input and submit button. Directory, suggestions and product destinations are anchors. |
| Modal focus and Escape (P0) | N-A | Search suggestions appear in document flow. There is no modal or overlay. |
| Custom select or combobox (P0) | N-A | The native search field filters separate destination links. Activating one opens a profile. There is no option-selection widget. |
| Icon-only control names (P0) | PASS | The home wordmark link carries its localized accessible name in shell.tsx. The four decorative marks are hidden from the accessibility tree. |
| Client secrets and HTML injection (P0) | PASS | Homepage client components render localized strings, URL parameters and public bank-directory entries through React. They contain no credential or raw HTML sinks. |
| Data fetching (P0) | PASS | The homepage renders on the server. Bank suggestions filter bundled public directory data locally with findBanks. |
| Image alternatives | N-A | There are no content images. Every decorative mark sits alongside its text label. |
| Visible keyboard focus | UNVERIFIED | CSS specifies a 3 px ring with 4 px offset. Browser execution was blocked before a visual focus check. |
| Form labels | PASS | bank-search.tsx associates a localized visible label with the input through useId and htmlFor. |
| Validation states | PASS | The search input uses native required validation. A localized role=status message reports a query with zero matches. |
| Non-colour state cues | PASS | Search feedback is text. Suggestions are named links. Keyboard focus uses a ring with an offset. |
| Motion and reduced motion | PASS | The index has a 120 ms background transition. The reduced-motion media rule disables transitions. This check inspected CSS. |
| Cross-cutting contrast | PASS | The input edge has 3.74:1 contrast against the canvas. The brand-colour directory link has 6.78:1 on hover. See measured text pairs above. |
| Catalogue tell count | UNVERIFIED | Source scan found zero violations across the four homepage components. A rendered per-element count still requires a browser. |
| Logo-swap judgement | UNVERIFIED | The passbook, certificate, card and receipt marks were drawn for this page. A visual judgement requires the rendered composition. |

Both Playwright suites attempted startup. The sandbox denied binding 127.0.0.1 on ports 3210 and 3211. A standalone Chromium launch also failed at macOS Mach-port registration. Keyboard traversal, the responsive sweep at 375, 768, 1024 and 1440 px, reduced-motion rendering and screenshot review remain release dependencies.

### Everyday banking follow-up

The bilingual homepage now links directly to branches and usage cost. The branch regression checks both NMB and एनएमबी combined with Pokhara, and an explicitly conflicting bank selection. Exact code and pagination cases passed. The release check passed 57 tests and five production checks. The homepage remains at 122.0 KiB gzip against the 180 KiB limit. The four-component source audit reported zero findings. The preceding audit applies to the homepage, with the additional everyday tools landmark using a localized accessible name, ordinary anchors, a solid background and 44 px targets. Shared fee filters now add a shape to the current state. The public browser suite includes the new Nepali keyboard journey at 375 px under reduced motion. Local browser execution still requires a host that permits loopback listening.
### Savings monitoring and disclosure, 28 November 2026

`monitor:savings` fingerprints only allowlisted rate-notice and account-term URLs. It uses bounded reads, rejects redirects, keeps a stable source ID and cannot change a public reading, freshness label or release. Its first live run produced 22 baseline fingerprints and four unavailable sources (Shine Resunga, Standard Chartered, Nepal Bank and Garima); those are review cues, not evidence that a term is current or stale. The Monday/Thursday GitHub workflow retains the report and a separate strict candidate report.

The candidate reader exercised the Everest General Savings, NMB Go-Green and Laxmi Sunrise Savings adapters against their official pages. It returned NPR 500, NPR 1,000 and NPR 0 respectively, each marked `reviewRequired` and not promoted into a public release.

The savings page now holds account rows until the reader identifies a bank or chooses a balance group. At 360 px, the public browser suite verifies the initial no-table state, explicit no-ranking message, keyboard navigation into the chosen group, preserved balance and selected-bank comparison link. Node 24.22.3 passed the release checks, 60 unit tests, five compiled-production checks, six demo browser journeys and seven public browser journeys.

### Below-minimum-balance evidence, 28 November 2026

The savings model now keeps the required balance and a fee for falling below it as different sourced facts. Nepal Bank Normal Saving shows the published NPR 500 requirement and a separately checked NPR 0 insufficient-minimum-balance fee. The strict extractor rejects incomplete wording. Savings source HTML is fingerprinted from normalized visible text so rotating page scripts do not create a false review event; PDFs and images retain raw-byte fingerprints. The normalized baseline was regenerated after this monitor-format migration. Node 24.22.3 passed the release workflow, 61 unit tests, five compiled-production checks and six public browser journeys.

### User-problem research and feature additions, 7 December 2026

- Synthesized 1,658 Reddit submissions (`r/Nepal`, `r/technepal`, plus `r/NepalSocial` web search), 22 Google Play app review summaries (`docs/user-research/raw/app-reviews.json`), and NRB Gunaso guidance in [bank-user-problems.md](user-research/bank-user-problems.md).
- Expanded `/usage-cost` (`src/data/everyday-tariffs.ts`, `src/domain/usage-cost.ts`) across nine verified banks (Nepal Bank, Nepal SBI, Everest, NIC Asia, Global IME, Siddhartha, Laxmi Sunrise, NMB, Sanima) for domestic ATM, India ATM, mobile banking, debit card annual/installment, e-commerce annual and branch PIN reset fees while preserving incomplete totals for missing or amount-dependent entries.
- Added the Year 1 dollar-card scenario estimator across seven decoded schedules (`src/data/dollar-card-scenarios.ts`, `src/domain/card-scenario.ts`) and NRB one-card-per-PAN, switching and >USD 500 education-transfer guidance on `/dollar-cards`.
- Added the bilingual Problems & NRB Gunaso guide (`/resolve`, `src/data/bank-catches.ts`) with seven problem checklists, NRB escalation contacts (`gunaso.nrb.org.np`), and verified premature FD, inward SWIFT SHA/BEN Nostro, cheque-return and credit-card catch tables.
- Verification: `npm run verify:release` (Prettier check, TypeScript, 69 unit tests, `review:demo`, Next.js production build, and 5 `check-production.mjs` checks), `MONEY_E2E_PUBLIC=1 npm run test:e2e` (8 public Chromium journeys including 360px reduced-motion checks on `/usage-cost`, `/dollar-cards` and `/ne/money/resolve`), and `npm run test:e2e` (5 demo Chromium journeys with axe-core accessibility checks).

### MCP server and GUI workspace redesign, 7 December 2026

- The read-only MCP catalog (`src/data/market.ts`, `src/mcp/service.ts`, `src/mcp/server.ts`, `app/api/mcp/route.ts`, `scripts/mcp.ts`) exposes all 37 Class A and B institutions across 19 tools, 44 resources and 5 prompts, keeping gaps explicit and never converting unconfirmed amounts into zero. It includes bank catches, loan/valuation & NRB Gunaso grievance directories (`src/data/bank-catches.ts`), live checked notice URLs, reviewed citation lookup, and Nepal Bank's opening checklist source.
- Expanded first-party coverage across Commercial and Development banks from archived official STC schedules (`evidence/stc-archive/`), Prime Commercial Bank (`Mangsir_2083.jpeg`), Machhapuchchhre Bank, Garima Bikas Bank, Mahalaxmi Bikas Bank, Kumari Bank (`cards-service-charges`), NIMB (`standard-tariff-of-charges`), Standard Chartered Nepal (`np-interest-rate.pdf` and `np-stc-individual.xlsx`), Rastriya Banijya Bank (`Fee, Comission, Charges and Rates20830205.pdf`), Excel Development Bank (`Standard-Tariff-of-Charges-2083-1.pdf`), and Mangsir 2083 official deposit rate pages (`evidence/fd-intake-2026-12-07.json`): **29/37** savings accounts, **27/37** 12-month fixed-deposit observations, **17/37** decoded dollar-card schedules (`src/data/dollar-card-scenarios.ts` + `src/data/tariffs.ts`), **27/37** decoded mobile-banking schedules (`src/data/tariffs.ts`), **26/37** everyday annual cost estimators (`src/data/everyday-tariffs.ts`), and **108** normalized fee events. Verified non-publishable / gated gaps remain explicit (`citizens` CAPTCHA-gated interest table, `rastriya-banijya` overlapping `6m–1y` / `1y–2y` FD 1-year boundary awaiting clarification, `nabil` HTTP 403 charge-sheet download, `himalayan` missing public tariff/rate tables, and unrecovered smaller Class B sites).
- Fixed `src/mcp/service.ts` so fictional fixtures are dynamically imported only outside production builds while preserving `demo` testing in local development/test runs.
- Added the in-process MCP client bridge (`src/mcp/client.ts`) over `@modelcontextprotocol/sdk` `InMemoryTransport` so every bilingual public/demo GUI route (`/`, `/banks`, `/banks/[id]`, `/banks/compare`, `/savings`, `/fixed-deposits`, `/dollar-cards`, `/[product]/sources/[id]`, `/mobile-banking`, `/usage-cost`, `/branches`, `/coverage`, `/notices`, `/best-for`, `/methodology`, `/resolve`, and `/agents`) reads bank, notice, citation, and comparison data through the MCP server.
- Redesigned the GUI workspace (`app/styles.css`, `src/ui/shell.tsx`, `src/ui/home.tsx`, `src/ui/bank-directory.tsx`, `src/ui/mcp-playground.tsx`) preserving the warm paper palette, `#3f31d9` brand accent, and self-hosted `Instrument Serif`, `Tiro Devanagari Hindi`, `Plus Jakarta Sans` and `Noto Sans Devanagari` typography.
- Verification run on Node `v22.23.5`: `npm run format:check`, `npm run typecheck`, `npm test` (73 passed, including 26 everyday banks, 17 dollar-card scenarios, 27 mobile-banking banks, `loanAndValuationRules`, `estimateLoanUpfrontCost`, and `originalAdminFeePercent` swap scaling), `npm run review:demo`, `npm run build`, `npm run test:production` (5 passed; `129.6 KiB` / `128.6 KiB` gzip within the 180 KiB budget), `MONEY_E2E_PORT=3212 npm run test:e2e` (5 Chromium demo journeys + `axe-core` WCAG 2.2 AA), and `MONEY_E2E_PUBLIC=1 MONEY_E2E_PORT=3213 npm run test:e2e` (8 Chromium public journeys covering `/banks/compare`, `/usage-cost`, `/dollar-cards` Year 1 estimator, `/ne/money/resolve` loan-swap break-even & upfront valuation estimate checks, `#loan-catches`, `#grievance-directory`, `/en/money/banks/citizens`, and `/agents` live `POST /api/mcp` execution). Open rollout gates remain: independent approval of retail offers, live PostgreSQL dataset activation and native Nepali language review.

## 17 December 2026 — daily watch and comparison index

Node 24.22.3 passed verify:release, including verify:agent (76 tests), the production build and five production checks. The six demo and nine public journeys passed. The watcher fixtures in tests/watch.test.ts cover origin restrictions, bilingual matching, changed conditions, failed reads, layout drift, known zero, missing fees and ties. These fixtures do not verify live bank availability or approve terms.

| Homepage audit | Result | Evidence |
| --- | --- | --- |
| Landmarks, labels, native controls, language, contrast | PASS | journey.spec.ts homepage axe scan and shell.tsx |
| Keyboard, focus, reduced motion, width | PASS | journey.spec.ts checks both scripts from 375 to 1440 px |
| Data and safe rendering | PASS | Server-loaded home props and escaped React text in home.tsx |
| Chart meaning and non-colour indicators | PASS | Each product prints the count and denominator alongside a decorative bar |
| Search validation and keyboard results | PASS | bank-search.tsx and public.spec.ts search journey |
| Overlays, custom selects, icon-only actions and content images | N-A | No such elements on the homepage |

## 17 December 2026 — blue site redesign

The single blue palette and two-bank homepage replace the earlier chart layout. Node 24.22.3 passed verify:release with 76 unit tests and five production checks. Six demo and ten public Playwright journeys passed. A separate Chromium sweep checked 15 routes at 360 px in both languages with reduced motion, plus 1366 px English axe checks. The sweep included the index, directory, Nepal Bank, comparison, four product pages, usage, branches, coverage, best by use, methodology, resolution and agent tools.

| Check | Result | Evidence |
| --- | --- | --- |
| Landmarks, controls, names, labels and contrast | PASS | Desktop axe sweep, WCAG 2 A/AA and 2.1 AA tags. The code sample in mcp-playground.tsx is keyboard scrollable. |
| Focus, validation and keyboard input | PASS | journey.spec.ts tests product links, language switch traversal and radio groups. public.spec.ts tests bank lookup, duplicate prevention and pair submission. |
| Motion and mobile layout | PASS | Reduced-motion navigation test and 30 mobile page loads without document overflow. |
| Non-colour cues and safe rendering | PASS | status-badge.tsx prints labels. home.tsx renders server data with React escaping. |
| Homepage overlay, custom select, icon-only action and content image | N-A | QuickPair uses native labelled selects and a text button. The homepage has no overlays or content images. |

## 17 December 2026 — bank traversal and fee finder

[Daily watch run 50113012237](https://github.com/rijan-poudel/The-No-Series/actions/runs/50113012237) visited 365 URLs across 37 banks. There were 298 pages with matched text, 25 unreadable and 42 unavailable. Of the readable pages, 58 were discovered at depth two or three and 19 had a different host in their discovery trail. These sets overlap. No text matched for NIMB, Machhapuchchhre, NMB, Siddhartha, Green Development, Jyoti or Garima. A text match may be navigation. It does not establish a price or freshness.

The fee finder uses the site's existing public fee records. The scan artifact stays separate. Local Node 24 checks included verify:agent, verify:release, the six demo journeys and eleven public journeys. The finder test covers search, a minimum charge, opening the edition with Enter, a direct publisher URL, changing fee and empty results.

| Check | Result | Evidence |
| --- | --- | --- |
| Native inputs, labels, landmarks, contrast | PASS | Homepage axe scan in journey.spec.ts and 15-route desktop Chromium sweep |
| Mobile width and reduced motion | PASS | Chromium at 360 px across 15 routes in English and Nepali, homepage navigation at four widths |
| Keyboard, search and empty state | PASS | public.spec.ts fee finder and bank lookup tests |
| Icons, data states and rendering | PASS | ProductLinks and BankDirectory use localized accessible names. Clock and minus symbols distinguish pending and missing data. FeeFinder renders escaped public fields. |
| Custom dropdown, modal and content images | N-A | Native select and disclosure controls, no modal or content images |

## Seven publisher checks, 17 December 2026

The [targeted Ubuntu run](https://github.com/rijan-poudel/The-No-Series/actions/runs/50116022023) at 8622188 passed the image-only PDF fixture and returned numeric candidates from NIMB, Jyoti and Green Development. OCR ran on Green’s image notice and two PDFs. Garima returned HTTP 403. Machhapuchchhre, NMB and Siddhartha failed to fetch or parse. A separate local Chromium scan read numeric rows from the same three plus Garima and Machhapuchchhre. NMB timed out in local probes and Siddhartha served rejection pages. Archived HTML demonstrated NMB download discovery and Siddhartha row extraction only. Live access remains unverified for those two.

The follow-up sitemap and coverage checks use local fixtures. Numeric matches are discovery signals and can include dates or unrelated numbers. The monitor cannot approve or publish them.

Node 24 `npm run verify:agent` passed all 81 tests. Replaying both reports through the coverage check identified the two local gaps and four hosted gaps above.

### Hosted backup verification, 18 December 2026 (Nepal)

The fixed-deposit demo returned demo-2026-11-23-v1. Node 24 `npm run verify:agent` passed 83 tests. The [connection check](https://github.com/rijan-poudel/The-No-Series/actions/runs/50117389981) recorded UND_ERR_CONNECT_TIMEOUT for Machhapuchchhre, NMB and Siddhartha and HTTP 403 for Garima. These results do not establish the operators’ network policies.

The [Ubuntu scan at 6681f84](https://github.com/rijan-poudel/The-No-Series/actions/runs/50117817033) returned direct candidates for NIMB, Jyoti and Green Development. The downloaded report contained four direct gaps, four distinct NRB rows and zero banks missing both sources. Direct retail schedules for those four remain unverified. No change to public evidence or comparison math.

## Interface and engine pass, 18 December 2026

Local run on Windows with Node 22.24.0 and npm 10.9.9. The project targets Node 24, which was not installed on this machine, so `verify:agent` and `verify:release` were not run as single commands.

| Check | Observed result |
| --- | --- |
| `npx tsc --noEmit` | Passed |
| `npm test` | 88 passed. Five new tests cover leading-zero amounts, bank resolution, the methodology contract, card fee rounding and loan prepayment |
| `npm run review:demo` | Passed |
| Prettier on the 29 changed source files with `--end-of-line auto` | Passed |
| `npm run format:check` | Fails on this checkout before any change. `core.autocrlf=true` converts files to CRLF, the repo has no `.gitattributes`, and Prettier requires LF |
| `npm run build` | Passed with Next.js 15.5.25 |
| `npx playwright test` | 7 passed: axe on the homepage and a compared pair, no overflow at 320 px with 200% text, the keyboard bank picker, and focus at four widths in both scripts |
| `MONEY_E2E_PUBLIC=1 npx playwright test` | 7 passed against the production build |
| `npm run test:production` | 5 passed, including the 180 KiB route budget |

Pages were also read in the in-app browser in light and dark mode at 1280 px and 390 px in both scripts. In development mode the mobile-banking page fell from 0.32–0.52 s to 0.23–0.26 s server time. `/en/money/savings?balance=0499` answers 200 and `/en/money/banks/ne` answers 404. These are fixture checks. Live validation, native Nepali review and independent source review remain in the release track.

## Text reduction pass, 19 December 2026

Local run on Windows with Node 22.24.0. `verify:agent` and `verify:release` were again not run as single commands, for the reasons above.

Visible text was counted in the in-app browser on the demo build at 1280 px in English: words inside `main`, skipping screen-reader-only text, closed disclosures and dropdown options. The same rule produced both columns.

| Page                 | Before | After |
| -------------------- | ------ | ----- |
| Home                 | 91     | 60    |
| Fixed deposits       | 182    | 147   |
| Dollar cards         | 336    | 258   |
| Mobile banking       | 301    | 225   |
| Savings              | 164    | 161   |
| Compare, no pair     | 62     | 67    |
| Compare, two banks   | 498    | 380   |
| Problems guide       | 2,848  | 227   |
| Coverage             | 1,071  | 502   |
| Bank profile         | 333    | 280   |
| Methodology          | 195    | 195   |
| Branch finder        | 292    | 132   |
| Agents               | 863    | 189   |
| Review lab           | 59     | 59    |

Mobile banking, savings and compare each gained the five-word fictional-data notice. The problems guide fell from about 8,700 px to about 2,700 px and coverage from about 7,100 px to about 4,600 px. Methodology and the review lab are unchanged.

| Check                                                    | Observed result                                                                                                                                                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc --noEmit`                                      | Passed                                                                                                                                                                                            |
| `npm test`                                              | 88 passed, unchanged                                                                                                                                                                              |
| `npm run review:demo`                                   | Passed                                                                                                                                                                                            |
| Prettier on the changed files with `--end-of-line auto` | Passed. `npm run format:check` still fails on this CRLF checkout                                                                                                                                  |
| `npx playwright test`                                   | 10 passed. Three new journeys: reference pages fit at 390 px in both scripts with disclosures closed and open, each page with fictional figures shows the notice, and a cost check shows a result only once run |
| `npm run build`                                         | Passed                                                                                                                                                                                            |
| `MONEY_E2E_PUBLIC=1 npx playwright test`                | 7 passed against the production build                                                                                                                                                             |
| `npm run test:production`                               | 5 passed, including the 180 KiB route budget                                                                                                                                                      |

The developer page overflowed to 1,585 px at 390 px once its instructions were opened. With the layout fix removed, the new narrow-page journey fails on that page, so the test covers the defect.

Not verified: a native Nepali review of the shortened sentences, and word counts on a public release, whose real edition names are longer than those of the demo build. The README screenshots were recaptured from the demo journey.

## Directory cleanup, 28 December 2026

Removed repeated Top 3 strips from dollar cards, mobile banking, fixed deposits and savings. Each page now leads with its searchable list. Dollar cards switch between issuance, reload and renewal groups, with each shared fee amount shown once per group. Payment-fee estimates are called out below. Park Money no longer shows bank-count and observed-notice metadata beneath its title. Coverage links point to licensed areas and do not imply branch-level location matching.

| Check | Result |
| --- | --- |
| Node runtime | Node 24.24.0 via fnm |
| TypeScript | npm run typecheck passed |
| Unit tests | npm test passed, 93 tests |
| Editorial demo | npm run review:demo passed |
| Browser journey | npm run test:e2e passed, one 11-screen Chromium suite covering filters, accessibility and mobile |
| Fee grouping | Demo Chromium regression covers shared-value groups in issuance, reload and renewal views |
| Prettier | Changed TypeScript and documentation files passed; stylesheet kept its existing formatting |

The coverage page is regional licensing information rather than a nearby-branch locator.

## Nabil Bank 2026 Standard Charge Sheet & Global IME mobile registration, 29 December 2026

Confirmed **Nabil Bank**'s official 2026 Standard Charge Sheet (`https://assets.nabilbank.com/uploads/Documents/Standard%20Charge%20Sheets/standard-charge-sheet-2026-261c6f2e.pdf`, 22 pages, visually inspected pp. 5–8) and replaced stale `siteadmin.nabilbank.com` / `cdn.nabilbank.com` URLs in `tariff-catalog.ts`, `bank-card-sources.ts`, and `savings.ts`.

- **Nabil iCard (USD), Sec 2.1, pp. 5–6**: virtual issuance NPR 500, physical NPR 1,000, annual fee Nil, reload NPR 500 (virtual and physical), cross-border fee 1%, replacement USD 5, plus Nabil-eSecure registration USD 5 upfront and 0.5% (min USD 0.50, printed as `0.50%`) per non-Nepal transaction.
- **Nabil nBank & everyday charges, Sec 2.1 & 2.9, pp. 5–8**: mobile banking registration Nil, annual fee NPR 300, password reset Nil, off-us Nepal ATM NPR 15 (first 2/month free), India/Bhutan ATM NPR 250, domestic Nabil-eSecure annual fee NPR 100. Domestic debit annual installment kept `null` because the card validity tenure is not printed in the sheet.
- **Global IME Bank, Sep 2026 PDF Sec 14, printed p. 17 & E-Com Card product page (`https://www.globalimebank.com/products/cards/e-com-card-usd-dollar-card-nepal/`, checked 29 December 2026)**: added `mobileRegistrationNpr: 350` ("Subscription Fee / Annual ( Renewal) Fee Rs. 350") and updated Global IME's E-Com Card entries with the product page's zero mobile-banking top-up fee, zero transaction fee, and NPR 500/yr annual fee (keeping the Sep 2026 PDF's NPR 100 counter top-up and NPR 500/600 renewal cited separately). Mobile PIN reset remains `null` (not listed in Section 14).
- Live `https://www.nabilbank.com/interest-rate` check confirmed Nabil Individual FD `3 months to 5 years` is `2.80%` (the `3.80%` value flagged as conflicted in the automated run is in the Remittance section) and `Nabil General Savings Account` is `2.75%`.
- Coverage moved to **18/59** dollar cards, **28/59** mobile banking, **27** everyday tariffs, and **18** dollar-card scenario tariffs. On the default **Nabil vs Global IME** comparison card, 12m FD, dollar card issuance, and mobile annual fee are all now confirmed (`2.80% vs 2.76%`, `NPR 500 vs 500`, `NPR 300 vs 350`).

## Auto-extraction coverage audit & fixes, 29 December 2026

Audited all 33 `missing` institutions from `811bde5` and fixed five concrete bugs in `src/editorial/auto-extract.ts` and `scripts/sync-market-data.ts`:

- **Marketing filter (`EXCLUDE_MARKETING`)**: narrowed bare `up\s*to` to `up\s*to\s*\d+(?:\.\d+)?\s*%` so FD rows like Everest's `3 months upto 3 years` are no longer discarded while marketing prose (`up to 9% p.a.`) stays rejected.
- **Bare decimal serial numbers (`parseCellRate`)**: required two decimal places (`/^\d{1,2}\.\d{2}$/`) on unitless cells without `%` so `S.No.` values like `1.1` on Multipurpose Finance are not parsed as interest rates.
- **Column headers & ordering (`extractFromHtmlTables`)**: treated `personal` alongside `individual(s)` (excluding `remit`/`institutional`/`corporate`) and ran column-header detection before the remittance sub-header check so tables with a `Personal-Remittance` column (Laxmi Sunrise) resolve to the individual rate instead of getting skipped.
- **Nepali savings rows**: matched `साधारण बचत` / `सामान्य बचत` alongside English general/normal savings rows (Mechi Co-op).
- **Sync pipeline (`scripts/sync-market-data.ts`, `bank-publishers.ts`, `publisher-pages.ts`)**: prioritized fetching `obs.latestMediaUrl` PDF/JPG links using `plan.hosts` origins (unlocking OCR on GitHub Actions for `excel`, `narayani`, `nepal-finance`, `nmc-coop`, `rastriya-banijya`, `shree-finance`, `sindhu`, and `kamana-sewa`), started `website` entries from `plan.pages[0]` when configured (`kamana-sewa` → `/interest-rate/`, `standard-chartered` → direct `np-interest-rate.pdf`, `goodwill-finance` → `/rates/interest-rate`), cleared stale `"queued for OCR"` notes when a follow-up fetch succeeds, and preserved `status: "conflicted"` across transient fetch failures.
- **Live dry-run results**: `everest` (`fd12: 2.75%`), `laxmi-sunrise` (`fd12: 3.00%`), `multipurpose-finance` (`fd12: 4.75%`, `savings: 3.00%`), and `mechi-coop` (`savings: 2.75%`) now extract cleanly; `kamana-sewa` discovers its Poush 2083 rate sheet JPG on `backend.kamanasewabank.com`.

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed (after clearing stale `.next/types` from pre-pull `app/[locale]` routes and running `npx next typegen`) |
| `npm test` | 102/102 passed (Node v22.23.5 locally; CI targets Node 24) |
| `npm run review:demo` | Passed |
| `npm run build` & `npm run test:production` | Passed after `npm ci --ignore-scripts` (6/6 production checks; `/money` 116.5 KiB, `/money/compare` 118.4 KiB, `/money/[product]` 125.1 KiB, `/money/mobile-banking` 128.2 KiB, `/money/savings` 133.0 KiB gzip) |
| `npm run format:check` | Pre-existing formatting warnings in 33 files on `811bde5` |
| Open rollout steps | Savings minimum balances for Nabil General Savings and Global Normal Savings still need first-party product-page disclosures. Local PDF/OCR dependencies were installed for the later full scan recorded below. |

### GitHub Actions verification runs (`55a399a` and `4a087b3`, 29 December 2026)

- Run `52561003091` (`55a399a`) lifted `auto-observed` from **13 → 18** (`everest` `2.75%`, `laxmi-sunrise` `3.00%`, `mechi-coop` `2.75%`, `miteri` `2.75%`, `multipurpose-finance` FD `4.75%` / savings `3.00%`) and cleared `mahalaxmi`'s stale OCR note.
- Commit `371feb0` + run `52563653544` (`4a087b3`) added ordered PDF/OCR lines, two-column PDF left-column trimming, `(A) Individual` vs `(B) Institutional` section tracking, Nepali 1-year FD matching, and diagnostic media-sheet notes, lifting `auto-observed` to **21** (`nepal-finance` PDF FD `4.25%` / savings `2.80%`, `standard-chartered` PDF FD `2.75%` / savings `2.75%`, `shree-finance` OCR FD `3.80%`).
- Visual audit of `4a087b3` caught one Nepali OCR false positive on `sindhu` (`savings: 5.00%` came from a merged right-column loan line: `"कर्जा आधारदरपप्रीमयम 5% सम्म"`). Added Nepali loan exclusions (`कर्जा|आधारदर|आधार\s*दर|प्रिमियम|प्रीमयम|धितो`) to `EXCLUDE_RATE_LINE`, guarded `sourceUrl` against overwriting an already-captured FD notice URL with an older archive PDF, cleared `sindhu`'s false `5.00%` entry (setting `observed: 20` cleanly), and added a regression test in `tests/auto-extract.test.ts`.
- Follow-up fixes (`a667431`, `830fc03`) and GitHub Actions runs [`52565220742`](https://github.com/rijan-poudel/The-No-Series/actions/runs/52565220742) (`debdae5`) / [`52566303902`](https://github.com/rijan-poudel/The-No-Series/actions/runs/52566303902) (`ed8576a`):
  - **Narayani**: sending same-origin `Referer` on media fetches turned `http-403` into `200` (`reader: "image"`). Excluded `first year` / `1st year` promotional waivers from `extractMobileAnnualFeeCandidate()` so `"Free subscription for first year"` is not recorded as an ongoing NPR 0 annual fee.
  - **NMC Co-op**: visually confirmed `mangsir.jpg` is a monthly financial statement (`वित्तीय विवरण`), not a rate sheet; tightened `findLatestRateMediaUrl()` to require explicit rate/interest/`intrest`/`ir_208x` tokens (also supporting URL-encoded `%20`).
  - **OCR mode**: tested `--psm 3` vs `--psm 6` on GitHub Actions; `--psm 6` proved more accurate on Devanagari digits (`shree-finance` read `3.80%` with `--psm 6` vs `3.50%` with `--psm 3`), so `--psm 6` remains default with `--psm 3` fallback for sparse output and a 25s image timeout.
  - **Transient network & anti-bot handling**: added 1 retry for transient network / 502–504 errors plus Playwright fallback on non-4xx failures. **`nic-asia`** recovered cleanly (`fd12: 2.75%`, `reader: "browser"`). **`siddhartha`** returns an explicit F5 WAF `Request Rejected` page and stays honestly reported as `unavailable` (never bypassed).
  - **Verified final run (`ed8576a`)**: **`21` `auto-observed`** (up from `13` at `811bde5`), **`23` `missing`**, **`10` `unavailable`**, **`5` `stale`**, including **`nepal-finance`** picking its newer **Poush 01, 2083** PDF (`intrest-ratewebpdf-1797308429.pdf`, FD `4.00%`, savings `2.80%`), **`shree-finance`** (`3.80%`), **`standard-chartered`** (FD `2.75%`, savings `2.75%`), **`janaki-finance`** (FD `5.00%`, savings `3.25%`), and **`multipurpose-finance`** (FD `4.75%`, savings `3.00%`).

## Customer-facing data states, 31 December 2026

Fast-forwarded `main` from `267ffdd` to `7847eb2`, bringing in the 30 and 31 December upstream syncs. The current catalog still covers 59 institutions: 29 savings readings, 27 fixed-deposit observations, 18 dollar-card schedules, 28 mobile-banking schedules and 33 official fee-schedule links. These are product-specific counts, not full records for every institution.

Customer pages now replace `Unconfirmed` and bare dash values with explicit source states (`No reading`, `No rate reading`, `Not checked`, `No matching row`, `Source unavailable`). Bank names still lead to profiles with their recorded official source links. Unknown data remains unknown; nothing is converted to zero or promoted from the automated observations.

The local Node 24 OCR intake uses Poppler and English/Nepali Tesseract. The latest full run is recorded below; automated rows remain distinct from human-reviewed product readings.

| Check | Result |
| --- | --- |
| `npm run format:check` | All changed files pass; 19 pre-existing formatting warnings remain in untouched files |
| `npm run typecheck` | Passed |
| `npm test` | Passed, 105 tests |
| `npm run review:demo` | Passed |
| `npm run build` | Passed |
| `npm run test:production` | Passed, 6 checks |
| `npm run test:e2e` | Passed, 1/1 default 11-screen Chromium suite |
| Targeted public Chromium check | Passed at 390 px with dark system preference and reduced motion; checks 8 customer routes for the old word and bare dash markers |
| Legacy-public Chromium suite | 2 passed and 6 failed; failing cases expect `/en` and `/ne` routes and older controls that no longer match the current English-only `/money` site |

The missing-value labels are cleared from customer copy, but numeric product coverage is still incomplete. Filling more fields requires current first-party rows and the existing independent review path; the interface change does not claim that all 59 organizations now have every product term.

## Coverage and source review, 31 December 2026

The local Node 24 OCR intake with Chromium fallback (`AUTO_SYNC_BROWSER=1`) scanned 59/59 institutions. Its latest report (31 December 2026) has **25 auto-observed candidates**, 0 conflicted sources and 7 unavailable/stale sources, with 4 value changes against the previous automated baseline. These counts describe the automated rate-reading stream; they do not change the reviewed product totals above. Candidate readings with a source edition show that edition in bank profiles. Undated readings are withheld from customer-facing summaries.

Reviewing Machhapuchchhre Bank's live tariff page exposed a parser scope bug: an institutional one-year row could be mistaken for an individual deposit. The extractor now requires an explicit individual/personal scope, preserves single-cell section headers, recognizes the individual/NRN column, and rejects institutional-only rows. The follow-up scan now records Machhapuchchhre at 2.80% for its individual FD row. Additional regressions prevent Nabil's individual-remittance rate (3.80%) from being mistaken for its ordinary individual rate (2.80%) and Nepal SBI's below-one-year row (3.00%) from being mistaken for its one-year row (3.20%). The final browser-enabled scan reports no conflicts and recovered Global IME (`2.76%` FD / `2.75%` savings, Poush 2083), Jyoti (`2.75%` FD, Poush 01 2083), NIMB (`3.00%` FD, 16 December 2026) and Nepal Finance's Poush PDF (`4.00%` FD / `2.80%` savings).

Coverage presentation now uses compact, accessible status marks in the organization matrix and small product progress meters. Customer views use an icon for values absent from a reading, with the reason available to assistive technology. Missing amounts remain unknown and official source links remain available.

Two rendering regressions found during verification were fixed: `verificationDate()` now receives the date portion of the auto-sync timestamp on `/money/coverage`, and the compact auto-read tag on bank profiles wraps cleanly inside 390 px instead of forcing a 16 px horizontal overflow.

### Final extractor, publisher and verification pass, 31 December 2026

The final browser-enabled full sweep (`AUTO_SYNC_BROWSER=1 fnm exec --using=24 npm run sync:auto`, recorded at `2026-12-31T17:14:08.471Z`) scanned **59/59** institutions with **28 auto-observed**, **0 conflicted**, **24 missing**, **2 stale** (`nic-asia` `2.75%` FD, `nmb` `2.75%` FD / `2.75%` savings) and **5 unavailable**, with 0 value changes. Reviewed catalog totals are unchanged: **29 savings**, **27 fixed-deposit observations**, **18 dollar cards**, **28 mobile banking**, **33 official fee-schedule links**.

Extractor and publisher corrections in `src/editorial/auto-extract.ts`, `src/editorial/document-reader.ts`, `scripts/sync-market-data.ts`, `src/data/bank-publishers.ts`, `src/editorial/publisher-pages.ts` and `src/data/fd-bank-checks.json`:

- Fixed extractor scope for Machhapuchchhre, Nabil and Nepal SBI, mixed deposit-and-lending titles, transposed Prabhu FD tables, plain named savings and in-person vs mobile-app FD columns (Kumari `2.75`/`2.75`, Corporate Development `2.85` savings), same-host HTTP→HTTPS rate-sheet upgrades (Karnali), vertical OCR savings pairing (Narayani `2.75%`, `Poush 01, 2083`), English OCR fallback with Nepali digit normalization, and stale observation preservation in browser and media-sheet paths.
- Updated publisher entry points to `https://www.ctznbank.com/published-interest-rates/` (Citizens, media host `asset.ctznbank.com`) and `https://kdblnepal.com/disclosures/interest-rate` (Karnali), and regenerated `src/data/fd-bank-checks.json` from `scripts/fd-coverage.ts` so the dated intake snapshot matches.
- Confirmed dated first-party readings include Global IME `2.76%` FD / `2.75%` savings, Prabhu `2.75`/`2.75`, Kumari `2.75`/`2.75`, NIC Asia `2.75%` FD (`1st Poush 2083`), Karnali `1.00%` general savings (`01 POUSH 2083`), and Narayani `2.75%` normal savings (`Poush 01, 2083`). Automated candidates remain labeled dated observations and are never promoted into verified rankings.

| Check | Result |
| --- | --- |
| Changed-file Prettier | Passed |
| `npm run typecheck` | Passed |
| `npm test` | Passed, 109/109 (14 extraction regressions) |
| `npm run review:demo` | Passed |
| `npm run build` | Passed, Next.js 15.5.25 |
| `npm run test:production` | Passed, 6/6 (`/money` 117.6 KiB gzip, `/money/compare` 118.2 KiB, `/money/savings` 132.9 KiB) |
| `npm run test:e2e` | Passed, 1/1 default 11-screen Chromium suite |
| 8-route public 390 px regression | Passed in dark mode with reduced motion; no `Unconfirmed` or bare dash markers and no horizontal overflow |

Remaining gaps: `himalayan` (404), `muktinath` (404), `navajeevan-coop` (timeout), `samriddhi-finance` (fetch failed), `siddhartha` (anti-bot page) and `nmb` (transient fetch failure) are honestly reported as unavailable/stale. Image-only or scan sheets (`excel`, `rastriya-banijya`, `sindhu`, Citizens Poush 2083 PDF) produce garbled Nepali OCR or missing decimal points, and Narayani's FD boundary (`6 Months upto 12 Months 4.95%` vs `12 Months above 5.15%`) is ambiguous, so those cells stay empty rather than risking misinformation. The legacy-public Chromium suite still has stale expectations against the English-only `/money` site; the default `npm run test:e2e` suite passes.
