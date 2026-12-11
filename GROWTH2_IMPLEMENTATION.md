# GROWTH-2 implementation — Checkpoint C (core; see finalization amendment)

**December 11 amendment:** `GROWTH2_FINALIZATION.md` and the updated `GROWTH2_MEASUREMENT.md` supersede core opt-out-only behavior, test targets and installation instructions. The owner-qualified core had 312 Chromium passes; the amended candidate requires 314. Explicit opt-in is now required in addition to the existing gate. No guide/engine/dependency change. Historical development evidence below is retained, not a claim of final qualification.

**Integrated candidate, 2026-12-09.** Baseline: `41a194cef2c0245028ffea71ab8b946948c2c65f` (CONTENT-8 merged PR #14; owner verified synchronized main, 141 guide sitemap URLs, 147 unique URLs, all ten new routes HTTP 200, registry 131/130 English and 10/10 Spanish). The English-only count discrepancy from AUDIT-1 was a locale misunderstanding, not a missing-guide defect. Earlier 105/104 figures were not reproduced. The current candidate retains **141 published guides, 140 tools** and all original registry objects, URLs, editorial dates, content page files, founder wording, locked dependencies and byte-sensitive regression fixtures. No external write, deploy, indexing request or outreach. See validation and installation notes for evidence boundaries.

## Scope and architecture

| Workstream | Implementation | Intent / limits |
|---|---|---|
| G2-01 | Controlled analytics transport and local opt-out; existing seven event names; eight pilot-ready markers and explicit actions; capability inventory | Source marker is not live delivery; GA activation deliberately gated until third-party privacy review |
| G2-02 | Six homepage tool shortcuts, six task filters covering 54 distinct English tools, language navigation, Spanish direct tool anchors | Default lists still 131 guides/130 tools EN and 10/10 ES; filters compose with query/topic; no popularity claim |
| G2-03 | Shared bilingual synthetic EXIF demo, five product briefs and distribution experiment log | No new parser, report format or outreach; all tools keep current limits |
| G2-04 | 65 ordered relationships across 18 routes in `lib/guide-workflows.ts` | Contextual next-step links before general cluster fallback; preserve unrelated GROWTH-1 and USPS logic |
| G2-05 | `maintenance/guide-reviews.json`, pure validation/calendar and read-only queue | 8 critical/54 high/66 moderate/13 evergreen; all 141 begin unreviewed; no invented reviews or public dates |
| G2-06 | Mark actual primary directory anchors, exact membership checker, site-wide regression requirements | Detect missing/wrong/duplicate links even when counts are correct; existing sitemap and guide checks retained |

## Measurement implementation decisions

`lib/analytics-transport.ts` controls public metadata and a document-lifetime tag. A valid canonical origin, ID and explicit production approval flag are mandatory. Unknown routes, unsupported queries, storage failure, opt-out and provider load failure block collection. Query values, fragments and external referrer paths are excluded from explicit metadata. `app/layout.tsx` mounts the controlled client transport inside Suspense; previous unconditional production tag is replaced. `next.config.ts` applies strict-origin referrer policy; tag uses no-referrer. These are mitigations, not proof that actual third-party automatic collection is safe. Owner runbook: `GROWTH2_MEASUREMENT.md`. No GA settings changed. **If deployed before the flag is enabled, production GA collection pauses.** Avoid an inadvertent gap; arrange the privacy gate before activation. Local test mocks are not the actual tag.

Pilot result scope/ready markers:

| Existing tool | Ready / explicit actions |
|---|---|
| Photo date | Current completed non-error read; unknown capture date is a finding; selection/generation invalidation, explicit reset |
| Takeout archive | All selected archives scanned, no errors; partial inventory not ready |
| Takeout match audit | Current finished result, no skipped/unrecognized JSON; successful local export initiation and reset |
| Takeout deletion | Current valid guidance; copy only after clipboard success |
| Folder backup | Completed quick inventory; explicit cancellation invalidation, export and reset; not content-equality certification |
| Duplicate file finder | Current finished scan; cancellation, successful download initiation and reset |
| SHA-256 | Current valid 64-hex result, successful clipboard action, reset |
| USPS pickup | Current readiness steps; successful copy; no tracking numbers or user values |

Calculation and file engine source files are unchanged; UI control changes only for stale-result handling, action reporting and readiness. The Takeout match policy conservatively undercounts when unsupported album/JSON records are skipped. Local file report content stays local. No result counts for malformed, partial or cancelled pilot work. `tool_result` is a first-result display observation per eligible guide visit, not a conversion. See capability inventory and runbook.

## Directory and workflow contracts

`lib/tool-discovery.ts` lists selected task families and homepage shortcuts, not a second master registry. `/tools` keeps existing type groups and category mapping. Search, topic and task are intersected; clear resets all three. No user queries stored in URL or analytics. Locale counts are dynamic. `/es` adds direct tool links next to guide links; no public route or sitemap additions. Marked primary links are checked against exact registry path+fragment sets in `scripts/production-check-core.mjs`; ignore comments and serialized markup. This is a narrow server-rendered HTML contract, not a general HTML parser or exhaustive visibility test. Browser tests independently check real links, anchors and visibility. Existing structural tests still check every guide anchor. `npm run verify:production -- --all` checks deployment, not Google indexing or live functional behavior.

`lib/guide-workflows.ts` curates photo dates, EXIF, Takeout, backup, hashing, file compatibility and media workflows. Same locale, no self-links, deduplicate, honor limit; unrelated registry priorities and same-language USPS links retained. No rewritten titles/snippets while GROWTH-1 performance is maturing.

## Synthetic demonstration

`lib/utilities/exif-demo.ts` stores one 4,517-byte synthetic geometric JPEG (300×200), decoded locally on Load example. Both locale components use the same existing worker. Fictional Example Camera/Artist, DEMO-SERIAL, capture timestamp and coordinates 12.5/-34.5 are illustrative, not personal metadata. Load invalidates prior job and selection; analysis explicitly starts on Analyze. Default export remains redacted. Generator and independent Pillow oracle under `tests/fixtures/growth2/` are test-only, no Pillow runtime dependency. All 12 prior protected fixtures retained. No HEIC/RAW support or metadata removal added. Distribution materials are internal drafts, not published marketing claims.

## Maintenance operations

Run `npm run maintenance:report` or `npm run maintenance:report -- --as-of 2026-12-09 --json`. The as-of UTC date determines status; 60/90/180/365-day intervals by tier; due within 14 days is due soon, on due date is overdue. Invalid dates, future records, missing/duplicate routes, invalid source URLs or missing correction references fail validation. Unreviewed means no completed full consequential-claim review, not proven stale. An unresolved finding is follow-up due. Partial review may close a matching finding but does not reset full review clock; a later complete full review can supersede previous unresolved claims. Human reviewer must check the underlying claims, record what was checked and sources. Use `reviews` history entries, e.g. after a real review:

```json
{
  "reviewedOn": "2026-12-09",
  "reviewer": "reviewer identifier",
  "scope": "partial",
  "claims": [{"topic":"fees", "finding":"needs-follow-up", "note":"Example only; confirm current primary-source fee table", "sourceUrls":["https://example.test/authority"]}]
}
```

Do not insert this illustrative record into the ledger. Findings: `confirmed`, `corrected` (requires `correctionRef`), `needs-follow-up`; full scope means consequential claims reviewed, not a mere link check. Publication dates only change for genuine substantive editorial revisions. Run source-link audit separately; a reachable URL is not a factual review. Next maintenance queue should begin with high-consequence rules and the eight critical records; no claim every guide is fact-checked.

## Acceptance and deferrals

Preserve all original full QA tests and CONTENT-8 targeted Firefox/WebKit 34 invocations. Add 17 named mandatory Chromium scenarios (312 expected full required total) and six selected cross-browser scenarios (12 new targeted invocations, 46 across both suites). Current release gate requires each named site check exactly once and passing; count-only, skipped, flaky or duplicated site scenarios cannot satisfy it. Review 60 targeted guide screenshots and 16 changed-surface/example images at actual size; directory captures use viewports rather than excessively tall full-page images. Measure aggregate and representative route initial/action JS/CSS gzip weights with same build/runtime. Review increase >50 KiB aggregate or >20 KiB initial route. These are review thresholds, not claimed performance budgets achieved here.

Deferred: flagship photo/Takeout/SSD engine expansions, 76 remaining result-marker candidates not identified, broad editorial rewrites/retirement, affiliate/display ads, additional guides/routes, UTM support, external outreach, production GA activation, complete factual/accessibility review. No new dependencies. `GROWTH2_VALIDATION.md` distinguishes executable evidence from pending release gates; `GROWTH2_INSTALLATION.md` defines owner-local execution. Use exact baseline and do not apply this patch on another commit.
