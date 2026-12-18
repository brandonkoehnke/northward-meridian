# FOUNDATIONS-1E — Final reliability and release qualification

Status: maintenance implemented; local qualification, human review, commit, PR and production verification pending. All eleven products were implemented by D2. Inventory remains 152 guides (142 EN / 10 ES), 151 tools (141 EN / 10 ES). No new product, dependency, provider event or CI default. Wave 2 production is `436a3d3` / `4202b862703d9a5d05e2edf03277eb4d8ea8fee5`. D1 commit `4d6e078b0b9a793b8df9e6a7a17d20880fcd7086`. D2 qualified application tree `7625d859322ee4af0e8cfb06b3580e6a82d74607`; E requires the exact D2 documentation-only closeout tree `bc99b2c41cbcfd79332c983df4f0f27eb03d7712`, committed by the owner on the same Wave 3 branch. The D2 commit identifier was not supplied at package preparation; check exact tree and ancestry instead of inventing it. Do not record owner print/source/screenshot confirmation without completing those checks.

## E1 — Mathematical reliability

Reproduced numerical cancellation at supported high-rate, long-horizon values. The legacy subtraction-based B1 model could leave a derived-term $1,000, 100% annual note-rate, 600-month loan outstanding at $1,000. The unrounded payment is just above interest-only, but binary floating point can lose that difference. The same instability affected contractual payments and B2 debt allocation: $100 million at 100% annual, entered $8,333,333.34/month, 262 months, old final cash approximately $5,824,324.48, independent correct $5,824,373.54 (about $49.06 difference). The correct total interest is $2,080,824,375.28. B2 was added to E1 scope because the defect was independently reproduced in its live route adapter.

- B1 known term: reuse the C2 stable remaining-term schedule, carrying past extra payments separately. Keep the entered contractual-payment branch distinct; do not force a guessed term or round monthly payments to cents. For the 600-month example the derived payment displays $83.33, payoff is month 600, modeled interest $49,000.00. The minimum sufficient entered cent is $83.34.
- B1 entered payment and B2 allocations: shared `decimal-ledger.ts` uses fixed-point BigInt with 60 fractional digits, canonical decimal representation of validated JavaScript numbers, exact annual note percentage divided by 1200 for monthly accrual, and high-precision internal rounding. Positive monetary amounts below the supported decimal quantum fail closed; input parse and reported numeric outputs remain bounded JavaScript numbers. No lender-specific cent rounding, daily interest, fees or allocation rules. B2 keeps fixed minima, recurring budget, windfalls, exact priority ties, aggregate/individual balance caps and capped payoff, and never spends unallocated cash. No float tolerance silently forgives a positive sub-cent balance. Both tools warn when a positive outstanding balance displays $0.00.
- `minimumLevelPayment` uses rational integer present-value arithmetic to find the minimum sufficient whole cent; previous cent is checked insufficient. This is not the rounded display of the derived payment. Near-zero and exact-cent boundaries remain independently tested.
- No migration of unrelated calculators or the existing C2 mortgage implementation. The old `amortizeFixedRate` routine is retained for historical pure-model regression only; the B1 and B2 live adapters no longer depend on it. Preserve existing presets and normal-range outputs within prior independently specified tolerances. Public B1/B2 editorial methods revised; no new routes. B2's previously dated December 18 metadata already matches the date of this revision.

## Executed independent evidence

`generate-e-oracles.py` uses 210-digit Python Decimal and exact Python Fraction for the alternative-payment inverse; no production code. 234 B1 guide scenarios (2,463 independently sampled schedule rows), 112 minimum-cent inverses, two other B1 boundary groups, 54 single-account B2 cases reusing the independent contractual ledger at exactly the same cash budget, eight additional multi-account B2 cases (24 independently calculated strategy ledgers). All 410 E groups passed, and all 1,430 cumulative FOUNDATIONS model groups and four source-audit groups passed. Existing B1/B2 oracles and all other historic expected fixtures unchanged. Every checked schedule maintains allocation conservation, explicit payoff status and bounded overflow. Independent fixture regeneration is reproducible. Registry/source anchors, strict pure-model TypeScript with unused locals/parameters checks, GROWTH-2, GSC, LOCALE, TOOL-UX and separately available legacy and CONTENT-8 unit suites passed. The aggregate test-guides command and batch1 are blocked in the development container by missing `@noble/hashes`, not counted as passing. Installed Next.js documentation, Next/React/ESLint/Playwright and native PowerShell unavailable; application build, lint, actual browser collection and execution are owner-local.

## E2 — Performance evidence, no automatic tuning

Observed full QA times: DEV-1 101.9 s / 408 passes; B1 117.8 / 431; B2 111.5 / 457; C1 136.2 / 484; C2 194.9 / 514; D1 218.3 / 544; D2 164.4 / 564. Different conditions and test inventories make causal attribution premature. The owner benchmark uses one candidate production build and the complete ordinary Chromium test inventory in ABBA order 8/12/12/8, with no retries. Each diagnostic run requires 571 clean required passes and only 152 expected screenshot skips, identical test identity inventory, no errors/flakiness. Compare both paired observations and mean wall time; recommend reviewing 12 local workers only when both pairs improve and mean time improves at least 10%. Host CPU busy and minimum sampled free memory are diagnostic, not exclusive browser consumption; per-test and per-file aggregate durations locate expensive cohorts. JSON/list reporting intentionally removes HTML/coverage-reporter overhead from all four diagnostic runs; real coverage gate still runs last. No CI change, no skipped required test and no automatic worker setting change. Benchmarks are not yet measured. Historical timing alone does not prove a runtime regression or improvement.

Measure baseline route static asset weights before E installation, then the same routes on the candidate build using the same locked dependencies, Node and Chromium. Inspect B1, B2, C2 mortgage control and tools directory. Distinct same-origin loaded JS/CSS assets and locally gzipped size are a size proxy, not wire transfer, latency, Core Web Vitals or device performance. A >20 KiB gzip increase on any sampled route requires review, not an automatic claim of regression. All network requests to other origins are blocked in this diagnostic. No external runtime dependencies.

## E3 — Product integrity and human acceptance

Seven new browser cases: B1 derived-term extreme, entered payment, interest-only/sub-cent and overflow; B2 high-rate payment and sub-cent/overflow; accepted synthetic analytics transport for all eleven public route contexts and consent withdrawal. Existing per-product private-input, storage, sharing, responsive, keyboard, export and mocked print tests remain in both matrices and full gate. The synthetic accepted transport runs production TypeScript through an intercepted stub, not a real analytics provider or measurement of production ingestion. Do not infer actual GA collection from this test. Real tag replay or analytics inspection requires separate owner approval, controlled synthetic inputs and the existing consent-policy workflow.

Human review: inspect all 32 fresh E images and retain previously qualified per-wave screenshots. Confirm native print preview and cancellation, source warnings, readable labels and result units, keyboard focus/disclosure, CSV/summary outputs and guide assumptions for changed B1/B2 and Wave 3 tools. Source check all eleven; 403/timeouts require manual review and 404/410 must be resolved. Source URLs alone do not validate claims. Check the following domain boundaries: savings contribution timing and required-cent interpretation; loan fixed note rate vs APR and no payoff quote; debt fixed minima/no legal priority; compensation gross cash/benefits, not take-home pay; fee-adjusted modeled yield not legal APR; real return constant entered inflation; mortgage fixed rate, manual PMI and reserve distinction; matched mortgage budget and assumed net return; opportunity cost excludes nonfinancial value; TVM inverse restrictions and signed withdrawal timing; retirement entered match cap, inflation target and illustrative withdrawal fraction. No unsupported current contribution limit or individualized investment recommendation. No new financial UI layout changes; coincident series, small mobile chart labels, dense tables and long advanced states remain nonblocking review items if confirmed usable. Automated checks and captured states do not establish exhaustive WCAG compliance, complete numerical input coverage or editorial correctness.

## E4 — Final local and production gate

Use the guarded package scripts, with D2 manual review and commit completed first. `Measure-E-Baseline.ps1` builds and measures the D2 baseline. `Install-E.ps1` checks every original and replacement file and exact Git trees before/after staging. `Qualify-E.ps1` preflights actual Playwright collection; checks sources, quick QA, before/after asset weights, ABBA benchmark, cumulative FOUNDATIONS matrix (152 cases per browser, 456 executions), legacy matrix (513 executions), populated selection (12 cases), initial screenshot selection (5 cases, serial), final full QA (571 required Chromium passes, 152 optional skips, 152/152 structural and 151/151 functional). Expected counts based on authored registration, not actual browser execution. Default 8/4/1 local workers, CI two. Candidate-specific receipts may retain clean benchmark/matrix reports on resume, not excuse later gates. Evidence archive includes 32 images and SHA-256 hashes, benchmark summary and raw reports, route size comparison, both matrices and receipts, source logs, collections and coverage. Final coverage report always from full gate. Review actual evidence and disposition remaining observations before committing. No test weakening or retries of functional failures.

After owner accepts local evidence, append factual final qualification results; commit E and review entire Wave 3 PR. Wait for required GitHub `qa` and human review before merging; no bypass. On synced main verify merged tree, Vercel Ready for the correct commit, then `npm run verify:production -- --all` (expected 166 total sitemap entries, 152 guides, 151 tools, all canonical routes/directories). Smoke-test five new/revised routes and fixed public examples, no private inputs in URLs. Submit IndexNow only after live HTTP/canonical/sitemap checks: the three new D1/D2 routes plus materially revised B1 and B2. HTTP acceptance does not guarantee indexing. No production release, real analytics ingestion, measured acquisition or revenue claim as of this implementation record. Separate remaining GA and historic production smoke acceptance should be tracked explicitly, not silently assumed.

## Strategic next step

FOUNDATIONS-1 product development is complete, but the initiative closes only after release acceptance. Follow the approved CONTENT-9 -> active DISTRIBUTION-1 -> FLAGSHIP-1 -> FOUNDATIONS-2 direction. Keep CONTENT-9 selective; no more broad readiness initiatives unless a real blocking defect is identified. Shift emphasis toward acquisition and usage measurement after MVP, with January 10, 2027 strategic review. No external outreach, publishing, analytics account changes or indexing without owner action.

## Final engineering qualification

Status: Qualified for Wave 3 release.

D2 parent commit:
0215a6f888bd617e38bf2b04b3b654efbc5e7439

Qualified application and test candidate tree:
3d72a71b7381cab85fea1d15ceb9c12e0747a7f5

### Final regression results

| Verification | Result |
|---|---|
| Combined FOUNDATIONS model groups | 1430/1430 passed |
| E mathematical regression groups | 410/410 passed |
| Source-audit groups | 4/4 passed |
| FOUNDATIONS cross-browser matrix | 456/456 passed |
| FOUNDATIONS matrix runtime | 245.2 seconds |
| Legacy cross-browser matrix | 513/513 passed |
| Legacy matrix runtime | 261.4 seconds |
| Matrix failures or flaky results | Zero |
| Matrix evidence resumed | No |
| Full Chromium regression | 571 passed |
| Optional screenshot tests | 152 skipped |
| Structural coverage | 152/152 |
| Functional coverage | 151/151 |
| Full release coverage gate | Passed |
| Full QA runtime | 168.2 seconds |
| Complete qualification runtime | 1240.1 seconds |
| Screenshot integrity | 32/32 verified |
| Benchmark report integrity | 4/4 verified |
| Matrix receipt integrity | 2/2 verified |
| External source-link checks | 38/38 successful |
| Visual and editorial review | Owner verified |
| Native print and cancellation | Owner verified |

### Worker benchmark

| Run | Workers | Wall time |
|---|---:|---:|
| A1 | 8 | 107.043 seconds |
| B1 | 12 | 125.175 seconds |
| B2 | 12 | 113.051 seconds |
| A2 | 8 | 123.747 seconds |

Eight-worker mean: 115.395 seconds.
Twelve-worker mean: 119.113 seconds.

Twelve workers provided no consistent performance
improvement and consumed substantially more memory.

Retain eight local workers and two CI workers.
No coverage reductions or configuration changes.

### Application asset comparison

| Route | Before gzip bytes | After gzip bytes |
|---|---:|---:|
| Loan amortization | 173603 | 175798 |
| Debt payoff | 174028 | 174558 |
| Mortgage cash flow | 174668 | 174345 |
| Tools directory | 161828 | 161828 |

All asset comparisons passed the implemented review
thresholds. These measurements are not network latency
or Core Web Vitals measurements.

### Mathematical maintenance

The B1 amortization and B2 debt allocation numerical
conditioning defects have been corrected and qualified.

The complete independent mathematical regression and
cross-browser qualification passed.

### Remaining maintenance

Nonblocking UI improvements remain deferred:

- Mobile chart label readability.
- Coincident comparison chart series.
- Dense mobile financial schedules.
- Advanced interface length.
- Display precision.

No production deployment, actual search indexing or
real GA ingestion is claimed by this qualification.

All eleven FOUNDATIONS products are implemented and
locally qualified.

The candidate contains 152 guides and 151 interactive
tools, with no new runtime dependencies.

Next action: Wave 3 pull request, production
verification and FOUNDATIONS-1 release closeout.

Recommended subsequent initiative: DEV-2, a narrowly
scoped change-aware development qualification workflow.

Comprehensive production release protection must
remain intact.

## Wave 3 production closeout — December 18, 2026

Owner reported 166 sitemap URLs, HTTP 200, matching canonical and sitemap inclusion for the three Wave 3 products and two repaired loan/debt products. All five IndexNow submissions were accepted (HTTP 200); actual indexing is not guaranteed. Final pre-merge committed tree `a821f75481bedc1fed73231f6905e2bb7b3abf87` (`c7f5eae`). FOUNDATIONS-1 production route verification is complete; actual merge SHA, deployed interactive smoke and real GA ingestion were not supplied. 152 guides and 151 tools. DEV-2 is the next bounded development initiative; existing nonblocking UI backlog remains deferred.
