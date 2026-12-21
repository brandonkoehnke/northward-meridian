# CONTENT-9C - Electronics and instrumentation

Status: implemented; owner-side qualification pending. Local checkpoint only.

Baseline: `4622767a7c6f00b860b0fc7364ad30d51ff12063`, tree `7b4353c0739133a7bec04c840c7c6389460b790a`, branch `content/content-9`. Production base remains `18626abb22e44f9e4d6a88cbb4ac723834c5c939`.

## Products

| ID | Route slug | Scope |
|---|---|---|
| C9-021 | binary-hex-ieee754-inspector | Browser-local 8/16/32/64-bit integer and float interpretation, byte order, special values and reverse encoding; exact bit patterns. |
| C9-022 | engineering-notation-prefix-parser | Parse SI prefixes and documented resistor-style notation such as 4k7; show normalized values and reject ambiguous input. |
| C9-023 | adc-resolution-range-calculator | Compute ideal LSB, input range, quantization and optional effective resolution; distinguish code count and endpoint conventions. |
| C9-024 | digital-logic-level-compatibility-checker | Compare guaranteed VOH/VOL and VIH/VIL with noise margins; separate absolute maximum ratings and missing information. |
| C9-025 | voltage-divider-loading-calculator | Compute nominal and corner-case divider output including load resistance and resistor tolerance; no circuit safety certification. |
| C9-026 | oscilloscope-probe-loading-checker | Calculate resistive/capacitive loading and first-order bandwidth effects from source and probe specifications. |
| C9-027 | spi-transfer-time-calculator | Compute clocked bits, command overhead, transaction gaps and payload throughput; no device capability guarantee. |
| C9-028 | rc-time-constant-settling-calculator | Calculate tau, cutoff and time to target fraction; visualize ideal step response; distinguish initial conditions. |
| C9-029 | capacitor-code-value-decoder | Decode documented three-digit pF conventions and tolerance letters; explicitly flag manufacturer-dependent markings. |
| C9-030 | smd-resistor-marking-decoder | Decode common three/four-digit and R-decimal notation; include only sourced EIA-96 mappings if licensing/source review passes. |
| C9-031 | inductor-reactance-marking-calculator | Compute ideal inductive reactance from L and frequency; decode only documented marking conventions, no core saturation claims. |
| C9-032 | resistor-color-code-tolerance-visualizer | Interactive four/five-band decoding and encoding with tolerance range; accessible labels and explicit uncommon-band limitations. |
| C9-033 | sampling-aliasing-demonstrator | Plot input sine and sampled points; compute Nyquist and alias frequencies, distinguish ideal examples from acquisition design. |
| C9-034 | pt100-pt1000-rtd-temperature-calculator | Forward/inverse Callendar-Van Dusen for explicitly documented coefficients and ranges; optional lead resistance, no calibration certificate. |
| C9-035 | thermocouple-mv-temperature-calculator | Use documented NIST reference polynomials for a bounded set of common types; cold-junction compensation and range checks; no safety or calibration claim. |
| C9-036 | current-loop-compliance-voltage-calculator | Sum loop voltage drops at entered current and compare available supply headroom; screening only, not installation approval. |
| C9-037 | modbus-register-float-decoder | Decode two or four entered 16-bit registers into documented integer/float forms and word/byte orders; reverse encode locally; no live controller access. |
| C9-038 | analog-signal-scaling-calculator | Map configurable signal and raw count spans to engineering units, forward/reverse, with five-point table and out-of-range flag. |
| C9-039 | encoder-ppr-cpr-resolution-calculator | Require explicit cycles versus decoded counts; calculate resolution, travel and frequency from gearing and RPM; not accuracy or safety verification. |
| C9-040 | daq-sample-rate-storage-calculator | Calculate bytes/s and storage from channels, samples, packed width, timestamps and duration; separate nominal resolution from accuracy. |

## Implementation boundaries

All twenty products have route-local interactive models, independent expected values, public synthetic default examples, units and source references. The binary and Modbus tools share only the new binary inspector's byte/number functions; the dependency remains between two primary routes. No shared runtime files, dependencies, analytics events, external processing, persistent component data, live controller access or machine/safety approval. Three additive discovery task lenses cover components, measurements and digital representations. RC and sampled-waveform plots have numerical table alternatives; resistor colors have explicit band names. Maintenance records are pending review, not fictitious completed reviews.

Temperature-reference scope: nominal IEC-style Pt100/Pt1000 curve from -200 to 850 C, two-wire lead resistance only; Type K from -200 to 1000 C and Type J from -200 to 760 C, cold junction from -50 to 100 C. Reference functions do not establish accuracy, calibration, device ratings or permissible use. Bit decoding is exact for supported integer widths; IEEE-754 floating interpretation/encoding applies only to 32/64 bits. Component marking conventions are deliberately limited and require datasheet confirmation. Four-register Modbus supports normal or fully reversed register sequences and optional per-register byte swap, not every arbitrary permutation.

Expected portfolio: 192 guides / 191 tools (182 / 181 English; 10 / 10 Spanish). Existing 9B checkpoint and production baseline unchanged.

## Development verification

- 153 new model test groups passed, including independent worked values and edit cases; exhaustive 256 eight-bit values; four Modbus order combinations; Pt100/Pt1000 endpoints; six rounded thermocouple reference points and inverse tests; RC and alias numerical checks.
- Both regular suites: 269/269 groups passed. Strict pure-model TypeScript with unused checks passed. 63 TS/TSX syntax checks passed.
- Registry and source tool-anchor validation passed (192/191). Existing 171 audit rows unchanged; source audit reproducible. FOUNDATIONS model groups 1430/1430 and source audits 4/4, DEV-2 31/31, GROWTH-2 19/19, TOOL-UX 63/63, locale 6/6 passed.
- Browser source contains 20 exact functional test registrations plus five targeted cases. Actual collection/execution is pending. DEV-2 policy classifier selects exactly 20 new primary and seven related guides; no shared-runtime fallback in static development check.
- Source URLs scanned (26); actual reachability and editorial support remain part of qualification. NIST Monograph 175 reference functions/table points used for bounded Type K/J models. No claim of comprehensive calibration validation.
- Owner tree identity reconstructed from archived manifest and accepted 9B closeout; five unchanged historical files have alternate local archive bytes. They are not in the patch. Installer verifies exact complete owner baseline and original/replacement blobs for all modified paths. Some regression runs used the archived copies. Installed Next docs, full lint, Next build, application-level type checking, Playwright and native PowerShell are not available locally. Do not infer owner-side qualification from this record.

## Owner acceptance

Run the guarded package installer then qualifier. The existing DEV-2 affected gate must collect and pass the full quick regression and selected browser/visual matrix; if it reports full fallback, do not bypass. Review all source warnings and numerical support, inspect 80 full/populated desktop/mobile screenshots, and check native print. Pay particular attention to 64-bit numbers and register tables at narrow widths, RC/sampling plots, conditional fields and the sensor conversion direction/units. Retain evidence outside the repository and send the qualification ZIP before committing. Do not push, merge, deploy or submit IndexNow until CONTENT-9H. The final ordinary release gate remains mandatory before the PR.


## Final local qualification

- Qualified candidate tree: f38326309e462a53b9423dfe8107d44dc61aa707.
- Candidate inventory: 192 guides and 191 interactive tools.
- BigInt literals corrected to constructor syntax for ES2017 compatibility.
- No global configuration or runtime dependency changes.
- New regular unit groups: 153 passed.
- Combined regular unit groups: 269 passed.
- Aggregate guide verification, ESLint and production build passed.
- Static page generation: 211/211.
- DEV-2 qualification mode: affected.
- Primary guides: 20.
- Related structural guides: 7.
- Selected functional coverage: 20/20.
- Selected structural coverage: 27/27.
- Quick QA duration: 54.8 seconds.
- Selected Chromium: 124 passed in 37.6 seconds.
- Targeted Firefox and WebKit: 104 passed in 22.4 seconds.
- Screenshot scenarios: 20 passed in 19.5 seconds.
- Affected browser qualification elapsed: 84.761 seconds.
- No unexpected failures, skipped tests or flaky tests.
- Visual evidence: 80 images independently decoded and SHA-256 verified.
- Source reachability: 14 HTTP successes, 12 warnings, zero confirmed broken links.
- Manual visual, source, editorial and native print acceptance confirmed by owner.
- Evidence retained outside repository.
- Incremental qualification only; full integrated release gate deferred to CONTENT-9H.
