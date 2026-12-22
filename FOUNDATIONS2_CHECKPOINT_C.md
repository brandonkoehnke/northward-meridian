# FOUNDATIONS-2C — Mechanical engineering reference tools

December 22, 2026. Owner accepted B including the accessible replacement interpolation reference (HTTP 200), rebuilt 305 static pages and 3/3 final focused browser tests. Accepted B tree `691ada401acccd7dcb70bca6a5a449cc01b0ecbb`, with 883 full browser passes, 286 intentional skips, 286/286 structural, 285/285 functional and 45/45 focused passes before the limited reference correction. Commit B before applying C. Owner manual acceptance is recorded, not independently executed visual review.

C adds ten English guides/tools, candidate 296/295 (274/273 EN, 22/22 ES), expected sitemap 310. Production remains 272/271, 286 sitemap URLs, at main `01ff550ca66b914d51eb70f9f23628ccd1e6687b`. No existing guide replaced or materially revised. Existing category architecture, GSC-2 historical cohorts and analytics runtime unchanged. No new dependencies, production deployment, provider requests or indexing notification.

## Product scope

| Slug | Implemented calculation and bounds |
|---|---|
| stress-strain-youngs-modulus-calculator | Signed axial load/extension/inferred elastic modulus; uniform axial section; undefined and inconsistent inverse inputs rejected |
| beam-deflection-bending-stress-calculator | Four ideal support/load combinations; reactions, maximum moment, stress, deflection and nine-position curve/table; small-deflection prismatic beam only |
| area-moment-of-inertia-calculator | Rectangle, circle, concentric rectangular tube and annulus; centroidal Ix/Iy, section moduli and parallel-axis terms; no noncircular torsion approximation |
| shaft-torsion-calculator | Solid or hollow circular section; polar area moment, signed twist and shear under pure torque |
| static-kinetic-friction-calculator | Static equilibrium feasibility and signed force; sliding in entered direction; no invented transition from static to kinetic |
| bolt-preload-torque-estimator | T=KFd in hypothetical forward/inverse modes and fixed-variable sensitivity comparison; not installation torque advice |
| bearing-l10-life-calculator | Ball/roller basic rating life in millions of revolutions and hours, common load units; no guaranteed service life |
| euler-column-buckling-calculator | Ideal elastic critical load, slenderness and stress; compare entered yield, not safe working load |
| mechanical-power-torque-rpm-calculator | Signed power, torque and speed in three inverse modes; W, kW and mechanical hp |
| mass-moment-of-inertia-calculator | Disk/cylinder, thin ring, sphere and slender rod centroidal mass inertia, parallel axis and rotational energy |

Use explicitly labelled fixed engineering units (N, mm, MPa, GPa, m, etc.) rather than a global unit toggle; bearing loads can use N, kN or lbf consistently and rotational energy supports rpm/rad/s. Never interpret numerical input bounds, the axial strain/beam deflection screening warnings, Euler elastic results or bearing rating life as design approval. Article formulas and assumptions wrap on narrow screens. Beam figure is original and has a numeric equivalent table. Source-specific review and limitations are in `tests/fixtures/foundations2/c-source-review.json`; references include OpenStax, Roylance mechanics, Engineering Statics, NASA fastener guidance, Schaeffler bearing rating-life material and NIST unit guidance. Owner link accessibility and editorial applicability remain to be verified.

## Integration and independent qualification

- Add all ten routes, maintenance entries, two task lenses and ten related workflows. Synchronize `analytics/tool-capabilities.json` (pending runtime qualification), `analytics/tool-ux-capabilities.csv` and `tests/fixtures/growth2/contract.json`. Regenerated audit also reconciles the changed B interpolation source. No analytics test weakening or new event type.
- `generate-c-oracles.py` produces 154 independent numeric/invalid cases (Decimal/analytical formulations, SciPy virtual-work integration of beam deflection at nine locations and mass integrals); regeneration was byte-identical. `regular-foundations2-c.test.mjs`: 160/160 passes (154 fixtures + six invariant tests). Strict pure-model TypeScript including unused symbols passed; 30 new route files parsed without syntax errors.
- 1,259 regular-guide tests passed across nine files; GSC 85 applicable passes plus one expected non-Windows skip; GROWTH-2 19 groups; LOCALE 6; TOOL-UX 63; FOUNDATIONS-1 1,430 plus four capability-audit tests; DEV-2 31; CONTENT-8 suite passed. Guide and source-anchor checks passed at 296/295 (two existing singleton warnings); source audit reproducible. No installed application dependencies: full `test-guides` stopped at the existing `@noble/hashes` import (missing dependency), so full regression, application lint/build and rendered browser evidence require owner execution.
- `regular-foundations2-c.spec.mjs`: ten exact functional titles and one local-input privacy/print case; 33 expected focused cross-engine passes, 20 populated Chromium captures. Independently expected displayed values and alternate/invalid cases checked against the models; source checks do not establish browser results. Includes 390/320px overflow assertions, all four beam modes, no static equilibrium branch, inverse axial mode, keyboard/reset/privacy. Never weaken width or result assertions; diagnose rendered DOM when necessary.

## Owner gate

Commit accepted B, install C with exact tree guards, run C model tests, GROWTH-2, source audit and `npm run qa:affected -- --base HEAD --links` (conservative full fallback expected). Verify full 296/295 structural/functional coverage, zero unexpected failures, expected 904 browser passes and 296 optional skips subject to actual collection. Then set `NM_POPULATED_SCREENSHOTS=1` and run `npx playwright test --config=playwright.foundations2.config.mjs regular-foundations2-c.spec.mjs --workers=4 --retries=0`; unset the variable afterwards. Focused tests serve `npm run start`: rebuild after *every* application source change before focused testing. Inspect populated states, limitations, sources (manual check 403/429/etc.), native print and keyboard behavior. Record actual evidence and owner acceptance before C commit. D follows. No publication before G; DISTRIBUTION-1 resumes December 23 independent of completion.

## Owner acceptance

December 22: all ordinary and focused browser tests passed (904/296 skips, structural 296/296, functional 295/295, focused 33/33); owner manual acceptance. Committed `a20cd6cf8a9cb71205da884bb56de0ad84b2a761`, tree `ca5a03ed645ac4c40c8b0dfca407812e5c44c015`, clean feature branch. B commit `e03ca41`. No corrective patch required. Prior pending statements are historical; D follows.
