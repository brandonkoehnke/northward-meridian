# TOOL-UX-1 Checkpoint C2 — Automotive

## Scope and recovery point

Owner-reported baseline `5883280` on `growth/tool-ux-1` (C1b), with the documented mobile comparison scroll correction. Reconstructed from the LOCALE-1 archive and A/B/C1a/C1b manifests; prior staged blob hashes are checked during installation. Five English automotive routes are upgraded. Existing published guide registry, publication dates, anchors, dependency lockfile, protected fixtures and Spanish GAP implementation are unchanged.

## Changes

- Idle fuel: preserve the valid original fuel-cost arithmetic; reject missing, malformed and out-of-range values, including aggregate idle time above 24 hours/day. Optional restart fuel (not a default universal value) enables a fuel-only break-even duration and annual net fuel difference. No engine-shutdown recommendation. Fuel-price sensitivity, two public presets, formula/substitution and copy/reset.
- Highway speed: existing `speedModel.ts` unchanged. Preserve legal-speed/order validation and segment/time/cost metrics. Annual comparable-segment scaling, fuel-price sensitivity, accessible text plus relative bars, equal-speed example and mobile result navigation. No speed-dependent MPG curve or recommendation.
- Engine braking: extract original context decision rules into `brakingModel.ts`, retain traction > towing > sustained descent > routine priority. Diagnostic warnings are displayed prominently before the contextual result; all relevant factors retained. Three synthetic presets, reset, copy, visible focus, methodology and owner-manual limitations. No RPM, gear, speed or actual safe-operation determination.
- GAP: retain monthly amortization and constant depreciation model for valid assumptions; reject invalid inputs instead of silent clipping. Correct the earlier count that included month zero as a future underwater month; label future monthly observations explicitly and report last positive gap (not first zero crossing). Show sampled loan/value/gap table and accessible gap bars. Separate a hypothetical eligible total-loss illustration (primary settlement assumed equal to entered value less deductible, bounded at zero; hypothetical full eligibility of loan-value gap and selected deductible treatment) from actual coverage. No actual claim prediction, policy interpretation or probability estimate. Three presets, methodology, copy/reset. Spanish parity deferred to G.
- Refinance: original fixed-rate engine remains unchanged. Evaluate every whole exit month through the longer term, report contiguous intervals with nonnegative full-precision savings; do not assume savings remain positive after first crossing. Preserve existing monthly payment, full-term and exit-cost metrics, distinguish payment reduction from higher total borrowing cost, three presets and transparent methodology.

## Independent qualification examples

- Idle: 0.30 US gal/hour × 5/60 hours × 2 × 250 = 12.5 gal; $43.75 at $3.50/gal. 0.001 gal hypothetical restart at 0.30 gal/hr = 12 s. A twelve-minute stop example uses 30 gal annually, minus 0.5 gal hypothetical restart fuel = 29.5 gal difference.
- Speed: 120 miles, 60/70 mph, 30/25 MPG, $3.50/gal: $2.80 additional fuel and 17.14 theoretical minutes saved per segment; 100 comparable segments give $280 and 28.57 h. Equal speeds produce no cost per hour saved.
- GAP: $30,000 balance and $26,000 value: $4,000 gap. Under the stated hypothetical settlement with $500 deductible, $4,500 loan shortfall without GAP; $500 residual if the full gap is eligible but the deductible is excluded; $0 residual if both are assumed fully eligible. These are simplified illustrations, not claims estimates.
- Refinance: $18,000, 12%/36 remaining months versus 8%/60 new months with $300 cash fee: monthly payment reduction $232.88, full-term savings -$675.63, month 12 exit savings $245.03. Discrete nonnegative savings months 6–36; the benefit reverses after month 36.

## Development evidence and remaining gates

- 27 focused unit tests pass (7 new); independent idle arithmetic across 48 combinations, GAP closed-form comparisons across 36 scenarios, braking across 64 combinations, refinance across all 61 whole-month checkpoints of the default scenario. Existing speed/refinance batch tests, locale and growth2 contracts pass. Nine changed/new TS/TSX sources syntax checked; pure models pass standalone strict TypeScript. Limited React typing shim also checks component prop and state inference; this is not real application qualification.
- Registry/source anchor validation: 141 guides, 140 tools. New focused browser tests: 7, including populated 320px layout and clipboard action isolation. Existing functional test files remain unchanged. Full expected Chromium test count: 356, plus 141 optional skipped screenshots. Browser tests are implemented but not executed in the development environment.
- Exact repository Next.js/React/browser dependency tree is unavailable here. Owner must run `npm run test:toolux`, focused automotive browser tests, full `npm run qa`, and visual review. Maintain existing 141/141 structural and 140/140 functional coverage. No claim of comprehensive accessibility or live privacy qualification.
- Historical capability CSV remains the original A baseline. No new URL or IndexNow submission for this unmerged checkpoint. Revisit guide revision metadata and notifications for materially changed public pages at H. Sitewide progressive disclosure, print, favorites, safe public sharing, remaining Spanish parity and cross-browser qualification remain planned.

Next: C3 home and energy. Thirteen of 38 cohort routes are implemented after C2; five await local qualification.
