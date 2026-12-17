# TOOL-UX-1D — Engineering and technical tools

Baseline: qualified user commit `c593cb9` (C3). The six English technical routes are updated without changes to the registry, guide URLs, publication dates, dependencies, protected fixtures or existing I²C, UART, LED, UPS and photo geometry engines. The op-amp rail arithmetic is factored into a tested helper; device-specific limits remain as previously stated, not newly verified manufacturer guarantees.

## Implementation

- I²C: common-scale effective resistance window, rise-time-only capacitance ceiling and illustrative resistor candidates including the existing parallel resistor and tolerances.
- UART: directional mismatch window and transmitter clock-tolerance sensitivity with receiver settings fixed. No universal baud tolerance or register recommendation.
- LED: minimum nominal resistance for the derated power limit and both current/power constraints, plus illustrative candidates evaluated using the original worst-case model. No thermal or brightness guarantee.
- UPS: independent watt and VA utilization and signed spare ratings. Additional watts at the entered group-2 power factor are limited by both ratings; a separate value preserves the requested extra-capacity margin. No runtime or critical-load approval.
- Op amp: rail clearance, conditional LM358 common-mode window (existing 5–30 V specification conditions only), presets, local copy and reset. Geometric clearance does not establish guaranteed swing. Invalid/nonfinite calculated geometry is rejected.
- Photo: aspect-preserving theoretical print size at target density, schematic crop rectangle even without a file, presets and copyable formula/summary. Original worker, file admission, EXIF orientation, blob preview, reset/cancellation and local download report remain. Presets clear selected local file and center the crop. No file content is copied by the summary or sent to analytics.
- Reusable TechnicalUX components include numeric alternatives for graphical ranges and utilization bars, keyboard-focusable scroll regions, and transparent methodology. Numeric candidate tables are illustrative rather than a complete part catalog.

## Verification and qualification

40/40 TOOL-UX tests passed in development, including six new test groups. Independent arithmetic grids: 36 I²C settings, 36 LED settings, 12 UART settings, 36 UPS settings, 36 photo settings; multiple candidate rows within each applicable setting. Op amp signed clearance, gain and invalid bounds checked. Existing batch92–111, batch112–131, CONTENT-8 media/lifecycle and integration, LOCALE-1 (6) and GROWTH-2 (19 groups) passed. Registry and literal anchors passed. Pure model TypeScript strict check and modified TS/TSX syntax passed. A limited component type check with local React declarations passed for five electronics interfaces; not a substitute for real app type checking. Eight additional browser tests are implemented, not run here.

Local qualification: run `npm run qa` first (expected 371 required browser tests, 141 optional skipped, 141/141 structural, 140/140 functional). Then run `tests/browser/toolux1-technical.spec.mjs` with `NM_POPULATED_SCREENSHOTS=1`, fail-fast and 30 s timeout. Review twelve images (desktop/mobile) for `toolux1-opamp-window`, `toolux1-i2c-window`, `toolux1-uart-window`, `toolux1-led-limits`, `toolux1-ups-capacity`, `toolux1-photo-target`. A focused run replaces the latest coverage report; the full gate remains a required pre-merge check. No commit until visual and local automated qualification pass.

Final cross-browser, accessibility, source verification, mobile progressive disclosure and print styling remain outstanding. Technical examples are bounded hypothetical screens, not design approval.
