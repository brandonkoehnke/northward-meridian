# CONTENT-9F - Household energy, finance and career utilities

Status: implemented; owner-side qualification pending. Local checkpoint only.

Baseline: `670b5927c6f59bc1a4796a6f35b812bffd0a871e`, tree `9e1a96f589e5abc9bf4f2ca959f536b6c76c7aa3`, branch `content/content-9`. Production base remains `18626abb22e44f9e4d6a88cbb4ac723834c5c939`.

## Products

| ID | Route slug | Scope |
|---|---|---|
| C9-081 | air-purifier-annual-cost-calculator | Compare device power, runtime, filter price/replacement interval and purchase cost; no health efficacy claim. |
| C9-082 | resistance-heater-vs-heat-pump-cost | Compare delivered heat at user-entered COP, rates and runtime; show break-even COP; no electrical or HVAC sizing. |
| C9-083 | gas-vs-electric-water-heater-cost | Compare user-entered annual fuel/energy or delivered heat and efficiency; include fixed service cost only when avoidable. |
| C9-084 | induction-vs-gas-cooking-cost | Compare measured or assumed energy per cooking session, tariff and equipment/upgrade quotes; no indoor air-health or installation assessment. |
| C9-085 | comfortable-home-affordability-calculator | Budget-first housing ceiling with income, expenses, reserve, rate, term, taxes, insurance and maintenance; no lender approval or investment advice. |
| C9-086 | mortgage-refinance-cost-calculator | Compare remaining original schedule and quoted new loan incl fees, payoff horizon, remaining balances and total interest; no rate forecast. |
| C9-087 | emergency-fund-target-calculator | Compute essential expense runway and target under user-entered months and reserve scenarios; no universal rule. |
| C9-088 | emergency-fund-vs-debt-payoff | Compare reserve floor, debt interest and allocation scenarios under matched monthly budget; no personalized directive. |
| C9-089 | debt-consolidation-cost-calculator | Compare current debt schedules with quoted replacement loan, fees and term under comparable payment/horizon; no eligibility assessment. |
| C9-090 | balance-transfer-break-even-calculator | Compare transfer fee, promo duration, payoff amount and post-promo APR with existing debt; clarify no deferred-interest assumption. |
| C9-091 | mortgage-down-payment-vs-cash-calculator | Compare two quoted down payments, required payment, PMI, fees and remaining liquidity; no home loan approval. |
| C9-092 | 15-vs-30-year-mortgage-calculator | Compare quoted rates, required payments, total interest, remaining balance and optional matched-budget prepayment. |
| C9-093 | cd-early-withdrawal-break-even-calculator | Compare existing CD after user-entered penalty with replacement over equal horizon; use effective yields, no current bank offers. |
| C9-094 | home-insurance-deductible-break-even | Compare annual premium quotes, deductible difference and hypothetical claim scenarios; distinct from deciding to file a specific claim. |
| C9-095 | job-offer-total-compensation-calculator | Compare salary/hourly pay, PTO, bonus, employer contribution, commute and hours; no tax or legal classification modeling. |
| C9-096 | hdhp-vs-ppo-cost-calculator | Compare entered premiums, deductibles, coinsurance, out-of-pocket maximum and employer HSA contributions for covered in-network scenarios; no eligibility determination. |
| C9-097 | hsa-vs-fsa-comparison-calculator | Compare entered eligible contribution amounts, marginal tax assumptions, employer funding and unused balance scenarios; no eligibility or tax filing determination. |
| C9-098 | severance-runway-calculator | Convert net severance, current cash, expense and optional income scenarios into runway; no benefits entitlement determination. |
| C9-099 | relocation-package-value-calculator | Compare moving quotes, reimbursements, repayment risk and ongoing cost differences; user-entered taxes and gross-up only. |
| C9-100 | parental-leave-runway-calculator | Compare entered leave periods, pay/replacement amounts and expenses; no statutory leave entitlement advice. |

## Implementation boundaries

Twenty route-local interactive tools with independent numerical cases, synthetic examples, public reference links, private browser-local inputs and no new dependencies. Registry, workflow, discovery, maintenance and source audit records extend existing contracts. No existing guide runtime, public preset or analytics event is changed.

Energy tools compare equivalent service, entered rates and measured or modeled consumption. Air purifier filter replacement is annualized; equal cleaning service is not inferred from watts. Heat pump backup share is a share of delivered heat, not hours. Water heating uses entered effective ratios or consumption, with EIA reference conversions. Cooking compares entered energy per comparable cooking session. Fixed gas costs are included only if avoidable. No sizing, installation, ventilation, health or safety assessment; no incentives or savings guarantees.

Mortgages use existing fixed-term payment and amortization models; refinance and down-payment comparisons preserve equal horizons and distinguish remaining principal from borrowing cost. Use annual note rates and separately entered costs. Comfortable affordability is a household cash-flow scenario, not underwriting. Emergency fund, debt payoff, debt consolidation and balance transfer tools distinguish reserve floors, contractual fees, promotion deadlines and balances. Entered-payment calculations reuse the decimal ledger; scenarios do not infer credit approval or debt relief. CD penalty and insurance deductible scenarios use entered contract terms and event assumptions rather than predicting returns or claim probabilities. Cash-flow projections are not individualized financial, legal or tax advice.

Job offers distinguish salary/paid hours, discretionary bonus, employer contributions, paid leave and actual time. Health-plan comparison uses simplified covered in-network allowed spending, the entered deductible, coinsurance and out-of-pocket maximum; plan documents govern actual coverage. HSA/FSA inputs include scenario year, separately entered contribution limits, employer amounts and effective tax savings; no inferred eligibility, hardcoded annual legal limits, or guarantee of tax treatment. Relocation, severance and parental leave are cash-flow scenarios using user-entered net payments, costs and timing; no employment-law eligibility determination or assumed paid leave. No actual personal or employer information is used as example data.

Expected inventory: 252 guides / 251 tools (242 / 241 English; 10 / 10 Spanish). Existing CONTENT-9B through 9E checkpoints and production baseline unchanged.

## Development verification

- 151 new unit groups passed; combined regular suites 709/709. Independent mortgage recurrences, cash-accounting and reserve tests, promotional deadlines, scenario tax and benefit arithmetic, delivered-energy cases and edge conditions. Strict ES2017 pure-model TypeScript including existing finance imports passed; 63 TS/TSX syntax checks passed. Browser scenario spec parses; browser execution pending.
- Registry and tool-anchor checks passed (252/251). Regenerated and checked source audit; all 231 historical rows identical. Existing FOUNDATIONS 1430/1430, source audit 4/4, TOOL-UX 63/63, GROWTH-2 19/19, locale 6/6, DEV-2 31/31 passed in the archived development workspace.
- Static DEV-2 classifier selects 20 primary new and 52 related existing guides. Twenty functional and six additional browser scenarios; no shared-runtime fallback identified by static analysis.
- Twenty unique external literal URLs scanned. Direct public retrieval was used before packaging; three DOL URLs that did not open directly were replaced with BLS compensation categories and HealthCare.gov total-cost and coverage-summary references. Removed the redundant wage link from relocation. Owner-side live HTTP verification, manual source support and warnings remain pending; retrieval is not a guarantee of later HTTP status or support for every assumption.
- Exact owner baseline tree reproduced from 9E candidate, source corrections and accepted closeout. Five unchanged historical files have alternate local archive bytes; none in the payload. Local regression runs may use those archived copies. Installer validates the complete owner tree and all modified files. Full application lint/build, installed Next documentation checks, Playwright and native PowerShell execution remain owner-side gates.
- Retained the Windows command-processor stream-merging correction from 9E. Use PowerShell 7 and preserve the qualifier exit-code checks.

## Owner acceptance

Run the guarded installer and qualifier; retain source and browser receipts and 80 initial/populated desktop/mobile images. Check cash-flow comparisons and equal-service energy calculations, zero-savings and insufficient-payment states, promotional deadlines, deductible and out-of-pocket caps, HSA/FSA tax assumptions and eligibility limits, negative runway outcomes and native print/cancellation. Review all references and warnings, full-resolution layouts and editorial content. Send the archive and terminal output before committing. Full ordinary release gate remains mandatory before PR; do not bypass DEV-2 fallback. No push, merge, deployment or IndexNow until CONTENT-9H.

## Final local qualification

- Qualified candidate tree: f62cd670579d0a9cf1b7de8a056bbd757308371d.
- Candidate inventory: 252 guides and 251 interactive tools.
- No application or source corrections required during local qualification.
- New regular unit groups: 151 passed.
- Combined regular unit groups: 709 passed.
- Aggregate guide verification, ESLint and production build passed.
- Static page generation: 271/271.
- DEV-2 qualification mode: affected.
- Primary guides: 20.
- Related structural guides: 52.
- Selected functional coverage: 20/20.
- Selected structural coverage: 72/72.
- Selected Chromium: 170 passed in 49.6 seconds.
- Targeted Firefox and WebKit: 106 passed in 23.6 seconds.
- Screenshot scenarios: 20 passed in 20.3 seconds.
- Affected browser qualification elapsed: 99.763 seconds.
- No unexpected failures, skipped tests or flaky tests.
- Visual evidence: 80 images independently decoded and SHA-256 verified.
- Source reachability: 20 HTTP successes, zero warnings, zero confirmed broken links.
- Manual visual, source, editorial and native print acceptance confirmed by owner.
- Evidence retained outside repository.
- Incremental qualification only; full integrated release gate deferred to CONTENT-9H.
