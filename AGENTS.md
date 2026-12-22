<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## GSC-2 and CONTENT-9 release handoff

CONTENT-9 is released at `747e75a` (272 guides/271 tools); see `GSC2_CHECKPOINT_A.md` for actual production receipt and qualification reconciliation. Preserve all 12 reciprocal translation pairs, shared calculation engines, DEV-2 full fallback and CI/production verification gates. Owner approved a bounded GSC-2 extension of existing GSC-1; keep raw reports ignored, credentials outside Git, read-only provider access, no production runtime changes or automatic indexing. Distinguish observed timestamps, editorial dates, release cohorts, fresh/carried/unknown states and missing performance rows. Active DISTRIBUTION-1 and January 10 review remain priorities; external actions require owner authorization. GSC-2A owner baseline is accepted; see `GSC2_CHECKPOINT_B.md`. Targeted runs freeze exact selection in the saved snapshot, retain full-portfolio completeness semantics and never overwrite old raw observations. Do not treat outside-selection or missing provider evidence as an indexing failure. B is owner-locally accepted and committed at `6c3f888`. C adds offline lifecycle reconstruction and exact calendar-age coverage; see `GSC2_CHECKPOINT_C.md`. Keep latest known mixed-date evidence distinct from selected-run fresh counts; deduplicate carries, preserve unknowns, and never infer actual first event times or missing-day performance. C accepted at `7145111`; D adds offline prioritized findings, see `GSC2_CHECKPOINT_D.md`. Treat priorities as review heuristics, require fresh-origin recent evidence before high technical findings, separate historical and recovered regressions, normal delays, unknowns and opportunities. Never make automatic indexing or content changes; raw query detail remains owner-local. D accepted at `1022e7e`; E adds a standalone offline dashboard generated from validated saved snapshots, see `GSC2_CHECKPOINT_E.md`. Keep guide-filtered measures distinct from unfiltered property totals and cohort/history views; no raw queries, external canonical targets or referrer URLs, no network dependencies. Browser qualification uses synthetic snapshots; owner-local real-data file opening and visual acceptance required.

## Northward Meridian repository guidance (maintained)

Before changing guide architecture or generating a new guide, read `README.md`, `STYLE_GUIDE.md`, `CONTENT_STRATEGY.md`, `HANDOFF.md` and `QA_SETUP.md`. Preserve the Next.js-managed block above; consult installed Next.js documentation as instructed there.

- `lib/guides.ts` is the source of truth for guide metadata, locale, clusters, `lastModified` and optional tool metadata. Verify the current registry; never overwrite it from an old generated file. English routes use `/guides/`; Spanish routes use `/es/guides/`. Respect locale-aware validation and meaningful cluster relationships. Do not hardcode guide counts or invent a cluster allowlist.
- Keep one-off calculators with their guide; use shared article components for common layout. Static guides need no tool registration; interactive tools register in `lib/guides.ts`, not a separate directory inventory.
- Avoid unescaped apostrophes/quotes in JSX and ref reads captured by field arrays during render (`react-hooks/refs`); keep input state editable and apply dependent caps on blur, not every keystroke.
- Research specific underserved decisions and compare actual competing results. Avoid near-duplicates, unnecessary refactors and unsupported claims. See `CONTENT_STRATEGY.md`.

## Interactive tool requirements (TOOL-UX-1)

- Read `TOOL_UX_STANDARD.md` and `TOOLUX1_CAPABILITIES.md` for applicable new/modified tools. Keep domain-specific engines, independently derived expected values, explicit units/assumptions and synthetic examples. Do not infer accuracy from rendered ready markers or make unsupported safety/contract claims.
- React-managed inputs/actions must not accept interaction before their client handlers are initialized. Reuse the stable server-false/client-true `useSyncExternalStore` readiness pattern from `app/components/tools/ToolUX.tsx` where suitable. Preserve native disabling for busy/invalid/unavailable states, SSR content/links, no-JS inventory and search independence from storage. Do not claim every historical tool is retrofitted; apply to new and touched interactive controls.
- Before direct programmatic focus of a control, assert enabled, focus, assert focused, then activate with the keyboard. For native disclosure/scroll regions assert visible and focused. Await explicit preset arrival state before history tests. No sleeps or weaker math assertions to hide a race. Run relevant Chromium/Firefox/WebKit cases during feature development; repeat intermittent failures with representative concurrency and retain traces. Full QA remains mandatory.
- Public share URLs carry immutable allowlisted public examples only; never current private inputs, file names, results or arbitrary query state. Preserve canonical URLs and consent gates. Current version policy proposal is recorded in `TOOLUX1_CHECKPOINT_H2.md`; do not repurpose an existing public ID. Local library stores public slugs only, recent off by default. No new provider events without explicit privacy review.

## FOUNDATIONS-1 product development

- Read `FOUNDATIONS1_CHECKPOINT_A.md` for the approved grouped checkpoint direction and proposed route/math contracts. Build new financial primitives alongside the first concrete consumers, not a universal framework; keep legacy qualified engines unchanged unless a verified need justifies migration. Every new product needs a directly discoverable basic mode, clear rate/timing/rounding conventions, independent math oracles, bounded inverse/invalid behavior and meaningful cross-browser tests.
- Add registry metadata, maintenance records, task/related links only for actual published targets; preserve old URLs/dates, locale pairs, 38-route historical TOOL-UX evidence and complete current coverage. New public examples use immutable versioned IDs; never change meanings of existing IDs or send private values. No A-only new routes or IndexNow. Qualify and release each wave using the existing gate; no external action without owner authorization.

## Mandatory release workflow (post-QA-4)

- Work on a development branch from synchronized `main`. New or modified interactive guides require meaningful browser assertions with independently derived numerical results or explicit decision conditions. Use exact `functional <slug>` titles and capture a verified populated state through `capturePopulated` from `tests/support/populated.mjs`. Add relevant unit and boundary cases; never weaken tests to obtain a pass.
- Run `npm run check-guide-links -- --guide <slug>` for new or substantively revised guides. Investigate 404/410; manually review 403/timeouts; 200 alone does not validate a claim. Periodically audit all guide links.
- Review diagnostic branches, copied summaries, accessibility and mobile layout. Use `npm run qa:screenshots -- <slug>` and `npm run qa:populated -- <slug>` as applicable. Human editorial and visual approval is required; screenshots do not judge quality.
- Run full `npm run qa` before opening a PR. It includes registry/source validation, unit tests, lint, build and Chromium, and enforces complete passing structural and functional tool coverage plus site-wide checks. Partial and screenshot-only runs do not substitute for this gate. Run full QA after targeted screenshots so the latest coverage report represents the full run. Coverage is not exhaustive input or code-path coverage.
- Stage only intended files; push the development branch, open a PR and wait for the required GitHub Actions `qa` check. Do not bypass branch protection. Merge after passing CI and human review, then synchronize `main`.
- Deployment is via Vercel. Verify the live page, canonical URL and sitemap before manual IndexNow notification via `npm run indexnow -- --url /guides/<slug>` (or `/es/guides/<slug>`). Notify only new or materially revised URLs; no notification for QA/docs-only changes. Acceptance is not indexing or search success.
- QA-4 closed the retrospective coverage initiative. Maintain tests with future guides; do not initiate another broad QA or architecture project without a concrete need. `HANDOFF.md` records the dated baseline; `QA_SETUP.md` owns operational QA details.

## FOUNDATIONS-1 qualification conventions

- Preserve DEV-1 worker conventions in every new Playwright
  qualification configuration.
- Default local functional qualification to eight workers.
- Respect NM_QA_WORKERS and retain the two-worker CI budget.
- Enable parallel scheduling for independently isolated tests
  within dedicated qualification files.
- Use four workers for populated visual qualification unless
  evidence demonstrates a different requirement.
- Verify targeted screenshot selection with --list before execution.
- Isolate full-page screenshot capture when Chromium rendering
  failures occur; do not serialize unrelated functional tests.
- Preserve unique evidence paths and candidate-tree traceability.
- Never weaken mathematical or functional assertions to resolve
  qualification infrastructure failures.
- Use actual accessible control names from shared components
  and localization definitions when authoring browser tests.

## Full-page screenshot capture requirements

- Use the shared screenshot infrastructure in screenshots.spec.mjs.
- Establish page-load, font and stable document-dimension readiness
  before requesting full-page screenshots.
- Record viewport dimensions, document dimensions and device pixel ratio.
- Permit one explicitly logged recovery attempt only for the
  recognized Chromium screenshot capture protocol failure.
- Do not extend screenshot recovery behavior to functional or
  mathematical assertions.
- Keep initial full-page capture serial unless independently
  qualified evidence supports higher concurrency.
- Preserve eight-worker local functional qualification and
  four-worker populated visual qualification.
- Verify screenshot test collection before execution.
- Preserve evidence freshness, hashes and candidate-tree identity.

## Production canonical and matrix evidence

- Northward Meridian canonical origin is `https://www.northwardmeridian.com`; apex requests redirect. Compare final URL, canonical and sitemap, and confirm the correct deployment commit before IndexNow.
- Same-candidate qualification resumption must verify an actual successful report, candidate identity and report integrity; record retained evidence as retained. Never reuse failed, stale/unattributed or different-candidate functional matrix evidence.

## C2 fixed-term and release matrices

- C2 uses a stable known-level-term mortgage schedule without migrating previously qualified contractual-payment models. Preserve independent numerical conditioning and cash conservation tests; review any legacy-engine migration separately.
- For multi-matrix qualification, retain only a successful exact-parent/exact-candidate receipt and matching report hash for each matrix separately. A missing receipt requires executing that matrix; invalid or mismatched evidence stops qualification. Run the final full repository gate after visual capture.

## D1 equal-resource and inverse conventions

- Opportunity comparisons must match initial and recurring resources and preserve the original debt payment after extra principal; distinguish modeled spending, retained cash, invested assets and debt. Verify allocation conservation and avoid claiming personal recommendations.
- TVM inverse results must satisfy the supported rate/term domain and a verified nonnegative forward balance path; distinguish no solution, ambiguity and invalid inputs. Use the documented timing and rate basis rather than silently mixing effective rates and note APR.

## D2 retirement and final release gate

- Separate starting personal, fixed employer and explicitly capped matching deposits. Annual personal increases occur every 12 months; the fixed employer amount and eligible cap stay fixed. Solve the starting contribution in whole cents; verify the resulting forward plan. A balance target is not a retirement-readiness or safe-withdrawal determination. Do not hardcode statutory limits.
- Preserve existing public-preset entry order and immutable identities. D2 is an intermediate checkpoint: qualify its new browser cases in all three engines plus full Chromium QA. E must execute the complete current FOUNDATIONS and historical legacy matrices against the final corrected candidate before release.

## Final FOUNDATIONS maintenance

E repairs verified B1/B2 numerical-conditioning defects, keeping derived loan terms separate from entered cash budgets. Reuse stable fixed-term and bounded high-precision decimal ledgers only where their conventions fit. Preserve independent previous fixtures; positive sub-cent balances are not automatically paid off. Run the complete matrices and full gate after engine changes. Worker diagnostics use identical candidate/build/test inventory; never change CI defaults or reduce coverage to improve timing. See `FOUNDATIONS1_CHECKPOINT_E.md`.

## DEV-2 regular guide checkpoints

- Follow `DEV2_IMPLEMENTATION.md`: local 10–20-guide checkpoints in a larger release branch, not a production deployment per checkpoint. Use staged-diff `qa:affected`, preserve full `npm run qa` before PR and full CI.
- Add unique `regular-<batch>.test.mjs` and `regular-<batch>.spec.mjs` files for new interactive products; preserve historical fixtures, exact functional titles, independent numerical cases and populated capture. Do not weaken old assertions to support growth.
- Unknown/shared changes expand scope; failed collection blocks qualification. Never use selected evidence as release proof. Keep eight local/two CI workers. Bulk release is owner-invoked after correct deployment; plan/verification does not submit by default. No new dependencies or runtime redesign in DEV-2.
