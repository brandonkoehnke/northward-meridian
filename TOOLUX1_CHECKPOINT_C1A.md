# TOOL-UX-1 — Checkpoint C1a: financial models and mobile result navigation

Date: 2026-12-16. Incremental development package based on qualified owner Checkpoint B `51c5752`, following A `a3ccbf9` and merged LOCALE-1 `52017214e81e5eee465006a05f7df970207801f0`. The candidate is reconstructed from the original archive and exact A/B packages. Owner commit ancestry and changed blob identity are checked before installation. B full local gate: 337 required Chromium passes, 141 optional skips, 141/141 structural and 140/140 functional. B visual review identified mobile result distance. C1a does not complete all of C or all financial tools.

## Scope and implementation

- Add an explicit mobile `View results` action and current compact outcome preview to Remote Work Value and Commute Comparison, and four upgraded financial tools. Focus and scroll move only after user activation; no URL modification, sticky overlay, input persistence or automatic sharing. Result destinations use non-tab-stop focus targets. Existing reference models and named tests remain unchanged. More aggressive progressive disclosure/spacing changes remain for subsequent cohort work if needed.
- Mortgage Points: public 12- and 120-month exit presets; field-specific errors; signed savings explanation; same-date holding-period sensitivity table calculated by the original engine at 0, 12, 36, 60, 120, selected month and loan maturity, clipped to valid term, sorted and deduplicated. Upfront costs are cash only; interest plus relevant nonrefundable costs, no discounting/taxes/prepayments. Payment-only crossover is not full cost break-even. No new rate or lender data.
- Trailing Interest: public 5- and 25-day examples; existing earlier/later day sensitivity; explicit simple, constant-balance, noncompounding model; issuer divisor remains editable; not a payoff quote or grace-period prediction.
- 401(k) Vesting: one-source and fully-vested public examples; source-specific decimal and later-percentage validation; current/later fixed-balance comparison; exact cents/basis points with per-source rounding; no future contributions, returns, plan eligibility, tax or legal prediction.
- Freelance Rate: extract arithmetic to a pure model; reject empty, malformed, negative, non-finite or overflow values and time inputs outside 0–168 hours/week, 0–52 weeks/year, 0–100% utilization. Valid input arithmetic and illustrative defaults preserved, zero billable time still yields unavailable rate. Two public utilization presets, existing sensitivity table, reverse solver for billable hours/share at an entered positive quoted hourly rate. >100% utilization is explicitly infeasible; a mathematically feasible share does not predict demand. No changes to tax or market assumptions. The reverse input does not invalidate an otherwise valid forward result.
- Reuse B primitives for presets, assumption, methodology, examples, copy/reset and privacy disclosures. Add reusable caller-validated decimal text field (existing three model-driven tools use strict decimal grammars, not the broader native number input syntax). New field-level validation supplements, never overrides, model validity. Keep existing control labels, metrics, anchors and activation/reset behavior for the three model tools. All new copy operations user initiated; formula copy generic, result summaries may contain private amounts. Fixed registered tool action/anchor events only, no values or new schema. Validity markers for freelance/vesting add eligibility, not proof of production event delivery.

## Independent examples

| Tool | Example results |
|---|---|
| Mortgage (original $200k, 30 years, 6% vs 5.5%, $4k extra upfront B) | B savings at month 0 -$4,000.00; 12 -$2,999.57; 60 $998.89; 120 $5,912.23. At equal zero rates, -$4,000 at every exit. |
| Trailing interest ($2k, 24% APR, 365 divisor) | 5 days $6.58; 15 days $19.73; 25 days $32.88; 13/17 days $17.10/$22.36. |
| Vesting | $3,900 increase in initial example; $2,400 with only source A; $0 when already fully vested. |
| Freelance ($112k target, 1,920 working hours) | 65%: $89.74/hr; 50%: $116.67/hr; 80%: $72.92/hr; at quoted $100/hr: 1,120 billable hours (58.33%); $50/hr needs >100%. |

## Qualification

Node 22 development: `npm run test:toolux` 14 passed (six new tests, eight prior). New tests verify independent numeric examples, mortgage term limits, source precision, reverse infeasibility, missing and invalid fields, and 64 combinations of valid freelance working-time inputs. Pure new TypeScript models strict checked; seven TSX files syntax parsed. Guide registry and literal tool anchors passed 141/140. Existing mortgage, card, vesting and commute model files unchanged. Full lint/build, React application type checking, browser and visual evidence pending on owner Windows machine. No dependency tree is available in this environment; no live browser or performance claims. Six new required browser tests: expected 343 required passes, 141 optional skips, 141/141 structural and 140/140 functional. Verify actual results. No changes to registry, public paths, dates, dependency lockfile, protected fixtures, or public analytics schemas.

Capture targeted populated screenshots for the six routes and review desktop/mobile, especially result preview, focus, warning and methodology states. Existing full tests must pass, followed by a clean checkpoint commit. No push/merge until H. Preserve A baseline CSV unchanged. Do not send user inputs or raw analytics in screenshots. Further comparison/visualizations and advanced input disclosure require actual implementation and qualification, not assumed complete.

## Remaining scope

C1b: Break-Even Raise and Zero Percent Financing vs Cash (larger existing engines and paired Spanish compatibility). C2: five automotive tools; C3: five home/energy tools. D–H unchanged, including advanced feature targets, Spanish parity, consent/mobile refinement, privacy probes, performance and full release. No new distribution prerequisite or scope reduction. Existing cohort remains 38 routes. No IndexNow until final merge, deployment and material URL review. LOCALE-1 production closeout remains separately unconfirmed.
