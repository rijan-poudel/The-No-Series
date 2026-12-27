# No. 01 — Money

The No Series is an independent guide to Nepali fixed deposits, savings accounts, dollar cards and mobile banking fees, with an everyday-cost estimate and a guide to common bank problems. Bank profiles collect available fee breakdowns. The mobile banking guide compares registration, annual service and PIN reset charges from identified bank schedules. Readers choose a category, learn what to watch for and request a verified pick for a specific criterion. The public app contains zero approved financial offers. The separate local demonstration has fictional offers, visible sample labels and example evidence.

The bank directory covers all 37 Class A and B institutions in the mid-October 2026 NRB register. Open a profile for its head office, licensed area, official publisher and available fee readings. Compare banks opens a two-bank worksheet. Each product page opens with its strongest option for the reader's choice and states the date of the evidence behind it. Every journey is available in English and Nepali.

Read the [next-version coverage plan](docs/next-version.md) for implemented features, source coverage and outstanding review work.

[Engineering case study — design decisions, walkthrough and verification](docs/CASE_STUDY.md)

## See the application

These screenshots were captured locally in Chromium on 19 December 2026.

![Desktop bank comparison homepage](docs/screenshots/home.png)

### Fixed deposit comparison (fictional demo)

![Example fixed deposit result with visible fictional-data warning](docs/screenshots/demo-fd-results.png)

### Nepali mobile experience

<img src="docs/screenshots/mobile-ne.png" width="320" alt="Nepali fixed deposit result with its answer card and rate chart">

The example rates in the demonstration screenshot are fictional, not current bank offers.

## Run it

Use Node 24 and npm with the checked-in lockfile.

```sh
npm ci
MONEY_DEMO=1 npm run dev
```

Open `http://localhost:3000` for the bilingual demonstration. Try a 12-month fixed deposit with interest paid at maturity, then open its source. For dollar cards, compare app and branch reload fees separately. The local demonstration is dated 23 November 2026. Open Coverage → Source review walkthrough to step through a fictional notice, approval, publication and suppression. Run `npm run dev` with the demo flag unset to see unseeded public behavior.

```sh
npm run typecheck
npm test
npm run review:demo
npm run review:intake -- evidence/fd-pilot-2026-11-23.json
npm run build
npm run test:production
npx playwright install chromium
npm run test:e2e
MONEY_E2E_PUBLIC=1 npm run test:e2e
```

| Area                                                | Path                                          |
| --------------------------------------------------- | --------------------------------------------- |
| Pages and localized navigation                      | `app/[locale]/money`                          |
| Comparison API                                      | `app/api/v1/compare/[product]/route.ts`       |
| Typed calculation engine and scenarios              | `src/domain`                                  |
| Fixture releases and public repository              | `src/data`                                    |
| Editorial simulation                                | `npm run review:demo`                         |
| PostgreSQL rollout and checks                       | `db/001_evidence.sql`, `db/test_evidence.sql` |
| Requirements, editorial operations and verification | `docs/`                                       |

The app uses a POST body for comparison scenarios and keeps draft inputs and pins in the current browser visit. It needs no Supabase project for local development or the unseeded public build. See [the rollout runbook](docs/operations.md) before connecting an approved dataset.

## Work with a coding agent

Open this folder in Codex. The [project instructions](AGENTS.md) and [agent setup guide](docs/agent-development.md) cover the local demo, JSON comparison tool, and verification commands. The [blueprint](docs/nepal_banking_comparison_blueprint.md) is saved in the project, and its appendix holds a copy-ready prompt for larger milestones.

The [current design direction](docs/design.md) defines the editorial journey and ranking scope.
