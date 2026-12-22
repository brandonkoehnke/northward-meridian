# DEV-2 — Change-aware QA and bulk publication

**December 22, 2026 update:** DEV-2 is merged and was used for CONTENT-9. Production `747e75a` contains 272/271; final corrected full QA 854 required passes/272 optional skips; 286 sitemap URLs, 123 verified/IndexNow-accepted routes. Original 152-guide qualification expectations below are historical. See `CONTENT9_CHECKPOINT_H.md` and `QA_SETUP.md`; full QA/CI still required. Earlier dated candidate text below is retained as historical evidence.

Status: implementation candidate, owner-local acceptance pending (2026-12-18).
Recovery tree: `a821f75481bedc1fed73231f6905e2bb7b3abf87` (728 entries, final Wave 3 commit tree). Owner confirmed the live 166-URL sitemap, five HTTP 200/canonical/sitemap matches and five accepted IndexNow submissions. Actual merge SHA, deployed calculation smoke and real GA ingestion were not supplied. No indexing guarantee.

## Scope and operating model

DEV-2 is development tooling, not a new site feature. No guide runtime, package dependency/lockfile, worker default or GitHub Actions workflow changes. Keep eight local and two CI workers. `npm run qa` remains mandatory before every production PR and in existing CI. The complete rendered title/description uniqueness test stays in the release suite; a new inexpensive declared-metadata and exact sitemap parity test is also required. Expected current ordinary inventory is 572 required passes and 152 optional screenshots (actual collection/run pending).

CONTENT-9 may aim for 100+ genuinely useful additions in a single branch and one integrated production PR. Use local 10–20-guide checkpoints (or smaller for complex tools), each with source/editorial and selected functional/visual checks. Commit each accepted batch locally. Do not wait until the hundredth guide to detect a repeated implementation error. The count is a planning target, not a publishing quota; review competing pages, duplicate intent, source quality, mathematical usefulness and topical distribution before creating guides. Active distribution may run concurrently, with owner approval for external posting. Retain January 10, 2027 review and acquisition-oriented 40/20/30/10 planning allocation after MVP readiness.

## Incremental development commands

From the Git root, stage all intended additions/edits and ensure no unstaged/nonignored untracked files. Record the prior production commit before creating the branch; retain it through final publication. For each batch:

```powershell
npm run qa:affected -- --plan
npm run qa:affected -- --links
```

Default comparison is HEAD to staged tree. For a clean committed batch, explicitly pass `--base <ancestor-commit>` (including `--plan` when desired). The base must be an ancestor. The plan performs actual Playwright collection and writes ignored evidence, not a build, browser execution or network request. The ordinary selected run uses the existing `qa:quick` (registry, tool anchors, all units, lint, production build), selected Chromium tests, relevant Firefox/WebKit tests and fresh desktop/mobile guide screenshots. `--links` adds external source-link reachability checks; warnings still need human review. No source requests otherwise. Examine plan scope and evidence in `qa-reports/dev2/<candidate-tree>/`. `selected-coverage.json` has `releaseQualified: false`, deliberately separate from ordinary `coverage.json`. Selected coverage means only the selected scenarios actually passed, not that every tool was retested. Do not reuse evidence for another tree. On failure correct source and rerun; no weakening assertions or bypassing errors.

Add calculator unit tests in `tests/unit/regular-<batch>.test.mjs` and browser tests in `tests/browser/regular-<batch>.spec.mjs`; use unique batch filenames and exact `functional <slug>` names, deterministic independent reference calculations, public fixed examples, and `capturePopulated` for each new interactive guide. Static guides need structure and initial screenshots, not functional calculator tests. All regular unit files are discovered automatically by `test:regular` in quick and full QA. No per-batch package script edits. Existing historical identity, ordering and workflow contracts are frozen; update the current growth2 discovery fixture additively when modifying task/curated workflows. Do not edit old fixtures to make regressions pass. New tool unit coverage check detects a new named test file referencing the route/model, not the semantic strength of its assertions; independent test review is still required.

## Selection and escalation

Only flat guide-local TS/TSX/JSON changes, additive literal registry/discovery/workflow/preset data, approved operational records, named new test/fixture files and root Markdown docs are eligible. Registry identities, existing preset payloads and prior workflow order must be preserved. Static import/re-export, literal dynamic import and worker URL references across app/lib are inspected. A cross-route consumer expands the primary guide set; a shared consumer forces full QA (e.g. I2C model imported by shared technical code). Related cluster, translation and explicit-link routes receive structural checks. Site navigation, directory, locale, discovery, library, sharing and consent tests are retained as Chromium smoke; relevant whole test files are included to avoid missing contextual cases. Exact collected file/line/column/title/project identities are reconciled before execution and against results. Unexpected skips, retries/flaky results, missing registered tests and coverage gaps block acceptance.

Unknown changes, shared modules, global styles/navigation/analytics, deletions, renamed/moved routes, dependency changes, non-additive contracts, or computed module references trigger ordinary full QA (or a blocking error if a safe snapshot/collection cannot be established). This is not a general build-system dependency graph. Do not bypass a fallback by relabeling files. Run the relevant established cross-browser matrices for shared changes as appropriate; ordinary full QA alone does not replace those. If the selected scope is large, use the ordinary full gate instead. Local selected QA cannot run under CI. The ordinary release reporter still verifies all currently registered routes/tools and all required site checks.

## Integrated release (once for the completed batch)

Run `npm run qa` after all checkpoints; review coverage, editorial sources, visual evidence, native print/cancellation where applicable, and any appropriate major-change matrices. Push one branch, wait for required CI and merge, synchronize main and verify Vercel Ready on the new commit. Do not publish pending or duplicate-intent guides to reach a numeric target. Retain a rollback point for the whole batch.

On clean synchronized main, with the original production baseline commit in `$ReleaseBase`:

```powershell
npm run release:batch -- --base $ReleaseBase --plan
npm run release:batch -- --base $ReleaseBase
# After deployment and interactive smoke confirmation, submit explicitly:
npm run release:batch -- --base $ReleaseBase --submit
```

Plan is offline; default is read-only verification. `--submit` re-verifies the full sitemap (exact inventory/revision dates), robots, static pages, directory membership and all new/revised selected guide URLs (HTTP, canonical, metadata, locale and registered anchor) before any submission. New guide descriptions must match the registry. Route-local and registry changes determine targets; `--guide <slug>` can add an explicitly reviewed material update. Shared changes require review and `--ack-shared` to submit; removed/moved public URLs require manual release handling. Submit only after confirming correct deployment and manual calculator smoke; HTTP metadata checks cannot verify client runtime or exact deployed commit. At most 100 URLs per IndexNow call, bounded page verification concurrency of four, no automatic retry after failure, partial receipt retained under `qa-reports/dev2/production/<head>.json`. Acceptance is not indexing. Do not commit private or QA report data.

## Development verification and local acceptance

Executed here: 31 DEV-2 groups, including a synthetic 120-guide batch, real Git staged/ancestor safety, missing-test and shared-module fallback, discovery contract preservation, regular unit auto-discovery, source batch validation, 205-URL mocked verification/submission and partial failure. All 1,430 FOUNDATIONS model groups, four source-audit groups, 63 TOOL-UX tests, 19 GROWTH-2 groups, six LOCALE tests, 33 GSC passes (one historical skip), CONTENT-8 suites and available historical unit suites passed; both registry validators passed. Archived Wave 3 browser inventory used for selection diagnostics only. No new dependencies. Aggregate test-guides blocked here by unavailable @noble/hashes; full installed Next/React/ESLint/Playwright/native PowerShell and installed Next documentation unavailable. Full local lint/build, actual collection and browser execution pending. Source checks are simulated or dry-run here; no real submissions performed. No claim of measured speedup.

Qualify using the supplied owner-local package runner: quick gate, synthetic retirement-route diagnostic against unchanged staged candidate, exact selected run and fresh visual evidence, actual DEV-2 diff fallback through full ordinary QA last. The synthetic diagnostic does not create fake release evidence or mutate source. Review the resulting ZIP, then append actual qualification evidence before commit. Future publication cohorts should retain release receipt and publication date; no new telemetry or outreach automation is introduced.

## Final local qualification

Status: Qualified for release.

Production parent commit:
a8b512374f0a85aeefe572db72b28e2715407116

Qualified candidate tree:
c4e97b38ba0449fd98b89e2032c7bd05b8919c51

| Verification | Result |
|---|---|
| DEV-2 development unit groups | 31/31 passed |
| Selected Chromium diagnostic | 114/114 passed |
| Selected Firefox and WebKit diagnostic | 54/54 passed |
| Initial screenshot test | 1/1 passed |
| Total selected diagnostic executions | 169 |
| Unexpected failures, skips or flaky results | Zero |
| Chromium diagnostic runtime | 28.44 seconds |
| Cross-browser diagnostic runtime | 21.43 seconds |
| Screenshot diagnostic runtime | 4.16 seconds |
| Complete affected diagnostic runtime | 58.257 seconds |
| Shared-consumer full fallback | Passed |
| Actual DEV-2 diff full fallback | Passed |
| Final full Chromium regression | 572 passed |
| Optional screenshots | 152 skipped |
| Structural coverage | 152/152 |
| Functional coverage | 151/151 |
| Full release coverage gate | Passed |
| Full Chromium runtime | 114.0 seconds |
| Full QA runtime | 164.1 seconds |
| Complete qualification runtime | 299.2 seconds |
| Evidence file integrity | 18/18 verified |
| Diagnostic screenshot review | Owner verified |

The isolated retirement diagnostic selected 169 browser
executions compared with 572 required ordinary Chromium
executions.

The diagnostic reduced browser execution count by 70.5
percent and browser qualification wall time by 48.9
percent compared with the final full Chromium run.

The affected diagnostic includes targeted Firefox and
WebKit execution and screenshot generation. It excludes
the separate quick gate and is not an end-to-end
development-time benchmark.

The I2C shared-consumer diagnostic correctly required
full qualification because lib/tool-ux-technical.ts
imports the affected route-local model.

The actual DEV-2 infrastructure diff also correctly
required full qualification.

All existing release coverage requirements remain intact.
Selected diagnostic evidence is not release qualification.

Synthetic 120-guide development and 205-URL publishing
tests passed. Actual large-batch development and live bulk
IndexNow submission remain to be exercised in CONTENT-9.

Retain eight local workers and two CI workers.

No application runtime or dependency changes were made.

Next initiative: CONTENT-9, targeting approximately 100
additional useful guides through local checkpoints and
one integrated production release.

Comprehensive production release protection remains
mandatory.
