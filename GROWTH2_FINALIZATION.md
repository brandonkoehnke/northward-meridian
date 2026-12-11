# GROWTH-2 finalization — consent amendment and strategic closeout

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

December 11, 2026. **Candidate, not release approval.** This amendment is for the owner's already-installed, corrected 543-file GROWTH-2 worktree at original HEAD `41a194cef2c0245028ffea71ab8b946948c2c65f` on `growth/growth-2`. Do not reapply the original installer. The current candidate archive is raw Windows worktree bytes, not canonical Git objects. Verify exact raw byte SHA-256 for every path before changing anything; preserve the five already-qualified corrections. No guide engines, registry objects, canonical paths, publication dates, dependencies or protected fixture bytes change.

## Change scope

- `lib/analytics-consent.ts`: versioned local preference, legacy opt-out, denied defaults and analytics-only update, fail-closed storage handling.
- `lib/analytics-transport.ts`, `lib/analytics.ts`, `AnalyticsTransport.tsx`: explicit acceptance before tag initialization; preserve existing public-path/parameter and approval gates, fixed event schema and conventional gtag queue; disable on withdrawal and reload documents with a loaded tag on a persisted withdrawal (including other open tabs). Existing requests cannot be recalled; storage-write failure may require browser privacy controls. No advertising consent.
- `AnalyticsPreference.tsx`, root layout and privacy page: in-flow equal bilingual accept/decline controls and persistent bilingual privacy preferences, no tool lockout. Save unsaved work before withdrawal reload. Disclosure of cookie/identifier handling and limits. No new runtime dependency or server-side consent record.
- Two additional required browser scenarios and two new unit groups; existing transport assertions updated for explicit consent. Actual application UI tests are local/analytics-disabled, canonical harness uses production modules with stub Google script. Separate controlled real-tag diagnostic script is owner-only and syntax-checked, not a live privacy certification.
- Strategic documentation: NM6 allocation, six-product distribution, milestone definitions, parallel GSC-1/DISTRIBUTION-1, TOOL-UX-1 backlog (formula transparency, assumptions, samples, presets, shareability), FLAGSHIP-1, maintenance scalability and later roadmap. No implementation of those future features or promotion.

## Install on the owner-qualified candidate

Download the amendment ZIP, installer, optional qualification runner and checksum list into a new Downloads folder outside the repository. Review scripts and SHA-256 list; only unblock downloaded scripts if approved and allowed by local policy. Use PowerShell 7+ and the original worktree (do not reset, stage, switch branches, reinstall or extract manually). The installer checks real HEAD, unstaged index, hidden Git flags, exact 543-file raw inventory and ZIP/payload SHA-256, then backs up modified originals outside the repo and writes only listed payload. If the raw archive no longer matches your worktree, stop and report the discrepancy; do not bypass. Write/integrity failure attempts rollback. Qualification is separate, and failures leave the candidate available for diagnosis.

```powershell
$Repo = 'C:\Users\BKoehnke\northward-meridian-app'
Set-Location $Repo
$Folder = Join-Path $HOME 'Downloads\GROWTH2-Finalization'
$Installer = Join-Path $Folder 'Install-NM-GROWTH2-Finalization.ps1'
Unblock-File -LiteralPath $Installer
& $Installer -Repository $Repo -VerifyOnly
& $Installer -Repository $Repo
```

Keep `NEXT_PUBLIC_NM_ANALYTICS_READY` unset in Vercel. Do not change Google settings or enable collection solely because local QA passes.

## Local qualification

Use Node 24 and already-installed locked dependencies/browsers. The optional external qualification runner performs the sequence below, fails on a command failure and writes reports under ignored `qa-reports/growth2-install`. It does not modify source, activate GA or run actual-tag probe. It requires baseline route/bundle JSON from original installer. Aggregate >50 KiB or representative route >20 KiB gzip increase requires human review; missing baseline or source-link warnings are not silently cleared. Review exact output and images.

```powershell
$Qualifier = Join-Path $Folder 'Qualify-NM-GROWTH2-Finalization.ps1'
Unblock-File -LiteralPath $Qualifier
& $Qualifier -Repository $Repo
```

Manual sequence if needed (or after an intentional source correction): `npm run qa:quick`, `npm run qa:content8:browsers` (34), `npm run qa:growth2:browsers` (16), `npm run qa:growth2:visual` (target 22 focused images, including three new consent states in two device widths), maintenance report, matched route and aggregate measurement, original 15 pilot source-link checks, full `npm run qa` last (314 required Chromium passes, 141 optional screenshot skips, all 141/140 structural/functional and 26 required named site scenarios). If any test fails, preserve trace/error context and correct the actual issue; do not relax coverage or privacy checks. Original 312/312, 46 focused and visual results are historical. Reconcile screenshot inventory, visual/keyboard/accessibility and source-link warnings; HTTP success alone is not factual verification. New visual notice must be nonblocking, equally prominent, readable and correctly localized. No need to repeat all 140 populated screenshots unless specific issue found; earlier projected 76 is not claimed as achieved.

## Real tag, release and production

See `GROWTH2_MEASUREMENT.md` for explicit consent, owner admin settings, actual-tag interception (synthetic only) and staged production activation. Local qualification is not legal-compliance, actual third-party collection or delivery certification. Verify current published Tag Manager settings, Enhanced measurement, stream URL, granularity and data-collection acknowledgement with owner. The optional actual-tag probe intentionally sends the exact loader GET only after acceptance; it blocks collector requests and cannot confirm ingestion. Do not run it without owner approval. Review full synthetic request evidence and remaining manual cases before enabling Vercel flag. Verify production delivery afterward with synthetic consenting visit and declined visit. If release without collection is desired, record the gap explicitly.

Before staging, verify source changes/fixture bytes and all outstanding evidence. Do not commit QA logs, downloaded patches, environment values or request records. Stage intended files, run `git diff --cached --check`, inspect stat and all protected fixture hashes; commit and push only with owner approval, wait for GitHub CI including focused cross-browser job, merge after review, synchronize main. Run `npm run verify:production -- --all`; expected 131/131 EN guides, 130/130 EN tools, 10/10 ES guides/tools, 141 sitemap guides and 147 unique URLs. No new guide URLs or blanket IndexNow notification. Confirm CONTENT-8 receipts separately if needed. Record actual deployed commit, final QA/visual/source/performance/admin evidence and activation date in HANDOFF and validation docs; do not label the present candidate deployed. Begin approved DISTRIBUTION-1 and GSC-1 in parallel after release. No new feature work in GROWTH-2.
