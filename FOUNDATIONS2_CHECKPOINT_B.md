# FOUNDATIONS-2B — mathematics and statistics (December 22, 2026)

Candidate only. Production remains 272/271 at main `01ff550ca66b914d51eb70f9f23628ccd1e6687b`. Parent A staged tree `5c56ea5f080504134d14839ea61e1d11dbda1e94`; owner A tests accepted, establish A commit before applying B. B adds 14 English guides and tools, candidate 286/285 (264/263 EN, 22/22 ES), expected sitemap 300. No existing guide URL, editorial date, guide metadata or calculation engine replaced. Related workflows, task lenses and review ledger extended; new pure math helpers and t-distribution implementation only. No dependency changes. Keep GSC historical manifest at 272 until G. No API, publication or notification action taken.

## Exact additions and reference boundaries

| Slug | Principal modes and qualification limits |
|---|---|
| percentage-change-difference-calculator | Positive baseline percent change, signed percentage points, symmetric absolute denominator difference, positive reverse case; undefined zero denominator explicit |
| ratio-proportion-calculator | Exact positive integer reduction, four unknown-term modes, nonnegative allocation weights, positive scale; no monetary rounding promise |
| weighted-average-calculator | Normalized nonnegative weights, target remaining score, zero weights allowed but not all zero |
| linear-bilinear-interpolation-calculator | Strict ordered axes, optional explicit extrapolation; no claim of physical model accuracy |
| significant-figures-rounding-calculator | String-based decimal arithmetic with half-away-from-zero ties; trailing integer-zero ambiguity and scientific exponent bounds |
| triangle-geometry-calculator | SSS/SAS/ASA/AAS/right, no ambiguous SSA, strict near-degenerate rejection, original SVG with numeric equivalent |
| area-volume-surface-area-calculator | Six shapes, explicit open/closed surfaces, exact length-scale powers |
| linear-equation-system-solver | 2x2 and 3x3 scaled pivoting, numerical rank and residual checks; not symbolic exact arithmetic |
| descriptive-statistics-calculator | Sample/population variance, compensated sum, Type 7 quartiles |
| process-capability-cp-cpk-calculator | Cp/Cpk from within sigma and Pp/Ppk from overall sigma; no process certification or assumed defect rate |
| confidence-interval-calculator | Two-sided t, known-sigma z, Wilson; confidence 90/95/99%, t df 1..100000; no posterior probability claim |
| sample-size-margin-of-error-calculator | Normal planning approximation, ceiling, finite simple random sampling correction; no guarantee of representativeness |
| linear-regression-correlation-calculator | Paired bounded numeric data, slope, intercept, Pearson correlation, prediction, observed/fitted plot and residual table; no causation |
| measurement-uncertainty-propagation-calculator | Independent input standard uncertainties, signed sensitivities, RSS and user-entered k; no correlation or coverage certification |

Per-route formulas, limits and reference URLs: `tests/fixtures/foundations2/b-source-review.json`, original explanatory guide pages, and A plan. Formula-specific topic references reviewed from OpenStax, NIST/SEMATECH, university numerical interpolation material and measurement guidance. Source reachability still requires owner run; links and scientific conventions require editorial acceptance. Rounding convention is explicit rather than implying NIST half-even. Input limits are application bounds, not engineering approvals. Each new route follows the existing article and interactive tool patterns; installed Next documentation unavailable in the archive, so full application typecheck and lint are pending on owner machine.

## Evidence and acceptance

- `tests/fixtures/foundations2/generate-b-oracles.py` produces independent checked-in `b-oracles.json`: 247 numerical/invalid input cases using SciPy distributions, interpolation and regression; NumPy linear algebra/statistics; Decimal rounding and analytical examples. Production engines do not generate expected values. Regeneration is optional development work, not a Node runtime dependency. 253 B test cases passed (247 fixture cases plus six additional invariant/contract tests). 1099 regular tests passed across eight files; 85 applicable GSC tests passed, one expected Linux platform skip. Registry and source tool anchor checks passed (286/285); original singleton warnings retained. Strict model TypeScript with unused-symbol checks passed; 42 new route TS/TSX files parsed without syntax errors. No installed Next/Playwright dependencies in reconstruction: no full Next build, lint, browser, screenshot or production qualification claimed.
- `tests/browser/regular-foundations2-b.spec.mjs`: 14 dedicated functional cases plus one privacy/print case. Default, alternate, invalid, reset, keyboard and narrow document width checks. Expected displayed metrics, alternate input labels and invalid/reset expectations checked against models independently of the browser. Source test implementation is not browser evidence. Chromium-only populated captures avoid cross-engine file collisions. `playwright.foundations2.config.mjs` runs focused Chromium, Firefox and WebKit against the locally built candidate, 45 expected cases across all three engines. Reports are ignored under `qa-reports/foundations2`. Preserve source and browser failures; don't weaken thresholds or bypass failures.
- Stage B after A commit; run `npm run qa:affected -- --base HEAD --links`. Shared helpers and non-regular fixture/config changes deliberately invoke conservative full fallback. Full ordinary release gate must reconcile 286 structural and 285 functional. Then `NM_POPULATED_SCREENSHOTS=1` for focused matrix (`npx playwright test --config=playwright.foundations2.config.mjs regular-foundations2-b.spec.mjs --workers=4 --retries=0`); 28 populated PNGs expected (desktop/mobile). Review screenshots and articles; check formula/help/source applicability, source warnings, text alternatives, native print, 320px overflow and privacy. Record owner acceptance and actual counts before B commit. Full integrated gate again at G. No publishing before G, distribution resumes December 23 regardless of development completion.

## Owner qualification update

- Corrected analytics capability inventory and discovery contract; corrected process-capability formula wrapping and unused GSC test binding. Rebuild production assets after source changes before focused browser tests.
- Owner reported 883 browser passes, 286 intentional skips, 286/286 structural and 285/285 functional coverage, and 45/45 focused cross-browser passes on tree `a6bca34a9971b93fefbb88b63e424e52a4cb47bc`.
- Columbia interpolation reference returned HTTP 403 in automated and manual checks. Replaced with Engineering LibreTexts section 1.A.12, which derives both formulas. Owner link verification and final visual/editorial acceptance remain pending; prior automated evidence predates this reference-only correction.
- Final replacement source returned HTTP 200, zero warnings; production rebuild succeeded (305 static pages), final interpolation matrix 3/3 passed. Owner manual acceptance received December 22. Exact accepted B tree `691ada401acccd7dcb70bca6a5a449cc01b0ecbb`; commit to be established before applying C. No publication. See C for next checkpoint; earlier pending statements are historical.
