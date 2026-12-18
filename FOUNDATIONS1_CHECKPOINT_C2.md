# FOUNDATIONS-1 C2: Mortgage decision planners

Status: implemented; local release qualification and visual/native-print review pending. Wave 2 is not yet published.

## Recovery point and scope

Owner-confirmed C1 commit `26716af`, tree `df7b64afde0dc130b9d42a182801fa82db3fdcd7`, on `growth/foundations-1-wave2`. Reconstructed all 687 tracked entries. Production remains Wave 1 (`669d0e7`), with 145 guides and 144 tools. C2 adds two English guides and tools: `mortgage-cash-flow-calculator` and `extra-mortgage-payment-vs-invest`. Candidate inventory 149 guides / 148 tools (eight of eleven FOUNDATIONS products). No dependency, analytics transport, consent or pre-existing model migration.

## Mortgage Cash-Flow Planner

Purchase-price/down-payment or existing/planned balance; fixed annual note interest divided by twelve, remaining term in months. Cash purchase/zero balance is supported without debt fields. Annual tax and insurance divided by twelve, entered monthly PMI and HOA. Optional extra principal, manual last PMI month (inclusive, or payoff month if sooner), maintenance cash reserve and other upfront cash. Tax, insurance, HOA and reserve rates are independent annual step changes at months 13, 25, etc. Horizon independent of remaining term, up to 600 months. Ownership costs continue after loan payoff. No escrow-balance, PMI eligibility, tax deduction, refinancing, prepayment penalty or recast prediction. Reserve is an allocation, not an incurred expense; principal repayment is not a recurring expense. Initial cash includes purchase down payment and entered other upfront cash; balance mode excludes unknown historical purchase cash. First-month/first-year breakdown, total, balance plot, monthly paginated and annual tables, full CSV, summary, copy, print and three fixed public examples.

Independent example: $300,000 price, $60,000 down, $240,000 principal, 6% note, 360 months. P&I $1,438.92; $300 tax, $100 insurance, $75 illustrative entered PMI and $50 HOA produce $1,963.92 first-month cash requirement. PMI is not an eligibility recommendation. Advanced example: $120,000 balance, 6%, 120 months, $200 monthly extra, $150 reserve, 24-month manual PMI duration, annual tax +3%, insurance +5%, HOA +2%, reserve +3%. Payoff month 100; initial cash $1,000; month 1 $2,207.25, month 13 $2,226.75, month 144 $856.11. Cash purchase example $303,000 initial cash and $600 monthly requirement, including $150 reserve.

## Extra Mortgage Payment vs. Invest

Both branches start with the same debt and zero incremental investment balances. Fixed monthly budget = contractual payment plus recurring surplus; dated one-off cash is identical in both branches. Pay-first sends extra cash to debt up to the actual amount due; invest-first pays the scheduled debt amount. Every unused/freed payment dollar is invested at month end in both branches, including after either loan pays off. Compare portfolio minus remaining debt at a common horizon; same home value cancels. Show both debt and asset balances, interest, cash contributions, payoff timing, signed nominal and inflation-adjusted difference, debt and investment curves, three return scenarios, paginated monthly branch ledger and complete two-branch CSV, copy, print, three fixed public examples.

Monthly investment rate is converted from the entered effective annual net return; note interest is nominal annual divided by twelve. With same end-month budgets, D_t = (1+rI)D_(t-1)+(rI-rL)(B_invest-B_pay)_(t-1). Thus if a positive debt difference precedes the horizon, the exact mathematical crossover is (1+rL)^12-1. A zero-surplus, one-month, or final-month-only allocation can have no distinct crossover; do not invent a numerical root. If the hurdle exceeds supported return inputs, explicitly say so. Return sensitivity is not a forecast. No market volatility, actual investment tax calculation, tax deduction, PMI differences, fees, prepayment penalties, recast, sale costs or liquidity guarantee. No personalized investment recommendation.

Default example: $240,000 loan, 6% note, 360 remaining months, $300 monthly surplus, ten-year comparison, 6% assumed net annual return, 3% inflation. Pay-first debt $151,681.94; invest-first debt $200,845.74 and portfolio $48,742.03. Invest-first minus pay-first -$421.77 nominal / -$313.84 start-period dollars. At 4% and 8%, differences -$5,155.03 and +$4,873.48. Effective annual hurdle 6.167781%. Zero-rate example: $1,200/12 months, $100 surplus, payoffs 6 vs 12 months; both have $1,200 portfolio at month 12. Windfall example: $12,000/24 months, 6% note, $250 surplus, $1,000 at month 3, 36-month horizon, 8% return; payoffs 15 vs 24, portfolios $17,836.09 vs $17,939.98; difference $103.89.

## Numerical design and limits

New `lib/finance/fixed-term.ts` uses the existing level-payment formula and amortization result contract, with scheduled remaining balance as the present value of remaining payments and a separately grown offset for earlier extras. It avoids accumulated cancellation for long/high-rate loans. Regular and extra payments are capped; a scale-aware cash reconciliation guard fails closed. Existing contractual-payment and negative-amortization paths remain unchanged. A development sweep identified legacy level-payment schedule conditioning at extreme inputs; the new path solves this for C2 only. Audit the older B1 path separately before any migration; do not claim this corrects previously released calculators. 140 known-term combinations across five principal amounts, seven note rates and four terms now reach the exact payoff period, with zero closing debt and sub-cent cash conservation. Models retain the shared $100 million input bound, 600 months, $1 trillion modeled-money ceiling and explicit rejection of unsupported results.

## Executed development verification

- Independent 70-digit Decimal fixtures: 49 housing cases (2,953 monthly rows), 84 matched-budget cases (5,626 paired monthly rows, 252 scenarios); 138 C2 unit groups including the 140-case conditioning sweep. All passed.
- Combined FOUNDATIONS 430 groups and 4 source audit groups passed. TOOL-UX 63/63, LOCALE 6/6, GROWTH-2 19/19, GSC 33 passed with one existing skip. Available historical/file/coverage and CONTENT-8 suites passed except batch1, blocked on missing `@noble/hashes` (also stops aggregate `test-guides`).
- Strict pure-model TypeScript and both registry validators passed. Static registration of 28 new C2 browser cases; actual browser collection and execution pending. Existing CONTENT-8 protected fixtures and original financial engines preserved.
- No Next/React/Playwright installation or installed Next documentation; full app build, lint, React checking, actual browser/rendered checks and native PowerShell execution require owner environment. No production deployment or real analytics verification performed.

## Wave 2 qualification

Expected 28 C2 cases, 98 combined FOUNDATIONS tests per browser (294 total); legacy matrix 513 executions. Full repository Chromium expected 514 passes / 149 optional skips; 149/149 structural, 148/148 functional. Preflight collection before execution. Eight local functional workers (NM_QA_WORKERS override; CI two), four local populated workers (CI two), serial initial full-page capture with existing readiness/recovery. Fresh 16 C2 screenshots and both matrix reports in `FOUNDATIONS1-C2-Visual-QA.zip`; full repository gate last. Separate exact-candidate, hashed successful receipts for FOUNDATIONS and legacy matrices. Resume only identical parent and staged candidate; existing invalid receipts fail closed, absent receipt means that matrix must run. No skips/retries of functional assertions.

Review visual/editorial quality, source links, native print/cancellation and applicable manual accessibility/performance before release. Record actual qualification results before commit, then Wave 2 PR, required CI, merge, Vercel Ready at correct commit, canonical www URLs and sitemap, production interactive smoke checks and IndexNow for the four Wave 2 guides. Retained Wave 1 release evidence is not evidence of Wave 2 deployment. Next after release: D1 opportunity cost and TVM.

## Final Wave 2 qualification

Status: Qualified for checkpoint commit and Wave 2 PR preparation.

C1 parent commit:
26716af8d2858b2123da188e6b6a9e16eb24b4fa

Qualified application and test candidate tree:
2e0bf81eee7a2bc1af3b63f223608f29f9502c7c

| Verification | Result |
|---|---|
| C2 model unit groups | 138/138 passed |
| Combined FOUNDATIONS model groups | 430/430 passed |
| Source-audit groups | 4/4 passed |
| Fixed-term payoff conditioning combinations | 140/140 passed |
| FOUNDATIONS cross-browser matrix | 294/294 passed |
| FOUNDATIONS matrix runtime | 155.2 seconds |
| Legacy cross-browser matrix | 513/513 passed |
| Legacy matrix runtime | 347.2 seconds |
| Unexpected or flaky matrix results | Zero |
| Matrix evidence resumed | No |
| Populated visual tests | 28/28 passed |
| Initial full-guide screenshots | 2/2 passed |
| Visual archive | 16/16 reviewed |
| Screenshot SHA-256 integrity | 16/16 verified |
| Full Chromium regression | 514 passed |
| Optional screenshot tests | 149 skipped |
| Structural coverage | 149/149 |
| Functional coverage | 148/148 |
| Full release coverage gate | Passed |
| Full QA runtime | 194.9 seconds |
| Native print and cancellation | Owner verified |

Both cross-browser matrices identify the exact qualified
candidate. Qualification resumption was not required.

C1 and C2 completed their local automated qualification runs
without reported intermediate selector, configuration or
screenshot infrastructure corrections.

Visual review identified no release-blocking layout issues.

Nonblocking UI observations:

- Advanced mortgage mobile states are vertically lengthy.
- Wide financial schedules require horizontal scrolling.
- Mobile chart label readability could improve.

Full QA runtime increased relative to B2. The cause has not
been isolated. Retain the established local eight-worker
configuration and evaluate performance during final closeout
if the increase persists.

The extreme-input numerical conditioning weakness in the older
B1 amortization engine remains a maintenance follow-up before
final FOUNDATIONS acceptance. The new fixed-term mortgage
engine independently passed all 140 conditioning combinations.

No production deployment or real analytics ingestion is claimed.

This final documentation-only closeout preserves the qualified
application and test candidate without modifying runtime behavior.

Next action: Wave 2 pull request and production qualification.

## Wave 2 production closeout

Owner confirmed merge and remote branch deletion. After the initial 404/159-URL snapshot, the canonical www production check passed for all four new routes (HTTP 200, canonical and sitemap true; 163 sitemap URLs). All four IndexNow submissions were then accepted again (HTTP 200). This does not establish actual indexing, interactive production smoke testing or analytics ingestion. The merge commit hash was not supplied; the committed Wave 2 tree is `4202b862703d9a5d05e2edf03277eb4d8ea8fee5` and D1 requires synchronized origin/main at that tree.
