# CONTENT-9D - Mechanical and industrial utilities

Status: implemented; owner-side qualification pending. Local checkpoint only.

Baseline: `c9869b2f521f9c674a084ab98196275dacd8b16a`, tree `2844e9050e5bae34300b845771fcc318d5749a33`, branch `content/content-9`. Production base remains `18626abb22e44f9e4d6a88cbb4ac723834c5c939`.

## Products

| ID | Route slug | Scope |
|---|---|---|
| C9-041 | thread-pitch-tpi-converter | Convert pitch/TPI and distinguish single- and multi-start lead; no standards database or fit approval. |
| C9-042 | tolerance-stackup-calculator | Signed asymmetric dimensional contributors, worst-case interval and explicitly independent RSS scenario; no statistical guarantee. |
| C9-043 | lead-screw-step-resolution-calculator | Compute travel/rev, steps/mm, theoretical increment and RPM given lead, gearing and microsteps; no accuracy claim. |
| C9-044 | compound-gear-ratio-calculator | Calculate ratio, output RPM and direction through stages; optional ideal torque with entered efficiency; not gear sizing. |
| C9-045 | pulley-belt-speed-calculator | Calculate speed ratio, belt linear speed and optional approximate open-belt length from measured geometry; no drive sizing. |
| C9-046 | thermal-expansion-fit-calculator | Calculate linear dimensional change and resulting gap from user-entered expansion coefficients and temperature change. |
| C9-047 | hole-pin-clearance-calculator | Compute minimum/maximum clearance from explicit hole/pin limit dimensions; no proprietary fit table or fit selection advice. |
| C9-048 | machining-speed-feed-converter | Convert user-entered cutting speed, diameter, tooth count and feed per tooth; no recommended process parameters. |
| C9-049 | drill-point-length-calculator | Calculate ideal cone point length from diameter and included angle; distinguish geometric depth from process allowance. |
| C9-050 | spring-rate-series-parallel-calculator | Compute equivalent ideal linear stiffness and displacement; no spring sizing, fatigue or load certification. |
| C9-051 | motion-profile-time-distance-calculator | Solve symmetric acceleration/deceleration moves, triangular/trapezoidal transitions and plots; no stopping-distance or safety design. |
| C9-052 | cycle-time-throughput-oee-calculator | Calculate availability, performance, quality and capacity from scheduled/run time and output; flag inconsistent counts. |
| C9-053 | production-line-bottleneck-calculator | Compare steady-state effective capacities with cycle time, availability and parallel stations; no discrete-event simulation. |
| C9-054 | sensor-two-point-calibration-calculator | Calculate slope/intercept, correction and inverse; reject identical x values and flag extrapolation; no accredited calibration claim. |
| C9-055 | vfd-energy-savings-payback-calculator | Compare user-entered measured power/load profiles and operating hours; optional ideal affinity-law illustration with explicit assumptions. |
| C9-056 | motor-electricity-cost-calculator | Convert measured kW or estimated voltage/current/PF by phase and runtime to energy/cost; no conductor/protection sizing. |
| C9-057 | compressed-air-volume-cost-calculator | Estimate cost from measured compressor input power, standard flow and tariff; compare entered consumption or blow-off durations. |
| C9-058 | forklift-battery-charging-cost-calculator | Use metered kWh or battery energy replenished and charger efficiency; compare charging schedules, no charger selection or safety assessment. |
| C9-059 | pallet-container-cube-utilization-calculator | Compute box and available volume, orthogonal arrangement estimate and unused cube; no securement, weight or load approval. |
| C9-060 | warehouse-travel-distance-savings-calculator | Compare route distance, trips, speed and labor time/cost; no facility design, traffic or safety recommendations. |

## Implementation boundaries

All twenty guides have route-local calculation models, independent expected values, public synthetic defaults, worked examples and source references. No shared runtime edits, new dependencies, live machine connections, equipment selection, control commands, safety certification or private-input telemetry. Added task lenses cover mechanical dimensions, motion, productivity, industrial energy and warehouse planning. Maintenance records remain pending review. Motion profile includes an ideal velocity plot and phase endpoint table. All formulas operate on user-entered values, not manufacturer lookup databases.

Signed linear dimensional stacks, diametral/radial clearance and grid counts use six-decimal-place dimension inputs (mm) and scaled exact integer arithmetic within bounds. RSS uses separately entered independent standard deviations, never tolerance bands as inferred sigma; no yield or fit certification. Compound gears are ideal external meshes with explicit efficiency; pulley model uses ideal open-belt pitch geometry. Machining tool converts user-entered speed/feed quantities without recommending cutting conditions. Drill model uses ideal conical point geometry. Thermal model excludes restraint/stress. Spring model excludes allowable load, buckling and failure. Motion profile assumes symmetric acceleration, zero initial/final speed, no jerk limit or machine dynamics. OEE uses direct good-count formula even if a factor is undefined at zero output. Bottleneck model estimates steady-state capacity, not discrete scheduling. VFD uses matched measured duty periods or an explicitly ideal centrifugal cube-law illustration. Motor and air tools estimate input energy, not equipment ratings. Forklift planner uses entered session energy/efficiency and occupancy time; aggregate charger-hour check is not schedule, charging safety or battery compatibility approval. Cube tool compares uniform orthogonal grids only (two upright or six unrestricted orientations), not mixed-orientation optimal packing, weight, securement or load approval. Warehouse estimates use observed speed and conditional labor value, not safe speed recommendations or guaranteed savings.

Expected inventory: 212 guides / 211 tools (202 / 201 English; 10 / 10 Spanish). Existing CONTENT-9B and 9C checkpoints and production baseline unchanged.

## Development verification

- 142 new unit groups passed; all three CONTENT-9 regular suites: 411/411. Numerical examples, edit cases, invalid data, exact decimal boundaries, large grid counts, motion phase endpoints, OEE zero-output factors, independent energy/throughput examples and range constraints.
- Strict pure-model TypeScript against actual ES2017 target, with unused checks, passed; 63 TS/TSX syntax checks passed. New test spec parses; actual browser execution pending.
- Registry and source tool-anchor checks passed (212/211). Source audit regenerated and checked. All 191 prior audit rows identical. Existing FOUNDATIONS model groups 1430/1430, source audit 4/4, DEV-2 31/31, GROWTH-2 19/19, TOOL-UX 63/63, locale 6/6 passed in local archived workspace.
- Static DEV-2 classifier selects exactly 20 new primary and eight related guides. Twenty exact functional scenarios and six additional browser scenarios registered. No shared-runtime fallback in static development check.
- External source URLs scanned (20); reachability and full editorial support remain part of qualification. Source references are leads for documented formulas and operating boundaries, not proof that every scenario is valid for a real installation.
- Exact owner baseline tree reconstructed from archived manifests, the 9C BigInt fix and accepted closeout. Five unchanged historical source/test files have alternate local archive bytes; none is in the patch. Some local regression runs used those archived copies. The installer checks every owner-side baseline tree entry and all modified paths before writing. Installed Next docs, complete lint/build/application type checking, browser and native PowerShell execution remain owner-side gates. Do not infer owner-side acceptance from this record.

## Owner acceptance

Run the guarded installer then qualifier. Preserve selected QA and source outputs and 80 full/populated desktop/mobile screenshots. Review all source warnings, numerical support and native print/cancellation. Pay particular attention to tolerance precision and zero classifications, gear/motion phase tables, alternate unit and input modes, long packing counts and station labels on mobile. Confirm assumptions and limits in safety-relevant industrial examples. Send the evidence ZIP and terminal output before committing. If DEV-2 requires full fallback, do not bypass. No push, merge, deployment or IndexNow until CONTENT-9H. The final full ordinary release gate remains mandatory.

## Final local qualification

- Qualified candidate tree: e72f106919a17c6ff93eee64232ab6c51f2691ee.
- Candidate inventory: 212 guides and 211 interactive tools.
- New regular unit groups: 142 passed.
- Combined regular unit groups: 411 passed.
- Aggregate guide verification, ESLint and production build passed.
- DEV-2 qualification mode: affected.
- Primary guides: 20.
- Related structural guides: 8.
- Selected functional coverage: 20/20.
- Selected structural coverage: 28/28.
- Quick QA duration: 62.5 seconds.
- Selected Chromium: 126 passed.
- Targeted Firefox and WebKit: 106 passed.
- Screenshot scenarios: 20 passed.
- Affected browser qualification elapsed: 94.014 seconds.
- No unexpected failures, skipped tests or flaky tests.
- Visual evidence: 80 images independently decoded and SHA-256 verified.
- Source reachability: 18 HTTP successes, two warnings, zero confirmed broken links.
- Initial qualification interrupted by Windows PowerShell native stderr handling.
- Qualification completed successfully under PowerShell 7 without application changes.
- Manual visual, source, editorial and native print acceptance confirmed by owner.
- Evidence retained outside repository.
- Incremental qualification only; full integrated release gate deferred to CONTENT-9H.
