# CONTENT-9E - Automotive and home energy utilities

Status: implemented; owner-side qualification pending. Local checkpoint only.

Baseline: `459e4b5db1bcd0bbd6641a5876a0a6b8ca876735`, tree `7ae0b9eabcee2c2d36f526a202a7e09da608845c`, branch `content/content-9`. Production base remains `18626abb22e44f9e4d6a88cbb4ac723834c5c939`.

## Products

| ID | Route slug | Scope |
|---|---|---|
| C9-061 | repair-or-replace-car-calculator | Compare equal ownership horizons with repair quotes, future repair scenarios, replacement cost, resale and financing; no predicted failure probabilities. |
| C9-062 | lease-vs-buy-car-calculator | Compare equal horizon lease terms, buy financing, mileage fees and resale using quoted costs; distinguish upfront and total cash flows. |
| C9-063 | ev-vs-gas-car-cost-calculator | Compare purchase, depreciation, home/public charging, fuel, insurance and maintenance; user-entered incentives only. |
| C9-064 | new-vs-used-car-cost-calculator | Compare equal horizon out-the-door quotes, financing, repair estimates and resale; no default depreciation forecasts. |
| C9-065 | auto-loan-term-comparison-calculator | Use existing stable amortization model; compare payment, interest, remaining balance and term; no loan qualification. |
| C9-066 | hybrid-vs-gas-break-even-calculator | Calculate mixed city/highway fuel use and price premium payback; expose no-break-even cases. |
| C9-067 | lease-buyout-vs-return-calculator | Compare residual/buyout, taxes, fees, mileage, wear and forward ownership/resale; separate cash needed and equity. |
| C9-068 | cash-vs-finance-car-calculator | Compare quoted nonzero APR, fees, down payment and opportunity return over matched horizon; zero-rate special case links existing page. |
| C9-069 | car-down-payment-vs-cash-calculator | Compare loan balance, monthly payment, interest and remaining cash reserve across two down payments. |
| C9-070 | drop-collision-comprehensive-calculator | Compare premium savings, deductible, vehicle value and user-entered claim scenarios; respect lender/contract requirements, no coverage advice. |
| C9-071 | tire-diameter-speedometer-error-calculator | Calculate nominal diameter/circumference and relative indicated speed from tire sizes; not fitment or clearance approval. |
| C9-072 | car-battery-parasitic-drain-calculator | Estimate capacity use from measured key-off current, hours and user-entered usable fraction; no guaranteed starting capability. |
| C9-073 | appliance-running-cost-calculator | Label and measured-energy modes, duty cycle, runtime and optional entered tariff bands; show monthly/annual costs. |
| C9-074 | home-battery-vs-generator-calculator | Compare entered outage loads, runtime, capital, fuel/charging and maintenance scenarios; no backup installation sizing. |
| C9-075 | refrigerator-replacement-energy-payback | Compare measured/label annual kWh, purchase and disposal costs, tariff and payback; no universal savings assumption. |
| C9-076 | window-replacement-energy-payback | Compare repair and replacement quotes with user-entered annual energy savings range and time horizon; avoid fabricated energy models. |
| C9-077 | hvac-repair-vs-replace-calculator | Compare equal horizon repair/replacement quotes, expected service costs and energy use ranges; no reliability prediction or equipment recommendation. |
| C9-078 | heat-pump-vs-gas-furnace-cost | Compare delivered heat cost, COP/AFUE and user-entered temperature/COP scenarios; no system sizing. |
| C9-079 | propane-vs-electric-heating-cost | Normalize entered fuel price and equipment efficiency to cost per delivered energy; resistance/heat pump scenario distinction. |
| C9-080 | air-sealing-insulation-payback | Compare project quotes and user-entered energy savings estimates separately and jointly; do not estimate building envelope or safety. |

## Implementation boundaries

Twenty route-local interactive tools, independent numerical cases, synthetic worked examples and public source references. New task lenses extend the established automotive, home-energy and backup clusters; no existing guide, shared runtime, public preset or analytics event is altered. Private inputs remain local. No new dependencies.

Vehicle finance uses the existing stable fixed-term amortization and payment engines without edits. All comparison horizons are matched, including terminal resale and remaining debt where applicable. Use quoted annual note rates (not fee-inclusive APR unless equal); monthly end-period payments and full internal precision, display cents. Repair comparison assumes the existing car is owned outright; lease comparisons use one complete term or forward ownership after return. No predicted repairs or resale, financing qualification, incentive eligibility, insurance coverage advice or universal purchase recommendation. Cash-versus-finance compares same-vehicle terminal cash flows using an entered after-tax effective return, including negative and zero return; no forecast or investment guarantee. Down payment comparison uses an entered reserve target. Insurance scenario explicitly flags required or unconfirmed coverage, and models a single simplified event, not claim likelihood or settlement.

EV and hybrid comparisons use equal mileage, billed electricity including losses, energy-weighted tariff shares and reciprocal MPG weighting. Tire geometry uses nominal metric radial dimensions only (optional P/LT prefix), not rolling circumference, fitment or calibration approval. Parasitic draw is a constant-current amp-hour budget, not a starting guarantee. Appliance cost supports power/duty-cycle and metered-energy modes with energy-weighted tariffs. Backup cost compares entered usable delivered battery energy and fuel-limited generator runtime, exposes unmet hours, and does not approve peak power, installation, wiring or safety; grid-to-delivered efficiency includes all recharge/delivery losses. Refrigerator, windows and HVAC use quotes and user-entered energy/service estimates; no fabricated depreciation, reliability or building performance models. Heating tools normalize delivered Btu, use EIA reference conversions and COP/AFUE; gas account savings only if explicitly avoidable. Air sealing and insulation use independently entered joint savings rather than adding overlapping standalone estimates; no ventilation, combustion, sizing or moisture certification. No current incentives or tariff estimates are hardcoded.

Expected inventory: 232 guides / 231 tools (222 / 221 English; 10 / 10 Spanish). Existing CONTENT-9B through 9D checkpoints and production baseline unchanged.

## Development verification

- 147 new unit groups passed; combined regular suites 558/558. Independent monthly loan recurrences at several nonzero rates, cash-flow timing and negative returns, lease debt/equity, zero and negative savings, tire ratios and heat-weighted COP. Strict ES2017 pure-model TypeScript including imported existing loan libraries passed; 63 TS/TSX syntax checks passed. New browser test spec parses; actual browser execution pending.
- Registry and source tool-anchor checks passed (232/231). Regenerated and checked source audit; all 211 historical rows identical. Existing FOUNDATIONS 1430/1430, source audit 4/4, TOOL-UX 63/63, GROWTH-2 19/19, locale 6/6, DEV-2 31/31 passed in the archived development workspace.
- Static DEV-2 classifier selects 20 new primary and 37 related existing guides. Twenty exact functional and six additional browser scenarios; no shared-runtime fallback identified in static check.
- External source inventory scanned (19); source links checked against public references where available; owner-side live reachability, editorial support and warnings remain pending. HTTP reachability alone is not evidence for every calculation assumption.
- Exact owner baseline tree reproduced from 9D candidate manifest and accepted closeout. Five unchanged historical files have alternate local archive bytes, none in the patch; local regression runs may use those archived copies. Installer verifies the complete owner tree and all modified files. Installed Next docs, full application lint/build, Playwright and native PowerShell execution remain owner-side gates. Do not infer owner-side acceptance from this record.
- Qualifier now merges npm stderr into stdout inside the Windows command processor, before PowerShell receives the stream; explicit process exit codes control failure. This is a package-wrapper change, not a repository/runtime edit. Native Windows execution is not available locally; recommend PowerShell 7.

## Owner acceptance

Run guarded installer then qualifier. Keep actual source, selection, browser and 80 initial/populated desktop/mobile images. Verify positive/negative cash differences, financing equity, no-payback cases, mode switching, contractual coverage status, incomplete outage service and delivered heating unit consistency. Review all source warnings, editorial claims, mobile output and native print/cancellation. Send archive and terminal output before commit. Full ordinary release gate is mandatory before PR; do not bypass any DEV-2 fallback. No push, merge, deployment or IndexNow until CONTENT-9H.

## Final local qualification

- Original candidate tree: 6d47e61cce88f8f265f5c7c291850af29a5d9574.
- Qualified candidate tree: b658630c64c595000a87d09826fa000a69fdfac0.
- Candidate inventory: 232 guides and 231 interactive tools.
- Three obsolete Department of Energy source references corrected across six guide pages.
- No calculation model or shared runtime changes required during qualification.
- New regular unit groups: 147 passed.
- Combined regular unit groups: 558 passed.
- Aggregate guide verification, ESLint and production build passed.
- Static page generation: 251/251.
- DEV-2 qualification mode: affected.
- Primary guides: 20.
- Related structural guides: 37.
- Selected functional coverage: 20/20.
- Selected structural coverage: 57/57.
- Selected Chromium: 155 passed in 45.4 seconds.
- Targeted Firefox and WebKit: 106 passed in 22.8 seconds.
- Screenshot scenarios: 20 passed in 19.6 seconds.
- Affected browser qualification elapsed: 93.271 seconds.
- No unexpected failures, skipped tests or flaky tests.
- Visual evidence: 80 images independently decoded and SHA-256 verified.
- Source reachability: 16 HTTP successes, three warnings, zero confirmed broken links.
- Manual visual, source, editorial and native print acceptance confirmed by owner.
- Evidence retained outside repository.
- Incremental qualification only; full integrated release gate deferred to CONTENT-9H.
