# Northward Meridian — Automated QA

Current operating instructions for CONTENT-7 candidate (December 8, 2026), retaining the merged CONTENT-4 CI optimization. For the dated inventory and project status, see `HANDOFF.md`; use the registry and fresh QA reports for current counts.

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
