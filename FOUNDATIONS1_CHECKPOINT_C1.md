# FOUNDATIONS-1C1 — Rate conversion and purchasing power

Status: implemented candidate; owner qualification pending. Do not commit, push, merge or deploy until the corresponding checkpoint and wave gates pass.

## Recovery point and scope

Wave 1 was merged via PR #20, `669d0e7` on main, exact tree `b3782ff6d9978388b6ac864d967366a66c7a1ccf` (675 tracked entries). Owner confirmed Vercel Ready, 4/4 HTTP/canonical/sitemap checks, sitemap 159 URLs, four IndexNow HTTP 200 acceptances and clean synchronized main. Those checks do not prove actual indexing or GA delivery. C1 installs on `growth/foundations-1-wave2` from that exact clean production baseline. No user-facing modification to an existing calculation engine; shared inflation adds two pure functions, rate helpers remain unchanged. No dependency or lockfile changes, new analytics event types, personal storage or new external runtime services.

| Product | Route | Basic modes |
|---|---|---|
| 146 APY / APR / Effective Rate Converter | `/guides/apy-apr-effective-rate-converter` | Nominal to effective, effective to nominal, separate fixed monthly borrowing yield |
| 147 Real Return and Purchasing-Power Calculator | `/guides/real-return-purchasing-power-calculator` | Real return and growth, fixed future purchasing power, required nominal return |

Candidate 147 published guides, 146 tools, 137/136 English, 10/10 Spanish. Both use existing ToolUX/FinanceUX, registered anchors `nm-<slug>`, fixed public example IDs, local-only drafts, invalid result suppression, copy/print/download, mobile result navigation, transparent formulas, assumptions, worked examples and related guides. Existing historical tool models, preset IDs, locale pairs, 38-route TOOL-UX cohort and byte-sensitive CONTENT-8 fixtures are preserved. Additive discovery extends saving-investing and loan-debt, adds two outgoing curated links sets and appends both products to savings-related links. Old route metadata and substantive dates are preserved; source/analytics inventories and maintenance ledger updated.

## Rate converter

- Nominal annual input 0–100%, effective annual input 0–200%; frequency 1, 2, 4, 12, 52, 365 equal periods. An inverse or comparison output may lie outside the other mode's input interval. Internal rates are decimal fractions. The existing `effectiveAnnual`, `periodicFromEffective` and `nominalFromEffective` use stable log/expm1 functions. `EAY=(1+j/m)^m-1`; `j=m*((1+EAY)^(1/m)-1)`.
- One-year deposit illustration, 0–$100M, no deposits, withdrawals, changes or fees. Comparison holds nominal rate and initial deposit fixed. Inverse mode derives the nominal counterpart at the selected frequency before generating the comparison. UI percentage display up to six decimals; currency cents; CSV raw numeric precision and selected-frequency marker. Zero deposit allows a rate-only calculation.
- Borrowing uses one positive initial receipt and 1–600 equal positive end-of-month payments; pre-fee amount, fee placement and actual payment are separately entered. A cash fee reduces net proceeds but not face balance. A financed fee increases face balance, but not initial receipt; payments must include repayment of that balance. Receipt at least $0.01, modeled face balance up to $100M; total payments must cover it. No negative borrowing yield, balloon, daily accrual, irregular dates, fee classification, legal APR or variable rate.
- New `lib/finance/installment-yield.ts` solves the unique monthly yield on [0,1], with zero branch and bounded bisection. PV of payments equals net proceeds; forward residual checked with scale-aware numerical tolerance. Model displays monthly yield, 12× nominal annualized yield, effective annualized yield, net proceeds, payment total and cost above receipt. All explicitly mathematical, not statutory APR. No automatic conversion of disclosed APR into a deposit APY or contractual note rate.
- Public IDs `monthly-nominal-v1`, `effective-to-nominal-v1`, `upfront-fee-v1`. No private state in links.

Independent examples (rounded display): 12% nominal, monthly => 12.682503% effective; $10,000 => $11,268.25 after one year. 5% effective, quarterly => 4.908894% nominal. $1,200 received, 12×$100 => zero yield. $60 cash fee => $1,140 net receipt, 0.798087% monthly, 9.577049% nominal annualized and 10.008819% effective annualized modeled borrowing yield. $60 financed fee with 12×$105 => $1,260 face, $1,200 receipt, 9.494327% effective annualized, $60 above net receipt. Same entered fee does not imply identical payment streams.

## Real return and purchasing-power calculator

- Constant effective annual nominal return and assumed inflation (-99% through 100% input), amount 0–$100M, whole years 0–50, no contributions or withdrawals. Zero starting amount supports rate-only evaluation; zero horizon retains starting dollars. `real=(1+nominal)/(1+inflation)-1`, implemented as `(nominal-inflation)/(1+inflation)` for stable cancellation. `nominalRequired=(1+targetReal)*(1+inflation)-1`; derived rates may be outside forward input domain and are clearly labeled. Existing `inflationFactor`, `inflateAmount`, `purchasingPower` remain unchanged.
- Monthly projection uses fractional effective annual years: nominal amount `A*(1+r)^(m/12)` and start-period dollars `nominal/(1+i)^(m/12)`. Fixed future amount mode uses zero nominal growth, displays what a future amount can buy and the future amount needed to match entered current spending. Distinguish directions, dates, units and rate basis. Negative growth, deflation, zero rates, zero amount and horizon supported. $1 trillion modeled amount ceiling retained; base projections outside the supported bounds suppress results. Out-of-range alternative scenario shows explicit unavailable result rather than suppressing base case.
- Sensitivity varies inflation by entered +/- percentage points (0–50), clipped at -99% and 100%, with nominal rate fixed, including inverse mode. Clipped scenarios can coincide. Chart has monthly numerical alternative and CSV; summaries explicitly state assumptions. User may enter an independently estimated net nominal return; no tax or fee computation, live CPI, forecasts, historical calculator clone, risk forecast or individualized advice.
- Public IDs `real-return-v1`, `future-purchasing-v1`, `required-real-v1`.

Independent examples: $10,000 at 6% nominal effective, 3% inflation, 1 year => $10,600 nominal, 2.912621% real, $10,291.26 purchasing power. At 3% inflation, fixed $10,000 in ten years => $7,440.94 in start-period dollars; $10,000 today requires $13,439.16 future. 3% real target with 2% inflation => 5.06% nominal; holding rate fixed at 5.06% with lower inflation 0% gives 5.06% real.

## Editorial evidence

Source pages inspected during implementation:

- CFPB Regulation DD Appendix A (annualized deposit interest and compounding, term/day-count limitations): https://www.consumerfinance.gov/rules-policy/regulations/1030/a/
- CFPB loan interest rate vs APR (interest and additional fees): https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loan-interest-rate-and-the-apr-en-733/
- BLS CPI Inflation Calculator (historical CPI-U; link as alternative, not fetched by the tool): https://www.bls.gov/data/inflation_calculator.htm
- BLS CPI FAQ (purchasing power and index interpretation): https://www.bls.gov/cpi/questions-and-answers.htm
- BLS income/CPI fact sheet (divide nominal dollars by price index relative): https://www.bls.gov/cpi/factsheets/income.htm

These support the conceptual distinctions, not any promised rate, legal disclosure or individual price forecast. All public examples are synthetic. Owner should review link-check warnings, editor wording and visual accessibility before commit. New guide-review ledger records start unreviewed; no false review claims.

## Development verification and local acceptance

Executed in the authoring environment: 202 C1 unit groups (60 rate conversion cases, each with six comparison frequencies; 25 independent equal-payment yields; 112 real-return projections with 364 independently sampled dated rows and 336 scenario rows; five boundary/integration/export groups). Expectations come from a separate 70-digit Python Decimal implementation that uses direct discount summation; no production model imports. Combined FOUNDATIONS groups 292/292, source-audit 4/4, existing TOOL-UX 63/63, LOCALE 6/6, GROWTH-2 19/19, GSC 33 passes/1 existing skip. Available historical guide batches, CONTENT-8 media/planner/integration, GROWTH-1, coverage and registry/anchor validations passed. Strict pure TypeScript checks and changed source syntax checks passed. See package verification logs for precise execution status. Source links were inspected through public sources and dry-run literal collection; run the live repository link check locally.

Full test-guides was attempted but cannot complete without installed dependencies (`@noble/hashes`); Next.js/React/Playwright dependencies and installed Next documentation are absent. Full lint, real React/application type checking, production build, actual Playwright execution/collection and native PowerShell execution are pending on owner's machine. Do not treat static test registration as runtime execution. No rendered screenshot or native print claim from authoring environment.

Expected acceptance: 25 new C1 Chromium tests (two exact functional titles), 70 combined FOUNDATIONS tests per browser, 210 clean three-browser executions, 25 populated C1 tests, two initial full-guide screenshot tests, 16 PNGs, 484 required full Chromium passes and 147 optional screenshot skips; structural 147/147, functional 146/146. Legacy 513 matrix was qualified for Wave 1; repeat at C2 Wave 2 closeout, not on this intermediate C1 checkpoint. These counts are preflight expectations, not execution claims.

Runner retains existing worker conventions, initial serial capture, readiness diagnostics, collection before expensive execution, and full release gate last. It creates a same-candidate matrix receipt after a verified clean matrix. An optional `-ResumeAfterMatrix` validates the exact parent/candidate and matrix report SHA-256, then reruns link checks, quick QA, fresh visual capture and final full QA. It cannot accept a different candidate or failed matrix; explicitly records whether matrix evidence was retained. Send final log and `FOUNDATIONS1-C1-Visual-QA.zip`; verify native printing/cancellation separately. Review privacy and accessibility limitations. C1 is a checkpoint commit, not a release; next C2 mortgage products complete Wave 2. No indexing notification until merged production verification, and no invented search demand.

## Final checkpoint qualification

Status: Qualified for checkpoint commit.

Parent production commit:
669d0e7f638cc4279c0cbb8c35ee0e1c8e079e89

Qualified application and test candidate tree:
3342717e6d2e0b8a9ba8aeafed856bdc59fb17aa

| Verification | Result |
|---|---|
| C1 model unit groups | 202/202 passed |
| Combined FOUNDATIONS model groups | 292/292 passed |
| Source-audit groups | 4/4 passed |
| FOUNDATIONS cross-browser matrix | 210/210 passed |
| Unexpected or flaky matrix results | Zero |
| Matrix runtime | 107.0 seconds |
| Matrix evidence resumed | No |
| Local functional workers | 8 |
| Populated visual workers | 4 |
| Initial screenshot workers | 1 |
| Visual archive | 16/16 reviewed |
| Screenshot SHA-256 integrity | 16/16 verified |
| Full Chromium regression | 484 passed |
| Optional screenshot tests | 147 skipped |
| Structural coverage | 147/147 |
| Functional coverage | 146/146 |
| Full release coverage gate | Passed |
| Full QA runtime | 136.2 seconds |
| Native print and cancellation | Owner verified |

C1 completed local automated qualification without reported
intermediate selector, configuration or screenshot corrections.

The matrix report and verification receipt identify the exact
qualified candidate. Qualification resumption was not required.

Visual review identified no release-blocking issues.

Nonblocking improvements remain in the shared financial UI backlog:

- Mobile chart label readability.
- Display precision for interest-rate results.
- Length of advanced mobile calculator states.
- Presentation of closely spaced comparison chart series.

The legacy 513-test cross-browser matrix remains deferred to
C2 and Wave 2 release qualification.

No C1 production deployment or real analytics ingestion is claimed.

This final documentation-only closeout preserves the qualified
application and test candidate without changing runtime behavior.

Next checkpoint: FOUNDATIONS-1C2.
