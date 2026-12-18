# FOUNDATIONS-1 D1 — Opportunity cost and time value of money

Status: implemented; local application and browser qualification pending. Wave 3 intermediate checkpoint, not a production release. The reconstructed 699-entry Wave 2 source tree is `4202b862703d9a5d05e2edf03277eb4d8ea8fee5` (C2 commit 67ea22e). The owner confirmed Wave 2 merge, production routes/canonicals/sitemap and four accepted IndexNow submissions. The actual Wave 2 merge commit is established from the synchronized local repository by the installer; do not substitute a reconstructed commit hash.

## Products

- `opportunity-cost-calculator`: basic one-time spending comparison; advanced recurring spending, retained cash rate, inflation and optional fixed-rate debt. Equal initial and recurring cash resources for spend, retain cash, invest and pay debt first. Debt-first applies available principal at time zero, preserves the original regular payment, applies monthly extras, and invests freed payments/unused surplus. Every alternative receives the same scheduled payment budget and discretionary funds. Terminal comparison is assets less modeled debt; no modeled use/resale value of spending. Separate growth above discretionary cash from the total invest-versus-spend difference. Report nominal and start-period purchasing power, comparative chart/table and detailed CSV.
- `time-value-of-money-calculator`: solve FV, PV, periodic payment, effective annual rate or earliest whole-period target crossing (at least/at most). Annual or monthly cadence, ordinary or beginning-of-period cash flows. Positive payments deposit, negative withdraw; nonnegative balances required throughout, including before growth in beginning timing. Rate inverse intentionally limited to nonnegative deposits with identifiable growth exposure; zero exposure, unreachable targets, unsupported signed inverses and bounds produce explicit outcomes. No irregular timing, leverage, negative balances or generalized IRR. Show solved inputs, factors, residual, signed payment and growth, detailed projection and CSV. Annual projections use a table, monthly also a chart.

Both tools reuse the financial form, hydration, results, copy/print, export, example sharing and discovery infrastructure. Six new immutable public IDs: spend-once-v1, monthly-spending-v1, debt-choice-v1, future-lump-v1, present-lump-v1, monthly-payment-v1. English-only; no private values in URLs, storage or telemetry, no runtime external services. Previous tool implementations and dependencies are preserved. Both new guides connect to the saving/investing task and relevant existing tools; no migration of old calculation engines.

## Mathematical conventions and checks

`lib/finance/opportunity.ts` uses the existing stable fixed-term baseline and an immediate-principal offset. Loan note interest is monthly; cash and net investment growth use effective annual assumptions converted to monthly rates. Month zero occurs before first interest; monthly allocations occur after growth. The recurring regular debt payment is never recast after an extra payment. Zero horizon and immediate payoff are valid. `lib/finance/tvm.ts` uses shared contribution factors and stable rate conversion, analytic FV/PV/PMT, bounded monotone rate solve for eligible deposit patterns, and whole-period target scan. Maximum input balance/payment magnitude $100 million, modeled balance $1 trillion, annual returns -99% through 100%, 50 years maximum; no silent extrapolation. An inverse must also pass the forward path check.

Illustrative independent examples (not forecasts): $1,000 at 5% effective annual return for five years = $1,276.28; growth above principal $276.28. $100 initially plus $100 each month at zero growth over 12 months = $1,300. $1,200 zero-rate loan with 12 payments of $100 and $600 discretionary cash now plus $100 monthly: debt-first clears in month 3, baseline in month 12; equal retained/invested/debt-first terminal assets of $1,800 at zero returns. Present value of $10,000 in five years at 5% = $7,835.26. $1,000 initially plus $100 annual deposits at 5% for five years = $1,828.84 end timing / $1,856.47 beginning timing. $1,000 now to $2,200 in 12 months at zero return requires $100 monthly. An at-least $1,550 target from $1,000 with $100 monthly and zero growth is first crossed in month 6 ($1,600), not at a fractional month.

## Executed development verification

- Independent 70-digit Python Decimal generator (no imports from production TypeScript): 58 opportunity cases, 4,888 sampled branch-month rows, 395 TVM cases, 8,510 period rows. Long conditioning sweeps sample independently expected rows while checking each actual modeled cash-flow row; 38,173 actual opportunity branch rows checked for conservation. Independent totals are retained for every scenario. Four additional unit groups cover boundaries, conventions, exports and discovery.
- D1 model groups 457/457; combined FOUNDATIONS model groups 887/887; source audit 4/4. Legacy TOOL-UX 63/63, LOCALE 6/6, GROWTH-2 19/19, GSC 33 passed and one existing skip. Available historical guide batches 66–131, file QA, coverage, GROWTH-1 and five CONTENT-8 suites pass separately. All 17 protected CONTENT-8 fixtures remain unchanged. Strict pure-model TypeScript check and 15 modified-source syntax checks passed. Registry 151 guides, 150 anchors (141 EN guides/140 EN tools, 10 ES each).
- Actual Playwright execution, native PowerShell, full Next build/lint/React type integration, deployed source-link checks, visual review and native print are pending owner-side. The full aggregate guide test command is blocked by unavailable @noble/hashes; installed Next/React/Playwright and installed Next documentation are unavailable in the development environment. Do not claim those checks passed. No new dependencies.

## Local acceptance plan

| Gate | Expected |
|---|---:|
| New D1 browser cases | 28 |
| Combined FOUNDATIONS cases per browser | 126 |
| Chromium/Firefox/WebKit matrix | 378 |
| Populated D1 visual tests | 28 |
| Initial full-guide screenshot tests | 2 |
| Final full Chromium pass / optional skip | 544 / 151 |
| Structural coverage | 151/151 |
| Functional coverage | 150/150 |
| D1 evidence screenshots | 16 |

Counts are static registration expectations pending actual collection and execution. Retain eight-worker functional, four-worker populated, serial initial screenshot capture; CI functional budget two. Same-parent and same-candidate matrix receipt may be resumed with intact passing report/hash. Actual full gate runs last. Review source warnings, screenshots and native print/cancellation for both products. Do not publish D1 separately. D2 retirement and E final Wave 3 release/legacy matrix follow; the documented B1 extreme-rate/long-term amortization conditioning issue must be corrected and regression-qualified before final FOUNDATIONS acceptance. Reassess QA runtime and minor shared UI backlog without unnecessary scope expansion.

## Final checkpoint qualification

Status: Qualified for checkpoint commit.

Parent production commit:
436a3d3a01bbaf25f7e89fe45d9dd0d28b33aa8d

Original implementation candidate tree:
3a5ff5e3cb5f3cd66d9addb89f4c3e0bef05c0a4

Corrected and qualified application and test tree:
70cd2b697cf4d944d7bf3b4189b93b7be37013a2

### Local qualification correction

The initial local qualification exposed two source-quality
issues during ESLint:

- A TVM variable that was never reassigned used let
  rather than const.
- The opportunity-cost interface imported an unused
  decimal formatting helper.

Both were corrected without changing mathematical
behavior, production calculation semantics or test
assertions.

The complete model and source-audit suites passed
after the correction.

### Qualification results

| Verification | Result |
|---|---|
| D1 model unit groups | 457/457 passed |
| Combined FOUNDATIONS model groups | 887/887 passed |
| Source-audit groups | 4/4 passed |
| Aggregate test-guides | Passed |
| ESLint | Passed after correction |
| Production build | Passed |
| FOUNDATIONS cross-browser matrix | 378/378 passed |
| Unexpected or flaky matrix results | Zero |
| Matrix runtime | 241.3 seconds |
| Matrix evidence resumed | No |
| Local functional workers | 8 |
| Populated visual workers | 4 |
| Initial screenshot workers | 1 |
| Visual archive | 16/16 reviewed |
| Screenshot SHA-256 integrity | 16/16 verified |
| Full Chromium regression | 544 passed |
| Optional screenshot tests | 151 skipped |
| Structural coverage | 151/151 |
| Functional coverage | 150/150 |
| Full release coverage gate | Passed |
| Full QA runtime | 218.3 seconds |
| Native print and cancellation | Owner verified |

Visual review identified no release-blocking issues.

Nonblocking observations include coincident comparison
chart series, dense mobile financial tables, small chart
labels and lengthy advanced mobile states.

Full QA runtime continues to increase faster than the
required Chromium test inventory. Evaluate scheduling,
CPU utilization, build overhead and worker allocation
during final FOUNDATIONS closeout.

Do not reduce test coverage to improve execution time.

The legacy 513-test cross-browser matrix remains deferred
to final Wave 3 release qualification.

The older B1 amortization numerical-conditioning issue
remains a required final closeout maintenance item.

No D1 production deployment or real analytics ingestion
is claimed.

This documentation-only closeout preserves the qualified
application and test candidate without changing runtime
behavior.

Next checkpoint: FOUNDATIONS-1D2.
