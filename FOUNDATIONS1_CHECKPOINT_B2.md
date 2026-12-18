# FOUNDATIONS-1B2 — Debt payoff and effective compensation

Status: implemented candidate; local application/browser and owner acceptance pending. Wave 1 is not yet released.

## Recovery and scope

Install only after B1's owner native-print/cancellation checks, final documentation closeout and commit. The reconstructed B1 application/test evidence tree is `af8fc319ff15db1c5e4915e1b81dcc9976dc2ac6`. With the prescribed documentation-only closeout, the expected committed B1 tree is `56e9bb2c7718fe0692771e5b1dd821dc62457ec5` (663 entries). The actual B1 commit ID was not supplied to the implementation environment. The installer checks the committed tree and every original/replacement blob, the clean development branch, and A ancestry rather than inventing a B1 commit hash. Stop on mismatch; do not reset or force installation.

New canonical English guides: `/guides/debt-payoff-strategy-calculator` and `/guides/effective-compensation-calculator`. Tool anchors prepend `nm-` to the slugs. The candidate has 145 guides and 144 tools (135/134 EN, 10/10 ES); four of eleven FOUNDATIONS products implemented. Existing qualified calculation engines, dependencies, analytics event/transport/consent implementation and locale pairs are preserved. A small backward-compatible lazy CSV generation option in FinanceUX avoids serializing every debt ledger on each edit; existing B1 callers retain their content behavior. No shared account storage or private transfer.

## F03 — Debt Payoff Strategy Planner

Basic: one balance, fixed annual interest and monthly cash budget. Multiple-debt mode: up to 20 numbered debts, fixed minimums, ordered custom priority, avalanche, snowball, 120 one-off windfalls and 1–600 month projection. Optional first-payment calendar label (not daily interest). Identical cash budget and inputs across all strategies. Compare first new payoff, complete payoff, interest, actual cash, remaining debt, capitalized interest and unused windfalls. Selected aggregate or per-debt monthly table, 12 rows/page, two-series remaining balance chart when multiple debts, CSV of all three strategies with separate aggregate and account rows, explicit copy/print/text summary. Single-debt view omits redundant strategy table and chart series.

Calculation order: monthly opening balance times annual note rate / 12; add accrued interest; cap fixed minimum at actual amount due; cover all capped minimums from recurring budget; allocate the remainder and current windfall in priority order. Avalanche uses descending annual interest, snowball ascending remaining due after minimums, custom the ordered list. Ties use stable debt IDs. Interest is covered before principal, unpaid interest is capitalized; cleared debts immediately stop receiving payments and unused cash rolls to next debt in that same month. A windfall cannot substitute for recurring minimum coverage. Do not claim lifetime interest savings when either compared strategy is unfinished. Report scheduled windfalls after payoff as unused. Unused recurring cash is measured only over modeled months. Zero starting balances are not new payoffs. Money bounds $100m per input, $1T aggregate model ceiling; 0–100% annual note rate. Full precision with tolerance only for floating-point cash closure. No new charges, daily card accrual, changing rates/minima, fees, penalties, legal priority, or lender-specific allocation; not an actual payoff quote.

### Independent illustrations

| Scenario | Outcome |
|---|---|
| $3,000, 18%, $200/month | 18 months; $424.15 interest; $3,424.15 paid |
| $100 + $200 at 0%, $50 each minimum, $150 budget | First debt month 1; all debt month 2; $300 paid |
| $1,000 at 12% ($50 minimum), $2,000 at 24% ($100 minimum), $300/month + $400 month 3 | Both finish in month 10; avalanche first debt month 8 and $230.05 interest; snowball first debt month 4 and $283.78 interest |
| $1,000, 24%, $5/month, 6-month cap | $1,094.62 ending debt, $124.62 interest, $30 cash; not paid off |

Public presets: `single-debt-v1`, `two-debt-windfall-v1`, `zero-rate-rollover-v1`. These are immutable synthetic examples, not private state. Discovery includes credit card payoff, debt snowball/avalanche, windfalls; loan-debt task and reciprocal links to B1 loan, specialized credit-card decisions. CFPB references document common strategy concepts and actual daily card accrual differences.

## F04 — Effective Compensation Calculator

Basic salary-to-hourly and hourly-to-annual conversion. Paid regular hours/week times paid weeks/year is paid-hour denominator. Salary is entered actual annual base cash, not automatically prorated; hourly base = hourly rate times paid regular hours/year. PTO is a subset of paid weeks and never added again to salary or benefits. Worked weeks = paid weeks minus PTO. Blank actual-hours override defaults to regular paid hours; salary override includes unpaid extra work. Hourly mode enters additional overtime hours and multiplier separately, on worked weeks only, excluding them from regular hours. Annual overtime cash = overtime hours/week times worked weeks times base hourly rate times whole-pay multiplier. Gross cash = base + overtime + cash bonus; modeled compensation = gross cash + separate employer benefit estimate. Actual annual hours = (actual regular + additional overtime) times worked weeks. Cash and total per-worked-hour rates divide their distinct numerators by actual worked hours. If zero, effective rates are undefined, but base and annual cash remain available. Sensitivity varies actual regular hours +/-5 within bounds, holding compensation and overtime fixed; no implied pay forecast. Out-of-bound ratios are withheld. No tax/payroll, wage law, overtime eligibility, or benefit valuation claim.

| Scenario | Outcome |
|---|---|
| $52,000, 40 paid hours, 52 paid weeks | $25/hour paid equivalent |
| Same + 2 weeks PTO, $2,000 bonus, $6,000 benefits | 2,000 worked hours; $54,000 cash ($27/hr worked); $60,000 modeled total ($30/hr worked) |
| $25/hour, 40 hours, 50 paid weeks, 2 PTO, 5 OT hours at 1.5x | $50,000 base, $9,000 overtime, $59,000 cash; 2,160 worked hours; $27.31/hr worked |

Public presets: `salary-base-v1`, `salary-pto-benefits-v1`, `hourly-overtime-v1`. Pay/time breakdown, sensitivity table, explicit CSV/text/copy/print. Discoverable salary to hourly, hourly to salary, PTO and total compensation queries. Job-change task lens; links to raise, freelance, PTO, commute and other career decisions. BLS compensation concepts contextualize cash vs employer benefits. English gross USD estimates only; no guarantees of compensation, benefit liquidity or legal classification.

## Verification authored and executed in development environment

- 64 B2 unit groups pass: independently generated 70-digit Python Decimal fixture (27 debt inputs x 3 strategies, 941 monthly totals, 2,104 account-month allocations, 25 compensation cases), conservation, zero/overflow/minimum/cap/tie/windfall boundaries, single-debt agreement with B1, compensation mode/denominator checks, discovery and preset/privacy contracts. Generator is included; no dependency on the production implementation for fixture values.
- Combined FOUNDATIONS unit suite 90/90 (26 B1 + 64 B2) and source-audit 4/4. Existing TOOL-UX 63, LOCALE 6, GROWTH-2 19 and GSC 33 passed/1 existing skip. Registry, anchor, coverage and available legacy/content8 regression groups pass. Pure financial models strict TypeScript passes. Source inspection is not a browser run.
- GROWTH-2 task and curated-link expectations intentionally extend membership; historical memberships and 38-route TOOL-UX cohort remain. 17 byte-sensitive CONTENT-8 fixtures unchanged. No new dependencies. The integrated test-guides command is blocked here by absent @noble/hashes; Next/React/Playwright dependencies and installed Next documentation are not available, so app lint, React type checking, production build, actual Playwright collection/execution, and native Windows PowerShell remain owner-side gates.

## Local qualification and Wave 1 release gate

The runner preflights exact actual Playwright collection before build, checks four Wave 1 source-link sets, runs qa:quick, then three-browser FOUNDATIONS matrix (B1 21 + B2 24 per engine = 135). Legacy qualification matrix 171 per engine = 513, same historical cohort and tests. Local functional worker limit inherits NM_QA_WORKERS (8 default, range 1–32, CI 2); existing legacy test scheduling is preserved. Populated B2 tests: 24 using 4 local/2 CI workers, fully parallel on unique paths. Initial two full-guide screenshots: serial worker to retain B1's operational fix (root cause of capture failure remains unknown). All exact screenshot paths are regenerated and hashed. Run full ordinary QA last. Expected 457 required Chromium passes, 145 optional screenshot skips, 145/145 structural and 144/144 functional. Counts are authored expectations pending actual collection. Verify 135 + 513 clean matrix passes, no skips/flakes/failures. ZIP contains 16 B2 images (6 populated states and 2 initial guides, desktop/mobile), both matrix JSON reports, collections, full coverage and manifest. B1's 16 screenshots reviewed previously; B1 is rerun functionally in the current matrix. No automatic external actions, no new real GA collection; legacy controlled consent and new local privacy tests run, but not real ingestion. Review source-link warnings, actual images and editorial limitations. Owner verifies native print and cancel on both B2 tools (B1 required before install). Close out actual qualification results before committing. No release until owner-authorized push, PR, required CI, merge, Vercel/canonical/sitemap smoke and targeted IndexNow of the four new routes. New guide asset sizes and manual accessibility not measured here; review when qualifying Wave 1 or final release, investigate material changes as specified in A. Distribution preparation is offline only; retain existing six-tool pilot and review candidates for later financial demos. No external outreach performed.

## Final Wave 1 qualification

Status: Qualified for checkpoint commit and Wave 1 PR preparation.

B1 parent commit:
7948f5a9f6a78ffe737f2af0cd89128faaa7d133

Original B2 matrix tree:
78ca9fff8dc74e82c452a657a2973cd2c6d66d98

Final reviewed application and test tree:
f60418273c87aebda46e9985800f2a1e28ced46d

| Verification | Result |
|---|---|
| B1/B2 model test groups | 90/90 passed |
| Source-audit groups | 4/4 passed |
| FOUNDATIONS cross-browser matrix | 135/135 passed |
| FOUNDATIONS matrix runtime | 73.1 seconds |
| Legacy cross-browser matrix | 513/513 passed |
| Legacy matrix runtime | 270.9 seconds |
| Unexpected or flaky matrix results | Zero |
| B2 populated visual tests | 24/24 passed |
| Populated visual runtime | 10.7 seconds |
| Corrected screenshot diagnostic | 4/4 passed |
| Screenshot diagnostic runtime | 6.8 seconds |
| Screenshot recovery attempts | Zero |
| B2 visual archive | 16/16 reviewed |
| Screenshot SHA-256 integrity | 16/16 verified |
| Full Chromium regression | 457 passed |
| Optional screenshot tests | 145 skipped |
| Structural coverage | 145/145 |
| Functional coverage | 144/144 |
| Full release coverage gate | Passed |
| Full QA runtime | 111.5 seconds |
| Native print and cancellation | Owner verified |

The original passing cross-browser matrix evidence was retained.
Git tree comparison confirmed that the subsequent correction was
limited to the optional shared screenshot test.

The corrected screenshot diagnostic and final full repository
release gate were executed against the reviewed candidate.

Visual review identified no release-blocking issues.

Nonblocking observations include coincident debt comparison
chart series, small mobile chart labels and horizontally
scrollable financial schedules.

No production deployment or real analytics ingestion is claimed.

This final documentation-only closeout follows the recorded
qualified application and test candidate without modifying
runtime behavior.

Next action: Wave 1 pull request and production qualification.

## Wave 1 production release (December 18, 2026)

Owner-confirmed PR #20 merged to `main` at `669d0e7`, tree `b3782ff6d9978388b6ac864d967366a66c7a1ccf`. Vercel showed the production deployment Ready (67-second build). All four new pages returned HTTP 200 at the canonical `https://www.northwardmeridian.com` host; final destinations, canonical metadata and sitemap entries agreed. Sitemap contained 159 URLs. The previous false-negative check compared the apex request URL to the www canonical; the initial 404 response also predated the newly available routes. Owner supplied four successful IndexNow HTTP 200 receipts; acceptance is not search-engine indexing. Local `main` synchronized, working tree clean, development branch deleted. The record does not establish actual search indexing, real GA ingestion or an independently executed interactive production smoke test.

## E numerical maintenance follow-up

The historical Wave 1 qualification remains intact. E independently reproduced the same long/high-rate conditioning defect in the live B2 allocation model. The repaired decimal ledger preserves cash-budget and strategy semantics, and treats positive sub-cent balances as outstanding. See `FOUNDATIONS1_CHECKPOINT_E.md`; final qualification pending.
