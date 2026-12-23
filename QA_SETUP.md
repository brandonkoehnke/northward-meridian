# Northward Meridian — Automated QA

## Current release status — December 23, 2026

FOUNDATIONS-2 A–F accepted and committed at `c332a0189e7f414717a86d0c90746219dd719c84` (tree `7106715bd40ac728bab98ebc90786e1f188ff454`). Candidate: 322 guides / 321 tools (300/299 EN, 22/22 ES), expected 336 sitemap URLs. Owner combined E+F QA: 959 browser passes, 322 intentional skips, 322/322 structural and 321/321 functional coverage; F focused 33/33; manual acceptance YES. All 50 additions implemented, 1,106 new model tests. G registers five cohorts with unknown release dates pending verified deployment. Production remains 272/271 until verified. Run final full `npm run qa` before PR per AGENTS, hosted checks, then verify production and record actual UTC release date before collecting baseline or submitting approved URLs. DISTRIBUTION-1 is next; January 10 review unchanged.

Earlier dated status sections below are historical where superseded.

## Current qualification - FOUNDATIONS-2F (December 22, 2026)

E owner reported successful focused qualification and authorized F; no full ordinary QA between E and F, by owner scheduling decision. F candidate 322/321, 191 new model tests and 1,952 regular tests in reconstruction. After installing F, run the full combined ordinary gate with `npm run qa:affected -- --base 83880c0677e6a994313ec0a67f81871c76e7b59d --links` (D base includes committed E and staged F), then `npx playwright test --config=playwright.foundations2.config.mjs regular-foundations2-f.spec.mjs --workers=4 --retries=0` against that fresh build, with `NM_POPULATED_SCREENSHOTS=1` and cleanup. Expected 959 full browser passes/322 intentional skips, 322/321 structural/functional coverage and 33 F-focused cases; actual owner results govern. Review source warnings manually, native print, populated screenshots and editorial accuracy. E focused matrix was already owner accepted; repeat it if an application change affects E behavior. This does not replace the mandatory G gate on the final integrated release candidate. Rebuild after application changes before focused tests serving `npm run start`. See `FOUNDATIONS2_CHECKPOINT_F.md`.

## Historical qualification — GSC-2F (December 22, 2026)

CONTENT-9 production release complete at `747e75a`; post-overflow-correction owner-local full QA 854 required Chromium passes / 272 optional skips, full 272/271 coverage; required hosted checks and targeted Firefox/WebKit correction regression passed. GSC-2E owner-local accepted: 84 applicable tests, one expected non-Windows DPAPI skip, Chromium/Firefox/WebKit synthetic file-navigation at 320/390/768/1440 px; actual dashboard and eight preserved raw files reconciled. F adds print regression and offline review CLI. Run `npm run test:gsc` (expected 85 applicable Windows passes, one expected skip), `npm run qa:gsc:dashboard` (all three engines, print-media geometry/labels/context and Chromium PDF generation), `npm run gsc:review -- --run ID` offline against saved data, owner visual print acceptance, and full `npm run qa` with analytics off before PR. Retain existing 854/272 application-browser expectation, verify actual collection and coverage; no weakened gate or production application changes. See `GSC2_CHECKPOINT_F.md` for pending gates and evidence. Historical QA sections below do not establish current qualification.

## Historical CONTENT-9H qualification (December 21, 2026)

Qualified application tree `b89ccf04f5ba9443c98e4dc7e98339b454f4d1e3` against original production `18626ab`: DEV-2 full fallback, ordinary gate 241.2 s (browser 171.8 s), 854 Chromium required passes / 272 optional skips, full 272/271 coverage. Separate Firefox/WebKit matrix 1,708 passed / 544 skipped, zero unexpected/flaky, 334.1 s. Preserve local evidence outside Git, analytics off, CI unchanged. Source sweep 124 URLs: 99 OK, 18 HTTP 403, 5 HTTP 429, 2 HTTP 503; provisional exceptions recorded in H. Owner acceptance of remaining manual items is not independently verified execution. H4 changes documentation only; no additional local full browser rerun required for unchanged application, but required CI on the release branch remains mandatory. Production verification is separate. See `CONTENT9_CHECKPOINT_H.md`.

## Historical DEV-2 workflow (December 18, 2026)

Wave 3 owner qualified 571 required Chromium tests / 152 optional screenshots. DEV-2 adds one required inexpensive sitemap/declared-metadata test; expected ordinary gate 572 passes / 152 optional skips, 152/152 structure and 151/151 function. Actual owner-local collection/run pending. Full rendered metadata check, full unit regression, 8 local/2 CI workers and GitHub Actions gate retained. `npm run qa:affected -- --plan` inspects staged changes and actual collection; `npm run qa:affected -- --links` executes quick checks and selected browser/visual checks. Unknown/shared changes use ordinary full QA or block; run relevant separate matrices for shared changes. Selected evidence is separate and never full release acceptance. Use new unique `regular-<batch>.test.mjs` and `regular-<batch>.spec.mjs` files; see `DEV2_IMPLEMENTATION.md`. For 100+ guide branches use local checkpoints and full `npm run qa` once before the production PR. Bulk verification/submission via `release:batch` only on synchronized main after deployment; no auto-submit. Earlier QA statuses below are historical.

## Historical FOUNDATIONS-1 B1 qualification (December 17, 2026)

Qualified parent A: `96c4618`, owner full QA 408 passes / 141 optional skips, 141/141 structural and 140/140 functional. B1 candidate adds two products; its expected final gate is 431 passes / 143 optional skips, 143/143 structural and 142/142 functional. The new focused suite has 21 authored tests (two exact functional titles), three-engine expected total 63. These are source-registration expectations, not executed Playwright results. `FOUNDATIONS1_CHECKPOINT_B1.md` separates the executed pure-model/regression evidence from pending application/browser/native PowerShell qualification.

Use `Qualify-B1.ps1` from the development package for guarded local execution and evidence packaging. It checks the candidate tree, keeps analytics disabled, executes sources and build checks, confirms actual test collection, runs three engines without retries, captures 12 populated + four initial images, and runs full QA last. Stop existing servers on port 3100. Keep current installed dependency versions. Do not commit private data, raw request captures or `qa-reports/`.

Equivalent sequence (stop on the first nonzero exit; the packaged runner enforces this):

```powershell
npm run check-guide-links -- --guide savings-goal-calculator
npm run check-guide-links -- --guide loan-amortization-extra-payment-calculator
npm run qa:quick
npx playwright test tests/browser/foundations1-b1.spec.mjs --list
npx playwright test --config=playwright.foundations1.config.mjs --max-failures=3 --retries=0
$env:NM_POPULATED_SCREENSHOTS = '1'
npx playwright test tests/browser/foundations1-b1.spec.mjs --max-failures=1 --retries=0
Remove-Item Env:NM_POPULATED_SCREENSHOTS
$env:NM_SCREENSHOTS = '1'
$env:NM_SCREENSHOT_SLUGS = 'savings-goal-calculator,loan-amortization-extra-payment-calculator'
npx playwright test tests/browser/screenshots.spec.mjs --grep '^screenshots (savings-goal-calculator|loan-amortization-extra-payment-calculator)$' --retries=0
Remove-Item Env:NM_SCREENSHOTS
Remove-Item Env:NM_SCREENSHOT_SLUGS
npm run qa
```

Actual browser tests cover each solve mode, invalid/infeasible conditions, timing, duplicate one-offs, loan cash allocation/caps, calendar/balance checks, scenario/pagination behavior, downloaded CSV content, copied summaries, print CSS/cleanup (mocked print only), all public presets/history/unsafe queries, directory/favorites/no-JS inventory, storage rejection, private canaries and 320/390/1440 keyboard/layout checks. Ordinary QA disables GA; simulated transport tests are not actual provider payload verification. Manually inspect native printing/cancellation for both planners, full-size visual/editorial evidence and all source warnings. No certification or exhaustive input coverage is inferred.

B1's source-audit regeneration and corrected idle-preset assertion repair a reproduced A-baseline stale expectation. The GROWTH-2 contract extends task/curated membership while retaining old entries; H1 keeps exact 38-route cohort coverage and validates current directory/sitemap membership. Do not revert these intentional growth updates or skip failures. Run the complete relevant legacy + new three-engine matrix, native prints, consent/privacy/performance and CI/production checks at Wave 1 closeout. See A for the overall wave gates.

## Historical TOOL-UX-1 qualification (December 17, 2026)

Owner-local December 17, 2026 qualification: 408 required Chromium passes, 141 optional skips, 141/141 structural and 140/140 functional; separate matrix 513/513 (171 each Chromium, Firefox, WebKit), no flaky/skipped/unexpected results. 38 selected routes; 141 guides and 140 registered tools unchanged. Native EN/ES raise printing owner-confirmed. Controlled real tag 18/18 checks, all eight collector attempts blocked; no ingestion tested. Twelve-route compressed asset comparison accepted (maximum +10.32 KiB, shared +2.37 KiB); repeated synthetic file timings no material regression observed. No new dependencies.

The separate `playwright.toolux1-h1.config.mjs` includes existing TOOL-UX/CONTENT-8/GROWTH-2/LOCALE suites and 41 H1-only tests. Current H1 fixture counts are a dated release inventory, not an evergreen upper bound. When adding guides, intentionally update fixed inventory assertions where applicable or separate the historical cohort check from dynamic registry checks; never reduce coverage or skip an unrelated regression. For new products, run the relevant cross-browser cases early, then full `npm run qa` before PR and after selected ordinary runs. H1 writes separate reports under `qa-reports/toolux1-h1`, so it does not overwrite ordinary `coverage.json`.

```powershell
npm run test:toolux
npm run build
npx playwright test --config=playwright.toolux1-h1.config.mjs --project=h1-webkit --grep "mobile result|keyboard|narrow.screen" --workers=2 --repeat-each=5 --retries=0
npx playwright test --config=playwright.toolux1-h1.config.mjs --retries=0 --max-failures=3
npm run qa
```

The grep is an illustrative prior keyboard stress subset, not a substitute for the relevant feature tests or full matrix. Build before testing a modified application; script/test-only changes need no rebuild if the build is current. Keep analytics disabled in normal QA. Stop manually started local servers before Playwright (port 3100). Use `NM_H1_VISUAL=1` only to capture all selected initial/expanded screenshots; remove env afterward. Archive report and screenshots from the same run; review at full resolution (a contact sheet is a triage aid). Check 320/390/1440, invalid/error/warning state, visible focus, labels, text alternatives, contrast and native print where applicable. No WCAG certification inferred.

Hydration regression: `.focus()` lacks enabled actionability checks. Assert `toBeEnabled`, call `.focus()`, assert `toBeFocused`, then send keys; for native disclosure/scroll regions assert visible and focused. Verify actual resulting focus/state, not just the input DOM value. Preset test must wait for explicit arrival feedback before history mutation. Retain retry-free concurrency stress evidence for intermittent defects; capture traces before rerunning. Never use arbitrary sleeps or silently relax expected math. See `TOOLUX1_CHECKPOINT_H1.md` for actual chronology and `TOOLUX1_CHECKPOINT_H2.md` for disposition.

Use `scripts/measure-toolux1-assets.mjs` under same runtime/browser/lockfile and analytics-off build; record the staged Git tree as well as HEAD if uncommitted. Investigate >20 KiB initial gzip increase per representative route; compare medians/ranges when timings vary. No Core Web Vitals claim. Real-tag replay `scripts/probe-toolux1-real-tag.mjs --allow-google-script` is opt-in with real loader GET, blocked collectors, separate from normal QA; it does not test ingestion. Never commit raw request captures, private files, credentials or `.env*`. Production verification uses `npm run verify:production -- --all` after merge/deployment; inspect consent and metadata separately.

## Historical GROWTH-2 finalization

Pre-amendment owner full Chromium 312/312 and full structural/functional coverage passed; final amendment requires fresh `npm run qa:quick`, GROWTH-2 focused 16 and CONTENT-8 focused 34 invocations, consent UI visual review, route/bundle comparison and full `npm run qa` last (314 expected required passes, 141 optional screenshot skips, 141/141 structural, 140/140 functional and 26 named site checks). The two added cross-browser scenarios test persistent bilingual preference controls, cross-tab preference updates, declined-tool usability, and synthetic canonical transport gating/withdrawal. Actual application UI is exercised on local analytics-disabled deployment; the canonical transport harness uses the real TS modules with a stub provider. Neither certifies real GA behavior or legal compliance. Owner real-tag probe in `GROWTH2_MEASUREMENT.md` is separate, requires explicit approval, and blocks collector requests. No actual GA code in routine QA. Do not enable production analytics before clearance. Targeted visual command includes new notice in both locales and preferences (22 focused images expected; reconcile actual output); review focused screenshots at full resolution and keyboard/mobile. Reuse previous evidence only as historical and record fresh final results. See `GROWTH2_FINALIZATION.md` for amended installation steps.

## Historical GROWTH-2 core qualification

Baseline CONTENT-8 141/140, 295 Chromium required tests, 34 focused Firefox/WebKit, 48 engine groups. Candidate adds 17 named required Chromium checks and six new focused scenarios × two browser engines (312 expected Chromium passes, 46 focused invocations in two suites). All previous structural/functional regression remains mandatory. New `npm run test:growth2` validates analytics contracts, maintenance and directory negative fixtures. New `npm run qa:growth2:browsers` and `npm run qa:growth2:visual`; keep `npm run qa:content8:browsers`. Run 15 selected guide standard/populated screenshots and 16 focused images. Runner uses Node 24, npm ci, local browsers, no actual GA tag. Compare aggregate and route asset weights with `scripts/measure-route-assets.mjs`; review budget deltas, source link warnings and full-resolution mobile captures. `npm run qa` must be last. See `GROWTH2_INSTALLATION.md` for commands and `GROWTH2_VALIDATION.md` for executed vs pending evidence. GA stream/admin and actual collector traffic clearance is separate, see `GROWTH2_MEASUREMENT.md`. Production verifier now checks exact marked links and locale counts rather than count-only membership. No new public URLs. Keep protected fixture raw Git bytes, no ignored or secret artifacts in commits.

Historical CONTENT-8 instructions (December 9, 2026) retain the full Chromium release gate and merged CONTENT-4 CI optimization; current counts and guidance are above. For the dated inventory and project status, see `HANDOFF.md`; use the registry and fresh QA reports for current counts.

## Setup on a fresh checkout

Use Node 24 and the committed lockfile. QA is already installed in the repository; do not repeat the historical QA-1 migration or delete source files.

```powershell
npm ci
npx playwright install chromium
npm run qa
```

The CONTENT-4 Linux CI candidate pins `ubuntu-24.04`, installs only Chromium headless shell, and runs a browser launch/render/screenshot smoke check. If that fails, it installs official Playwright system dependencies and requires the smoke check to pass. Local installation remains unchanged. The runner disables the GA measurement ID for its local build; `.env.local` is not required for QA. Keep credentials and generated reports out of Git. The existing `.gitignore` covers `qa-reports/`, `qa-batch*/`, Playwright outputs and environment files. Test fixtures are generated on demand. Do not commit generated screenshots or reports by default.

## Commands

| Command | Purpose |
|---|---|
| `npm run qa` | Mandatory full release gate: guide registry, source anchors, unit tests, lint, production build and Chromium browser tests. Optional page screenshots skipped. |
| `npm run qa:quick` | Same non-browser checks; not a release gate. Does not refresh browser coverage. |
| `npm run qa:browser -- --grep "functional <slug>$"` | Targeted browser debugging against an existing production build; not a release gate. |
| `npm run qa:screenshots -- <slug>` | Validate/build and capture full guide pages at desktop/mobile widths. |
| `npm run qa:populated -- <slug>` | Validate/build and capture verified populated tool states at desktop/mobile widths. |
| `npm run qa:links` | Separate external-source audit across guides; remote sites may rate-limit. |
| `npm run check-guide-links -- --guide <slug>` | Targeted source-link audit for a new or revised guide. |
| `npx playwright show-report qa-reports/html` | Open the last browser HTML report. |

Use actual slugs in commands. The QA runner starts the local production server through Playwright on port 3100; avoid another server on that port. Run full QA after targeted browser/screenshot work so the latest report is the release report. External link checks and editorial/visual review remain separate.

## Release history and verified baseline

| Release | Dedicated functional tools | Main contribution |
|---|---:|---|
| QA-1 | 5/64 | Registry-driven tools, Playwright, structural checks, screenshots and CI |
| QA-2 | 8/64 | Archive, folder backup and photo metadata regression tests and privacy checks |
| QA-3 | 33/64 | 25 additional tools, machine-readable coverage and populated screenshots |
| QA-4 | 64/64 | Remaining 31 tools, coverage accounting tests and mandatory release gate |
| CONTENT-1 (PR #6) | 67/67 | Three guides, permanent 390 px initial-state mobile overflow regression and four layout corrections |
| CONTENT-2 (PR #7) | 70/70 | Three guides, mobile H1 typography and populated capture refinements; automated targeted QA bundle |
| CONTENT-3 (PR #8) | 75/75 | Five-guide batch; full local and hosted QA passed |
| CONTENT-4 (PR #9) | 80/80 | Five guides; local and hosted full QA passed, optimized browser installation |
| CONTENT-5 (PR #10) | 90/90 | Ten guides; local full QA passed after handler rename; merged and synchronized |

All four PRs merged. The QA-4 local full run on December 2, 2026 passed 65/65 structural tests, 64/64 functional tool tests and two site-wide checks (131 browser tests passed; 65 optional screenshot tests skipped; zero failures). Unit tests, lint, production build and release gate passed in 100.0 seconds. QA-4 did not change production guide content or publication dates. This is a dated baseline, not a substitute for a fresh run. The static dryer drainage checklist is intentionally not registered as an interactive tool.

PR #6 local full release gate on December 8 passed 68/68 structural, 67/67 functional, 137 required browser tests, 68 optional screenshot tests skipped, and zero failures in 68.6 seconds. Owner supplied merged and synchronized `main` at `4d18120`. PR #7 local full gate passed 71/71 structural and 70/70 functional in 72.7 seconds; owner supplied merge output at `0072dda`. Initial screenshot protocol failure resolved on retry. PR #8 passed 76/76 structural, 75/75 functional, 153 required browser tests and 76 optional screenshot skips in 79.4 seconds locally; owner supplied merge output at `acc4891`. The hosted QA job succeeded in 10m 44s: Playwright installation with system dependencies took 8m 46s, actual full QA 1m 29s. PR #9 passed 81/81 structural, 80/80 functional, 163 required browser tests and 81 optional screenshot skips in 79.1 seconds locally. Owner supplied the hosted passing job timing of 2m 14s: browser shell installation 12s, readiness 5s, actual QA 1m 31s. Owner reported merge and branch deletion; merged SHA not supplied. CONTENT-5 passed 91/91 structural, 90/90 functional, 183 required browser passes and 91 optional screenshot skips in 94.2 seconds. Owner supplied the clean merged checkout at `c7c5ac4`. CONTENT-6 owner-reported full local gate passed 111/111 structural, 110/110 functional, 223 required browser tests, 111 optional screenshot skips, zero failures in 168.0 seconds (132.6 seconds browser QA). Owner reported PR #11 merged and branch deleted. CONTENT-7 targets 131/131 structural, 130/130 functional, 263 required browser passes and 131 optional screenshot skips. These are acceptance targets, not verified full-run results.

## Coverage and limits

Structural browser tests are generated for all published guides, including Spanish. They check rendered tool anchors, guide metadata, known internal routes, same-page fragments, page exceptions and initial-state document/body width at a 390 px viewport (one-pixel rounding tolerance). Overflow diagnostics report potentially relevant elements, including some intentional scroll-container descendants; do not treat every reported descendant as the cause. The English tools directory inventory/filtering and sitemap/unique metadata checks are required. Dedicated functional tests covered every registered tool at the latest merged baseline. New tools also test populated mobile width where appropriate. Unit tests cover selected calculation, file-processing and coverage-accounting logic.

Coverage is tool-level scenario coverage, not exhaustive branch, input, accessibility, browser or line coverage. File tests use synthetic fixtures (including directory/header records rather than complete extractable ZIPs or decodable photos) and temporary real folders. Selected privacy checks observe browser-context requests during tested actions; they do not prove absolute privacy or rule out same-origin exfiltration. Cancellation, clipboard, broader malformed inputs, full ZIP64 entry extras, mobile overflow, accessibility and cross-page fragment coverage are not exhaustive. Source-link availability is not factual verification. Screenshots do not establish visual quality. Add deeper tests where a defect, new feature or risk warrants them; no general QA-5 is planned.

## Mandatory release gate

The full local and GitHub Actions release command is `npm run qa` (Node 24). It validates the registry, runs unit tests, lint, build and Chromium, then requires all published structural and registered functional tests plus the two site-wide checks to pass. Skipped, missing, failed, flaky or interrupted required cases do not satisfy the gate. Optional screenshot tests are intentionally skipped in full QA. Do not override the required `qa` branch check.

The reporter separately discovers the complete suite using Playwright's list mode, records implemented, selected, passed and per-tool statuses in `qa-reports/coverage.json`, and fails if reporting fails. Partial runs overwrite the previous report but are explicitly marked as not evaluating the release gate. The runner removes stale reports before executing the browser suite and independently checks the new full-run gate. Test coverage is based on actual outcomes, not just test declarations. All dedicated tests use exact titles `functional <slug>` and structural tests use `structure <slug>`. Any additional dedicated scenarios with the same title must all pass; do not reuse titles for unrelated tests. For future guides, add independently derived expectations and update tests when legitimate functionality changes. Never simply weaken a test to make CI green.

### Visual review commands
```powershell
npm run qa:screenshots -- photo-date-checker compare-two-folders-backup-checker
npm run qa:populated -- photo-date-checker compare-two-folders-backup-checker
```
Both commands validate, build and capture desktop (1440 px) and mobile (390 px) images for the specified guide slugs. Omit the slugs to capture all applicable guides/tools. Page captures live in `qa-reports/screenshots/{desktop,mobile}/`; verified populated tool states in `qa-reports/populated/{desktop,mobile}/`. Populated captures are generated during functional tests before reset and, where applicable, before intentionally invalid input. Test data is synthetic. Screenshot commands verify the expected nonempty files exist and cannot substitute for the full QA release gate. They do not judge visual quality. Inspect images before approving production changes. The populated screenshot helper applies temporary screenshot-only CSS to the top-level sticky navigation (`body > div > nav.sticky`) and restores the original viewport. The page layout and production navigation are not changed by this helper. Verify the resulting images, particularly after changing shared styles. Set `NM_POPULATED_SCREENSHOTS=1` for an optional full-run capture; clear it when not needed.

### Optional batch QA runner

A batch-specific external PowerShell script may be supplied with a patch. It uses the existing npm commands, checks the expected registry counts and full gate, then bundles only the selected desktop/mobile pages and populated tools plus coverage.json. Review it before running from the repo root. It must not change security policy, commit, push, merge or submit IndexNow. If a downloaded script is blocked under RemoteSigned, follow organizational IT policy; after reviewing the script, unblocking that specific file may be appropriate if permitted. Alternatively run the existing npm commands manually. For #72–76 the bundle contained 24 PNGs (five new pages, two modified pages, and five populated tools). For #77–81 the bundle contained 20 PNGs (five new pages and five populated tools, desktop and mobile). For #82–91 the bundle contained 42 PNGs (ten new pages, one modified English counterpart page, and ten populated tools; desktop and mobile). For #92–111 the bundle targets 80 PNGs (20 pages and 20 populated tools, desktop and mobile). Investigate any link warning manually; retry a transient screenshot protocol failure once, but never ignore persistent failures. Run the full release gate last and preserve human visual/editorial review.

## Future guides and release workflow

Add tool metadata only in `lib/guides.ts`: `type` (`calculator`, `decision-check`, `utility`), `name`, `anchor`, optional `description`. Omit tool for static articles. No directory-specific registration is needed. Add independently expected browser cases and appropriate unit tests for new interactive tools; update affected tests for legitimate behavior changes. Use exact functional test titles and `capturePopulated(page, tool, slug)` from `tests/support/populated.mjs` after verifying the populated result. Preserve existing guide dates and unrelated registry entries.

GitHub Actions (`.github/workflows/qa.yml`) runs on pull requests targeting `main` and manual dispatch, using Node 24 and Chromium. The job is `qa`; reports are uploaded even on failure and retained for seven days. It does not deploy, merge or submit URLs. The workflow avoids duplicate push/PR runs; checkout credentials are not persisted.

### CONTENT-4 CI performance experiment (verified)

The prior job spent 81.7% of its 644 seconds in `npx playwright install --with-deps chromium`, with an apt download retry observed. The actual QA command was only 89 seconds. The candidate changes environment setup, not test selection, job name or required branch protection. All current browser tests use default headless Chromium (no channel). See https://playwright.dev/docs/browsers#chromium-headless-shell and https://playwright.dev/docs/ci. PR #9 measured 134 seconds total vs 644 seconds (79.2% reduction), including 17 seconds for shell installation and readiness vs 526 seconds (96.8% reduction). Full QA took 91 seconds vs 89 seconds, with ten more required tests. The expanded fallback log was not supplied, so do not assert its precise execution path. Retain the configuration; if dependencies are missing or the package mirror is slow, fallback may still take longer. If browser-specific failures persist, restore the full Chromium and dependency install (`npx playwright install --with-deps chromium`) on the pinned runner and re-run the full required check. Do not skip required tests. If a later suite needs headed Chromium or a browser channel, update installation accordingly.

Classic protection for `main` was confirmed in the owner's settings screenshots at QA-4 closeout: pull requests and GitHub Actions `qa` required, branch up to date required, no bypass, no independent approvals required, force pushes and deletions disallowed. Keep these protections. The owner confirmed QA-4 merged; the individual hosted CI log was not independently inspected in this documentation review.

Work on a branch; run targeted source/visual checks and full QA; inspect coverage and HTML reports; commit intended changes, push and open a PR. Merge only after CI and human review. Verify production separately. IndexNow is manual after deployment and only for new or materially revised canonical URLs; no notification for documentation or QA-only changes. See `README.md` for the publishing sequence.


## CONTENT-7 release checks

Run the targeted source-link checks and 40 base/40 populated screenshots (desktop and 390 px mobile for all 20 new routes), followed by the full `npm run qa` gate. The new independent fixtures cover threshold and scenario calculations, USPS state precedence, household membership fees and shared reimbursements, age/expiry boundaries, benefit overlap, and EN/ES parity. Dedicated browser scenarios cover each new route, input changes, invalid inputs, reset, populated mobile overflow, and reciprocal language metadata where applicable. The Trusted Traveler model is shared; both language routes must pass. Do not commit generated artifacts or relax existing checks.

## GROWTH-1 validation

The owner reported CONTENT-7 full local gate passed with 263 browser passes, 131 skips, 131/131 structural and 130/130 functional in 131.1 s; hosted QA passed in 2m45s. GROWTH-1 adds five explicitly mandatory site-wide scenarios (four analytics and one navigation/methodology). New acceptance target is 268 browser passes, 131 optional screenshot skips, seven required site-wide scenarios, 131/131 structural and 130/130 functional, zero failures. The full release gate checks the additional site-wide titles rather than relying only on overall Playwright status. Existing tests, CI and dependencies remain intact. Unit fixtures test exact custom payload, rejected legacy data, provider failure isolation, locale-safe related links, sitemap inventory, dates, canonical and directory checks. New browser scenarios mock gtag, exercise trusted interactions, invalid inputs, reset, successful/failed clipboard, synthetic file selection, Spanish shared model and status navigation; they verify no real Google network request during the tested interactions. No claim of absolute privacy or exhaustive coverage.

External runner `NM-QA-GROWTH-1.ps1`: -Install requires clean `growth/growth-1` from c292384, verifies every overwritten file (normalized CRLF/LF) plus ZIP SHA-256 and checks for conflicting new files. Default mode checks source links for six revised guides, generates 16 overview images (six plus English/Spanish delayed transit) and 12 populated images (six revised tools), then runs full QA last and verifies the coverage gate. Upload 28 PNGs plus coverage.json for review. Also inspect About and Privacy manually. Production verification is separate after deployment; submit six substantively revised guide URLs to IndexNow only after verification. The authoring environment does not have the full installed npm dependencies or Windows PowerShell, so local full QA and actual installer execution are mandatory.


## CONTENT-8 advanced utility gate

Owner-local qualification, December 9, 2026: full `npm run qa` passed in 147.2 s (295 required Chromium tests, 141 optional screenshot skips, 141/141 structural and 140/140 dedicated functional coverage). Focused Firefox/WebKit passed 34/34 in 31.3 s after the filament form-restoration correction (three isolated Firefox repeats passed). Populated QA passed 140/140 with 280 nonempty screenshots; all 40 new initial/populated desktop/mobile captures were reviewed at contact-sheet scale with no obvious blocking layout defect. The initial Spanish CSV full-page capture failed, but both device images were present in the final archive. Twelve byte-sensitive fixtures match staged raw Git blobs; all 48 CONTENT-8 engine/integration groups and 3,000 seeded properties passed after fixture protection. These are scenario results, not exhaustive certification. Hosted CI, merge, deployment, production verification and IndexNow remain pending. Advisory output, bundle comparison, external link warning disposition and detailed accessibility review have not been supplied for final review.

Preserve raw fixture bytes using the scoped `.gitattributes` rules. Compare staged blob IDs with `git hash-object --no-filters` for all 12 protected inputs. For future packages derive canonical baseline hashes using Git clean filters and independently verify against the committed tree; retain separate raw SHA-256 payload checks.

`npm run test:content8` runs five suites (48 named groups plus 3,000 seeded iterations), including real Node worker_threads protocol/cancellation tests. It is appended to the existing `test-guides` chain. `npm run qa:content8:browsers` uses `playwright.content8.config.mjs` and only the 17 CONTENT-8 browser scenarios under Firefox and WebKit. Install those browser binaries with the project Playwright CLI. The full Chromium suite remains unchanged in scope and automatically includes new structural/functional tests.

Expected candidate inventory: 141 structural pages, 140 dedicated functional tools, 295 required Chromium tests and 34 focused Firefox/WebKit invocations. These counts were confirmed by owner-local runs; see `CONTENT8_VALIDATION.md`.

Required sequence: dependency install and advisory review; non-browser validation/lint/build; focused Firefox/WebKit; selected full-page and populated screenshots at desktop/390 px; source-link warning review; **full `npm run qa` last**. Never let a partial run's coverage report replace the final full-run report. The guarded PowerShell runner automates these steps and stores a baseline/candidate aggregate bundle comparison. `.github/workflows/content8-browsers.yml` adds a separate path-scoped advanced-browser CI job without changing the existing Chromium job. Branch protection changes are a separate owner decision; no external settings were modified.

Privacy regression stubs capture only fixed analytics payloads and reject unexpected external/POST traffic or synthetic private markers. Test fixtures are synthetic. Passing static no-network assertions or Node thread tests does not substitute for live Next.js privacy/cancellation/download checks. A bounded preflight is not full format, safety, privacy or compliance certification. No manual test failure may be converted into a skip merely to pass.

## DEV-1 local test scheduling (qualified)

The standard Chromium suite selectively parallelizes `tests/browser/site.spec.mjs`: independent route structure tests and directory inventory/filtering use isolated page fixtures. The unchanged `sitemap and unique guide metadata` test lives in `tests/browser/00-sitemap-metadata.spec.mjs` and may run independently; file naming does not guarantee dispatch order. Exact test titles, all assertions, fixture bytes and coverage accounting remain unchanged. Other browser files retain their existing execution modes; focused cross-browser configurations are not modified.

`NM_QA_WORKERS` sets the local standard Chromium worker count (integer 1–32; default 8). GitHub Actions retains two workers. The CLI `--workers` flag remains available for explicit diagnostic runs. Example on Windows PowerShell:

```powershell
$env:NM_QA_WORKERS = '8'
try { npm run qa } finally { Remove-Item Env:NM_QA_WORKERS -ErrorAction SilentlyContinue }
```

Benchmark on a single analytics-disabled production build, with the same machine/power settings, no optional screenshots, no concurrent test runs and zero retries. Preserve the full coverage gate: direct benchmark runs must set `NM_REQUIRE_FULL_COVERAGE=1`; finish with `npm run qa` using the selected worker count. Compare repeated runs and record worker count, elapsed time, failures, and structural/functional coverage. Do not relax assertions, use retries to conceal races, or change the CI worker default on the basis of local timings. The initial reference is 408 required passes, 141 optional skips, 141/141 structural and 140/140 functional. Historical 2/4/8/12-worker browser runs took approximately 144/102/90/90 seconds respectively before scheduling changes. These counts and timings describe the December 17, 2026 baseline, not permanent inventory constraints.

### DEV-1 measured qualification - December 17, 2026

Owner workstation: Intel Core i7-13800H, 14 physical cores,
20 logical processors and 61.7 GB RAM.

| Workers | Run 1 (s) | Run 2 (s) | Mean (s) |
|---:|---:|---:|---:|
| 4 | 95.5 | 98.5 | 97.00 |
| 8 | 82.6 | 85.9 | 84.25 |
| 12 | 83.3 | 91.0 | 87.15 |

All six benchmark runs passed without retries, retaining
408 browser passes, 141 optional screenshot skips,
141/141 structural and 140/140 functional coverage.

Initial eight-worker full QA passed in 108.6 seconds,
including 71.4 seconds of browser QA, compared with
177.4 and 142.2 seconds respectively before DEV-1.

Observed reductions: 38.8% overall and 49.8% browser QA.
These comparisons include both scheduling and worker-count
changes. They are workstation-specific measurements.

Eight workers selected as the local default. CI remains
at two workers. No production code, test assertions,
dependencies or release coverage requirements changed.
Rebenchmark if suite size or hardware changes materially.

## FOUNDATIONS-1 browser scheduling and visual evidence

Dedicated qualification configurations must inherit DEV-1's
NM_QA_WORKERS convention rather than hardcode a local worker limit.

| Activity | Local default | CI default |
|---|---:|---:|
| Full repository functional QA | 8 | 2 |
| Focused cross-browser qualification | 8 | 2 |
| Populated visual qualification | 4 | 2 |
| Initial full-page screenshot diagnostic | 1 | 1 |

A worker limit is a concurrency ceiling. Independent tests within
a single file require parallel scheduling to use multiple workers.

### B1 measured performance

| Stage | Previous | Parallel | Reduction |
|---|---:|---:|---:|
| Cross-browser matrix, 63 tests | 72.0 s | 42.6 s | 40.8% |
| Populated visual QA, 21 tests | 26.1 s | 10.4 s | 60.2% |
| Combined | 98.1 s | 53.0 s | 46.0% |

All 84 executions passed after enabling parallel scheduling.

### Screenshot selection and capture

Playwright grep expressions match fully qualified test titles.
An expression anchored to the beginning of a short test title
may therefore select no tests.

Use --list to verify the expected selection count before capture.

Initial full-page screenshots failed during B1 with Chromium's
Page.captureScreenshot protocol error under two-worker execution.
The precise cause was not established by the error alone.

Isolate capture with one worker before considering layout readiness,
document dimensions, or other rendering corrections. Do not reduce
functional test concurrency merely to address screenshot failures.

Run the full release coverage gate after all selected test and
screenshot runs because selected runs overwrite coverage.json.

## FOUNDATIONS-1 Wave 1 qualification (B2)

Use the package's Qualify-B2.ps1 after clean installation/staging. Actual test collection is preflighted with the list reporter before building: B2 24, FOUNDATIONS matrix 135, legacy H1 matrix 513, initial screenshot selection 2. The focused matrix inherits NM_QA_WORKERS (8 default, CI 2) with fully parallel independent tests; legacy matrix retains original file scheduling with the same worker ceiling. Populated visual run uses 4 local/2 CI workers and unique evidence paths; initial full-page capture remains at one worker after B1's operational resolution. Do not mask failures with retries. Both matrix JSON reports must show all expected passes, zero unexpected/skipped/flaky results. Full ordinary QA runs last (457 required passes expected, 145 optional skips; structural 145/145, functional 144/144). Archive all 16 fresh B2 images with hashes, exact candidate tree, collections, both matrices and final coverage. Owner checks real print/cancel, reviews visuals, editorial limits and source-link warnings. These are targets, not evidence until executed locally. Preserve the existing TOOL-UX-1 cohort, dependencies and analytics consent contracts.

## FOUNDATIONS-1 B2 screenshot qualification

Serial execution alone did not eliminate the Chromium
Page.captureScreenshot protocol failure observed during B1 and B2.

The shared screenshot suite now waits for page load, fonts and
stable dimensions across consecutive animation frames.

Capture dimensions are logged. One bounded recovery attempt is
permitted for the specific screenshot protocol failure.

The recovery mechanism is not a functional test retry.

### Verified diagnostic

All four FOUNDATIONS Wave 1 routes passed desktop and mobile
full-page capture on their first attempts.

| Guide | Desktop height | Mobile height |
|---|---:|---:|
| Savings | 10691 | 15864 |
| Loan amortization | 10969 | 16508 |
| Debt payoff | 10299 | 15572 |
| Compensation | 10532 | 16265 |

Four tests passed in 6.8 seconds, with no capture recovery attempts.

The underlying Chromium failure mechanism remains unconfirmed.
Rendering readiness is a supported working hypothesis, not a
conclusively established root cause.

### Qualification resumption

Previously passing functional matrices may be retained when:

- Their complete reports remain available and valid.
- The original candidate identity is recorded.
- A Git tree comparison proves subsequent changes are limited
  to unrelated optional screenshot infrastructure.
- Corrected screenshot evidence is independently qualified.
- The final full repository release gate is executed.
- The evidence manifest distinguishes retained and newly
  executed qualification results.

Do not reuse retained results when production models, application
behavior or corresponding functional assertions have changed.

## C1 qualification and production URL convention

Retain eight local functional workers (NM_QA_WORKERS override, CI two), four local populated visual workers (CI two), and serial shared full-page screenshot capture with dimension readiness, diagnostics and one narrowly scoped recovery. C1 runner preflights actual collection: 25 C1 tests; 210 combined FOUNDATIONS browser executions; two initial screenshots. Full QA runs last (484 required passes / 147 optional skips expected; 147/147 structural, 146/146 functional). The legacy 513-execution matrix is scheduled at Wave 2 closeout, not repeated on the intermediate C1 checkpoint. Do not weaken a test or count a static registration as actual execution.

`Qualify-C1.ps1 -ResumeAfterMatrix` may retain the C1 matrix only when a previous invocation wrote a successful receipt for the exact same parent commit and candidate tree, the matrix JSON hash agrees, its recorded run timestamp is valid and all 210 results are clean. It reruns collection, link checks, quick QA, fresh visual captures and full release QA; it cannot resume a different candidate or a failed matrix. Retained versus fresh evidence is recorded explicitly. Preserve the original runner and receipts; if files are missing or mismatched, use a full run.

After the Wave 2 merge and Vercel Ready status, use the canonical origin `https://www.northwardmeridian.com` in release verification. Existing `npm run verify:production -- --all` verifies the full public inventory; targeted checks must compare the final URL, actual canonical tag and sitemap URL, not the requested apex hostname. IndexNow only the new or materially changed canonical routes after successful production checks. C1 is not a standalone production release.

## C2 / Wave 2 qualification

Expected C2 collection 28; combined FOUNDATIONS 294 executions; legacy 513; initial screenshots two. Full release gate expected 514 passes / 149 optional skips, structural 149/149, functional 148/148. Use eight local functional workers (NM_QA_WORKERS override; CI two), four populated visual workers locally (CI two), serial full-page screenshot capture. `Qualify-C2.ps1` creates independent successful receipts for each matrix and packages 16 C2 images, both matrices, receipts, collection and final coverage reports. `-ResumeAfterMatrix` can retain each exact-candidate passing matrix independently; missing receipt runs that matrix, invalid or mismatched receipt stops. Recheck the candidate and report hashes after full QA. Fresh visual evidence and full QA remain required. Verify native print/cancellation and source-link warnings; a passing local gate is not production verification.

## D1 qualification

D1 adds 28 browser cases, for 126 per browser and 378 combined FOUNDATION executions. Expected full Chromium gate: 544 passes, 151 optional screenshot skips, 151 structural and 150 functional passes. Confirm actual collection. The 16-image D1 evidence archive uses the existing eight/four/one-worker conventions and candidate/hash-guarded matrix resumption. The legacy 513-execution matrix is deferred to final Wave 3 qualification. The B1 amortization precision follow-up must be independently corrected and regression-qualified before final release.

## D2 intermediate qualification and E release

D2 uses the same guarded installation and exact-candidate matrix receipt, but focuses its three-browser matrix on the new retirement test file (19 cases per browser, 57 executions). Full `npm run qa` still exercises every current Chromium regression. Expected full gate: 564 required passes, 152 optional screenshot skips, 152/152 structural and 151/151 functional. Ten images cover the initial guide, default gap, capped-match/escalation, spending-based target and invalid withdrawal input on desktop and mobile. Keep the 8/4/1 local worker settings and 2-worker CI budget. E must rerun complete current FOUNDATIONS and legacy matrices on the final candidate after B1's calculation maintenance; D2's focused evidence alone is not release qualification. Do not interpret authored counts as observed collection.

## FOUNDATIONS-1 E final qualification

D2 local automated gate reported 564 passes / 152 optional skips, 152/152 structural and 151/151 functional, 164.4 seconds. E requires exact owner-committed D2 closeout and both cumulative matrices on the repaired candidate. Use the E package's baseline measurement, guarded installation and `Qualify-E.ps1`. Expected 456 FOUNDATIONS and 513 legacy cross-browser executions, 571 required full Chromium passes / 152 optional screenshot skips, 152/152 structural, 151/151 functional. Actual collection required. Benchmark 8/12/12/8 on one build, same full ordinary test inventory, no retries; validate each run and retain raw reports, CPU/memory diagnostics and route asset before/after measurements. Keep 8 local, 2 CI unless evidence supports an explicitly approved local-only override. Populated selection 12, initial screenshots 5 serial, 32 fresh images. Full QA last. Resume only exact passing evidence, no waiver of manual source, visual, print, editorial and production checks.
