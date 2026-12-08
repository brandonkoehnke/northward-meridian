# Northward Meridian — Chat Handoff

**Snapshot: December 2, 2026 — QA-4 and DOCS-1 merged; Guides #66–68 prepared for validation.** The current checkout, registry and fresh validation results take precedence over historical prose. This is a documentation snapshot, not a live production or search audit.

## Read first

1. `AGENTS.md` (preserve its Next.js-managed block), then `README.md`, `STYLE_GUIDE.md`, `CONTENT_STRATEGY.md` and `QA_SETUP.md`.
2. `CLAUDE.md` remains an `@AGENTS.md` pointer.
3. Inspect `lib/guides.ts`, current routes and Git status before editing. Never replace the registry with an older snapshot.

## Current project state

- QA-4 merged in PR #4 and DOCS-1 merged in PR #5; `main` synchronized at `f3e57cc`, with a clean working tree and completed branches removed at closeout before this batch.
- QA-4 verified full-release baseline: **65 published entries (62 English, 3 Spanish), 64 interactive tools (61 English, 3 Spanish)**. This is the repository inventory, not an independently verified live deployment or indexing count. The heat-pump dryer drainage guide has a static checklist, not a registered interactive tool.
- Last verified full-QA baseline: Guide #65, `/guides/compare-commute-costs`. The first post-QA batch (#66–68) is implemented in this patch; registry and source-anchor validation plus new model tests passed in the authoring environment. Full local QA, visual/editorial approval, CI, merge and deployment are pending. Do not treat 68 guides / 67 tools as a verified live inventory until release checks pass.
- QA-4 validator reported 15 named clusters: data-storage-backup (10), career-compensation (7), automotive-efficiency (6), home-energy (6), home-selling (5), technology-connectivity (5), purchase-financing (4), auto-buying-financing (3), delivery-and-returns (3), home-backup (3), household-cost-decisions (2), and four singletons (automotive-maintenance, home-connectivity, home-ev-charging, travel-protection). These are membership counts, not a partition of all guides. Do not force unrelated guides together.
- English routes: `app/guides/<slug>/page.tsx`; Spanish: `app/es/guides/<slug>/page.tsx`, with Spanish landing page `/es`. Registry `lib/guides.ts` is authoritative for metadata, clusters, tool registration and `lastModified`; related guides are cluster-driven.
- Next.js 16 (16.4.6 in the QA-4 local build), React 19, TypeScript, Tailwind, Vercel; canonical host `https://www.northwardmeridian.com`; Cloudflare is DNS-only. QA uses Node 24 and Playwright Chromium.
- Preserve substantive revision dates. In particular, idling and changing-jobs guides were revised November 18, 2026; do not revert those dates or unrelated metadata.

## QA initiative closeout

QA-1 through QA-4 are merged. Dedicated functional tool coverage progressed from 5/64 to 8/64 to 33/64 to 64/64. The final local `npm run qa` passed on December 2: 65/65 structural guides, 64/64 functional tools, two site-wide checks, 131 browser tests passed, 65 optional screenshot tests skipped, zero failures, and a passing mandatory release coverage gate in 100.0 seconds. Unit tests, lint and production build passed. This is scenario coverage, not exhaustive input, branch, browser, accessibility or factual coverage.

The owner confirmed the merge and showed classic branch protection for `main`: PR required, GitHub Actions `qa` required, branch up to date required, no administrator bypass, no independent approval required, force pushes and deletions disallowed. The local run is directly evidenced; the individual GitHub-hosted run log and current Vercel deployment were not independently inspected for this snapshot.

No QA-5 is planned. Maintain coverage as guides are added; improve QA in response to concrete defects or new risk. Do not weaken the gate or refactor working infrastructure without a clear need. See `QA_SETUP.md` for commands and limitations.

## Publishing / validation (required)

1. Research actual search intent, competing results/tools, overlap, authoritative evidence, maintenance burden and a differentiated user task. Review available GSC/Bing/GA4 evidence; do not mistake Reddit interest for measured demand.
2. Create a development branch from synchronized `main`. Implement the guide and optional client-side tool, preserve all registry entries and dates, and register meaningful clusters and tool metadata in `lib/guides.ts`. Static articles need no tool entry.
3. Add meaningful `functional <slug>` browser tests for new interactive tools and update affected tests for legitimate changes. Derive expected outputs independently; add unit cases for model logic and relevant boundaries. Use `capturePopulated` for verified tool states. Structural tests are registry-driven.
4. Run `npm run check-guide-links -- --guide <slug>` and verify source-to-claim fit. Investigate 404/410; manually review 403/timeouts. Search for duplicate URLs when repairing links. Run the full link audit periodically.
5. Generate targeted page and populated tool screenshots (`npm run qa:screenshots -- <slug>` and, for interactive guides, `npm run qa:populated -- <slug>`). Review desktop/mobile layout, initial and populated states, critical branches, keyboard/accessibility and copy behavior where relevant. Screenshot capture is not visual approval.
6. Run full `npm run qa` last; inspect `qa-reports/coverage.json` and the HTML report. Partial or screenshot runs cannot satisfy the release gate and may overwrite its report. Fix failures rather than weakening tests.
7. Review `git status` and staged diff; commit only intended files, push branch, open PR to `main`, and merge only after required CI passes and human editorial/visual review is complete. Synchronize `main` and clean up the completed branch.
8. Verify Vercel production page, tool functionality, canonical URL and `/sitemap.xml` after deployment. Submit new or substantively revised canonical URLs to IndexNow only after deployment: `npm run indexnow -- --url /guides/<slug>` (or `/es/guides/<slug>`). HTTP 200/202 means accepted, not indexed. No submission for QA/docs-only changes; do not routinely resubmit the whole sitemap.
9. Track page/query impressions, clicks, CTR, position, indexing and meaningful tool engagement. Small samples do not establish success; do not send privacy-sensitive tool inputs to analytics.

## Lessons and preferences

- Prefer narrow problems that can be *resolved* with a concise decision tree, compatibility reference, or tested calculator rather than a generic long article. No obligation to publish another guide if evidence is weak.
- Technical checkers should distinguish measured facts from hypotheses; don't promise diagnosis or override equipment protections. For battery equipment, warn against opening packs, bypassing protections, or relying on unsupported critical-load configurations.
- Client-side copied diagnostic summaries should be visible before copying, user-initiated, and free of identifying information. Verify clipboard failure behavior.
- Avoid unescaped apostrophes/quotes in JSX text (`react/no-unescaped-entities`); avoid `react-hooks/refs` violations. Test text entry, dependent constraints, and responsive cards.
- `scripts/validate-guides.mjs` dynamically discovers clusters; **do not invent a cluster allowlist**. Singleton warnings are informational. Run the actual validator instead of estimating guide counts.
- Historical IndexNow TLS issue on Windows Node 24 was addressed with `NODE_USE_SYSTEM_CA=1`; never disable TLS verification.

## Current development batch — Guides #66–68

Deep Research evaluated 25 candidates in December 2026, using the supplied analytics exports and available source/route inventory. Small samples and possible developer traffic limit the evidence. Google Search Console showed 2,253 impressions and 13 clicks over November 3–30 versus 1,278 impressions and 2 clicks in the preceding 28 days. The parcel-locker/no-key guide had 758 impressions and 6 clicks; the English changing-jobs guide had 503 impressions and 3 clicks. The research recommended three distinct experiments rather than overfitting a single search winner.

| Guide | Canonical path | Scope |
|---|---|---|
| #66 | `/guides/usps-no-access-to-delivery-location` | Status-specific next-step checker: normal next-business-day retry, separate >24-hour service-request rule, access circumstances and urgency. |
| #67 | `/guides/sign-on-bonus-repayment-calculator` | Contract-first gross repayment model: cliff, monthly proration and confirmed custom amounts; exit-date comparison and tax-timing notes without predicting tax recovery or enforceability. |
| #68 | `/es/guides/cuanto-aumento-sueldo-cambiar-trabajo` | Spanish-language break-even raise / offer calculator with comparable gross or net inputs, currency labels, signed cost/benefit changes, horizon and optional time value. Reciprocal hreflang and language links to the existing English counterpart; existing substantive date unchanged. |

The prepared registry contains 68 guides (64 English, 4 Spanish) and 67 tools (63 English, 4 Spanish). One new dedicated Playwright functional test per slug and separate model-level unit tests are included. Existing structural tests are registry-driven. Full-run targets: 68/68 structural and 67/67 functional; 137 passing required browser tests, 68 optional screenshot tests skipped, assuming all checks pass. Authoring ran with Node 22; dependencies and Node 24 were unavailable, so no full app build, browser execution, actual screenshot review or hosted CI verification was performed in that environment. Review source URLs and inspect the release artifacts on the owner's machine before merging.

Next: finish the batch release gate, verify production and submit only the three new URLs to IndexNow. Review organic results over comparable windows, then choose the next 3-guide batch (expand to five only if quality and review remain manageable). The research backlog lives in `CONTENT_STRATEGY.md`. Do not launch QA-5. Investigate the five reported redirect-error URLs separately if evidence identifies an actual production defect; they do not block content development by themselves.

## Future chat handoffs

Use a clean, synchronized checkout and `git archive --format=zip --output=NM-handoff.zip HEAD` (choose an output location outside the repository if practical). Include current QA output and relevant analytics exports separately when useful. Do not include `.env.local`, credentials, `node_modules`, `.next`, generated QA reports or Git internals in the source archive. Update this handoff at meaningful milestones; avoid duplicating fixed counts throughout the other docs.
