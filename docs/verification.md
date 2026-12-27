# Verification record

23 November 2026 Â· No. 01 â€” Money

| Check | Observed result |
|---|---|
| npm clean install from checked-in lock and local cache | Passed. Local Node 26.13.0 and npm 11.20.0. The project targets Node 24 for CI and Vercel |
| `npm run format:check`, `npm run typecheck` | Passed |
| `npm test` | 28 passed covering arithmetic, eligibility, evidence, fixture separation, repository failures and editorial approvals |
| `npm run review:demo` | Passed. Two independent approvals, a separate publishing actor, a new fixture release and suppression of a conflicting rate |
| `npm run review:intake` | Passed. Two official rate observations staged and one source flagged for recheck. Zero publications |
| `npm run build` | Passed with Next.js 15.5.25 |
| `npm run test:production` | 5 passed covering the compiled API, request validation, production JavaScript excludes fictional and staged records, English and Nepali server rendering, and the compressed JS budget |
| Initial first-party production JavaScript | Landing 112.1 KiB, comparison 130.8 KiB. Summed gzip size of unique route and locale layout chunks in Nextâ€™s build manifest. Budget 180 KiB |
| Browser, accessibility, zoom and screenshots | Playwright and axe tests are included. Local sandbox denied binding the test port and prevented Chromium startup. Browser and visual results remain unverified |
| LCP, INP and CLS | Browser lab and field measurements remain unverified |
| PostgreSQL migration and integration | Migration, test transaction and CI configuration are included. PostgreSQL runtime and credentials were unavailable locally |
| Vercel preview | Team access listing succeeded. Project creation returned HTTP 403 for the scoped account. No matching project or authenticated Vercel CLI was available |
| Public dataset | Unseeded. Zero live reviewed offers. The offline fixed-deposit pilot has two rate observations and one source awaiting recheck |
| Publication and source ingestion | Local fixture workflow and database integration boundary verified at code level. Live bank ingestion, authenticated editorial operations and report submission remain pending |

Synthetic fixture manifest SHA-256 is `9479862cd4ab4508e81085a54091a27dbdc00498c7a11952d442dc6a26fad877` over the UTF-8 JSON serialization of `demoRelease()`. The preview mode remains local-development only, and an enabled demo flag in a production process still yields public empty coverage.

The project started in a workspace without a git repository or linked deployment. Production publication, domain changes and data-provider provisioning remain pending.

## 24 November 2026 Â· Agent setup and comparison update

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

The review starts at the homepage and follows a 12-month deposit with interest at maturity. The production render checks cover localized metadata, the independence footer, noindex and fixture isolation. The demo browser suite now captures the English homepage, fictional FD results and a Nepali 390 Ã— 844 form. It checks that both selected controls appear in the mobile viewport. CI retains the PNGs in the money-page-screenshots artifact.

Local verification used Node 24.22.3 and the release checks. Both browser suites stopped before navigation when the workspace denied the local listening ports. Browser screenshots, keyboard focus, reduced motion and mobile placement for this revision still need a browser-enabled run.

The visual-review browser suite now also checks that the selected editorial webfont loads in each language. The demo artifacts include a standalone lead-card image. The 390 Ã— 844 default controls, fully visible submit action and keyboard focus checks continue to cover the Nepali form.

The screenshot suite captures the English and Nepali homepage at 1366 Ã— 900 and 390 Ã— 844, verifies the 690 px shared column at 1024, 1366 and 1920 px, and checks the Nepali result against its ISO verification date. Date regression tests cover the published Mangsir boundary and the Gregorian fallback past the converterâ€™s range.

## 25 November 2026 Â· Directory and bank comparison

Node 24.22.3 passed the release workflow, including 53 unit tests and five compiled production checks. In-process rendering checked the Nepali Green Development Bank profile and publisher correction, class directory, unseeded goal rankings and Everest versus Nepal SBI comparison. The separate November 25 intake validated six observations and one channel-dependent case with zero publications. Both Playwright configurations were attempted and stopped before navigation because binding 127.0.0.1 on ports 3210 and 3211 returned EPERM. Keyboard, visual, narrow-width and reduced-motion verification for these changes remains pending. Deployment and independent approval of product offers remain open.

## 25 November 2026 Â· Product filters and channel-specific intake

On Node 24.22.3 the release workflow passed 54 unit tests and five compiled production checks. The server render check exercises each of the 37 profiles in both languages, the product-specific two-bank table and links from Coverage. The current intake contains 13 observations for 11 banks. The other 26 registry entries remain in the editorial follow-up list. Both browser suites again stopped at local server startup with EPERM. A separate headless Chromium launch also exited before loading a page. Visual and keyboard checks remain open alongside independent offer review and deployment.

## 26 November 2026 Â· Choosing comparable banks

The product selector groups banks by the available fee readings or tracked deposit notices and keeps the full directory selectable. A fee-only comparison hides the term field. Search suggestions support Up, Down and Escape, and an empty search displays localized feedback. The compiled render check covers the notice group. The public browser suite includes narrow-screen selection and keyboard lookup cases. Local Chromium exited during launch before browser assertions ran.

The two-bank results now filter fee categories by whether each bank has a published figure. Conditions, currency, billing basis and the source edition stay with each amount. Compiled page checks exercise both fee filters and a Nepali pair without shared fee data.

## Homepage visual audit â€” 28 November 2026

Scope covers the English and Nepali Money homepages and their shared navigation. Local verification used Node 24.22.3. The release command passed formatting, type checking, 57 tests, the editorial walkthrough, the production build and five production checks. Production HTML was exercised for both languages through Next's in-process request handler. The design scanner reported zero findings on home.tsx, product-mark.tsx, shell.tsx and bank-search.tsx. That scanner does not render pages.

OVERRIDE: #0F766E â†’ #3F31D9 [brand: docs/product-memory.md and app/styles.css]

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

The bilingual homepage now links directly to branches and usage cost. The branch regression checks both NMB and à¤à¤¨à¤à¤®à¤¬à¥€ combined with Pokhara, and an explicitly conflicting bank selection. Exact code and pagination cases passed. The release check passed 57 tests and five production checks. The homepage remains at 122.0 KiB gzip against the 180 KiB limit. The four-component source audit reported zero findings. The preceding audit applies to the homepage, with the additional everyday tools landmark using a localized accessible name, ordinary anchors, a solid background and 44 px targets. Shared fee filters now add a shape to the current state. The public browser suite includes the new Nepali keyboard journey at 375 px under reduced motion. Local browser execution still requires a host that permits loopback listening.
### Savings monitoring and disclosure, 28 November 2026

`monitor:savings` fingerprints only allowlisted rate-notice and account-term URLs. It uses bounded reads, rejects redirects, keeps a stable source ID and cannot change a public reading, freshness label or release. Its first live run produced 22 baseline fingerprints and four unavailable sources (Shine Resunga, Standard Chartered, Nepal Bank and Garima); those are review cues, not evidence that a term is current or stale. The Monday/Thursday GitHub workflow retains the report and a separate strict candidate report.

The candidate reader exercised the Everest General Savings, NMB Go-Green and Laxmi Sunrise Savings adapters against their official pages. It returned NPR 500, NPR 1,000 and NPR 0 respectively, each marked `reviewRequired` and not promoted into a public release.

The savings page now holds account rows until the reader identifies a bank or chooses a balance group. At 360 px, the public browser suite verifies the initial no-table state, explicit no-ranking message, keyboard navigation into the chosen group, preserved balance and selected-bank comparison link. Node 24.22.3 passed the release checks, 60 unit tests, five compiled-production checks, six demo browser journeys and seven public browser journeys.

### Below-minimum-balance evidence, 28 November 2026

The savings model now keeps the required balance and a fee for falling below it as different sourced facts. Nepal Bank Normal Saving shows the published NPR 500 requirement and a separately checked NPR 0 insufficient-minimum-balance fee. The strict extractor rejects incomplete wording. Savings source HTML is fingerprinted from normalized visible text so rotating page scripts do not create a false review event; PDFs and images retain raw-byte fingerprints. The normalized baseline was regenerated after this monitor-format migration. Node 24.22.3 passed the release workflow, 61 unit tests, five compiled-production checks and six public browser journeys.

### User-problem research and feature additions, 7 December 2026

- Synthesized 1,658 Reddit submissions (`r/Nepal`, `r/technepal`, plus `r/NepalSocial` web search), 22 Google Play app review summaries (`docs/user-research/raw/app-reviews.json`, a local file kept out of the repository), and NRB Gunaso guidance in [bank-user-problems.md](user-research/bank-user-problems.md).
- Expanded `/usage-cost` (`src/data/everyday-tariffs.ts`, `src/domain/usage-cost.ts`) across nine verified banks (Nepal Bank, Nepal SBI, Everest, NIC Asia, Global IME, Siddhartha, Laxmi Sunrise, NMB, Sanima) for domestic ATM, India ATM, mobile banking, debit card annual/installment, e-commerce annual and branch PIN reset fees while preserving incomplete totals for missing or amount-dependent entries.
- Added the Year 1 dollar-card scenario estimator across seven decoded schedules (`src/data/dollar-card-scenarios.ts`, `src/domain/card-scenario.ts`) and NRB one-card-per-PAN, switching and >USD 500 education-transfer guidance on `/dollar-cards`.
- Added the bilingual Problems & NRB Gunaso guide (`/resolve`, `src/data/bank-catches.ts`) with seven problem checklists, NRB escalation contacts (`gunaso.nrb.org.np`), and verified premature FD, inward SWIFT SHA/BEN Nostro, cheque-return and credit-card catch tables.
- Verification: `npm run verify:release` (Prettier check, TypeScript, 69 unit tests, `review:demo`, Next.js production build, and 5 `check-production.mjs` checks), `MONEY_E2E_PUBLIC=1 npm run test:e2e` (8 public Chromium journeys including 360px reduced-motion checks on `/usage-cost`, `/dollar-cards` and `/ne/money/resolve`), and `npm run test:e2e` (5 demo Chromium journeys with axe-core accessibility checks).

### MCP server and GUI workspace redesign, 7 December 2026

- The read-only MCP catalog (`src/data/market.ts`, `src/mcp/service.ts`, `src/mcp/server.ts`, `app/api/mcp/route.ts`, `scripts/mcp.ts`) exposes all 37 Class A and B institutions across 19 tools, 44 resources and 5 prompts, keeping gaps explicit and never converting unconfirmed amounts into zero. It includes bank catches, loan/valuation & NRB Gunaso grievance directories (`src/data/bank-catches.ts`), live checked notice URLs, reviewed citation lookup, and Nepal Bank's opening checklist source.
- Expanded first-party coverage across Commercial and Development banks from archived official STC schedules (`evidence/stc-archive/`), Prime Commercial Bank (`Mangsir_2083.jpeg`), Machhapuchchhre Bank, Garima Bikas Bank, Mahalaxmi Bikas Bank, Kumari Bank (`cards-service-charges`), NIMB (`standard-tariff-of-charges`), Standard Chartered Nepal (`np-interest-rate.pdf` and `np-stc-individual.xlsx`), Rastriya Banijya Bank (`Fee, Comission, Charges and Rates20830205.pdf`), Excel Development Bank (`Standard-Tariff-of-Charges-2083-1.pdf`), and Mangsir 2083 official deposit rate pages (`evidence/fd-intake-2026-12-07.json`): **29/37** savings accounts, **27/37** 12-month fixed-deposit observations, **17/37** decoded dollar-card schedules (`src/data/dollar-card-scenarios.ts` + `src/data/tariffs.ts`), **27/37** decoded mobile-banking schedules (`src/data/tariffs.ts`), **26/37** everyday annual cost estimators (`src/data/everyday-tariffs.ts`), and **108** normalized fee events. Verified non-publishable / gated gaps remain explicit (`citizens` CAPTCHA-gated interest table, `rastriya-banijya` overlapping `6mâ€“1y` / `1yâ€“2y` FD 1-year boundary awaiting clarification, `nabil` HTTP 403 charge-sheet download, `himalayan` missing public tariff/rate tables, and unrecovered smaller Class B sites).
- Fixed `src/mcp/service.ts` so fictional fixtures are dynamically imported only outside production builds while preserving `demo` testing in local development/test runs.
- Added the in-process MCP client bridge (`src/mcp/client.ts`) over `@modelcontextprotocol/sdk` `InMemoryTransport` so every bilingual public/demo GUI route (`/`, `/banks`, `/banks/[id]`, `/banks/compare`, `/savings`, `/fixed-deposits`, `/dollar-cards`, `/[product]/sources/[id]`, `/mobile-banking`, `/usage-cost`, `/branches`, `/coverage`, `/notices`, `/best-for`, `/methodology`, `/resolve`, and `/agents`) reads bank, notice, citation, and comparison data through the MCP server.
- Redesigned the GUI workspace (`app/styles.css`, `src/ui/shell.tsx`, `src/ui/home.tsx`, `src/ui/bank-directory.tsx`, `src/ui/mcp-playground.tsx`) preserving the warm paper palette, `#3f31d9` brand accent, and self-hosted `Instrument Serif`, `Tiro Devanagari Hindi`, `Plus Jakarta Sans` and `Noto Sans Devanagari` typography.
- Verification run on Node `v22.23.5`: `npm run format:check`, `npm run typecheck`, `npm test` (73 passed, including 26 everyday banks, 17 dollar-card scenarios, 27 mobile-banking banks, `loanAndValuationRules`, `estimateLoanUpfrontCost`, and `originalAdminFeePercent` swap scaling), `npm run review:demo`, `npm run build`, `npm run test:production` (5 passed; `129.6 KiB` / `128.6 KiB` gzip within the 180 KiB budget), `MONEY_E2E_PORT=3212 npm run test:e2e` (5 Chromium demo journeys + `axe-core` WCAG 2.2 AA), and `MONEY_E2E_PUBLIC=1 MONEY_E2E_PORT=3213 npm run test:e2e` (8 Chromium public journeys covering `/banks/compare`, `/usage-cost`, `/dollar-cards` Year 1 estimator, `/ne/money/resolve` loan-swap break-even & upfront valuation estimate checks, `#loan-catches`, `#grievance-directory`, `/en/money/banks/citizens`, and `/agents` live `POST /api/mcp` execution). Open rollout gates remain: independent approval of retail offers, live PostgreSQL dataset activation and native Nepali language review.

## 17 December 2026 â€” daily watch and comparison index

Node 24.22.3 passed verify:release, including verify:agent (76 tests), the production build and five production checks. The six demo and nine public journeys passed. The watcher fixtures in tests/watch.test.ts cover origin restrictions, bilingual matching, changed conditions, failed reads, layout drift, known zero, missing fees and ties. These fixtures do not verify live bank availability or approve terms.

| Homepage audit | Result | Evidence |
| --- | --- | --- |
| Landmarks, labels, native controls, language, contrast | PASS | journey.spec.ts homepage axe scan and shell.tsx |
| Keyboard, focus, reduced motion, width | PASS | journey.spec.ts checks both scripts from 375 to 1440 px |
| Data and safe rendering | PASS | Server-loaded home props and escaped React text in home.tsx |
| Chart meaning and non-colour indicators | PASS | Each product prints the count and denominator alongside a decorative bar |
| Search validation and keyboard results | PASS | bank-search.tsx and public.spec.ts search journey |
| Overlays, custom selects, icon-only actions and content images | N-A | No such elements on the homepage |

## 17 December 2026 â€” blue site redesign

The single blue palette and two-bank homepage replace the earlier chart layout. Node 24.22.3 passed verify:release with 76 unit tests and five production checks. Six demo and ten public Playwright journeys passed. A separate Chromium sweep checked 15 routes at 360 px in both languages with reduced motion, plus 1366 px English axe checks. The sweep included the index, directory, Nepal Bank, comparison, four product pages, usage, branches, coverage, best by use, methodology, resolution and agent tools.

| Check | Result | Evidence |
| --- | --- | --- |
| Landmarks, controls, names, labels and contrast | PASS | Desktop axe sweep, WCAG 2 A/AA and 2.1 AA tags. The code sample in mcp-playground.tsx is keyboard scrollable. |
| Focus, validation and keyboard input | PASS | journey.spec.ts tests product links, language switch traversal and radio groups. public.spec.ts tests bank lookup, duplicate prevention and pair submission. |
| Motion and mobile layout | PASS | Reduced-motion navigation test and 30 mobile page loads without document overflow. |
| Non-colour cues and safe rendering | PASS | status-badge.tsx prints labels. home.tsx renders server data with React escaping. |
| Homepage overlay, custom select, icon-only action and content image | N-A | QuickPair uses native labelled selects and a text button. The homepage has no overlays or content images. |

## 17 December 2026 â€” bank traversal and fee finder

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

The [targeted Ubuntu run](https://github.com/rijan-poudel/The-No-Series/actions/runs/50116022023) at 8622188 passed the image-only PDF fixture and returned numeric candidates from NIMB, Jyoti and Green Development. OCR ran on Greenâ€™s image notice and two PDFs. Garima returned HTTP 403. Machhapuchchhre, NMB and Siddhartha failed to fetch or parse. A separate local Chromium scan read numeric rows from the same three plus Garima and Machhapuchchhre. NMB timed out in local probes and Siddhartha served rejection pages. Archived HTML demonstrated NMB download discovery and Siddhartha row extraction only. Live access remains unverified for those two.

The follow-up sitemap and coverage checks use local fixtures. Numeric matches are discovery signals and can include dates or unrelated numbers. The monitor cannot approve or publish them.

Node 24 `npm run verify:agent` passed all 81 tests. Replaying both reports through the coverage check identified the two local gaps and four hosted gaps above.

### Hosted backup verification, 18 December 2026 (Nepal)

The fixed-deposit demo returned demo-2026-11-23-v1. Node 24 `npm run verify:agent` passed 83 tests. The [connection check](https://github.com/rijan-poudel/The-No-Series/actions/runs/50117389981) recorded UND_ERR_CONNECT_TIMEOUT for Machhapuchchhre, NMB and Siddhartha and HTTP 403 for Garima. These results do not establish the operatorsâ€™ network policies.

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

Pages were also read in the in-app browser in light and dark mode at 1280 px and 390 px in both scripts. In development mode the mobile-banking page fell from 0.32â€“0.52 s to 0.23â€“0.26 s server time. `/en/money/savings?balance=0499` answers 200 and `/en/money/banks/ne` answers 404. These are fixture checks. Live validation, native Nepali review and independent source review remain in the release track.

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

## Ranking, fee source and estimator pass, 27 December 2026

Local run on Windows with Node 22.24.0. `verify:agent` and `verify:release` were again not run as single commands, for the reasons above.

With the default usage (virtual card, app reloads, four reloads, twelve payments of USD 15) the dollar-card estimator showed NMB as rank 1 and best because it came first in the tariff file, although Laxmi Sunrise was complete and lower in both currencies. It numbered all twelve incomplete estimates, dropped ten banks with known NPR fees from its chart and marked two cards priced in USD as best at NPR 0. The per-payment fee list marked a 1% charge best beside three published free fees. Reproduced with a read-only script against the engine and data before the change. Each case is now pinned by unit tests and by a demo browser journey in English and Nepali.

Under the default usage no estimate is best. Muktinath shows NPR 800.00 beside an Incomplete badge, Everest shows USD 18.00, and the chart holds the seven lowest NPR issuance and reload fees. With no payments, Muktinath is the only leader at rank 1. In the per-payment list the three free cards share rank 1 and Everest follows at rank 6.

The two everyday-fee sources gave the same Nepal ATM fee and mobile annual charge for 13 of 37 banks before the change and for all 37 after it.

The everyday-cost list numbered its rows in catalog order. With twelve withdrawals, the annual renewal and the debit card fee it now reads 1, 2, 3, 3, 3, 6 from NPR 630.00, with three banks at NPR 780.00 sharing the third rank. The annual mobile-banking list reads 1, 1, 1, 1, 5, 5 for four banks at NPR 200.00. Its PIN-reset and all-events lists show no rank. In the two-bank comparison Everest's annual mobile-banking charge reads NPR 300.00 beside the curated tariff's edition and section, where it read "Unconfirmed".

Twenty captures of the main pages were taken from the demo build with headless Chromium: 1280 px and 390 px, both scripts, light and dark mode, and reduced motion on phones. None overflowed horizontally, and each script rendered in a single typeface. The review found four defects. The everyday answer card stretched across the page above its form, the bank list truncated to "Banks with relevan", the savings answer read "Minimum unconfirmed" twice, and the planned-balance placeholder was cut short. Each is fixed and recaptured. The answer card now sits beside its form on desktop and the everyday page is about 200 px shorter.

| Check                                                    | Observed result                                                                                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `npx tsc --noEmit`                                      | Passed                                                                                                                                |
| `npm test`                                              | 106 passed: 88 unchanged and 18 new                                                                                                   |
| `npm run review:demo`                                   | Passed                                                                                                                                |
| Prettier on the changed files with `--end-of-line auto` | Passed. `npm run format:check` still fails on this CRLF checkout                                                                      |
| `npm run build`                                         | Passed                                                                                                                                |
| `npm run test:production`                               | 5 passed, including the 180 KiB route budget                                                                                          |
| `npx playwright test`                                   | 13 passed against the demo build, with three new journeys: the card fee list and estimator, the everyday-cost order and layout, and tied leaders |
| `MONEY_E2E_PUBLIC=1 npx playwright test`                | 7 passed against the production build                                                                                                 |

Not verified: a native Nepali review of the new chart heading "à¤¨à¥‡à¤ªà¤¾à¤²à¥€ à¤°à¥à¤ªà¥ˆà¤¯à¤¾à¤à¤®à¤¾ à¤œà¤¾à¤°à¥€ à¤° à¤°à¤•à¤® à¤¥à¤ªà¥à¤¨à¥‡ à¤¶à¥à¤²à¥à¤•"; the database rehearsal and the intake reviews, which CI runs; and Node 24, which is not installed here. Two new browser journeys first failed on their own setup. One used a `fee` value the address does not accept, and one looked for the best class on a child of a row. They now use the page's own control and match the row itself.

## Reading dates and browser bundle, 27 December 2026

Local run on Windows with Node 22.24.0. `verify:agent` and `verify:release` were again not run as single commands, for the reasons above.

The Phone & ATM lead and the dollar-card lead printed the edition under "Checked:", so the lead read "Checked: Shrawan 2082 (August 2025) tariff" although no check stood behind it. The fixed-deposit notice lead printed its effective date under the same word. A read-only inventory of every edition label found that all 50 tariff-type labels state a date, in 21 written forms, and that each Nepali label states the same numbers as its English partner. The stored dates were produced from the labels and are kept in agreement with them by a unit test.

The label reader first resolved no month at all, because its month lookup accepted only abbreviations. Every date is now produced from the reviewed table: of the 51 hand-written entries, 22 state a check date and 29 a publication date, and 16 of those give only a month. The count was taken with a read-only script.

On the real clock of 27 December 2026, 13 of the 27 banks with a mobile-banking reading are inside the 90-day window and 14 are older. The oldest is Prime, published 18 September 2023. ADBL's schedule, published Shrawan 2082, leads the Phone & ATM list, the everyday estimate and the dollar-card issuance list, and its card now reads "Published: Shrawan 2082 Â· 17 months ago" and "à¤ªà¥à¤°à¤•à¤¾à¤¶à¤¿à¤¤: à¤¸à¤¾à¤‰à¤¨ à¥¨à¥¦à¥®à¥¨ Â· à¥§à¥­ à¤®à¤¹à¤¿à¤¨à¤¾ à¤…à¤—à¤¾à¤¡à¤¿". Against the demonstration clock the same card reads 16 months.

Fourteen lead cards were captured from the demonstration build and the same fourteen from the public build, in both scripts at 1280 px and again at 360 px, with reduced motion. Every page answered 200 without a page error, and none overflowed horizontally. A second pass took one card for each stored date form. It found two defects in the one form the default leads never show, a Gregorian month: the year carried a thousands separator ("Sept 2,026"), and the Nepali page named the month in English. The browser used by the test suites has a reduced locale dataset and answers a Nepali month name in English, where Node answers "à¤¸à¥‡à¤ªà¥à¤Ÿà¥‡à¤®à¥à¤¬à¤°". The Nepali month names are now listed in the code in the spelling the catalog's labels use, and a year is written digit by digit. Both are pinned by browser tests in both scripts. The same reduced dataset affects an existing fallback that prints a Gregorian date in Nepali for a day outside the calendar library's range; it was not changed.

A production check added during this work found that the savings page and the fixed-deposit and dollar-card page loaded a 58 kB chunk holding the schema library, and that this work had added it to the Phone & ATM page as well. Three definitions moved to modules without the schema, which removed the chunk from every result page.

| Check                                                    | Observed result                                                                                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Prettier on the changed files with `--end-of-line auto` | Passed. `npm run format:check` still fails on this CRLF checkout                                                                      |
| `npx tsc --noEmit`                                      | Passed                                                                                                                                |
| `npm test`                                              | 117 passed: 106 unchanged and 11 new                                                                                                  |
| `npm run review:demo`                                   | Passed                                                                                                                                |
| `npm run build`                                         | Passed                                                                                                                                |
| `npm run test:production`                               | 6 passed. Route JavaScript in gzip: home 133.7 KiB, fixed deposits and dollar cards 151.9 KiB, Phone & ATM 157.1 KiB, savings 142.2 KiB, against 165.0 and 155.3 KiB before the move |
| `npx playwright test`                                   | 14 passed against the demo build, with one new journey about the date of a lead                                                       |
| `MONEY_E2E_PUBLIC=1 npx playwright test`                | 7 passed against the production build, with the dated lead added to the first journey                                                                 |

Not verified: a native Nepali review of "à¤ªà¥à¤°à¤•à¤¾à¤¶à¤¿à¤¤", "à¤²à¤¾à¤—à¥‚ à¤®à¤¿à¤¤à¤¿ (à¤ˆà¤¸à¥à¤µà¥€)", "à¤®à¤¹à¤¿à¤¨à¤¾ à¤…à¤—à¤¾à¤¡à¤¿" and "à¤µà¤°à¥à¤· à¤…à¤—à¤¾à¤¡à¤¿"; the database rehearsal and the intake reviews, which CI runs; and Node 24, which is not installed here. The new production check was shown to fail while the schema chunk was still in the build; its marker was read from that chunk. Two unit tests and one browser test first failed on their own expectations: the window keeps a reading on its last day, a plain ISO day in a far year is well formed, and an element's text holds the separator before its age.

## Docs audit, reading-dates worklist and methodology copy, 27 December 2026

Local run on Windows with Node 22.24.0. `verify:agent` and `verify:release` were again not run as single commands, for the reasons above.

- Removed dangling references to the deleted `no01_money_coding_agent_prompt.md` from `README.md`, `docs/agent-development.md`, `docs/nepal_banking_comparison_blueprint.md` and `.prettierignore`, and marked the local-only `docs/user-research/raw/app-reviews.json` note in `docs/product-memory.md` and `docs/verification.md`.
- Refreshed catalog counts in `docs/next-version.md` (19 MCP tools, 44 resources, 5 prompts, 26 everyday tariffs, 17 dollar-card scenario estimates, 29 savings accounts, 27 observed of 37 fixed-deposit intakes) and aligned `README.md`, `docs/next-version.md` and `docs/design.md` with the `/best-for` redirect.
- Documented the reading-date rule (`checkedOn` / `publishedOn`, precision and label parity) in `CONTRIBUTING.md` and `docs/operations.md`, and recorded the hard-coded footer `catalogVersion` (`2026-11-28`) as an open decision in `docs/implementation.md`.
- Added the read-only `scripts/reading-dates.ts` worklist script (fixing type narrowing after filtering undated readings), recorded its 27 December 2026 output (27 banks: 13 inside the 90-day window, 14 aged) in `docs/tariff-materials.md`, and added a unit test in `tests/freshness.test.ts`.
- Extended `dateBasis` in `src/ui/copy.ts` with one bilingual sentence defining Checked, Published and Effective on `/methodology`, and added a narrow-screen (390 px, reduced motion) public Playwright check covering both scripts.

| Check                                                    | Observed result                                                                                                                                    |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prettier on the changed files with `--end-of-line auto` | Passed. `npm run format:check` still fails on this CRLF checkout                                                                                   |
| `npx tsc --noEmit`                                      | Passed                                                                                                                                             |
| `npm test`                                              | 118 passed: 117 unchanged and 1 new (`readingDateRows` / `readingDatesReport`)                                                                     |
| `npm run review:demo`                                   | Passed                                                                                                                                             |
| `npm run build`                                         | Passed                                                                                                                                             |
| `npm run test:production`                               | 6 passed. Route JavaScript in gzip: home 133.9 KiB, fixed deposits and dollar cards 152.1 KiB, Phone & ATM 157.2 KiB, savings 142.4 KiB            |
| `npx playwright test`                                   | 14 passed against the demo build                                                                                                                   |
| `MONEY_E2E_PUBLIC=1 npx playwright test`                | 8 passed against the production build, including the new narrow-screen bilingual `/methodology` check                                              |

Not verified: a native Nepali review of the added `dateBasis` sentence ("à¤œà¤¾à¤à¤šà¤¿à¤à¤•à¥‹ à¤­à¤¨à¥‡à¤•à¥‹ à¤¬à¥ˆà¤‚à¤•à¤•à¥‹ à¤¸à¤¾à¤‡à¤Ÿà¤®à¤¾ à¤ªà¥ƒà¤·à¥à¤  à¤ªà¤¢à¤¿à¤à¤•à¥‹ à¤¦à¤¿à¤¨ à¤¹à¥‹, à¤ªà¥à¤°à¤•à¤¾à¤¶à¤¿à¤¤ à¤­à¤¨à¥‡à¤•à¥‹ à¤¬à¥ˆà¤‚à¤•à¤•à¥‹ à¤•à¤¾à¤—à¤œà¤¾à¤¤à¤®à¤¾ à¤°à¤¹à¥‡à¤•à¥‹ à¤®à¤¿à¤¤à¤¿ à¤¹à¥‹, à¤° à¤²à¤¾à¤—à¥‚ à¤®à¤¿à¤¤à¤¿ (à¤ˆà¤¸à¥à¤µà¥€) à¤­à¤¨à¥‡à¤•à¥‹ à¤¬à¥à¤¯à¤¾à¤œà¤¦à¤° à¤¸à¥‚à¤šà¤¨à¤¾ à¤²à¤¾à¤—à¥‚ à¤¹à¥à¤¨à¥‡ à¤®à¤¿à¤¤à¤¿ à¤¹à¥‹à¥¤"); the database rehearsal and intake reviews, which CI runs; and Node 24. README screenshots were unchanged by the demo journey.

## Product-guide navigation and preview, 27 December 2026

The homepage now has four task cards with direct, separate routes for fixed deposits, dollar cards, savings accounts and mobile banking. The savings card uses existing bilingual labels and has no sample rate or fee claim. Its grid shows four cards at desktop widths, two at tablet widths and one per row on phones. The Stitch HTML files in `screens/` remain design references; the application keeps the shared bilingual shell and each route's existing data-backed comparison flow.

| Check | Observed result |
|---|---|
| Prettier on changed source and test files with `--end-of-line auto` | Passed |
| `npm run format:check` / `npm run verify:agent` / `npm run verify:release` | Stopped at the existing repository-wide Prettier check (200 files reported, including unchanged files). Aggregate scripts did not proceed past formatting. |
| `npm run typecheck` | Passed on local Node 22.24.0; project target remains Node 24 |
| `npm test` | 118 passed |
| `npm run review:demo` | Passed; fictional editorial walkthrough only |
| `npm run build` / `npm run test:production` | Passed; 6 production checks |
| `npm run test:e2e` | 14 demo browser journeys passed, including the four homepage destinations |
| `$env:MONEY_E2E_PUBLIC='1'; npm run test:e2e` | 8 production browser journeys passed |
| Preview | Demo homepage rendered at 1280 x 800 with the distinct guide links visible; fictional fixture mode was enabled. No live offers or production release were changed. |
