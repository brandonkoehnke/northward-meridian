# TOOL-UX-1 H1 — technical release qualification

## Executed qualification and correction record — December 17, 2026

Owner-local December 17, 2026 qualification: 408 required Chromium passes, 141 optional skips, 141/141 structural and 140/140 functional; separate matrix 513/513 (171 each Chromium, Firefox, WebKit), no flaky/skipped/unexpected results. 38 selected routes; 141 guides and 140 registered tools unchanged. Native EN/ES raise printing owner-confirmed. Controlled real tag 18/18 checks, all eight collector attempts blocked; no ingestion tested. Twelve-route compressed asset comparison accepted (maximum +10.32 KiB, shared +2.37 KiB); repeated synthetic file timings no material regression observed. No new dependencies.

- Initial H1 WebKit stopped at 448 passes, three failures, one interrupted and 61 not run: raise horizon, financing validation, history preset navigation. Traces supported early interactions before React readiness. Added shared numeric control guard and explicit initial preset-arrival assertion; nine repeats passed.
- Next full matrix 511/513; directory filter and Spanish EXIF first actions failed. Extended hydration guard to directory search/topic/type/task and FilePreflightTool fieldset; 25 focused repeats passed.
- Independent WebKit 169/171, early I2C/op-amp preset buttons ignored. Extended shared guard to ToolPresets, ToolReset, ToolResultJump, ToolDecimalField. Focus tests then attempted disabled controls. Strengthened direct-focus tests across comparison, financial, technical, shared, automotive, energy, Spanish, interface and growth2; no calculation or expected outcome changes. Intermediate 95/95 stress pass, remaining audit and 60/60 keyboard stress passed, independent WebKit 171/171, final full 408 + 513. Disabled-to-enabled DOM observation directly supports focus-readiness diagnosis; do not claim every unrelated historical failure proven hydration.
- The real-tag probe initially missed the tool anchor. Corrected navigation selector AND waitForURL to use guide.href + registered anchor; canonical payload assertions unchanged. Actual controlled replay 18/18, three loader GET allowed, eight collector POST attempts blocked. Canonical SHA-256 guide dl/dt/dr correct, fixed public metadata for start/result/export, no canary leakage; no ingestion. The provider fallback attempts do not prove duplicate ingestion. Owner confirmed native print and cancel/restoration in EN/ES raise.
- Performance evidence was labeled G HEAD although H1 changes were staged. H2 installer reconstructs and validates the full 20-file staged H1 delta; do not imply raw browser/performance artifacts were cryptographically bound to that tree at measurement time. Record actual staged tree at install. See `TOOLUX1_CHECKPOINT_H2.md` and acceptance register for remaining manual/production requirements. Original instructions below are historical H1 procedures; use current handoff for release.

Candidate: owner-confirmed `bd0a831` on `growth/tool-ux-1` (G committed); original baseline `52017214e81e5eee465006a05f7df970207801f0` (LOCALE-1). Feature freeze: this package adds qualification-only files, no runtime application, model, registry, dependency, fixture, publication-date or analytics changes. H1 is not complete until actual results are received and reviewed. Do not merge or push as a release until H2/H3.

## Evidence already established

- Owner reported full G release gate: 408 required Chromium tests passed, 141 optional screenshots skipped, 141/141 structural, 140/140 functional; all five focused Spanish tests passed. Prior checkpoint reports support selected deterministic examples, not exhaustive behavior.
- Reconstructed candidate from original archive and all A–G packages, incorporating the C1b scroll correction, F1 responsive fixes, and F2 accessible-name correction. All manifest old/replacement hashes and prior checkpoint hashes reconciled. Exactly 109 paths changed since the original baseline; all 17 protected CONTENT-8 fixture files, registry, sitemap source and dependency lockfile match the original archive byte-for-byte. The installer checks the actual owner's HEAD and the entire 109-path change set with exact Git blobs before staging any H1 files.
- Re-executed Node 22.16.0 tests on reconstructed candidate: 63/63 TOOL-UX, 6/6 LOCALE, 19/19 GROWTH-2 contract groups; both registry validators passed (141/140). Owner uses Node 24 and the locked Next/Playwright versions. No local React/browser execution in development container; all new scripts syntax-checked only. The full Next dependency tree is unavailable here.
- `maintenance/toolux1-h1-acceptance.json` records each of the 38 exact routes with selected example evidence and pass/pending/not-applicable statuses. This is an initial traceability record, not a completed compliance matrix. Source markers, prior unit tests and previous screenshots cannot certify full accessibility, privacy or model accuracy.

## Phase H1a: fresh build and browser matrix

From repository root after verified installation, run `npm run qa` first. Expected regular Chromium count remains 408 (the 41 new qualification-only tests are outside `tests/browser`). Run `npx playwright install firefox webkit` (if already installed, this is idempotent). No global browser installation or dependency changes are needed. Stop any manually started local server on port 3100 first.

```powershell
npm run qa
npx playwright install firefox webkit
& {
    $env:NM_H1_VISUAL = '1'
    try {
        npx playwright test --config=playwright.toolux1-h1.config.mjs --max-failures=3 --retries=0
        if ($LASTEXITCODE -ne 0) { throw 'H1 qualification matrix failed. Send the actual error output before proceeding.' }
    } finally {
        Remove-Item Env:NM_H1_VISUAL -ErrorAction SilentlyContinue
    }
}
```

The separate H1 config runs the existing TOOL-UX focused suites, LOCALE-1, CONTENT-8 and GROWTH-2 tests, plus 41 new tests, on Chromium, Firefox and WebKit. It writes its own JSON and HTML results and retains traces on failure; does not overwrite the ordinary release coverage report. The new tests are: exact 38-route inventory; one explicit production example per route (actions from passing focused suites); page overflow at 320/390/1440 in initial/result/expanded states; keyboard activation; limited visible field label audit; actual local synthetic CSV redaction and network/storage canary; real browser 8 MiB SHA-256 digest and elapsed time. These do not replace manual accessibility and source review. Chromium-only visual evidence captures initial and expanded states at 320 and 1440 (up to 152 PNGs). All examples are synthetic. No external requests allowed in the dedicated private file canary tests; no live analytics enabled for this matrix. If any tests fail, stop and diagnose rather than lower the assertion or timeout without evidence. Cross-browser portability of mock clipboard/worker/test harnesses must be checked before declaring a production defect.

On pass, package only dedicated results and visual evidence:

```powershell
$Review = Join-Path $env:TEMP ('NM-H1-' + [guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $Review | Out-Null
Copy-Item 'qa-reports/toolux1-h1/results.json' $Review -ErrorAction Stop
Copy-Item 'qa-reports/toolux1-h1/visual/h1-chromium' (Join-Path $Review 'visual') -Recurse -ErrorAction Stop
Compress-Archive -Path "$Review/*" -DestinationPath "$HOME/Downloads/TOOLUX1-H1-Visual-QA.zip" -Force
```

A normal successful matrix should have 152 PNGs (38 initial/expanded x two widths). The results file is synthetic but may contain local path names; review before sharing. Do not commit generated evidence. If the run fails, share the failure log/trace rather than stale screenshots.

## Phase H1b: same-runtime baseline/candidate performance

The new asset runner derives from the existing GROWTH-2 asset runner, expands to 12 routes including English/Spanish directories, financial, engineering, energy and file routes, checks actual HEAD, lockfile, Node/browser versions, counts unique JS/CSS bytes and deterministic gzip sizes, and measures exploratory click-to-result elapsed time on four file actions including an 8 MiB SHA-256. No remote requests, no real personal files. Initial gzip increase >20 KiB on a representative route triggers review; it is not automatically a failure or a Core Web Vitals measure. Repeat unexpected timings under identical conditions before interpreting; single samples are noisy. The performance check compares the same lockfile/runtime/browser and fresh production builds on the same owner machine.

Use a separate temporary Git worktree for the original baseline; do not switch or reset the development branch or copy .env.local. This does not deploy or change main. Build the baseline with `npm ci` and analytics disabled. The candidate build from H1a must still be current and analytics disabled. Run the following block after the browser matrix passes; preserve the worktree if a command fails. Worktree cleanup is optional and should be done with `git worktree remove` only after results are accepted, not by deleting .git files or forcing cleanup.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $Repo = (Get-Location).Path
    $BaseCommit = '52017214e81e5eee465006a05f7df970207801f0'
    $Candidate = (git rev-parse HEAD)
    if (-not $Candidate.StartsWith('bd0a831')) { throw 'Unexpected candidate commit; reconcile H1 changes first.' }
    $Baseline = Join-Path $env:TEMP ('NM-H1-Baseline-' + [guid]::NewGuid().ToString())
    git worktree add --detach $Baseline $BaseCommit
    if ($LASTEXITCODE -ne 0) { throw 'Baseline worktree creation failed.' }
    $env:NEXT_PUBLIC_GA_MEASUREMENT_ID = ''
    $env:NEXT_PUBLIC_NM_ANALYTICS_READY = '0'
    try {
        Push-Location $Baseline
        try {
            npm ci --prefer-offline
            if ($LASTEXITCODE -ne 0) { throw 'Baseline dependency installation failed.' }
            npm run build
            if ($LASTEXITCODE -ne 0) { throw 'Baseline build failed.' }
        } finally { Pop-Location }
        $Report = Join-Path $Repo 'qa-reports/toolux1-h1'
        node scripts/measure-toolux1-assets.mjs measure $Baseline "$Report/assets-before.json" $BaseCommit
        if ($LASTEXITCODE -ne 0) { throw 'Baseline measurement failed.' }
        node scripts/measure-toolux1-assets.mjs measure $Repo "$Report/assets-after.json" $Candidate
        if ($LASTEXITCODE -ne 0) { throw 'Candidate measurement failed.' }
        node scripts/measure-toolux1-assets.mjs compare "$Report/assets-before.json" "$Report/assets-after.json" "$Report/assets-comparison.json"
        if ($LASTEXITCODE -ne 0) { throw 'Comparison failed.' }
        Write-Host "Retained temporary baseline worktree: $Baseline"
    } finally {
        Remove-Item Env:NEXT_PUBLIC_GA_MEASUREMENT_ID,Env:NEXT_PUBLIC_NM_ANALYTICS_READY -ErrorAction SilentlyContinue
    }
}
```

Send assets-comparison.json; retain the two raw asset reports. Do not run cleanup if there is any doubt about the temporary worktree path. If npm cannot download the original locked dependencies, report the performance comparison as blocked, not passed.

## Phase H1c: manual and controlled-provider checks

- Native print: start the current analytics-disabled local build (`npm run start -- --hostname 127.0.0.1 --port 3100`) in a separate terminal. Open the English raise guide, load an example, expand Summary to copy, Print summary, verify only summary/units/assumptions appear, cancel, verify normal page returns. Repeat Spanish raise and Firefox/WebKit if native environment permits. Manual Safari is distinct from Playwright WebKit; note unavailable native browser honestly. Stop server with Ctrl+C. No need to send personal information.
- Keyboard/contrast: review focus visibility and Tab/Shift+Tab through numeric input, advanced disclosure, presets, result jump, copy/print, directory favorites and consent in both locales. Check actual contrast on light/warning/accent surfaces (WCAG 2.2 AA is the target, not a certification). Review the 38 route captures, invalid/missing/error/warning states from existing focused tests, and important caveats. Record defects with route, viewport and state; do not silently mark pending gates pass.
- Source/editorial: run `npm run check-guide-links -- --guide <slug>` for materially revised routes (all 38 candidates are in the case JSON); a successful response does not validate a claim. Review the original authoritative sources for engineering limits, safety/contract assumptions, and the deliberate corrections recorded in each checkpoint document. Resolve 404/410; document manual review of blocked/timeouts. No dates updated merely for QA.
- Real tag controlled replay: requires explicit owner approval for the exact public Google loader GET, synthetic context only; collector requests and other external traffic are blocked. First build locally with the intended public GA measurement ID and `NEXT_PUBLIC_NM_ANALYTICS_READY=1`, then start local production server on port 3100. Run `node --experimental-strip-types scripts/probe-toolux1-real-tag.mjs --allow-google-script` with `NM_TEST_GA_ID` equal to the public ID. The probe replays canonical origin from local server, tests undecided/declined/accepted/withdrawn/unsupported-query gates, private checksum canaries, actual Next client navigation from directory to guide, and real provider collector attempts (`tool_result`/`tool_export`, canonical `dl`, registered `dt` and guide slug). Clipboard success is mocked only to deterministically trigger export; GA loader is real. Inspect the synthetic report `qa-reports/toolux1-h1/real-tag-navigation-probe.json`; no collector delivery or ingestion is tested. Provider payload changes, blocked network or missing collector attempts are inconclusive/failing checks, not a pass. Stop server, restore analytics-disabled environment and run `npm run qa` after controlled probe. Actual deployed page behavior remains H3.

## Traceability gaps and decisions

1. Original standard requires a public preset schema version. F3 uses stable route/ID allowlisting without a separate version parameter. Proposed resolution: explicitly accept current immutable IDs as implicit v1 and never change their meanings; future changed semantics receive new IDs. Do not mark gate passed until owner accepts or a versioned implementation is tested. Arbitrary queries remain rejected.
2. Per-route methodology/source, full error branches, all examples, all interactive accessibility and actual network/provider checks are not established by the passing 408-suite alone. `maintenance/toolux1-h1-acceptance.json` retains these as pending with route-specific evidence. Reconcile during H1/H2; unresolved applicable correctness/privacy gates block release. Cosmetic deferred refinements recorded separately.
3. Existing file workers and fixtures unchanged. Performance probes use synthetic data and do not establish large-file throughput across every device, full privacy certification, or complete backup correctness.
4. No code or test assertion fixes for new findings should be made until an actual failure or source defect is reproduced. Do not add features, new dependencies or change analytics contracts merely to close H.

## Exit gate

H1 requires passing current ordinary QA, separate cross-browser matrix, visual and manual review, comparative assets with explained growth, local and controlled provider evidence (or a clearly documented unresolved blocker), native print verification and explicit source/acceptance review. Then H2 integrates final documents and CI preparation. H3 verifies real deployed site/analytics/canonicals. No release approval from this package alone.
