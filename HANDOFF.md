# Northward Meridian — Chat Handoff

**Snapshot: December 8, 2026 — PR #6 merged; Guides #69–71 prepared for validation.** The current checkout, registry and fresh validation results take precedence over historical prose. This is a documentation snapshot, not a live production or search audit.

## Read first

1. `AGENTS.md` (preserve its Next.js-managed block), then `README.md`, `STYLE_GUIDE.md`, `CONTENT_STRATEGY.md` and `QA_SETUP.md`.
2. `CLAUDE.md` remains an `@AGENTS.md` pointer.
3. Inspect `lib/guides.ts`, current routes and Git status before editing. Never replace the registry with an older snapshot.

## Current project state

- QA-4 merged in PR #4, DOCS-1 in PR #5, and CONTENT-1 (Guides #66–68 and mobile fixes) in PR #6. The owner supplied Git output showing clean, synchronized `main` at `4d18120`, with completed branches removed. All three new canonical URLs were accepted by IndexNow (HTTP 200); acceptance is not indexing. Production deployment/canonical/sitemap verification was not independently completed here.
- Most recent verified local full QA: **68 published entries (64 English, 4 Spanish), 67 interactive tools (63 English, 4 Spanish)**; 68/68 structural and 67/67 functional scenarios passed, 137 required browser tests passed, 68 optional screenshots skipped, zero failures, total 68.6 seconds. The heat-pump dryer drainage guide is a static checklist without tool registration.
- The candidate patch for Guides #69–71 raises the registry to **71 guides (67 English, 4 Spanish) and 70 tools (66 English, 4 Spanish)**. Source and standalone model validation passed; full browser QA, visual approval, CI, merge and deployment are pending. The registry inventory is not a live deployment/indexing count.
- Current candidate cluster memberships: data-storage-backup (11), career-compensation (10), automotive-efficiency (6), home-energy (6), technology-connectivity (6), home-selling (5), delivery-and-returns (4), purchase-financing (4), auto-buying-financing (3), home-backup (3), household-cost-decisions (2), and four singletons (automotive-maintenance, home-connectivity, home-ev-charging, travel-protection). These are membership counts, not a partition of all guides.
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

## First post-QA batch — Guides #66–68 (merged)

- #66 `/guides/usps-no-access-to-delivery-location`: status-specific next-step checker, including next-business-day retry and the separate >24-hour service-request threshold.
- #67 `/guides/sign-on-bonus-repayment-calculator`: agreement-specific gross repayment and timing model, with tax timing separate.
- #68 `/es/guides/cuanto-aumento-sueldo-cambiar-trabajo`: Spanish salary comparison and break-even calculator; reciprocal language links and hreflang preserve the English guide's substantive revision date.

PR #6 added the 390 px initial-state horizontal-overflow assertion and failure diagnostics to every structural test. It corrected the Spanish section-copy tooltip, long shared H1 wrapping, and two legacy calculator input/grid constraints. Local QA passed 68/68 structural and 67/67 functional, 137 browser tests, 68 optional screenshot tests skipped, 68.6 seconds; targeted screenshots generated. Two non-blocking visual issues were deferred: long-word heading typography and a sticky navigation overlay in populated screenshots. The batch #69–71 patch reduces the mobile shared H1 to `text-4xl` while preserving larger breakpoint sizes and targets the actual sticky top-level `nav` in screenshot-only CSS. Verify these visually; the changes have not been browser-tested in the authoring environment.

## Current development batch — Guides #69–71 (candidate)

Revalidated the prior seven-item research backlog against the December 2 GSC export, the 68-entry registry, current search results and primary documentation. The existing photo-date guide received 250 impressions/1 click, changing-jobs 503/3, and single-monitor USB-C 18/0 in that export. These are small samples, not keyword volumes. No new post-PR #6 analytics export was supplied; do not infer performance of #66–68 yet.

| Guide | Canonical path | Scope |
|---|---|---|
| #69 | `/guides/google-takeout-json-files-not-matching-photos` | Read-only local candidate audit of extracted media and JSON from selected folders/files; observed legacy, supplemental and duplicate-index naming; title-only and cross-selection candidates; explicit ambiguity, conflicts, skipped JSON, and unmatched media; local JSON report. No repair, hashing, ZIP extraction or proven identity. |
| #70 | `/guides/leave-job-before-rsus-vest` | Gross incremental public-company time-based RSU exit-date comparison: additional vested units, assumed price, calendar-day wait, signed recurring cash difference, path-specific one-time compensation, break-even and price scenarios. No live quotes, tax, liquidity, options or investment recommendation. |
| #71 | `/guides/usb-c-dock-only-one-monitor` | Dual-display diagnostic: individual isolation, actual MST/native Thunderbolt/USB4/DisplayLink/splitter paths, native host limits, verified output pair, OS extend settings, approved drivers and bandwidth clues. No automatic hardware detection or guarantee. |

Each new tool has independent model-level tests and one exact `functional <slug>` browser test, including populated screenshots and mobile populated-state width checks. The Takeout browser scenario uses synthetic file contents, actual temporary folder selection, download verification and a limited network-observation check. The RSU model tests signed compensation, equality, zero units, sensitivity and invalid ranges. Dock model tests targeted branches and 13,122 combinations for total output/first-display routing. Authoring has Node 22, globally installed TypeScript, no installed project dependencies and no npm registry DNS access. Registry, source anchors, standalone model tests, syntax and model TypeScript checks pass; full lint, Next build, Playwright, visual/editorial approval and release gate must run on the owner's machine using Node 24. Targets: 71/71 structural and 70/70 functional; 143 required browser tests, 71 optional screenshot tests skipped, assuming every check passes.

Remaining backlog: relocation repayment (avoid immediate overlap with sign-on), homeowners insurance claim-versus-pay (policy/state sensitivity; never forecast premiums), USPS Awaiting Delivery Scan (wait for performance evidence from #66), and cross-ZIP sidecar pairing (folded into #69 as cross-selection candidates, no standalone ZIP-reading tool yet). Review research sources in `CONTENT_STRATEGY.md`. No QA-5 or separate infrastructure release is planned. Next: finish local source/visual and release QA for #69–71, then PR, deploy, verify and IndexNow only the three new canonical URLs.

## Future chat handoffs

Use a clean, synchronized checkout and `git archive --format=zip --output=NM-handoff.zip HEAD` (choose an output location outside the repository if practical). Include current QA output and relevant analytics exports separately when useful. Do not include `.env.local`, credentials, `node_modules`, `.next`, generated QA reports or Git internals in the source archive. Update this handoff at meaningful milestones; avoid duplicating fixed counts throughout the other docs.
