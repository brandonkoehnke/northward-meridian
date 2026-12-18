# FOUNDATIONS-1 - Checkpoint B1: Savings and loan planning

Status: implemented candidate, **not yet owner-qualified or committed**. Date: December 17, 2026.

## 1. Recovery point and delivery scope

Parent: `96c4618` on `growth/foundations-1-wave1`, with a clean working tree reported by the owner. The parent tree is `3c2b35d188609ad07aa9b52ad8560b05b29b17b3` (642 tracked files). The source archive plus the qualified A package reproduces this tree; the archive does not contain the owner's Git history.

Checkpoint A is qualified and committed: owner full QA 408 required Chromium passes, 141 optional screenshot skips, 141/141 structural and 140/140 functional coverage. The reported 125.6-second run is historical evidence, not a prediction for B1. TOOL-UX-1 and DEV-1 remain completed releases.

B1 adds two English products. Candidate inventory is 143 published guides (133 EN, 10 ES) and 142 tools (132 EN, 10 ES). These are candidate registrations, not a claim that production has changed.

| Product | Canonical route | Tool anchor |
|---|---|---|
| Savings Goal and Target-Date Planner | `/guides/savings-goal-calculator` | `nm-savings-goal-calculator` |
| Loan Amortization and Extra-Payment Planner | `/guides/loan-amortization-extra-payment-calculator` | `nm-loan-amortization-extra-payment-calculator` |

No existing guide URLs, publication dates, calculation engines, dependency versions, lockfile, analytics transport, consent code, locale pairs or protected CONTENT-8 fixtures change. No account, upload, server-side financial storage, arbitrary-input share link or new provider event type is introduced. The existing optional `GuideLayout.leadTool` slot presents each calculator before the detailed article.

## 2. Savings planner

Four directly selectable questions: monthly savings required, balance/compound growth, earliest target month and required effective annual return. Advanced controls expose beginning/end regular deposits, end-month one-off deposits, a first-month calendar label, inflation-adjusted targets and lower/base/higher return scenarios. One-off entries are editable, removable and additive when months coincide.

Results include the requested answer, total contributed, growth, target surplus/shortfall, optional purchasing power, a balance/contribution chart, sensitivity tables, a paginated monthly schedule, copyable/printable text and local CSV/text downloads. Public presets are synthetic, immutable versioned IDs: `compound-growth-v1`, `monthly-target-v1`, `zero-growth-v1`.

- Effective annual rate `a` becomes monthly `r = expm1(log1p(a)/12)`, not `a/12`.
- End-month deposits: `FV = P(1+r)^n + C*((1+r)^n-1)/r + sum(Lk*(1+r)^(n-k))`.
- Beginning-month regular deposits multiply only the recurring annuity factor by `(1+r)`; one-off deposits remain at month end.
- Zero-rate annuity factor is `n`. Stable `log1p`/`expm1` evaluation supports near-zero rates.
- Required contributions round upward to cents, then run the monthly projection and verify the target. An existing future-value surplus yields zero required recurring deposits, not a claim that the goal is funded today.
- Target month enumerates whole months starting at zero. Negative growth and inflation can make time nonmonotone. A first crossing is not a promise to remain funded. Events after the reached month are explicitly excluded from the stopped schedule.
- Required return is bounded to -99% through 100% effective annually, uses 100 bisections only when a growth-exposed positive cash flow establishes uniqueness, and checks the forward residual. Rate-independent and unattainable targets return explicit statuses. Boundary allowance is numerical roundoff only; genuinely out-of-domain targets are not clamped to endpoints.
- Today's-dollar goal `T` becomes `T*(1+inflation)^(n/12)` at each candidate month. Forward purchasing power reverses that factor. No historical CPI data or return forecasts are implied.

## 3. Loan planner

Choose a payment calculated from principal/rate/term or enter the contractual principal-and-interest payment. Compare the same loan with and without recurring extras and month-specific one-offs. Calendar labeling, an independent balance-check month, a projection cap and a separately solved alternative payoff term are advanced controls.

The interface reports baseline/accelerated payoff, interest accrued, actual cash paid, final partial payment, remaining balances, unused one-off cash and applicable savings. It provides a chart, schedule selector, paginated schedule, text/CSV downloads, copy and print. Public presets: `standard-loan-v1`, `extra-payment-v1`, `zero-interest-v1`.

- Monthly note rate `r = annual note interest rate/12`; fee-inclusive borrowing APR is not a substitute.
- Level payment `A = P*r/(1-(1+r)^(-n))`; at zero interest use `P/n`.
- Each month accrues interest on opening balance. Apply regular cash first, recurring extra second, and one-off cash third; cap actual cash at the amount due.
- Extra cash covers unpaid interest before principal. Separate `extraInterest` and `extraPrincipal` avoid overstating principal repayment when regular cash is too low.
- Unpaid interest is explicitly capitalized in this simplified model. It is not represented as the lender's actual contractual treatment. Net principal reduction can be negative.
- No payments occur after payoff. Overlarge or later one-off amounts are reported as unused, not fictitious spending. Final cash may be smaller than the normal payment.
- Lifetime interest avoided and months saved are withheld unless **both** schedules finish within the horizon. Accrued interest and residual balances remain visible for incomplete schedules.
- The alternative-term payment is independent of existing extras, rounded up to cents and forward-checked. It does not change the entered contractual payment.
- Term-derived regular payments retain full precision; actual contract mode uses the entered number. No daily accrual, fees, penalties, escrow, precomputed interest, recasting or lender allocation rules are modeled. Outputs are not payoff quotes.

## 4. Numerical domains and explicit A refinement

Input amounts are bounded at $100 million; savings horizons are 0-600 whole months and loan horizons 1-600; at most 120 one-off entries. Savings growth/inflation are -99% to 100% annually; loan note rates 0% to 100%. The UI requires a positive loan principal of at least $0.01. Optional initial calendar labels are January 1900 through December 2200, with month 1 equal to the selected month; no clock-derived or daily-interest calculation is used.

**Refinement of A's provisional bound:** modeled balances are limited to **$1 trillion (1e12)** rather than 1e15, retaining sub-cent floating-point resolution. Overflow is an explicit unavailable result, not Infinity, a partial unmarked schedule, or silently clipped growth. Displayed currency rounds to cents; CSV retains numeric precision. Totals use unrounded values, so rounded rows need not sum exactly to rounded totals. The $46.84 interest-saving example is computed from unrounded schedule totals, not the $46.85 difference between two already-rounded displayed totals.

## 5. Shared code and preserved architecture

New `lib/finance/` modules: `common.ts`, `rates.ts`, `cash-flow.ts`, `amortization.ts`, `inflation.ts`, `forms.ts`. Route-specific drafts/adapters remain with each guide. `FinanceUX.tsx` adds bounded event editing, calendar labels, two-series accessible charts, paginated schedules and explicit local downloads using the existing visual tokens and ToolUX/EnergyTable components. It is not a general financial framework or migration of old models.

All new interactive workflows are inside a readiness-disabled fieldset, reusing server-false/client-true `useSyncExternalStore`. Ready markers require a user interaction and a valid result; defaults are labeled illustrative. Native disclosures keep the first-use interface compact. Invalid fields suppress stale exports/results. Table regions are keyboard-focusable; chart values have table/text alternatives; no controls require saved browser data.

Private values exist in page memory only. Explicit exports/copies/prints contain those values and warn accordingly. Favorites/recent history continue to store public slugs only. Public links contain a route, immutable fixed preset ID and registered anchor, never edited inputs. Analytics uses the unchanged public schema; modeled private-input canaries are tested. Real GA collector ingestion and production consent behavior are not asserted from these tests.

## 6. Discovery, integration and contract reconciliation

Both products are in the guide registry, source capability inventory and maintenance ledger. Search aliases expose compound interest, investment growth, monthly savings, loan payment, amortization schedule and extra principal. New task filters are `saving-investing` and `loan-debt`; original task memberships are preserved. Curated incoming links from cash-versus-zero-percent financing and early-payment discount guides connect to the new tools without moving private financial state.

The updated GROWTH-2 contract intentionally extends the original six task filters with two filters and the original curated links with four entries. Unique task membership becomes 61 (was 54). B1 tests independently retain the original memberships, curated links, 141 routes/tool anchors, and original public preset IDs.

The H1 38-route historical cohort is unchanged. Its stale fixed 141/140 inventory test now validates current registry uniqueness and **actual** English/Spanish directory and sitemap memberships. Its browser test count remains unchanged; neither its historical 513 passes nor a fresh H1 execution is claimed for B1.

A source-audit baseline defect was reproduced before correction: `tests/unit/toolux1-audit.mjs` passed two of four groups at A and failed on a stale generated CSV and an obsolete assertion that the already-upgraded idle calculator had no presets. B1 regenerates the CSV and asserts the actual preset-bearing source path. The corrected four-group source audit joins `test:foundations1`. This changes stale expectations, not a functioning model or assertion of numerical accuracy.

## 7. Independent evidence executed in the development environment

| Check | Result / scope |
|---|---|
| A parent source tree | 642/642 Git blobs verified with path-aware line-ending treatment |
| B1 Node unit groups | 26 passed; actual execution |
| Source-audit groups | 4 passed; actual execution |
| Independent fixture schedules | 72 savings + 54 loan cases, 2,865 monthly rows |
| Oracle implementation | Python Decimal, precision 70; independent recurrence/formulas, no TypeScript engine imports |
| Strict pure model TypeScript | Passed for finance modules and both route models |
| TS/TSX syntax transpilation | 17 files passed; not application/React type checking |
| Existing TOOL-UX / LOCALE / GROWTH-2 | 63 / 6 / 19 passed respectively |
| GSC | 33 passed, one pre-existing skipped test |
| Other existing dependency-free suites | Coverage; batches 66-131; GROWTH-1; CONTENT-8 media (10), planners (7), integration (6) passed |
| Guide / tool source validation | 143 guides / 142 anchors passed |
| Source URL inventory | Five authoritative URLs per guide; dry-run extraction, not container network checking |
| Browser tests | 21 authored registrations; syntax checked, **not executed** |

Independent arithmetic illustrations:

| Scenario | Expected rounded result |
|---|---|
| $1,000 plus $100/month at 1% monthly for 12 end-month deposits | $2,395.08; $195.08 growth |
| Same, beginning-month regular deposits | $2,407.76 |
| $3,000 target under the end-month assumptions | $147.70/month; projected $3,000.03 |
| $2,000 initial, $20,000 target, 36 months, zero growth | $500.00/month |
| $12,000 at 12% note rate over 12 months | $1,066.19 displayed payment; $794.23 interest |
| Same loan plus $500 in month 3 | $747.38 interest; $46.84 avoided; $519.34 final payment |
| $12,000 at zero interest, $1,000 regular + $100 extra | 11 months; $1,000 final payment |
| $1,000 at 1% monthly, $5 regular + $8 extra, first month | $5 extra covers interest, $3 extra reduces principal; $997 balance |

Container limitations: installed React/Next/Playwright and `@noble/hashes` are absent; `npm ci` could not access the package network. The full `test-guides` chain stops on missing `@noble/hashes`. Native PowerShell is unavailable. Full lint, application/React type checking, build, actual Playwright collection/execution, native installer execution, screenshots and print dialogs are **pending locally**. No mocked React check or static test count is described as browser qualification.

## 8. Owner-local qualification and expected counts

The package provides `Install-B1.ps1`, `Qualify-B1.ps1`, full baseline/candidate trees, per-file SHA256/Git blob manifest and a verification report. Installer requires clean `96c4618` and the Wave 1 branch; verifies all originals/replacements before writing and validates the staged full candidate afterward. It does not require HEAD to equal origin/main because A is already committed on the development branch. It does not commit, push, merge or deploy.

Expected, **not yet executed**, browser counts:

| Run | Expected |
|---|---|
| New focused standard Chromium | 21 passes |
| New three-engine matrix | 63 passes (21 each Chromium/Firefox/WebKit), zero failures/skips/retries |
| New populated screenshots | Six states at desktop/mobile = 12 images |
| New initial full-guide screenshots | Two routes at desktop/mobile = 4 images |
| Final full standard QA | 431 required passes / 143 optional skips |
| Final coverage | 143/143 structural, 142/142 functional |

The 431 expectation is 408 baseline + two structural routes + 21 new browser tests. Actual Playwright `--list` must confirm collection locally; static registration is not a substitute. Full QA runs **after** focused tests and screenshots so `coverage.json` represents the release gate, not a selected run. Existing 8 local / 2 CI defaults remain unchanged; the focused three-engine config uses two workers and zero retries.

`Qualify-B1.ps1` performs: source-link checks; `qa:quick` (unit/lint/build); actual focused test collection; focused three-engine execution; 21 Chromium tests with 12 populated captures; two initial screenshot tests with four full-guide captures; final full `npm run qa`; freshness checks and a review ZIP. It verifies the candidate index/working copy before and after. Failed or incomplete steps stop the runner. Do not run a second server on port 3100. Existing installed dependencies/browser versions should be retained.

Review the resulting `FOUNDATIONS1-B1-Visual-QA.zip`, terminal results and staged diff before committing. The archive includes 16 images, focused matrix JSON, final full coverage JSON and a candidate manifest. It is a review artifact, not a substitute for looking at the images.

Manual acceptance still needed: desktop/mobile readability and basic-mode speed; expanded warnings/tables; actual CSV/text usability; keyboard/focus and contrast; article methodology and sources; native print and cancellation for both planners. Automated print tests mock `window.print` and check print styling/selection cleanup, not the native dialog. Normal QA disables GA; real-provider network verification, representative performance comparison and production checks remain Wave 1 release gates. No WCAG certification is claimed.

## 9. Next checkpoint and release boundary

After B1 local results and visual/editorial evidence are accepted, record its actual commit. B2 adds Debt Payoff Strategy and Effective Compensation using these primitives. B1 is not independently released to production and has no IndexNow action. Wave 1 release target remains 145 guides / 144 tools, with owner-authorized CI/merge/deployment and production verification before notifying new URLs. Prepare distribution alongside development rather than introducing another infrastructure initiative.

## Local qualification corrections

Parent recovery point: 96c4618.

The initial focused browser qualification exposed a test-selector
defect. Four selectors expected the exact accessible name Reset,
while the shared reset component exposes Reset example.

The selectors were corrected without modifying calculator behavior
or removing reset assertions. The subsequent cross-browser matrix
passed all 63 executions.

The initial qualification runner also failed to inherit DEV-1's
parallel scheduling conventions. The dedicated configuration now
uses NM_QA_WORKERS, defaults to eight local workers, retains two
CI workers, and enables fully parallel scheduling.

Populated visual qualification uses four workers.

Observed qualification results after the corrections:

- Cross-browser matrix: 63/63 passed in 42.6 seconds.
- Populated visual tests: 21/21 passed in 10.4 seconds.
- Combined runtime reduction: approximately 46.0%.
- Screenshot selection: corrected to discover both intended tests.
- Initial full-page capture: Chromium protocol errors observed
  under two-worker execution.
- Serial screenshot capture: isolated diagnostic required.

No production calculator behavior or mathematical acceptance
criteria were changed by these qualification corrections.

Final full repository QA, visual review, and native print-dialog
verification remain required before checkpoint acceptance.

## Final checkpoint qualification

Status: Qualified for checkpoint commit.

Qualified application and test candidate tree:
af8fc319ff15db1c5e4915e1b81dcc9976dc2ac6

| Verification | Result |
|---|---|
| Focused cross-browser matrix | 63/63 passed |
| Focused matrix runtime | 44.6 seconds |
| Populated visual tests | 21/21 passed |
| Initial full-guide screenshots | 2/2 passed |
| Screenshot archive | 16/16 reviewed |
| Screenshot SHA-256 integrity | 16/16 verified |
| Full Chromium regression | 431 passed |
| Optional screenshot tests | 143 skipped |
| Structural coverage | 143/143 |
| Functional coverage | 142/142 |
| Full release coverage gate | Passed |
| Full QA runtime | 117.8 seconds |
| Native print and cancellation | Owner verified |

Serial initial full-page screenshot capture resolved the observed
Chromium capture failure operationally. The precise underlying
cause remains unconfirmed.

Retain eight workers for local cross-browser testing, four for
populated visual qualification, and one for initial full-page
capture when required.

Visual review identified no release-blocking issues.

Nonblocking improvement opportunities:

- Improve mobile chart axis label readability.
- Consider shorter display precision for synthetic rate examples
  without changing calculation precision.
- Continue evaluating horizontally scrollable financial tables.

Production deployment and real analytics ingestion remain outside
this checkpoint's qualification.

The final documentation-only closeout follows the recorded
application and test candidate without changing runtime behavior.

Next checkpoint: FOUNDATIONS-1B2.

## E numerical maintenance follow-up

The historical B1 release evidence above remains intact. E corrects the verified long/high-rate conditioning issue in both known-term and contractual-payment modes, and verifies minimum sufficient alternative-payment cents using exact rational arithmetic. B1's live model no longer uses repeated binary subtraction for contractual payments. See `FOUNDATIONS1_CHECKPOINT_E.md` for independent evidence and final qualification status.
