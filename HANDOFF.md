# Northward Meridian — Chat Handoff

**Snapshot: December 8, 2026 — PR #7 merged; Guides #72–76 prepared for validation.** The current checkout, registry and fresh validation results take precedence over historical prose. This is a documentation snapshot, not a live production or search audit.

## Read first

1. `AGENTS.md` (preserve its Next.js-managed block), then `README.md`, `STYLE_GUIDE.md`, `CONTENT_STRATEGY.md` and `QA_SETUP.md`.
2. `CLAUDE.md` remains an `@AGENTS.md` pointer.
3. Inspect `lib/guides.ts`, current routes and Git status before editing. Never replace the registry with an older snapshot.

## Current project state

- QA-4 merged in PR #4, DOCS-1 in PR #5, CONTENT-1 (Guides #66–68) in PR #6 and CONTENT-2 (Guides #69–71) in PR #7. Owner supplied Git output showing clean synchronized `main` at `0072dda` with completed branches removed. IndexNow acceptance for #66–68 was confirmed; #69–71 live deployment and notification were not independently verified or reported in the available closeout.
- Most recent verified local full QA: **71 published entries (67 English, 4 Spanish), 70 interactive tools (66 English, 4 Spanish)**; 71/71 structural and 70/70 functional scenarios passed, full release gate passed in 72.7 seconds. Targeted screenshots (18 files) were generated and visually approved. The heat-pump dryer drainage guide is intentionally static.
- Candidate patch #72–76 raises the registry to **76 guides (71 English, 5 Spanish) and 75 tools (70 English, 5 Spanish)**. The prior 71-entry archive baseline was reconstructed from the owner's pre-PR #7 archive plus the exact 20-file delivered patch, consistent with the merge output; a separate fresh `0072dda` archive was not supplied. Source/registry and independent model checks passed; full browser QA, human visual review, CI, merge and deployment remain pending. Counts are not live deployment/indexing counts.
- Current candidate cluster memberships: data-storage-backup (12), career-compensation (10), automotive-efficiency (7), home-energy (7), technology-connectivity (6), home-selling (5), delivery-and-returns (5), purchase-financing (4), auto-buying-financing (3), home-backup (3), household-cost-decisions (3), and four singletons (automotive-maintenance, home-connectivity, home-ev-charging, travel-protection). These are membership counts, not a partition of all guides.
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

PR #6 added the 390 px initial-state horizontal-overflow assertion and failure diagnostics to every structural test. It corrected the Spanish section-copy tooltip, long shared H1 wrapping, and two legacy calculator input/grid constraints. Local QA passed 68/68 structural and 67/67 functional, 137 browser tests, 68 optional screenshot tests skipped, 68.6 seconds; targeted screenshots generated. Two non-blocking visual issues were deferred: long-word heading typography and a sticky navigation overlay in populated screenshots. The batch #69–71 patch reduces the mobile shared H1 to `text-4xl` while preserving larger breakpoint sizes and targets the actual sticky top-level `nav` in screenshot-only CSS. The owner ran full QA and the subsequent visual review accepted both corrections; no further shared layout changes were planned.

## Second development batch — Guides #69–71 (merged)

Revalidated the prior seven-item research backlog against the December 2 GSC export, the 68-entry registry, current search results and primary documentation. The existing photo-date guide received 250 impressions/1 click, changing-jobs 503/3, and single-monitor USB-C 18/0 in that export. These are small samples, not keyword volumes. No new post-PR #6 analytics export was supplied; do not infer performance of #66–68 yet.

| Guide | Canonical path | Scope |
|---|---|---|
| #69 | `/guides/google-takeout-json-files-not-matching-photos` | Read-only local candidate audit of extracted media and JSON from selected folders/files; observed legacy, supplemental and duplicate-index naming; title-only and cross-selection candidates; explicit ambiguity, conflicts, skipped JSON, and unmatched media; local JSON report. No repair, hashing, ZIP extraction or proven identity. |
| #70 | `/guides/leave-job-before-rsus-vest` | Gross incremental public-company time-based RSU exit-date comparison: additional vested units, assumed price, calendar-day wait, signed recurring cash difference, path-specific one-time compensation, break-even and price scenarios. No live quotes, tax, liquidity, options or investment recommendation. |
| #71 | `/guides/usb-c-dock-only-one-monitor` | Dual-display diagnostic: individual isolation, actual MST/native Thunderbolt/USB4/DisplayLink/splitter paths, native host limits, verified output pair, OS extend settings, approved drivers and bandwidth clues. No automatic hardware detection or guarantee. |

Each new tool has independent model-level tests and one exact `functional <slug>` browser test, including populated mobile checks and screenshots. Owner ran local QA; the full gate passed 71/71 structural and 70/70 functional in 72.7 seconds. Initial Chromium screenshot protocol failure resolved on retry; no code correction was needed. The automated PowerShell runner packaged 18 targeted screenshots and coverage.json. Visual review accepted the tools, smaller shared mobile H1 and navigation capture fix. The older Fidelity RSU help link returned HTTP 403 in automation and the owner's browser; the #72–76 patch removes that redundant source while preserving the accessible Fidelity and Schwab references. The owner supplied merged Git output for PR #7 (`0072dda`).

## Current development batch — Guides #72–76 (candidate)

No newer analytics export was supplied; use the December 2 GSC baseline as historical evidence only. See `CONTENT_STRATEGY.md` for source links, actual competitors and rationale. Five guides in five existing clusters constitute the next cadence experiment, not a permanent quota.

| Guide | Canonical path | Scope |
|---|---|---|
| #72 | `/es/guides/usps-paquete-casillero-sin-llave` | Spanish localization of the highest-click English guide with a distinct bilingual access message, timing guidance and reciprocal hreflang; no personal inputs or actual tracking. |
| #73 | `/guides/home-insurance-claim-or-pay-out-of-pocket` | Small known single-property-loss scenario: entered eligible allowance, deductible, hypothetical incremental annual cost, net and break-even. No coverage determination, premium forecast, legal advice or suggestion to delay notice. |
| #74 | `/guides/file-too-large-for-fat32` | Exact 4,294,967,295-byte per-file bound plus raw free-byte comparison; local file-size metadata or manual byte counts. No formatting, splitting, automatic destination detection or file-content validation. |
| #75 | `/guides/highway-speed-fuel-cost-time-savings` | Two safe permitted speeds and user-entered US MPG on the affected steady-speed segment; common other time, signed fuel cost, theoretical minutes and cost per hour saved. No prediction, route data or recommendation to speed. |
| #76 | `/guides/heat-pump-auxiliary-heat-cost` | Two exclusive electric-strip power stages, actual runtime, marginal rate and hypothetical equal-heat COP comparison. No prediction of available compressor capacity or guidance to alter equipment settings. |

New files include five isolated model modules, five tool components, five pages, a unit suite and browser spec. Existing English parcel-locker guide has a reciprocal Spanish link and hreflang; its editorial date is unchanged. The only RSU change is removal of the inaccessible legacy Fidelity source. Spanish sitemap landing date is updated to December 8; the English tools landing already has that date. No shared architecture, dependencies or test gate changes. Each tool has one independent browser scenario, a populated 390 px overflow check and screenshot hook. Browser tests cover actual small selected file sizes, exact large-file boundary via manual bytes, clipboard success/failure and reciprocal language metadata. Local authoring environment does not have project dependencies; run the full release gate on the owner's Node 24 machine. Target: 76/76 structural, 75/75 functional, 153 required browser passes and 76 intentionally skipped optional screenshots. The external QA runner targets five new pages/tools plus the two touched existing pages (24 PNGs total), checks source links and packages coverage last. No automatic commit, push, merge or IndexNow.

Remaining backlog: relocation repayment and USPS Awaiting Delivery Scan stay deferred until fresh evidence; Takeout cross-ZIP pairing remains partly addressed by #69, no standalone ZIP pairing without evidence. Review fresh search and engagement reports before selecting the next group. No QA-5 or separate infrastructure release is planned.

## Future chat handoffs

Use a clean, synchronized checkout and `git archive --format=zip --output=NM-handoff.zip HEAD` (choose an output location outside the repository if practical). Include current QA output and relevant analytics exports separately when useful. Do not include `.env.local`, credentials, `node_modules`, `.next`, generated QA reports or Git internals in the source archive. Update this handoff at meaningful milestones; avoid duplicating fixed counts throughout the other docs.
