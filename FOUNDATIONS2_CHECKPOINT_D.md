# FOUNDATIONS-2D — Electrical engineering reference tools

December 22, 2026. C owner accepted and committed at `a20cd6cf8a9cb71205da884bb56de0ad84b2a761`, tree `ca5a03ed645ac4c40c8b0dfca407812e5c44c015`: 904 browser passes/296 intentional skips, 296/296 structural, 295/295 functional, 33/33 focused cross-engine tests and owner manual acceptance; working tree clean. B owner commit `e03ca41`. The reconstruction uses the exact C tree, not a fabricated copy of the owner commit hash.

D implements ten additional English guides/tools, candidate 306/305 (284/283 EN, 22/22 ES), expected sitemap 320. Production remains 272/271 (286 sitemap URLs) at main `01ff550`. No existing calculation engine or public route changed. No dependencies, provider requests, external submissions or production deployment. Keep GSC-2 historical assignments and snapshots intact; append FOUNDATIONS-2 groups in G, recording only verified publication dates. Candidate article dates are editorial, not evidence of production publication.

## Product scope and limitations

| Route | Calculation |
|---|---|
| ohms-law-power-calculator | Six supported V/I/R/P pairs, nonnegative magnitudes and positive finite resistance; explicitly reject degenerate inverse cases |
| series-parallel-resistance-calculator | One pure group of 1–50 positive resistors; both equivalents, selected branch voltage/current/power table, common Ω/kΩ/MΩ input unit |
| series-parallel-capacitance-calculator | One pure group of 1–50 positive capacitors; common pF/nF/µF/mF/F input unit, equivalent µF and equilibrium charge/voltage/energy table |
| ac-single-three-phase-power-calculator | Sinusoidal RMS real/reactive/apparent power and current inverse; balanced three-phase line-to-line voltage/line current; signed leading/lagging Q |
| power-factor-correction-calculator | Ideal lagging-to-higher-lagging PF compensation; optional theoretical per-branch capacitance for single-phase/wye/delta with explicit RMS voltage and frequency; not a bank selection or wiring recommendation |
| dc-ac-voltage-drop-calculator | DC resistive two-conductor loop; single-phase or balanced three-phase AC first-order projection; signed drop, loss, nonphysical receiving estimate suppression and large-change warning |
| series-rlc-impedance-resonance-calculator | Ideal series RLC steady-state complex impedance, phase, current, real power, resonance and quality factor; 17-point logarithmic sweep and plot |
| transformer-turns-ratio-calculator | Ideal AC voltage and current ratios, either known voltage side, secondary current or resistive load, apparent power, reflected impedance magnitude; ideal open load explicit |
| battery-series-parallel-calculator | Identical hypothetical cell nominal voltage, capacity, energy and count; optional ideal constant-power/current runtime; no construction, charging, BMS or current-rating guidance |
| rms-peak-peak-to-peak-calculator | Named symmetric sine/square/triangle; amplitude, Vpp, AC RMS or total RMS input, signed offset; reject total RMS below absolute offset; zero-wave crest factor undefined |

All physical limits are explicit. Do not interpret numeric bounds, power or impedance results as installation suitability, safe ratings, or regulatory compliance. Reference records in `tests/fixtures/foundations2/d-source-review.json` identify formula-specific sources and model assumptions: OpenStax circuit theory, Schneider Electric's voltage-drop, power triangle and compensation references, Battery University nominal configuration arithmetic, and RMS fundamentals from All About Circuits and Engineering LibreTexts. Wye/delta branch equations follow ideal capacitor reactance and balanced phase voltage; RMS triangle/square and offset relationships were independently checked by quadrature. No real-hardware validation is claimed. Owner network accessibility and visual/editorial review remain required.

## Integration and independent qualification

- Ten guide registrations, maintenance records, two task filters and ten related workflows. Capability inventory and GROWTH-2 discovery contract updated; TOOL-UX evidence CSV regenerated with `--write` and verified with `--check`. Runtime verification remains pending; no provider event changes or new analytics claims. Historical GSC manifest untouched.
- `generate-d-oracles.py` generates 320 cases using Decimal/Fraction arithmetic, complex phasor arithmetic and SciPy waveform integration. `regular-foundations2-d.test.mjs` adds seven invariants: exact plan membership, component conservation, compensation connection ratio, log-frequency sweep minimum, inactive fields and voltage-drop applicability. 327/327 passed. Strict pure-model TypeScript including unused symbols passed; all 30 new TS/TSX route files parsed successfully.
- Full regular regression 1,586 passed; GSC 85 applicable passes/one platform skip, GROWTH-2 19 groups, LOCALE 6, TOOL-UX 63, FOUNDATIONS-1 1,430 and audit 4, DEV-2 31, CONTENT-8 passed. Guide and tool source-anchor validation 306/305. The existing full `test-guides` entry point cannot complete in reconstruction because installed `@noble/hashes` is absent. Next.js and Playwright dependencies are not installed here; application type-check, lint, build and rendered browser acceptance require owner execution.
- `regular-foundations2-d.spec.mjs`: ten exact functional titles plus one privacy/print case. Default/alternate displayed values checked against models; independent fixtures remain the numerical oracle. Includes extra mode changes, table pagination, leading rise, open load, waveform inconsistency, keyboard activation, reset, invalid-input recovery and 390/320px width assertions. Expected 33 cross-engine tests and 20 populated Chromium screenshots; not executed in reconstruction. Do not weaken any gate or claim visual qualification from source checks.

## Owner gate

On clean `content/foundations-2` at `a20cd6c` install the exact D patch; run D model tests, GROWTH-2 and capability audit. Run `npm run qa:affected -- --base HEAD --links` (conservative full fallback expected); require 306/306 structural and 305/305 functional coverage, zero unexpected failures (expected 925 required browser passes/306 optional skips, verify actual collection). Then run `npx playwright test --config=playwright.foundations2.config.mjs regular-foundations2-d.spec.mjs --workers=4 --retries=0` with `NM_POPULATED_SCREENSHOTS=1`, removing it afterward. Any application source correction requires a production rebuild before focused tests. Review links, screenshots, assumptions and native print manually; record acceptance before committing D. E thermal/fluid follows. No publishing until G; resume DISTRIBUTION-1 December 23 independent of unfinished development.

## Owner acceptance

December 22: owner full ordinary QA passed (925 required browser passes, 306 optional skips; 306/306 structural and 305/305 functional coverage); focused Chromium/Firefox/WebKit passed 33/33. Owner manually opened the intended All About Circuits RMS article after automated HTTP 403; accepted source access. Explicit manual visual, editorial, source and print acceptance YES. Committed `83880c0677e6a994313ec0a67f81871c76e7b59d`, tree `24c72863fa172e595b93e145a445bfa9eacc2037`, clean feature branch. No corrective patch required. Earlier pending statements are historical.
