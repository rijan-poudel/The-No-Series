# No. 01 — Money

The No Series is an independent, English-only guide to Nepal fixed deposits, savings accounts, prepaid dollar cards, and mobile banking fees. The public app displays only dated official evidence and decoded fee schedules — never invented rates or sponsored rankings. Unapproved financial offers stay marked pending/unconfirmed, while the local demonstration mode (`MONEY_DEMO=1`) clearly labels fictional sample data.

The bank directory covers all 37 Class A and B institutions in the mid-October 2026 NRB register. Five core pages implement the Google Stitch design system using real repository data and self-hosted fonts (`Space Grotesk`, `Inter`, and `IBM Plex Mono`).

Read the [next-version coverage plan](docs/next-version.md) for source coverage and outstanding review work.

[Engineering case study — design decisions, walkthrough and verification](docs/CASE_STUDY.md)

## Screenshots

Captured locally in Chromium against the live production build of `main`.

### No Money Hub (`/money`)

![No Money Hub desktop with three task cards and floating bank duel capsule](docs/screenshots/home.png)

### Park Money (`/money/fixed-deposits`)

![Park Money fixed deposits and savings directory across 37 banks](docs/screenshots/park-money.png)

### Compare 2 Banks (`/money/compare`)

![Compare 2 Banks side-by-side winner matrix on desktop](docs/screenshots/compare.png)

<img src="docs/screenshots/compare-mobile.png" width="320" alt="Compare 2 Banks side-by-side winner matrix on 390px mobile">

## Run it

Use Node 24 and npm with the checked-in lockfile.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000/money`. Run `MONEY_DEMO=1 npm run dev` to inspect the clearly labeled local demonstration dataset. Legacy `/en/*` and `/ne/*` paths permanently redirect (`308`) to `/money/*`.

```sh
npm run typecheck
npm test
npm run review:demo
npm run build
npm run test:production
npx playwright install chromium
npm run test:e2e
```

| Area                                       | Path                                          |
| ------------------------------------------ | --------------------------------------------- |
| App routes (English-only)                  | `app/money`                                   |
| Legacy locale redirects (`/en/*`, `/ne/*`) | `app/en`, `app/ne`                            |
| Design tokens & Stitch styles              | `app/tokens.css`, `app/stitch.css`            |
| Comparison API                             | `app/api/v1/compare/[product]/route.ts`       |
| Typed calculation engine and scenarios     | `src/domain`                                  |
| Evidence, catalogs, and fixtures           | `src/data`                                    |
| Editorial simulation                       | `npm run review:demo`                         |
| Stitch UI components                       | `src/ui`                                      |
| PostgreSQL rollout and checks              | `db/001_evidence.sql`, `db/test_evidence.sql` |
| Requirements and verification docs         | `docs/`                                       |

The app uses a POST body for comparison scenarios and needs no Supabase project for local development or the unseeded public build. See [the rollout runbook](docs/operations.md) before connecting an approved dataset.
