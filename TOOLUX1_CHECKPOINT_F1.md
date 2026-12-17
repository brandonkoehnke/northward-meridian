# TOOL-UX-1 F1 — Interface refinement

Baseline: `75aef4a` (qualified E), branch `growth/tool-ux-1`.

## Scope
- Shared ToolUX: more compact secondary result rows on mobile; primary metrics remain prominent. Reduced fieldset and disclosure padding. Seven selected assumption groups on five financial tools are now collapsible: four start collapsed (three raise groups and freelance costs); three start open (commute costs, remote expenses, financing return). Current assumption previews remain visible while closed. An invalid model opens its affected disclosure(s); inputs and preset/reset behavior are unchanged.
- Technical and energy comparison tables: keyboard-focusable scroll regions, short technical screen labels on mobile with the original status retained for assistive technology and desktop. Financing and commute comparisons gain explicit scroll affordances. No mathematical changes.
- Consent: compact bilingual notice, equal-sized mobile choices, 44px minimum target height, same state, storage, event and privacy-panel contracts. No changes to consent or analytics logic. Full details remain on privacy pages.
- Shared utility UI: compact two-column diagnostics summary at >=360px; explicit synthetic file label and empty-native-picker explanation in preflight tools. Parsers, report schemas, worker lifecycle and protected fixtures unchanged.
- Shared calculator summary: explicit Print summary action, local browser print only; print CSS isolates the selected summary from surrounding navigation and controls. Summary may include private amounts; browser printer and PDF settings are user-controlled. No automatic print, storage, or telemetry. No new dependencies.

## Verification
- Existing TOOL-UX suite: 46/46; locale 6/6; growth2 19 groups; registry 141 and 140 anchors.
- Eleven modified TSX files transpiled for syntax; CSS parsed. Six new browser tests written and syntax checked, not executed here. Application lint, TypeScript, production build, real print dialog/PDF and browser visual verification remain local gates.
- New focused browser test file: `tests/browser/toolux1-interface.spec.mjs`. Expected full Chromium count: 388, with 141 optional skipped. Focused: 6 tests; ten paired screenshots plus one print-media desktop capture.
- The installation checks exact E HEAD, ancestor, 77 prior Git objects and all replacement hashes before copying/staging. The actual PowerShell execution remains a local check.

## Manual qualification
At 320/390px, verify closed and open assumptions, invalid values, compact result rows, scrollable comparisons, consent in both locales, active examples and print preview. Print an actual summary to PDF or inspect the native preview; only the selected summary should appear. Check both cancel and completion return to normal page. The browser test emulates print media and stubs the dialog; it does not validate native PDF output.

Remaining: broader mobile adoption/visual regression, native print compatibility, discovery/favorites/recent tools (F2), preset sharing and analytics location (F3), Spanish equivalents (G), final cross-browser/accessibility/privacy/performance/source review (H).
