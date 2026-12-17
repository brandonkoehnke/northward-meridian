# TOOL-UX-1 — Checkpoint A: Baseline, requirements and implementation cohort

## Current implementation status — H2, December 17, 2026

A–G delivered 38 selected route upgrades; site remains 141 guides/140 tools. Individual checkpoint records B–G retain model decisions; H1 records qualification and corrections, H2 reconciles acceptance and release blockers. The original A evidence index and cohort below are historical snapshots, not a current feature matrix. `TOOLUX1_CAPABILITIES.md` is the reusable product inventory. The A lexical audit is not a durable acceptance gate: retain its historical CSV and optional scanner; use current registry/anchor validation and explicit runtime tests. Do not add a stale snapshot count assertion to normal QA; H1's exact cohort/inventory check is release-specific and should be intentionally reconciled as inventory grows. H2 does not rewrite app code or regenerate the audit. No release until applicable outstanding checks are resolved or specifically dispositioned with owner approval.

Historical Checkpoint A (2026-12-16): planning-only snapshot before B–G implementation. Baseline Git archive comment: `52017214e81e5eee465006a05f7df970207801f0` (merged LOCALE-1). Archive SHA-256 `962bcedc0904ac3e88d143d4d69b2c429ae6dbb2e7fa0aca0b7fa54930248640`; ZIP integrity passed; 571 original files. The archive is not a Git object database, so the comment is its declared commit and owner must check HEAD before installation. Existing files remain byte-for-byte unchanged. Owner previously reported LOCALE-1 full QA 332 passes, 141 optional skips, 141/141 structural and 140/140 functional; hosted CI, dedicated cross-browser execution and production closeout/IndexNow were not independently confirmed in the conversation. Verify those separately; do not invent evidence.

## 1. Inventory and source evidence

Registry: 141 published guides, 140 interactive tools, 130 EN and 10 ES; 72 calculators, 48 decision checks, 20 utilities. All 140 literal anchors matched source. Eight actual EN/ES guide pairs are preserved. `analytics/tool-ux-capabilities.csv` contains one row per published tool, registry identity, locale/translation, topical clusters, proposed cohort focus, source files and first matching line per file for each marker. No private analytics data, user inputs or credentials. Existing `analytics/tool-capabilities.json` is a separate GROWTH-2 event eligibility inventory and remains unchanged.

Reproduce from repository root (Node 24 owner environment; tested here on Node 22.16.0):

```sh
node --experimental-strip-types scripts/toolux-audit.mjs --check
node --experimental-strip-types --test tests/unit/toolux1-audit.mjs
npm run validate-tools
```

Use `--write` to intentionally regenerate the CSV after source changes. Checkpoint A snapshot is a baseline evidence index; do not overwrite it mid-checkpoint without preserving the baseline (Git commit or separate dated export). The focused audit tests are deliberately not yet in the permanent QA chain; they assert this cohort and this snapshot, so refresh/convert to durable contract tests at H rather than impose a stale snapshot gate on future releases.

### Source screening results

| Marker | Routes with candidate evidence (out of 140) |
| --- | ---: |
| Method note / methodology wording | 11 |
| Explicit formula/equation wording | 10 |
| Worked-example wording | 13 |
| Assumptions/exclusions wording | 65 |
| Preset/demo/sample wording | 6 |
| Reset candidate | 84 |
| Clipboard candidate | 20 |
| Download candidate | 13 |
| ARIA invalid/error/alert candidate | 72 |
| Live status candidate | 132 |
| Disclosure element | 16 |
| Comparison wording | 87 |
| Local processing wording | 18 |
| Progress candidate | 12 |
| Cancel candidate | 3 |
| Explicit result marker | 63 |
| Result-scope marker | 63 |
| Legacy trackEvent call | 107 |

These are heuristic source indicators, not actual feature coverage or deficits. Search includes literal anchor-containing TSX files and statically reachable relative/shared utility TSX imports. For editorial method/example/assumption/local-processing wording it also includes the guide page. Two page-anchor routes include the entire page in UI scope. Shared implementations can create evidence for a route even when a conditional branch is unavailable. Comments, names, source URLs or unrelated copy may match. Alternate terminology, math without the word formula, escaped text, dynamic imports, wrappers or helper code may be missed; `not-detected` means not found by this scanner, not absent. For example, the existing I2C guide explains equations without the exact formula keyword, and Remote Work includes an explanation without matching these specific markers. The 63 result markers are this scanner's scope, not a correction to the earlier 64-marker GROWTH-2 inventory or evidence of event delivery. Legacy trackEvent calls are retired by the current bridge, not proof of private data transmission. Manual verification of every applicable cohort capability remains part of C–H.

### Targeted source observations and implications

- `app/guides/how-much-raise-changing-jobs-worth-it/BreakEvenRaiseCalculator.tsx` and `app/guides/idle-or-turn-car-off-fuel-efficiency/IdleVsShutdownCalculator.tsx` strip nonnumeric characters and use zero fallback for nonfinite values; raise also clamps several values. This is a concrete correctness/UX risk for malformed or intermediate values. Preserve valid-input outputs; add explicit draft validation, field errors, not-available states and boundary tests. Do not change calculation assumptions to hide the issue.
- `app/guides/compare-commute-costs/CommuteCostCalculator.tsx` already provides current/proposed comparison, validation, component table, copy and reset. Reuse the approach and independently verify it; do not build an unnecessary comparison engine. `RemoteWorkValueCalculator.tsx` already separates cash and recovered time and checks ranges, but uses page-specific fields/results. Compare the two before extracting shared primitives.
- `app/components/utilities/FilePreflightTool.tsx` already has in-memory sample loading for CSV, text, metadata and subtitles, including localized CSV samples; `UtilityUI.tsx` implements reusable file selection, status and redacted report controls. Six registered routes reach that shared sample component (EN/ES CSV and EXIF, EN text and subtitle). Do not rebuild it. Strengthen independent example outcomes, input/sample labels, branch-specific privacy and test coverage. EXIF demo remains synthetic. The shared code uses the real job engine; actual sample behavior still needs browser checks.
- `FileChecksumChecker.tsx` already provides incremental progress, cancel, SHA-256 comparison, copy, reset and technical limits. Add deterministic demonstration with independently known digest and test mismatch/invalid states. `PhotoDateChecker.tsx` already guards generation/stale results and reads locally with bounded sizes; add independently validated sample JPEG/JSON and preserve timestamp uncertainty.
- I2C guide explicitly describes lower/upper resistance bounds and parallel tolerance, despite the lexical scanner missing a formula marker. The op-amp guide distinguishes insufficient data. Use these existing domain explanations; verify against their engines and relevant authoritative references. No engineering safety certification.
- `GuideLayout.tsx` already supports a `leadTool` slot. Do not move every guide to a new layout; use it only when appropriate. `GuideMethodNote` and existing utility primitives are extraction candidates. `AnalyticsPreference.tsx` has both localized consent copies and shared storage. Compact mobile notice without rewriting the consent/withdrawal mechanism. `GuideAnalytics.tsx` watches trusted actions and explicit ready markers, and `analytics.ts` gates fixed public metadata. Preserve that privacy contract.

## 2. Cohort decision

`maintenance/toolux1-cohort.json` contains exact 38 registry slugs, checkpoint and proposed route focus. 34 EN and four ES, all resolved; four Spanish routes have corresponding selected EN routes. Counts: finance/career 8, automotive 5, home/energy 5, engineering/technical 6, data preservation 10, Spanish equivalents 4. This is a substantial upgrade cohort, not 38 new guides or unique engines. Actual user demand is not established for every selected tool. Prioritize raise, idle, photo-date and photo-date troubleshooting based on known GSC signals; six distribution/flagship-adjacent utilities get a coherent workflow. Other routes were selected for model diversity, code reuse and foundational relevance, not fabricated traffic. Highest-traffic parcel-locker guide remains a future distribution/maintenance candidate; no claim of UX deficiency. Existing paired EN/ES raise, GAP, EXIF and CSV should be qualified together; don't wait to test Spanish until H. The two unpaired ES guides are not falsely paired. If a material safety/privacy/math flaw is discovered outside the cohort, address or explicitly log it; don't turn A into a full redesign.

### Bounded advanced-feature targets

| Feature | Initial route targets (subject to domain feasibility verification) |
| --- | --- |
| Two-scenario comparisons | Commute (existing), raise, highway speed, auto refinance and/or mortgage points (at least three routes including preserved existing comparison; at least two substantive new/enhanced comparisons) |
| One-variable sensitivity | Raise, highway speed, heat-pump water heater (three bounded examples; verify actual model and assumptions) |
| Accessible chart/table | Highway speed and heat-pump water heater (two selected result relationships; table/text equivalent mandatory) |
| Reverse solving | Photo print dimensions/resolution and freelance target hourly rate or LED resistor constraint (two domain-specific candidates; existing algebra counts only if new explicit solve/verify interaction; no unsafe constraint inference) |
| Public preset share links | Raise EN/ES and one additional decision calculator; public IDs only, no raw input state; reject malformed/unknown states |
| Sample file workflows | Six shared preflight routes retain/verify demos; extend photo date, checksum, duplicate and folder comparison, and filename example where useful; no destructive file operations |
| Favorites / recent | Directory and guide navigation pilot in both locales; public slugs only, no inputs/history of values, bounded and clearable; recent history opt-in |
| Print and copy | Reusable lightweight styles and actions on relevant pilots; no general PDF service |

Feasibility review may substitute another selected route where math or privacy does not support a feature; document the reason and retain bounded delivery intent rather than make a misleading claim or delay distribution indefinitely. No mandatory 38-way charts, sensitivity or reverse solving. Every selected route receives substantive contract improvement or explicit evidence it already meets the applicable contract plus additional verified improvement; do not count cosmetic shared changes alone as completed retrofits. New FOUNDATIONS-1 calculator is the first fresh implementation of the validated standard, not added to current 141/140 inventory.

## 3. Implementation sequence and exit gates

| Checkpoint | Output | Exit gate |
| --- | --- | --- |
| A | Source inventory, strategy, quality contract, cohort | Reproducible exact membership and owner commit |
| B | Composable shared primitives (result, notice, assumptions, methodology, example/preset/actions, error and units) built from real implementations; small reference integrations | Valid existing behavior preserved; accessible EN/ES rendering; typed interfaces, tests; no new dependencies |
| C | 18 finance/career, auto and home/energy routes | Domain-correct examples, comparisons/sensitivity, input validation, related links; paired locales reviewed as engines change |
| D | Six engineering/technical routes | Units, provenance, checked equations, bounded reverse/visual results and no-solution/insufficient-data branches |
| E | Ten data preservation routes | Safe synthetic file/sample paths, progress, cancel/error, local export/privacy, no stale completion; keep fixture bytes |
| F | Platform UX | Compact consent notice, directory discovery, localized favorites/recent, public preset routing and print; privacy/keyboard/mobile tests |
| G | Four Spanish equivalents and final cohort reconciliation; shared component rollout only where valid | 38-route per-capability checklist with documented N/A and verified outputs, no unbounded mass retrofit |
| H | Full qualification and release | QA, targeted cross-browser and visual, performance comparison, privacy probe, editorial/link check, hosted CI, production verification, documentation and targeted notifications |

Checkpoint A is planning/source audit only. No React/Next code changes or new dependencies in A. Before B, read exact installed Next.js docs as AGENTS.md requires; if unavailable, use owner-local environment/document excerpts and do not claim build qualification. Establish recovery commits after each checkpoint. Keep protected CONTENT-8 fixture bytes and current registry paths/anchors. Do not perform new architecture or analytics infrastructure work. Preserve the agreed sequence and January 10 review. Follow `TOOL_UX_STANDARD.md` for precise gates and `TOOL_UX_STRATEGY.md` for forward roadmap.

## 4. A validation and installation

Additive package: seven new repository files, no existing replacement or deletion, no package/dependency changes. Archive integrity passed; Node 22.16.0: four focused audit tests passed, inventory `--check` passed, registry anchor check passed. Owner Node 24 and Git staging verification pending. Full build/browser tests not executed for A (no public runtime changes); they remain mandatory at H and after substantial implementation checkpoints. The source audit cannot establish runtime accessibility, UX completeness, current production behavior, calculation correctness or privacy verification. No external action or live deployment performed. At B, record baseline asset/performance and controlled privacy test conditions before UI changes. Existing LOCALE-1 production closeout is still a separate outstanding verification unless owner already completed it.
