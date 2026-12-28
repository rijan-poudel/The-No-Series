# Working on No. 01 — Money

Read [product memory](docs/product-memory.md) before changing the customer journey or tariff presentation.

Use [the README](README.md) for startup, [the agent workflow](docs/agent-development.md) for handoff, and [the operations runbook](docs/operations.md) before changing the public data path. The [current design direction](docs/design.md) describes the English-only Google Stitch visual system across `/money` and its four core comparison views.

- Use Node 24 and the npm lockfile. Run `npm run typecheck`, `npm test`, and `npm run review:demo` for local changes. Run `npm run build`, `npm run test:production`, and `npm run test:e2e` for release work.
- Keep comparison math in `src/domain`, official evidence and releases in `src/data`, the review workflow in `src/editorial`, and presentation in `src/ui`. The agent CLI and the website use the same scenario schema and engine.
- The site is **English-only** under `/money` (legacy `/en/*` and `/ne/*` paths permanently redirect to `/money/*`). Keep all copy concise and strictly accurate.
- Use local fixtures for generated examples. Real rates, terms and fees require date-specific first-party evidence and human approval. Preserve the distinction between missing, verified zero, stale, conflicted and revoked. Never convert NPR to USD when ranking.
- Verify keyboard operation, focus rings, dark mode, reduced motion, WCAG 2.2 AA contrast, and narrow widths (390px) for UI changes.
- Keep scenarios transient and credentials out of prompts, Git and logs. Public access uses the existing read-only data boundary. Live publishing belongs to the editorial release workflow.
- Record changed behavior, checks actually run, and open rollout dependencies in the relevant docs. Keep demo and unseeded behavior verifiable.
