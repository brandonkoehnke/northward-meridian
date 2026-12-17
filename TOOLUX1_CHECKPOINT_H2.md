# TOOL-UX-1 H2 — release preparation and acceptance

Date: 2026-12-17. This is the documentation/evidence closeout candidate, not a release or assertion of full manual acceptance. Owner branch `growth/tool-ux-1`; G HEAD `bd0a831531487a1bdabc999764586aed05a0578e`; H1 20 staged files reconstructed from the prior package and exact conversation edits. H2 changes documentation/acceptance only. No runtime code, dependencies, registry, guide dates, sitemap or test expectations changed by H2. The installer checks the exact committed A–G inventory and staged H1 file/blob set, clean unstaged state and absence of untracked files, then stages only H2 docs. It fails closed if a local correction differs; reconcile actual Git diff rather than overriding local files. No Git cleanup, push, merge or deploy performed.

## 1. Release notes and qualified evidence

| Gate | Disposition and scope |
| --- | --- |
| Selected tools | 38/38 primary implementation and selected example workflows; 141 guides/140 tools retained (130 EN/10 ES), 8 guide pairs. |
| Standard regression | Owner final 408 required passed, 141 optional skipped, 141/141 structural and 140/140 functional, 173.0 s. |
| H1 cross-browser | Uploaded `results.json` 513 expected passed, 0 unexpected/flaky/skipped; 171 per Chromium/Firefox/WebKit; ~354.1 s. Includes 38 route cases, 3 extra inventory/canary checks and focused suites per engine. 921 total final browser executions across the two suites, not distinct tests or exhaustive coverage. |
| WebKit repair | 95/95 shared-component stress and 60/60 keyboard stress; 171/171 independent WebKit; final matrix passed. Numeric/decimal/preset/reset/result-jump, directory and file preflight readiness guards; explicit focus and preset-arrival test assertions. See H1. |
| Protected inputs | Original archive vs reconstructed G: 17/17 protected fixture files, registry, sitemap source and lockfile byte-identical; H1/H2 did not touch them. |
| Performance | 12 measured routes; max +10.32 KiB initial gzip; shared +2.37 KiB; no route above 20 KiB investigation threshold. No observed extra on-demand worker size in tested workflows; not a full dependency graph. Same Node v24.19.0, Chromium 159.0.8154.6, lockfile. |
| File responsiveness | Three additional repetitions each: medians baseline/candidate Photo Date 69.0/70.2 ms, CSV 126.9/83.1 ms, EXIF 111.1/78.2 ms, SHA 8 MiB 257.8/255.3 ms. Original EXIF anomaly not consistent. No material regression observed, no statistical/CWV claim. |
| Controlled provider | 18/18 passed, 3 loader GET allowed, 8 blocked collector POSTs; batched start/result/export have canonical SHA route/title, referrer `/tools`, fixed metadata; no private canaries. No pre-consent/declined/unsupported-query/post-withdrawal external traffic observed in tested phases. No ingestion or deployed behavior tested. |
| Native printing | Owner confirmed EN/ES raise print and cancel/restoration; native browser specifics not independently checked. Shared print simulation also passed. |
| Visual evidence | 152 correct initial/expanded Chromium captures (38 x 2 widths x 2 states); all screened at reduced contact-sheet scale for broad layout only. Long expanded mobile pages and prior F/G observations in backlog. Full-resolution visual and contrast/semantics approval remain open. |
| Editorial/methodology | Prior model tests and selected numerical evidence preserved. External source reachability and complete per-route editorial comparison remain open; not certified from snapshots. |
| Production | Not released. Hosted CI, Vercel, actual consent/payload, property settings and ingestion checks outstanding. |

Evidence register `maintenance/toolux1-h1-acceptance.json` preserves exact routes, source files, selected example evidence and pending applicability items. It records raw evidence archive SHA256 and reconstructed staged H1 tree. Browser/performance reports were generated before the staged tree was recorded, so this is reconciliation, not a claim that artifacts were originally cryptographically bound to the tree. Keep raw archives, request reports and private identifiers outside Git (`qa-reports/` ignored). Only summary evidence is committed.

## 2. Acceptance decision: immutable public preset IDs

Original A standard required explicit schema version. F3 uses seven strict route/ID pairs with canonical-clean URL and registered anchor. Proposed acceptance: treat the exact existing IDs as implicit version one; no new URL parameter. Preserve existing scenario meanings. If a future change materially alters inputs/assumptions/meaning, issue a distinct public ID and retain or explicitly retire the previous example; never quietly repurpose it. Model correctness fixes still take precedence over preserving wrong output, with transparent disclosure if necessary. Never encode actual private state. Owner must explicitly accept this disposition before release (or implement explicit version and requalify); H2 changes the proposed standard, not application behavior.

## 3. Remaining manual acceptance — one consolidated review

This is a bounded review of the existing cohort, not a feature expansion. Mark route items pass only for documented evidence; use not-applicable with reason, or pending with specific blocker. Do not blanket-approve based on the 513 tests. Owner can delegate editorial review but must explicitly approve disposition of any unresolved applicable requirement. Correct genuine correctness/privacy/accessibility defects before release; backlog cosmetic issues only after they are reviewed. Review actual full-size initial/expanded captures and applicable warning/error/invalid states from prior checkpoints; confirm readable labels, no truncation of necessary caveats, keyboard focus/order, contrast on neutral/accent/warning surfaces, and text alternative for charts. Confirm each offered example, reset/recovery, summary/print applicability, and locale wording; use existing independent tests and checkpoint evidence rather than repeat validated arithmetic mechanically. Source/claim reconciliation includes actual engine, units, signed values, rounding and limitations; safety and contract assumptions receive priority. Native print tested on two representative routes, not all 25 print-capable pilots. Retain explicit pending statuses in the register where evidence is insufficient.

Local dry-run source inventory parsed 38/38 route folders and 108 per-route external literal URL references (not deduplicated across routes). No network requests were made. Use the cohort source files listed in register. For each route, run existing link checker; store output locally (not Git). A live 200 is not claim verification; review official sources for model assumptions. Resolve broken links or explicitly document inaccessible source with replacement/verified claim evidence. No date bump merely for checking links. Example PowerShell (from root):

```powershell
$Register = Get-Content maintenance/toolux1-h1-acceptance.json -Raw | ConvertFrom-Json
$Dir = 'qa-reports/toolux1-h1/source-review'
New-Item -ItemType Directory -Path $Dir -Force | Out-Null
foreach ($Route in $Register.routes) {
    npm run check-guide-links -- --guide $Route.slug 2>&1 | Tee-Object -FilePath "$Dir/$($Route.slug).txt"
    if ($LASTEXITCODE -ne 0) { Write-Warning "Review link-check failure: $($Route.slug)" }
}
```

Record an actual manual disposition in `maintenance/toolux1-h1-acceptance.json` with short evidence and any explicitly approved deviation, including public preset version decision. No raw external-response data, identifiers or personal files in Git. Use H2 review worksheet included as the register's source files + route checks. Do not mark all routes accepted merely because a link checker exits 0. The A lexical audit remains historical; no fixed stale CSV gate is added to ordinary QA. Future releases retain dynamic registry coverage and intentionally update historical H1 counts when expanding inventory.

## 4. Before commit and PR

1. Install H2 (exact staged H1 verified); inspect `git diff --cached --stat`, `git diff --cached --check`, `git status --short` and actual acceptance register. Complete §3 and version decision. H2 package itself is not approval to release. No additional feature work.
2. Stop manual production server; restore normal analytics-disabled local build and clear temporary probe environment variables. Run `npm run qa` as the final ordinary release gate. Documentation-only edits do not invalidate already-passing H1 matrix if runtime/test source hashes match; if runtime/test changes are necessary, rebuild and rerun affected three-browser tests and full QA, plus full H1 as appropriate. Save evidence outside Git. Record actual staged tree (`git write-tree`) before commit, inspect no ignored/private artifact is staged. Commit H1 and H2 together from the qualified staged state (one commit; do not claim separate H1 commit). Suggested message: `TOOL-UX-1H: Qualify cross-browser behavior and finalize release documentation`. Report actual commit, clean status and final QA output.
3. After owner acceptance, push branch and open PR against `main`. Verify required hosted `qa` and human review; no bypass. Do not add a feature or new guide before this release. Record merge hash, Vercel deployment ID and live verification evidence.

## 5. H3 production checklist (owner executes after acceptance)

- Synchronize main after merge; verify Vercel deployment matches merge commit. Run `npm run verify:production -- --all`; expect 141 guides/140 tools, 155 total sitemap URLs and actual locale pairs/anchors; inspect canonical, robots, alternate, directory and public preset direct links. Verify app behavior on a fresh context, including representative calculators, EN/ES directory and local-file example. Do not send private inputs.
- Verify GA property configuration: enhanced measurement disabled, no advertising/Google Signals, email redaction, granular location/device settings (previous admin uncertainty); confirm deployment environment flag and property ID. Use consent-undecided, declined, accepted, withdrawal workflows with explicit owner permission. Distinguish real-network context checks from ingestion; controlled blocked collectors do not establish reports. Check actual page location/title/slug and no private query/file input data; do not enable extra data collection. Report actual ingestion only with observed evidence. If privacy problem, disable affected measurement and resolve before approval.
- IndexNow only after verified live deployment, for materially revised canonical guides (38 are candidates, not blind submission list) and materially revised supporting pages if appropriate. Reconcile earlier LOCALE-1 new route submissions if still unconfirmed. No submission of preset/hash URLs or QA/docs-only changes. Use `npm run indexnow -- --url /guides/<slug>` (Spanish canonical where applicable); preserve actual result and errors, no indexing guarantee.
- Record H3 release status in HANDOFF/README or dated closeout, then start FOUNDATIONS-1 gap audit. Keep Jan 10 review. No extra major readiness release before distribution; prioritize existing scope and actual evidence. Retain optional baseline worktree until acceptance, then identify exact path via `git worktree list`; use `git worktree remove <exact-path>` without force if desired, never manually delete .git or prune during release.

## Source availability closeout - 2026-12-17

- Reviewed 108 external references across all 38 selected tool routes.
- Automated checks: 106 successful responses, two warnings, zero confirmed broken links.
- DigiKey LED Series Resistor Calculator: HTTP 403 during automated checking; owner manually confirmed the calculator loads correctly.
- FuelEconomy.gov driving habits reference: HTTP 503; owner confirmed an official site maintenance notice.
- Retain both references. Recheck FuelEconomy.gov during the January 10, 2027 strategic review.
- Source availability does not independently establish methodological accuracy.
- No guide content, publication date, or source URL changes required.

