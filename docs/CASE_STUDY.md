# Engineering case study: evidence-first financial comparisons

No. 01 — Money is the banking comparison project in The No Series. It aims to make Nepali bank terms and fees easier to inspect in English and Nepali.

## The problem

Bank notices and tariff schedules describe different products, date ranges, channels, fee events and eligibility conditions. A single headline rate or fee can mislead when the underlying terms are not comparable.

## Design decisions

| Decision                                                 | Why                                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Separate fictional demonstration data from public offers | A realistic demo must not be mistaken for a verified financial recommendation.        |
| Typed comparison scenarios                               | Inputs and comparable terms are explicit, rather than ranking every product together. |
| Evidence and publication lifecycle                       | Capture date, source edition, review and suppression are distinct steps.              |
| Missing data remains unknown                             | A missing fee cannot be interpreted as zero or treated as the cheapest option.        |
| Bilingual journeys                                       | Users can inspect the same product information in Nepali or English.                  |

## Try the demonstration

```sh
npm ci
MONEY_DEMO=1 npm run dev
```

Open http://localhost:3000. Compare an example fixed deposit by term and payout, inspect a source, compare app and branch dollar-card reload fees, then explore the source review walkthrough. The demo is explicitly fictional.

With the demo flag unset, inspect the public unseeded behavior. The application does not publish approved financial offers in the documented current version.

## Engineering evidence

- `src/domain` — typed scenarios and comparison calculations.
- `src/data` — fixtures and public repository.
- `app/api/v1/compare/[product]/route.ts` — comparison API.
- [Coverage and remaining evidence](next-version.md)
- [Editorial operations and rollout](operations.md)
- [Design direction](design.md)

Verification commands: `npm run typecheck`, `npm test`, `npm run review:demo`, `npm run build`, `npm run test:production` and browser tests as described in the [README](../README.md).

## Trade-offs

Directory coverage is not the same as complete reviewed product coverage. Incomplete schedules are explicitly labeled; rankings must wait for eligible reviewed evidence. The project does not represent itself as financial advice or invent current rates.
