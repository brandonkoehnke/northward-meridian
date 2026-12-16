# LOCALE-1 — Spanish site completion

Candidate based on owner archive commit `386b7b8dca0f62d79130ee829ce5b73ff4ee17ab` (GSC-1 merged). No new dependencies, tools, guide slugs, guide dates, or calculation model changes. Six new public Spanish supporting pages; English `/privacy` and `/terms` are now included in the sitemap (14 static/supporting routes plus 141 guides = 155 URLs).

## Design

- Neutral Latin American Spanish with US context. Existing `/es` remains a landing page, retaining the existing guide/tool inventory; new dedicated Spanish directories derive their entries from the published registry. No translation of additional guides in this release.
- Explicit static and guide pair map in `lib/locales.ts`: seven supporting page pairs and eight real guide pairs. Two Spanish guides lack a direct English equivalent. Directory fallback is clearly labeled and does not emit a false alternate. GAP gains reciprocal hreflang; existing pairs retain their original metadata/dates. No forced redirects. Guide founder/methodology and related directory links resolve in the current locale.
- Shared root layout uses a small pathname-aware client HTML component to set document language without moving guide source files or making all routes dynamic. Next.js documents that usePathname client components are pre-rendered on the initial request; the actual exact-version build and raw HTML checks are mandatory. No rewrites or Pages Router in this baseline.
- Each privacy page has one localized consent panel; both retain the existing `nm:analytics-consent:v1` browser preference. Old `/privacy#analytics-preferences-es` remains a visible link to the equivalent localized panel. New public routes are explicitly added to the existing analytics transport allowlist; unknown queries and private inputs remain blocked. No consent logic or event schema change. Direct provider privacy link, contact link and dated update on both policies. This is a translation/technical review, not legal certification; retention, actual provider settings, legal requirements and advertising changes require separate review.
- Existing public guide canonical URLs and dates are unchanged. Site alternates are reciprocal. Sitemap guide dates remain registry-based. Supporting URLs do not use fabricated per-build timestamps. Production verification checks both directories, landing inventories, supporting pages and document language/alternates.

## Qualification required on owner machine

1. From clean main at the exact archive commit, create `growth/locale-1`. Apply the accompanying patch with scoped `core.whitespace=cr-at-eol`; inspect diff and confirm no credentials/analytics data are staged.
2. `npm run test:locale` (six applicable groups), `npm run qa` (existing full release gate plus 18 new locale browser cases; expected 332 required passes and 141 optional screenshot skips if baseline is unchanged). Do not bypass failed tests. Exact Next.js dependencies were unavailable in the development container; local lint, TypeScript/build and browser qualification are not claimed.
3. Review Spanish home, directories, About, Contact, Privacy and Terms at desktop and mobile. Verify no overflow or hydration warnings; ensure HTML language correct on direct entry and language switching. Review English and Spanish privacy panels and consent state across language switches, old anchor, decline/withdrawal, and no actual GA tag on local build. Review translations with owner; verify founder degree wording matches the original. Run focused existing cross-browser suite if appropriate; new locale tests are included in standard Chromium QA. No new guide count or functional scenarios required.
4. Commit, push, open PR, wait for hosted QA, merge, verify Vercel deployment. Run `npm run verify:production -- --all`. Confirm all 141 original guide URLs plus 14 supporting URLs. Verify live consent behavior separately without sending private inputs. New Spanish pages only: submit after canonical production verification using `npm run indexnow -- --url /es/guias --url /es/herramientas --url /es/acerca-de --url /es/contacto --url /es/privacidad --url /es/terminos`. English privacy materially updated; may include `/privacy` if desired. No blanket resubmission of unchanged guides. Acceptance is not indexing.

## Strategic handoff

LOCALE-1 → TOOL-UX-1 → FOUNDATIONS-1 → CONTENT-9 → DISTRIBUTION-1. The 175-guide planning boundary and January 10 review are not quotas or reasons to postpone distribution indefinitely. See CONTENT_STRATEGY.md for agreed resource allocation and product purposes. FLAGSHIP-1 is not an MVP prerequisite.

## Final qualification - 2026-12-16

- Baseline: GSC-1 merge, commit 386b7b8.
- Manifest-verified replacement installation completed.
- Initial patch installation failed due to line-ending incompatibility.
- Eight ambiguous browser selectors corrected.
- Root canonical URL equivalence handled in metadata validation.
- Final automated QA: PASSED.
- Chromium browser tests: 332 passed, 141 optional skipped.
- Structural coverage: 141/141.
- Functional coverage: 140/140.
- Final automated QA runtime: 179 seconds.
- Desktop and mobile visual review: 18 screenshots reviewed.
- No release-blocking visual defects identified.
- Permanent visual QA and cross-browser runners added.
- Dedicated runner execution results require owner confirmation.
- Existing guide URLs, publication dates and calculation engines preserved.
- No new dependencies.

### Ongoing QA commands

- npm run test:locale
- npm run qa:locale:visual
- npm run qa:locale:browsers
- npm run qa

### Deferred improvements

- Reduce mobile analytics consent banner footprint during TOOL-UX-1.
- Revisit directory filtering as the product portfolio expands.
- Continue Spanish editorial refinement as usage evidence becomes available.

### Strategic handoff

Next initiative: TOOL-UX-1.

MVP development sequence:
LOCALE-1, TOOL-UX-1, FOUNDATIONS-1, CONTENT-9, DISTRIBUTION-1.

Retain the January 10, 2027 strategic review.
