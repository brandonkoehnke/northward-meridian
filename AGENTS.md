<!-- BEGIN:nextjs-agent-rules -->

## Current release status — December 23, 2026

FOUNDATIONS-2 A–F accepted and committed at `c332a0189e7f414717a86d0c90746219dd719c84` (tree `7106715bd40ac728bab98ebc90786e1f188ff454`). Candidate: 322 guides / 321 tools (300/299 EN, 22/22 ES), expected 336 sitemap URLs. Owner combined E+F QA: 959 browser passes, 322 intentional skips, 322/322 structural and 321/321 functional coverage; F focused 33/33; manual acceptance YES. All 50 additions implemented, 1,106 new model tests. G registers five cohorts with unknown release dates pending verified deployment. Production remains 272/271 until verified. Run final full `npm run qa` before PR per AGENTS, hosted checks, then verify production and record actual UTC release date before collecting baseline or submitting approved URLs. DISTRIBUTION-1 is next; January 10 review unchanged.

Earlier dated status sections below are historical where superseded.

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## GSC-2 and CONTENT-9 release handoff

CONTENT-9 released at `747e75a` (272 guides/271 tools, 286 sitemap URLs); see `CONTENT9_CHECKPOINT_H.md` for production receipt and qualification reconciliation. Preserve reciprocal translation pairs, shared calculation engines, DEV-2 full fallback and CI/production verification gates. GSC-2 A–F are accepted and merged PR #25 at `01ff550`, tree `d3d0c9eb26671ede31e834f3cdbe06cf5e427ed2`; local QA and post-merge review passed. `GSC2_CHECKPOINT_F.md` is the current operational reference, not older checkpoint candidate statuses. Run `npm run gsc:review` for offline cohort, lifecycle, findings and dashboard reports; `-- --run ID` selects a saved run. Keep raw reports ignored, credentials outside Git, read-only provider access, no production runtime changes or automatic indexing. Targeted runs freeze exact selection and preserve full-scan semantics and prior observations. Distinguish observed timestamps, editorial dates, release cohorts, fresh/carried/unknown states, missing performance rows and overlapping windows. Priorities are review heuristics, not automatic edits. Keep guide-filtered measures separate from property totals and portfolio-wide views; no raw queries, non-guide canonical targets or referrer URLs in the dashboard. Preserve no-network CSP, print flow, visible guide labels and filter context. Final local full QA and hosted CI are mandatory; GSC-2 changes no public URL, so no IndexNow. Owner chose FOUNDATIONS-2 development today and DISTRIBUTION-1 tomorrow (December 23); no new broad infrastructure, January 10 review remains fixed, external actions require owner authorization.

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

## FOUNDATIONS-2 product development

- Read `FOUNDATIONS2_CHECKPOINT_A.md` and `tests/fixtures/foundations2/plan.json`. The plan is a bounded 50-product candidate contract, not published routes or qualified mathematical models. Preserve the audited existing compound-growth, annuity and rate-conversion routes; no near-duplicate pages. Use existing registry/categories and task/related discovery patterns. Source-specific verification and independent fixtures are required before each product is accepted. Explicit dimensions, rate/timing assumptions, ill-conditioned/invalid/no-solution handling, bounded lists, accessible interactions and no safety certification.
- B integration lessons: synchronize tracked analytics tool capability inventory, regenerate TOOL-UX audit CSV, update GROWTH-2 discovery contract and run all available regressions before packaging. Do not claim runtime analytics delivery from source records. Apply formula wrapping where needed, diagnose actual DOM overflow, and rebuild production after application source changes before focused Playwright tests that serve `npm run start`. Preserve all assertions. Resolve inaccessible source links and record correction evidence.
- Owner-directed E/F scheduling (December 22): E uses focused math/integration/source/lint/build/cross-engine and manual checks; commit E with the full ordinary gate explicitly pending, then run one combined full E+F ordinary QA after F. This is a local scheduling exception only, not a change to the mandatory final G full release gate, exact candidate evidence or hosted CI.
- Build local checkpoints B–F, one integrated G release; retain DEV-2 gates, exact functional titles, independently calculated oracles and real populated evidence. Keep historical GSC-2 fixtures frozen when appending new release cohorts; add separate expanded-inventory tests, and only record actual verified UTC publication dates. No indexing submission for A. Preserve January 10 review and begin owner-controlled DISTRIBUTION-1 December 23 without waiting on completion of all development.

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
