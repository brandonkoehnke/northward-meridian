# GROWTH-2 validation — core and finalization evidence

## Final owner-local qualification — December 11, 2026

**Locally qualified; hosted CI, deployment and analytics activation remain pending.** This dated record supersedes earlier pending local-test statements below, which are retained as historical development evidence.

- Inventory: 141 guides (131 EN, 10 ES), 140 tools (130 EN, 10 ES), expected 147 sitemap URLs. No new routes or runtime dependencies.
- Final `npm run qa`: 314 required Chromium passes, 141 optional screenshot skips, 141/141 structural and 140/140 dedicated functional coverage; release gate passed, 265.8 seconds. The consent notice introduced a second accessible status region; three directory assertions were scoped to the inventory status without weakening their exact counts. No application change was needed for that correction.
- Final focused Firefox/WebKit reports: CONTENT-8 34 passes (48.066 s), GROWTH-2 16 passes (27.187 s), both zero unexpected, flaky or skipped tests. Combined browser executions: 364 required passes. Coverage is scenario-based, not exhaustive.
- Owner-local units, lint and production build passed; GROWTH-2 19 groups, CONTENT-8 48 groups. Dependency audit previously reported zero vulnerabilities. Maintenance ledger: 141 unreviewed, risk tiers 8/54/66/13.
- Aggregate gzip assets 935,901 → 977,351 bytes (+41,450); homepage 154,913 → 157,613 (+2,700). All five representative route budgets passed; CSV/EXIF on-demand worker weights unchanged. Measurements include prefetch and are not latency or wire-byte measurements.
- Source-link checks: 15 guides, 37 successful URL checks including repeated sources, zero warnings or confirmed broken links. Reachability is not factual review. All 22 focused screenshots reviewed at contact-sheet scale; no apparent blocker, not exhaustive accessibility certification.
- Controlled real Google tag probe: 13/13 checks passed after supplying both local build variables. No tag before acceptance, after decline or after withdrawal in tested scenarios; unsupported query blocked. Observed attempted page_view, tool_start and tool_result with public route/tool metadata; synthetic filename/content/hash/fragment canaries absent. Advertising non-personalization indicator observed. Google loader GET allowed; collector, diagnostic and fallback requests intercepted and blocked. No actual ingestion, tool_export real-tag exercise or exhaustive third-party privacy certification.
- Remaining: verify staged integrity and protected fixture bytes, hosted CI, production inventory and consent behavior. Keep analytics activation flag unset until owner confirms outstanding administrative settings and remaining real-tag checks in measurement runbook; actual ingestion requires a separate approved production verification. No deployment or indexing action claimed. No further feature development in this release.

## December 11 owner-local core evidence (before consent amendment)

- Original guarded installer verified all 517 baseline blobs and 61 payload files; dependencies installed, npm audit zero reported vulnerabilities, all existing units and 17 GROWTH-2 groups passed. Lint initially failed on conventional gtag arguments and unused import; corrected locally with one-line justified exception and import removal. Lint/build passed (Next 16.4.6). All 34 CONTENT-8 and 12 GROWTH-2 focused Firefox/WebKit tests passed before final navigation corrections; final repeat not confirmed.
- First full Chromium 306/312, 136/140 functional: four `/es?_rsc` prefetch requests violated network isolation; two selectOption synthetic events missed trusted-event analytics. Corrected Spanish and homepage shortcut prefetch, replaced test actions with actual keyboard input while retaining all assertions. Six targeted reruns passed. Final core full gate: 312/312 required Chromium tests, 141 optional skips, 141/141 structural and 140/140 functional. Coverage is not exhaustive.
- Matched route weights (baseline → corrected core gzip bytes): homepage 154,913 → 155,900 (+987, +0.64%); `/tools` 202,895 → 207,000 (+4,105); photo-date 159,520 → 160,616 (+1,096); CSV and EXIF each 181,920 → 185,878 (+3,958). Initial erroneous homepage 211,028 bytes corrected. All five budgets passed (`reviewRequired: false`), action-worker weights unchanged. Aggregate bundle comparison remains outstanding. These are requested compressed static asset weights, not latency/CWV or wire bytes.
- Maintenance report: 141 unreviewed, critical/high/moderate/evergreen 8/54/66/13. Owner supplied 16 focused screenshot captures (eight states, desktop/mobile); contact-sheet review found no obvious blocker, not full projected 76-image review or exhaustive accessibility. Source-link warning disposition and final aggregate review pending.
- Owner reviewed GA settings and configured five dimensions plus two key events. Published Tag Manager version, Enhanced measurement, granular settings and real network/delivery not yet confirmed. The consent amendment adds a further privacy gate, not a claim of regulatory compliance.

## Finalization amendment development evidence

The corrected archive contains all 543 expected paths. Compared with original GROWTH-2 reconstruction: 83 text-only CRLF/LF changes, precisely five intended corrections; all protected fixture bytes unchanged. Incremental payload preserves every other file. 19 GROWTH-2 unit/contract groups and coverage-gate negative tests passed locally with Node 22. Strict pure analytics-module typecheck passed. All old tests retained; two new required browser scenarios bring expected Chromium 314, GROWTH-2 Firefox/WebKit 16, total focused 50. New tests and real-tag probe not executed in browser here. No Next/React full build, lint, npm install, PowerShell execution, external source-link, actual network or screenshot claims for amendment. Node 24 and locked dependencies unavailable here. Fresh local QA and owner verification required. See `GROWTH2_FINALIZATION.md`; do not reuse the old checksum-locked installer on the modified candidate.

---

## Historical December 9 core development record


**Candidate is not locally/production release-cleared.** This records execution in the development container, not the owner's later Windows/CI results. Baseline source identity: archive comment `41a194cef2c0245028ffea71ab8b946948c2c65f` and independent authoritative 517-entry tree. Archive has no `.git` object store; reconstructed Git objects and modes were compared to the owner tree, not claimed to be original commits. All 517 reconcile; 499 raw archive blob differences attributable to line-ending normalization, zero unexplained. Packaging validation evidence outside payload records reconstruction and tampering checks; installer pins the exact real HEAD and tree/index, normalized worktree and raw payload SHA256. Existing `.gitattributes` remains unchanged.

## Executed checks

| Check | Result |
|---|---|
| Registry and source tool validators | Passed; 141 guides, 140 tools. Existing singleton cluster notices are advisory; inspect them when editing those clusters. |
| New GROWTH-2 unit/contract suite | 17 groups passed, including strict public context, fixed event payloads, fake provider/opt-out, eight pilot identities, task filters, curated links, EXIF generation/redaction, maintenance and directory negative cases |
| Existing GROWTH-1 schema and production-core unit checks | Passed, updated for exact marked memberships |
| Coverage unit checks | Passed; missing, skipped, duplicated and failed required site scenarios rejected |
| Existing CONTENT-8 unit/worker suites | 48 groups passed, 3,000 seeded properties retained |
| Other unit files | All accessible unit files except `batch1.mjs` passed; 16/17 total unit files passed. `batch1.mjs` blocked by missing `@noble/hashes`, not recorded as pass. |
| Strict TypeScript on new/changed pure modules | Passed using available global TypeScript 5.8.3 |
| TypeScript/TSX/MJS source parse | 489 source files, zero syntax diagnostics (not a Next/React type check or lint) |
| Synthetic EXIF oracle | Independent Pillow generated/read back fictional metadata; production parser and redacted report unit checks passed; no runtime Python dependency |
| Maintenance as-of report | 141 records, all unreviewed; risk 8/54/66/13 |
| Route-asset comparison logic | Synthetic threshold input passed, not actual build/browser measurement |

Raw logs and evidence JSON accompany the package separately from installable source. Full application registry deep-equality and package checks are recorded in delivery verification. Existing singleton clusters and historical external-link warnings are not new factual findings. No user records are used in tests.

## Pending mandatory local and owner checks

- Container has Node 22.16 rather than required Node 24, no locked dependencies, npm registry DNS resolution failed, no PowerShell. Repository Next.js installed docs were consequently unavailable; AGENTS.md retained; review installed docs and actual lint/type/build in qualification.
- A standalone intercepted Chromium transport attempt was blocked at navigation with `ERR_BLOCKED_BY_ADMINISTRATOR` before any requests; no browser transport pass. Full Chromium 312 expected required passes (141 optional screenshot skips), CONTENT-8 focused 34 and GROWTH-2 focused 12, real browser file chooser/worker/clipboard/download/locale/layout behavior and visual screenshots remain unexecuted. The required release gate now also demands all 17 named G2 scenarios; actual discovery must confirm expected counts.
- Fresh `npm ci`, advisory audit, full React/Next type-check, lint, production build, actual bundle and representative route weights, external-link checks, actual PowerShell execution/rollback remain unverified. No assertion of performance gain or zero vulnerabilities for this candidate. Source-link script flags confirmed 404/410 and warns on other errors; warnings require human disposition.
- Actual GA admin settings and third-party automatic collection are unknown. Local mock transport validates only application behavior. No real network privacy clearance until owner-approved synthetic full-request checks and stream coordination; tag is deliberately off by default. See measurement runbook. Owner must decide activation timing before deploying to avoid unplanned GA gap. No actual GA settings changed.
- Human visual/editorial review at full resolution, keyboard/accessibility check, CI and production deployment verification pending; no exhaustive source fact-check, input-space or accessibility certification. All maintenance records intentionally unreviewed. Inaccessible AUDIT-1 workbook and detailed GA4 reports waived; no invented scores or independent-user counts.

## Expected local outputs (not achieved here)

- `qa-reports/growth2-install/` transcripts, baseline/candidate bundle JSON, five-route measurement and comparison, maintenance JSON, source link output. Review >50 KiB aggregate gzip / >20 KiB route initial gzip increase and any missing baseline.
- `qa-reports/content8-cross-browser/results.json`: 34 clean passes; `qa-reports/growth2-cross-browser/results.json`: 12 clean passes, no flaky/skip/failure.
- 60 selected guide screenshots, 16 focused desktop/mobile images; inspect exact populated states, no generic screenshot-as-pass assumption.
- Last output `npm run qa`: release coverage gate passed, 141/141 structural and 140/140 dedicated functional scenarios, 24 named site checks and 312 expected required invocations. Final coverage JSON must represent this full run.
- Staged whitespace and fixture-byte checks; hosted CI, owner approval and `npm run verify:production -- --all` after deployment. No external operation performed by development or installer.

No application guide pages, registered metadata, tool engines or dependencies are added/removed. No new guide indexing action is required. Release scope is frozen except for verified defects discovered during qualification.
