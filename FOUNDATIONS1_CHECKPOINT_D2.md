# FOUNDATIONS-1D2 — Retirement Contribution Gap Planner

Status: implemented; local application build, browser and manual qualification pending. D2 is an intermediate checkpoint on `growth/foundations-1-wave3`, not a release. Parent owner commit `4d6e078` / tree `e69df574d3b1af981ee897517fcd6d9acd27779a`; Wave 2 production commit `436a3d3` / tree `4202b862703d9a5d05e2edf03277eb4d8ea8fee5`.

## Product and discovery

New English canonical route `/guides/retirement-contribution-gap-calculator`, anchor `nm-retirement-contribution-gap-calculator`, tool name Retirement Contribution Gap Planner. Registry candidate is 152 published guides (142 EN, 10 ES) and 151 tools (141 EN, 10 ES). All eleven approved FOUNDATIONS products now have implementations. No extra product or dependency. Directory aliases cover retirement savings calculator, retirement contribution calculator, retirement gap, and 401k savings calculator. The savings and job-change lenses now include retirement. Related routes link to savings, real return, TVM, compensation and two employer-plan decisions. Additive reciprocal links on real return, TVM, compensation and employer-match routes; the existing six-link savings list is preserved rather than dropping a link to force reciprocity. Original public example order/IDs and curated pilot remain intact. Maintenance review is initially unreviewed/high risk.

## Model conventions

`lib/finance/retirement.ts` is pure, using the existing effective annual-to-monthly conversion, money bounds and inflation functions. The route-local model validates only active conditional inputs. Enter 0–600 whole months or whole current/target ages (18–100, no more than 50 years apart). Input balances/contributions capped at $100 million, modeled amounts at $1 trillion. Entered annual growth and inflation range from -99% to 100%; personal escalation 0–50%; match 0–100% of eligible personal contribution. These are mathematical limits, not account or plan limits.

- Nominal target: fixed balance at horizon. Today-dollar target: inflate by `(1 + inflation)^(months/12)`. Spending target: annual portfolio-funded spending in today's dollars divided by user-entered illustrative withdrawal fraction (0.1–100%), then inflate to horizon. Not a safe-withdrawal or retirement-readiness test.
- Personal deposit in month m: starting deposit × `(1 + escalation)^floor((m-1)/12)`. The first increase is month 13. Fixed employer amount is constant. In capped-match mode employer adds `match rate × min(personal monthly deposit, eligible personal cap)`; the fixed amount must exclude that separately modeled match. Cap stays fixed. No plan-rule inference or pay-period/true-up model.
- Interest uses opening balance plus deposits if beginning timing; end timing earns no growth on that month's deposit. Balance = opening + personal + fixed employer + match + growth. Return is an entered effective net assumption, not a prediction. No actual tax, fee, vesting or statutory contribution limit calculation.
- Required contribution is the smallest supported starting personal contribution in whole cents meeting the target, solved over a monotone contribution range. The minimum starting total includes the employer amount associated with that minimum personal amount, not a universal constant monthly payment. Additional starting personal amount rounds up to cents; gap-closing plan never reduces the current contribution. A valid zero horizon with a positive shortfall shows the current balance and an explicit no-solution state. Invalid drafts or base overflow withhold results/exports. A scenario outside numerical bounds does not invalidate a valid base.
- Lower/base/higher return and earlier/later date sensitivity change one assumption at a time, clip to supported bounds, and recalculate the target when expressed in today's dollars. No probabilities, market sequence, pension/Social Security estimation, life expectancy or retirement withdrawals. Use official current limits links rather than hardcoding changing figures.

## Reference examples (synthetic)

| Scenario | Independent expected result |
|---|---|
| $10k initial, $100k future goal, 120 months, zero return, $500 personal + $100 fixed employer | $82,000 planned; $18,000 shortfall; minimum $650 personal / $750 combined; additional $150 personal |
| $10k initial, $36k future goal, age 40–42, zero return, $500 personal + $100 fixed employer, 50% match on first $600 of personal, 10% annual personal increase | $31,300 planned; $650.80 minimum personal; $400 associated starting employer; $150.80 additional; adjusted $36,000.16 |
| $1,200 annual portfolio-funded spending today, illustrative 4% withdrawal fraction, 10% inflation, 12 months, zero growth, $2,500 personal and no employer | $30,000 today-dollar target; $33,000 horizon target; $30,000 planned; additional $250 |
| Basic example at -2% / 0% / +2% annual return | $73,418.66 / $82,000.00 / $91,748.03 planned; additional $244.44 / $150.00 / $62.24 |

Public example IDs: `retirement-gap-v1`, `retirement-match-v1`, `retirement-spending-v1`. Fixed immutable public URLs only. No account storage, personal URL data or new analytics events. Explicit summary/CSV/print includes entered values; other data remains in page memory.

## Independent numerical verification

`generate-d2-oracles.py` uses 70-digit Python Decimal, independently computes future-value weights and piecewise-linear match-cap breakpoints rather than importing the production cent-search solver, and derives the forward monthly ledger. 127 independent scenarios and 2,503 independently sampled rows; runtime tests check continuity and cash conservation on all actual rows. Six additional groups cover the exact examples, comparison with the unchanged periodic cash-flow engine, target equivalence, invalid/hidden inputs, zero horizon and integration/privacy contracts. All 133 D2 and 1,020 combined FOUNDATIONS groups passed; 4 source-audit, 63 TOOL-UX, 6 locale, 19 GROWTH-2 and 33 GSC groups passed (one existing GSC skip). Available historical batches and CONTENT-8 suites passed separately. During integration, the original public preset order was preserved and historical task expectation extended deliberately for retirement. No assertion removed or weakened.

## Qualification

Run `Install-D2.ps1` from the verified archive on the clean D1 commit. Run `Qualify-D2.ps1` without committing. Expected 19 D2 browser cases, 57 focused cross-browser executions, 19 populated visual tests, one initial screenshot test (two images), 564 required full Chromium passes, 152 optional skips, structural 152/152 and functional 151/151. Actual Playwright collection, lint and build are local acceptance requirements. Eight local functional workers, four populated visual, one full-page capture, CI two. The optional `-ResumeAfterMatrix` requires the exact passing D2 receipt and report hash; it is not a waiver of any other requirement. Final full coverage gate runs last. Visual archive: ten images, matrix report/receipt, collection and full coverage. Review source warnings, all images, native print and cancellation before D2 documentation closeout and commit. No push/merge until E.

## Scope and remaining work

E owns correction of the older B1 extreme-input amortization conditioning weakness, independent regression and affected-consumer review, final release-wide matrices and complete gate, performance benchmark, financial UI/readability backlog disposition, source/editorial and accessibility review, privacy and controlled network verification, and Wave 3 production closeout. The D2 matrix is deliberately focused to avoid repeating the entire cumulative matrix immediately before E changes the candidate. No reduction to ordinary Chromium gate or final release requirements. Installed Next.js docs, dependencies, full React type check, ESLint, Playwright and native PowerShell unavailable in the development environment. Aggregate `test-guides` fails here at missing `@noble/hashes`; its separately available suites were run. No production deployment or actual GA ingestion is claimed.

## Final checkpoint qualification

Status: Qualified for checkpoint commit.

D1 parent commit:
4d6e078b0b9a793b8df9e6a7a17d20880fcd7086

Qualified application and test candidate tree:
7625d859322ee4af0e8cfb06b3580e6a82d74607

| Verification | Result |
|---|---|
| D2 model unit groups | 133/133 passed |
| Combined FOUNDATIONS model groups | 1020/1020 passed |
| Source-audit groups | 4/4 passed |
| Focused D2 cross-browser matrix | 57/57 passed |
| Unexpected or flaky matrix results | Zero |
| Matrix runtime | 40.0 seconds |
| Matrix evidence resumed | No |
| Local functional workers | 8 |
| Populated visual workers | 4 |
| Initial screenshot workers | 1 |
| Visual archive integrity | 10/10 verified |
| Screenshot review | Owner verified |
| Full Chromium regression | 564 passed |
| Optional screenshot tests | 152 skipped |
| Structural coverage | 152/152 |
| Functional coverage | 151/151 |
| Full release coverage gate | Passed |
| Full QA runtime | 164.4 seconds |
| Complete qualification runtime | 279.9 seconds |
| Native print and cancellation | Owner verified |
| Source-link review | Owner verified |

D2 completed local automated qualification without
reported intermediate corrections.

All eleven planned FOUNDATIONS products are implemented.
The candidate inventory contains 152 published guides
and 151 interactive tools.

Full QA runtime decreased by 24.7 percent relative to D1
despite an increase in required browser tests.

The cumulative FOUNDATIONS cross-browser matrix and
legacy cross-browser matrix remain deferred to final
Checkpoint E qualification.

The older B1 amortization numerical-conditioning issue
remains a required Checkpoint E maintenance item.

No D2 production deployment or real analytics ingestion
is claimed.

This documentation-only closeout preserves the qualified
application and test candidate without changing runtime
behavior.

Next checkpoint: FOUNDATIONS-1E.
