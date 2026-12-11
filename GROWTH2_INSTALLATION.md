# Install and qualify GROWTH-2 — core installer (historical)

**Current candidate:** the December 11 consent amendment applies incrementally to the owner-qualified, corrected 543-file worktree. Follow `GROWTH2_FINALIZATION.md` instead. Do not rerun this original installer or `-QaOnly`; historical instructions below are retained for provenance.

This is a candidate, not a release approval. Exact baseline `41a194cef2c0245028ffea71ab8b946948c2c65f`; 517 authoritative tracked files. Requires a clean checkout, Git, PowerShell 7+, Node 24, network for locked dependencies/browser installs and source-link checks. Keep the new ZIP, installer and checksum list together in a new Downloads folder **outside** the repository; use the exact filenames, not earlier or `(1)` copies. Do not extract into project source. Compare SHA256 against the delivered checksum list. Review the installer before executing; under RemoteSigned and if authorized, unblock only the downloaded script. Do not change system or corporate execution policies.

```powershell
$Repo = 'C:\Users\BKoehnke\northward-meridian-app'
$Installer = Join-Path $HOME 'Downloads\GROWTH2-Release\Install-NM-GROWTH-2.ps1'
Set-Location $Repo
git status
git rev-parse HEAD
# Only if you have no release branch already:
git switch -c growth/growth-2
Unblock-File -LiteralPath $Installer
& $Installer -Repository $Repo -VerifyOnly
& $Installer -Repository $Repo
```

`-VerifyOnly` is read-only with respect to repository source and does not install npm dependencies. It checks exact HEAD, canonical committed tree/index/mode and normalized working files, clean Git status, ZIP/manifest/payload SHA-256, and safe paths. Raw archive hashes and canonical blob IDs are distinct; honors `core.autocrlf` and `.gitattributes`. No Git configuration change. Default runner installs locked dependencies/browser engines, audits, builds/measures baseline, rechecks, backs up originals and applies listed files byte-for-byte. Installation I/O/integrity failures attempt rollback; QA failure deliberately leaves candidate installed for diagnosis. Backup outside repo path printed. Do not repeatedly apply or reset unrelated files.

QA: `qa:quick` (validators, all unit tests, lint/build), read-only maintenance report, aggregate and route asset comparison; targeted source-link checks for eight pilots and seven distribution routes; existing CONTENT-8 cross-browser suite 34 passes; GROWTH-2 cross-browser suite 12 passes; standard/populated captures 60 files (15 guides, two states, two devices); focused GROWTH-2 screenshots 16 files (eight states at two devices). Full `npm run qa` **last**; expected 312 required Chromium passes and 141 optional screenshot skips, all 141/140 structural/functional, and all 24 explicit required site-wide scenarios. Exact test discovery and outcomes must be confirmed in actual runner. No real Google tag is enabled by local QA. Compare aggregate gzip and representative initial/action asset requests; budget review >50 KiB aggregate or >20 KiB representative initial increase. Measurements are not Core Web Vitals or wire transfer bytes. Inspect warning dispositions and visual/editorial quality, not just test counts.

If a test fails, send failed assertion, preceding console output and relevant error-context/trace. `-QaOnly` is allowed only with unchanged, unstaged installed bytes and exact original HEAD; verifies all baseline+payload files. If an intentional correction is made, checksum-locked rerun must reject it. Use explicit test commands on the corrected candidate, reconcile evidence, and rerun full `npm run qa` last. Do not weaken tests to clear a failure. Generated reports are ignored; do not commit logs/secrets. A successful run is local qualification, not production approval.

## Before release

Review `qa-reports/growth2-install/` (logs, dependency audit, baseline/candidate bundle and route comparison, maintenance), targeted cross-browser JSON/HTML, screenshot files and final coverage. Review every changed file and protected fixture bytes after staging:

```powershell
git add -A
git diff --cached --check
git diff --cached --stat
git status --short
```

Verify all 12 byte-sensitive fixtures with raw `git hash-object --no-filters -- <path>` vs `git rev-parse :<path>` as in CONTENT-8; `.gitattributes` unchanged. Do not stage if source-link warnings, QA failures or unexpected changes remain unexplained. Complete the owner-controlled GA stream and actual tag privacy gate in `GROWTH2_MEASUREMENT.md` before enabling collection; with the flag unset, GA pauses on deployment. If owner chooses to deploy without collection, document that explicit decision and measurement gap. No external GA settings or Vercel env values are changed by installer. User must review PR/CI and approve merge/deploy separately. After deploy, `npm run verify:production -- --all` should report 131/131 English guides, 130/130 English tools, 10/10 Spanish guides/tools and 141/141 sitemap guides (147 unique). Verify actual configured GA with synthetic data, no private inputs. No new guide URLs or publication dates, so no blanket new IndexNow submission required; CONTENT-8 notification status remains unconfirmed. Preserve existing publishing workflow for new/substantively revised canonical pages. Distribution pilot starts only after owner approval and relevant community rules check.
