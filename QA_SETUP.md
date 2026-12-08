# Northward Meridian — Automated QA

Current operating instructions after QA-4 (December 2, 2026). For the dated inventory and project status, see `HANDOFF.md`; use the registry and fresh QA reports for current counts.

## Setup on a fresh checkout

Use Node 24 and the committed lockfile. QA is already installed in the repository; do not repeat the historical QA-1 migration or delete source files.

```powershell
npm ci
npx playwright install chromium
npm run qa
```

On Linux CI, Playwright installs Chromium with `--with-deps`. The runner disables the GA measurement ID for its local build; `.env.local` is not required for QA. Keep credentials and generated reports out of Git. The existing `.gitignore` covers `qa-reports/`, `qa-batch*/`, Playwright outputs and environment files. Test fixtures are generated on demand. Do not commit generated screenshots or reports by default.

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

All four PRs merged. The QA-4 local full run on December 2, 2026 passed 65/65 structural tests, 64/64 functional tool tests and two site-wide checks (131 browser tests passed; 65 optional screenshot tests skipped; zero failures). Unit tests, lint, production build and release gate passed in 100.0 seconds. QA-4 did not change production guide content or publication dates. This is a dated baseline, not a substitute for a fresh run. The static dryer drainage checklist is intentionally not registered as an interactive tool.

PR #6 local full release gate on December 8 passed 68/68 structural, 67/67 functional, 137 required browser tests, 68 optional screenshot tests skipped, and zero failures in 68.6 seconds. Owner supplied merged and synchronized `main` at `4d18120`. The next candidate batch targets 71/71 structural and 70/70 functional; that is an acceptance target, not a verified full run.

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

## Future guides and release workflow

Add tool metadata only in `lib/guides.ts`: `type` (`calculator`, `decision-check`, `utility`), `name`, `anchor`, optional `description`. Omit tool for static articles. No directory-specific registration is needed. Add independently expected browser cases and appropriate unit tests for new interactive tools; update affected tests for legitimate behavior changes. Use exact functional test titles and `capturePopulated(page, tool, slug)` from `tests/support/populated.mjs` after verifying the populated result. Preserve existing guide dates and unrelated registry entries.

GitHub Actions (`.github/workflows/qa.yml`) runs on pull requests targeting `main` and manual dispatch, using Node 24 and Chromium. The job is `qa`; reports are uploaded even on failure and retained for seven days. It does not deploy, merge or submit URLs. The workflow avoids duplicate push/PR runs; checkout credentials are not persisted.

Classic protection for `main` was confirmed in the owner's settings screenshots at QA-4 closeout: pull requests and GitHub Actions `qa` required, branch up to date required, no bypass, no independent approvals required, force pushes and deletions disallowed. Keep these protections. The owner confirmed QA-4 merged; the individual hosted CI log was not independently inspected in this documentation review.

Work on a branch; run targeted source/visual checks and full QA; inspect coverage and HTML reports; commit intended changes, push and open a PR. Merge only after CI and human review. Verify production separately. IndexNow is manual after deployment and only for new or materially revised canonical URLs; no notification for documentation or QA-only changes. See `README.md` for the publishing sequence.
