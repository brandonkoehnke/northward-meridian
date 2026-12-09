# CONTENT-8 installation and release validation

**Historical installation instructions for the original candidate.** The corrected manifest-v2 installer succeeded locally. The installed source subsequently received the Firefox correction and fixture attributes; do not reapply the patch or use `-QaOnly` on that modified checkout. See `CONTENT8_VALIDATION.md` for local results. Production release remains pending.

## Files and prerequisites

Keep `NM-CONTENT-8-Development-Patch.zip` and `Install-NM-CONTENT-8.ps1` together in a folder **outside the repository**, such as Downloads. Do not extract the payload over your checkout manually. The standalone installer pins both the ZIP and its manifest by SHA-256; it is intentionally outside the ZIP to avoid a circular checksum. `NM-CONTENT-8-SHA256SUMS.txt` provides independent file checksums. Checksums detect altered/mismatched artifacts; they are not a publisher digital signature. Review the script before executing it.

Required: PowerShell **7+** (`pwsh`, not Windows PowerShell 5.1), Git, Node **24.x**, npm and network access to the locked npm packages and Playwright browser downloads. Use an ordinary PowerShell session; the installer does not need administrator privileges. Linux browser installation can additionally require OS libraries; the existing Node 24 CI job installs these with Playwright's documented `--with-deps` option. Have no running local servers on port 3100.

The checkout must have exact HEAD:

```text
683d2f95ca961ada98f8512c9e299293550636f3
```

It must be a clean Git worktree with all 441 baseline files present and no unrelated untracked files. The installer verifies every baseline Git blob and hashes the actual checkout with Git's filters, including files hidden from ordinary status by assume-unchanged/skip-worktree flags. Windows CRLF checkout normalization is accounted for. It rejects repository junctions/symlinks, drift, unsafe ZIP paths, duplicate targets, unmanifested payload files and mismatched hashes. It does not fetch, reset, checkout or otherwise change Git history to force the baseline.

## 1. Inspect and verify, without applying

Open PowerShell 7. Adjust the two paths if your checkout/downloads are elsewhere.

```powershell
$Repo = 'C:\Users\BKoehnke\northward-meridian-app'
$Installer = Join-Path $HOME 'Downloads\Install-NM-CONTENT-8.ps1'

$PSVersionTable.PSVersion
node --version
git -C $Repo rev-parse HEAD
git -C $Repo status --short
Get-FileHash (Join-Path $HOME 'Downloads\NM-CONTENT-8-Development-Patch.zip') -Algorithm SHA256

& $Installer -Repository $Repo -VerifyOnly
```

`-VerifyOnly` creates and removes temporary extraction files, verifies the exact baseline and payload, but does not modify repository source or run npm. A nonzero result is a blocker. Save unrelated work separately rather than deleting it to satisfy the guard. Do not relax the baseline or checksum constants.

## 2. Apply and run the complete checks

```powershell
& $Installer -Repository $Repo
```

When the ZIP is elsewhere, supply `-PatchZip 'C:\path\NM-CONTENT-8-Development-Patch.zip'` explicitly. The default invocation performs the following in order:

1. Repeats all baseline/checksum checks, enforces Node 24, runs `npm ci` and `npm audit --audit-level=high`, builds the unmodified baseline and records its aggregate production static-asset sizes. A dependency/advisory/baseline-build failure stops before patch application. No `npm audit fix` or version upgrades run automatically.
2. Rechecks cleanliness, backs up every overwritten original to a sibling `NM-CONTENT8-backup-<id>` directory, then applies only manifest-listed files. Each installed file is verified. An installation I/O failure restores already-touched originals and removes already-added payload files. A later QA failure intentionally retains the candidate for inspection.
3. Installs Chromium, Firefox and WebKit with the **local locked** JavaScript Playwright package; runs `npm run qa:quick`, including existing/new units, registry/tool checks, lint and the candidate production build. Records candidate aggregate assets and baseline/candidate raw/gzip differences.
4. Runs source-link checks for each of the ten new guides. Review warnings manually: the existing source checker can warn rather than fail for blocked external sites.
5. Runs only the 17 new advanced-utility scenarios in Firefox and WebKit, requiring 34 non-skipped, non-flaky passes. This does not triple the existing site-wide suite.
6. Captures all ten new pages at initial and populated states, desktop and 390 px mobile: **40 screenshot files** must exist. Targeted runs are not accepted as the final release report.
7. Runs the unchanged **full Chromium `npm run qa` gate last**, then requires its coverage artifact to show 141 structural passes, 140 dedicated functional passes and a passing required full-release gate.

The script never commits, pushes, merges, deploys, changes branches, submits IndexNow URLs or performs production verification. The console's final success is an automated-gate result, not an editorial/visual approval. No success message is emitted when a native command fails or a required report is absent.

## 3. Inspect results before approval

Reports are in the repository's ignored `qa-reports/` directory:

| Location | Review |
|---|---|
| `content8-install/run-*.log` | Installer command transcript and failures |
| `content8-install/baseline-bundle.json` | Actual baseline static JS/MJS/TS/CSS assets |
| `content8-install/candidate-bundle.json` | Actual candidate static assets |
| `content8-install/bundle-comparison.json` | Aggregate raw/gzip delta; **not** per-route first-load or memory measurement |
| `content8-cross-browser/results.json` | 34 expected focused Firefox/WebKit invocations |
| `html/`, `results/`, `coverage.json` | Final full Chromium HTML/artifacts and required coverage gate |
| `screenshots/desktop`, `screenshots/mobile` | Ten initial screenshots per size |
| `populated/desktop`, `populated/mobile` | Ten populated screenshots per size |

Expected required Chromium count is **295 = 268 previous + 10 structural + 10 functional + 7 advanced scenarios**. This was subsequently confirmed by the owner-local full gate. Confirm actual discovery and investigate any difference; do not lower gates merely to match a count. Expected inventory is 141 guides / 140 tools. The 48 new unit groups include 3,000 deterministic seeded iterations; the original units remain required.

Review both screenshot states, especially the long CSV/filename/subtitle findings, Spanish labels, metadata disclosure, photo crop/orientation, optional shipping dimensions, and inventory controls. Check keyboard navigation, result focus and screen-reader status behavior. Confirm all processing stays local in the actual Next build using the authored network/privacy tests. Verify report redaction, intentional evidence inclusion, formula neutralization, downloads and inventory deletion. Review external source warnings and the dependency/bundle findings. Do not call zero errors an anonymity, carrier, print-quality or subtitle-compliance guarantee.

## Retrying after an environmental failure

After fixing an environmental problem, an **unchanged installed candidate** can be revalidated without applying again:

```powershell
& $Installer -Repository $Repo -QaOnly
```

`-QaOnly` still requires the exact original HEAD, exact candidate bytes, no staged files and no unrelated changes. It reuses a baseline bundle report only when the commit and patch checksum match. Otherwise the report explicitly marks the baseline comparison unavailable. It never substitutes source sizes for a production bundle measurement.

After deliberate source corrections, the checksum-locked rerun must refuse the modified candidate. Review those changes and use ordinary repository commands instead:

```powershell
Set-Location $Repo
npm ci
npm audit --audit-level=high
node .\node_modules\@playwright\test\cli.js install chromium firefox webkit
npm run qa:quick
npm run qa:content8:browsers
npm run qa
```

Then repeat affected source-link, initial/populated screenshot and manual privacy/accessibility checks. Do not edit the supplied installer checksums to conceal a change; regenerate a reviewed package when sharing a new revision.

## Backups and rollback

The installer prints the sibling backup directory and stores its manifest there. It saves originals only for overwritten files; `beforeSha256: null` marks new files. A failed QA run leaves both the candidate and original-file backup available. Preserve any later edits before rollback. Restore only manifest-listed originals from `originals/`; remove only manifest-listed newly added files that still match the patch hash. Do **not** use broad `git clean` or hard reset commands that could destroy unrelated work. Empty directories can be removed after file review. No automated destructive rollback is provided after QA.

## Known boundaries

Read `CONTENT8_IMPLEMENTATION.md` for admitted workloads and deferred features, `CONTENT8_DEPENDENCIES.md` for dependency decisions, and `CONTENT8_VALIDATION.md` for executed versus blocked evidence. The archive's root `evidence/` directory is informational and is **not** copied into the repository by the installer. The PowerShell script was statically reviewed on the development host and the corrected version subsequently executed on the owner checkout; Python package checks independently verify extraction, hashes and reconstruction, not PowerShell or Windows behavior.
