# TOOL-UX-1 reusable capabilities and follow-on backlog

Status: TOOL-UX-1 merged PR #18 per owner terminal (`5f0e014`); DEV-1 merged PR #19 (`7bc5ff0`). A–G implemented and H1 automated qualification passed. Historical H2 evidence retains its original scope; production interactive smoke and actual GA ingestion remain unconfirmed. FOUNDATIONS-1 product contracts are in `FOUNDATIONS1_CHECKPOINT_A.md`. This inventory describes implemented infrastructure and selected pilots, not a claim that every feature exists on all 140 tools. The registry is authoritative for routes. See the per-route acceptance register and H2 for evidence and limitations.

## Reuse before building

| Capability | Source / contract | Use in FOUNDATIONS-1 |
| --- | --- | --- |
| Numeric and decimal drafts, groups, notice, metric, result and reset | `app/components/tools/ToolUX.tsx`, `lib/tool-ux.ts` | Reuse labeled editable drafts, domain validation, ready markers; preserve hydration protection. Do not use zero as fallback for invalid inputs. |
| Presets, methodology, assumptions, example | `ToolUX.tsx` | Named fixed synthetic examples and actual engine math, independently tested. No generic model engine. |
| Comparison, sensitivity, mobile navigation | Selected raise, financing, remote/commute, energy and automotive implementations; `ToolUX.tsx` | Reuse shared layout; keep meaningful comparable basis and signed deltas, explicit limitations. |
| Technical tables/constraints and chart alternatives | `app/components/tools/TechnicalUX.tsx`, `EnergyUX.tsx` | Reuse accessible scroll regions, units, status and underlying values; no universal solver or engineering certification. |
| Copy/print | `ToolUX.tsx` (ToolCopy, ToolSummary), print CSS in `app/globals.css` | Explicit local copy/print; may contain private values, success only after completion, manual fallback. |
| File handling and diagnostics | `app/components/utilities/UtilityUI.tsx`, `FilePreflightTool.tsx`, route-specific tools | Keep local job engines, limits, cancel/stale guards, synthetic real-engine samples, default redacted reports; preserve machine-readable schema. |
| Search/filter, favorite/recent | `app/tools/ToolsDirectory.tsx`, `app/components/SpanishDirectory.tsx`, `ToolLibrary.tsx`, `lib/tool-library.ts` | Registry-driven; public slugs only, local v1 storage, recent opt-in max 12, favorites bounded, clear controls, cross-tab; storage failure does not block ordinary search. |
| Public preset sharing | `lib/public-presets.ts`, `app/components/tools/PublicPresetLinks.tsx` | Only seven fixed IDs on EN/ES raise and financing; exact path/query allowlist, no serialized private inputs, canonical clean, explicit arrival/reset. Treat existing IDs as immutable under proposed H2 decision. |
| Analytics and locale | `lib/analytics.ts`, `lib/analytics-transport.ts`, `app/components/AnalyticsPreference.tsx`, `lib/locales.ts` | Consent before real tag, fixed event metadata, canonical context, no library/search/private values. Eight actual guide pairs; no invented translations. |
| Test patterns | `tests/unit/toolux1-*.mjs`, `tests/browser/toolux1-*.spec.mjs`, `tests/qualification/toolux1-h1.spec.mjs` | Independent expected outcomes, real engine, explicit readiness before focus, 320/390/1440, targeted three-browser qualification, local privacy canaries. |

## Selected pilot coverage

- Financial/career (8): raise, remote, commute, freelance, vesting, points, financing, trailing interest. Selected comparisons, sensitivity, reverse target, transparent models.
- Automotive (5): idle, highway, engine braking, GAP, refinance. Fuel-only inverse, conditional decision rules, exposure, payoff windows; no safety/coverage guarantees.
- Energy (5): water heater, dryer, dishwasher, time-of-use, auxiliary heat. Lifecycle/operating-cost comparisons, threshold/sensitivity, exclusive stages.
- Engineering/technical (6): op-amp, I2C, UART, LED, UPS, photo print. Conditional windows, tolerance, bounds, reverse dimension checks, accessible tables.
- Utilities (10): photo date and date troubleshooting, EXIF, SHA, duplicate, CSV, filename, encoding, subtitles, folder compare. Synthetic examples, bounded local processing and redaction as applicable.
- Spanish (4): raise, GAP, EXIF, CSV. Preserve distinct language/currency/basis/model features and stable machine-readable reports. Full 38-route identities in `maintenance/toolux1-cohort.json`; no new guide created by this release.

## Backlog — do not expand current feature freeze

| Priority | Item | Trigger / constraint |
| --- | --- | --- |
| Release gate | Remaining full-size visual/editorial, contrast/focus, external source reachability, per-route acceptance; production and administrative privacy evidence | H2/H3, not optional polish. |
| Next shared change | Consolidate duplicated hydration helpers only if touched components benefit; audit all new React-managed actions incl. copy/print/custom controls | No architecture-only release; add focused readiness regression. Existing guarded controls are not proof all 140 are guarded. |
| Medium | Collapse public sharing and low-priority filters/advanced groups; reduce long Spanish and English raise interfaces | Use observed workflow friction or future relevant changes; preserve accessible errors, assumptions and share meaning. |
| Low | Saved-button wording, long option labels, filename wrapping, Spanish grammatical agreement, duplicated summary presentation | Preserve exact accessible labels/tests or intentionally update with evidence. Native file chooser localization is browser-controlled. |
| Low | Localized human-readable diagnostic presentation | Keep stable machine-readable schema; no raw/private default export. |
| Later | Broader per-tool analytics instrumentation and maintenance of external sources | Evidence-driven; keep consent and fixed payload, no bulk updates or invented demand. |
| Deferred | Arbitrary private share state, account sync, PWA, universal engines, paid features | Separate privacy/design/business case. Not prerequisites to distribution. |

FOUNDATIONS-1 begins with gap audit of actual registry and independently verifiable simple domain models. Aim for useful connected tools, not quotas or unnecessary new frameworks. No private cross-tool transfer without a separate design. See CONTENT_STRATEGY.md and HANDOFF.md for roadmap.
