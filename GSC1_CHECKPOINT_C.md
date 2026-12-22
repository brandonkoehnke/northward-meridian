# GSC-1 — Checkpoint C: weekly operations and release qualification

**December 22, 2026 update:** GSC-1 merged; original auth/collection/cache/recovery instructions remain valid. GSC-2 extends them without new scopes or credentials. Use `GSC2_CHECKPOINT_F.md` for current reporting, targeted refresh and cadence; earlier acceptance projections below are historical. Earlier dated candidate text below is retained as historical evidence.

December 16, 2026. Reconstructed from the exact GROWTH-2 Git archive (`82b305356a2dd7aa1564b3cc34bce17fa8321296`) and the delivered A/B patches. Owner-local A and B qualification: 28/28 applicable GSC tests, Windows CurrentUser DPAPI and four live read-only API endpoints passed; one expected platform skip. First full portfolio inspection completed in approximately 12 minutes. No changes to published routes, guide content, engines, packages, credentials, consent or runtime website behavior. C requires owner-local qualification below; do not treat this document as deployment evidence.

## Normal operation

```powershell
npm run gsc:weekly
```

Collects a new performance snapshot and plans inspections. A complete full scan is due if none exists or its performance snapshot is at least 30 days old. Otherwise, reuse the latest available unchanged PASS observation for each URL only if less than 30 days old, with its original timestamp. New, revised, title-changed, date-conflicted, previously non-PASS/canonical-mismatch or stale URLs are inspected. Revision/title metadata is a change proxy, not a content hash; maintain `lastModified` accurately. No concurrency; 250 ms between requests, 30-second per-request timeout, one retry after 1.5 seconds for a network failure or HTTP 5xx only; stop on quota (429), permission (403), authentication (401), invalid response or repeated failure. Each result is persisted before proceeding. Do not run concurrent operations against the same snapshot.

For the December 16 baseline of 133 PASS and eight other verdicts, 132 cached observations and nine fresh calls are expected if all inventory/metadata remain unchanged and the baseline is available and less than 30 days old. The thermostat date conflict is deliberately re-inspected. This is a plan projection, not a live result. Progress shows batch and portfolio counts, current slug, elapsed and approximate batch ETA; estimates change with response times and retries.

```powershell
npm run gsc:weekly -- --full  # Explicit new full portfolio scan, not necessary now
npm run gsc:weekly -- --limit 5  # Optional bounded fresh requests; not required for ordinary runs
npm run gsc:inspect             # Resume latest saved plan, without refetching performance
npm run gsc:report              # Offline regenerate latest report; no credentials needed
```

Use `--run <id>` with inspect/report to target a specific run. A partial scan keeps its original plan, including carried rows; use a new weekly run to refresh the plan. The default per-invocation limit is 200 new URL inspections (one bounded retry may add an API request), so larger portfolios may need multiple resume calls. Old completed Checkpoint B snapshots remain readable. `indexing.csv` includes source (fresh/carried/not-inspected), observation time and status changes when a later fresh observation differs from the previous available observation. Carried observations are historical, not evidence of current or unchanged indexing. Missing observations are not unindexed. Google's stored verdict is not a live test. No indexing submissions.

## Reporting changes

- Human-readable linked titles, unmatched-page aggregate (at page aggregation), early-signal guide/query/overlap watchlists, historical fresh indexing status changes, counts of fresh vs carried observations in weekly.md and summary.json. Established opportunity criteria remain unchanged by default. The watchlists are explicitly preliminary, not defects or evidence to automatically edit. Top query associations use the watch overlap threshold (default two impressions); sparse query data may omit most impressions. Page and property totals are distinct.
- Optional owner-local `analytics/gsc/thresholds.json` (ignored; never commit). Omit any key to use default. All keys and numerical bounds validated. CTR is a fraction; query thresholds also set minimum absolute growth for doubling rule; watch thresholds must not exceed established thresholds. Reports record applied thresholds in analysis.json and summary.json. Regenerating an old report uses current local thresholds; retain original reports separately if exact reproducibility is needed.

```json
{
  "minAge": 28,
  "minImpressions": 100,
  "maxPosition": 15,
  "maxCtr": 0.01,
  "queryMin": 10,
  "overlapMin": 5,
  "watchImpressions": 50,
  "watchQueryMin": 3,
  "watchOverlapMin": 2
}
```

## OAuth longevity (owner action, no secrets shared)

The existing External/Testing project works and can remain in use with weekly reauthorization (`node scripts/gsc-connect.mjs --authorize`). Google documents that its refresh tokens normally expire after seven days. Google now documents Personal mode for a one-account local script; it avoids this testing-token expiry and limits access to the creator's Google account. Existing External projects cannot be converted to Personal. Recommended if available: create a separate Personal-mode Google Cloud project using the official onboarding link from https://support.google.com/cloud/answer/15544987?hl=en, Desktop app type, enable Search Console API manually, and use only `https://www.googleapis.com/auth/webmasters.readonly`. Keep the existing client and protected token until the new client's connectivity succeeds. Back up the two existing files to a dedicated local-only directory outside Git, then replace only `oauth-client.json` with the new downloaded client. Run `node scripts/gsc-connect.mjs --authorize` and then `node scripts/gsc-connect.mjs` to verify reuse. If any failure occurs, restore both old files as a pair. Do not share client JSON, tokens, authorization or callback URLs. Do not publish the current External app merely to remove the expiry. If Personal mode is unavailable, retain current working setup; publishing the existing External app would widen who may authorize it and needs a separate owner decision and policy review. Tokens can still expire or be revoked for other reasons; durable operation is not proven until a refresh succeeds beyond seven days. No cloud changes or secret migration were made by development.

Official references: https://support.google.com/cloud/answer/15544987?hl=en ; https://support.google.com/cloud/answer/15549945?hl=en ; https://developers.google.com/identity/protocols/oauth2 .

## Qualification and release

1. Run `npm run test:gsc` (expected 34 total, 33 applicable passes, one expected platform skip). Run `npm run gsc:report` offline against the original December 16 baseline. Confirm existing site totals (28 clicks, 3936 impressions for Nov 16–Dec 13; 133 PASS/8 other; 141 observations, 0 carried in original run). Confirm readable titles and early-signal watchlists. Preserve prior reports and raw snapshot data; report regeneration overwrites derived files in that run, not performance.json/index.json.
2. Run `npm run gsc:weekly` once (do not force full). Confirm fresh/carried counts and zero unexplained pending; send compact summary only. No need to repeat a full scan before 30 days. If token expires reauthorize locally and use `gsc:inspect` to resume a saved performance snapshot; if collection failed before save, rerun weekly.
3. Independent manual reconciliation: in Search Console domain property, Performance > Search results, Search type Web, custom range Nov 16–Dec 13, 2026 inclusive, remove other filters, compare total clicks and impressions to the saved original 28-day property totals above. Note any differences (late changes, filters, freshness); do not compare page/query sums to property totals. This exact-period UI comparison has not been provided yet. The earlier manual Dec 11 export has a different cutoff and cannot qualify this comparison. Record actual result.
4. Run `git check-ignore analytics/gsc/thresholds.json analytics/gsc/<actual-run-id>/performance.json` and verify raw exports are ignored. `npm run qa` (includes units, lint, build and required Chromium browser coverage). Check staged file set, `git diff --cached --check`, no data/credentials. Commit C, push the branch, open PR, wait for actual CI result and merge only with owner approval. No new canonical URLs; no IndexNow submissions required. Verify deployment if Vercel redeploys. Do not claim merge/deployment until verified.
5. Maintain the December 11 strategic baseline and Jan 10 review. GSC-1 provides organic Web search only; GA4 consent-limited sessions, referring domains, returning users and revenue remain separate sources. Keep DISTRIBUTION-1 parallel, then LOCALE-1/TOOL-UX-1 before FLAGSHIP-1; no automatic content changes or scheduling. Prior analytics page context defect remains separate.

## Dated evidence and remaining limitations

Original Dec 16 snapshot: 28 clicks/3936 impressions (28 days); preceding 2/1179; 10/1307 recent seven days; 133 PASS, 8 other, 0 differing Google canonical among PASS, 0 missing. 141 guides / 109 returned guide page rows. Property and page totals differ. Spanish 3 clicks/60 page impressions; tiny sample. CTR candidates raise and idle. Existing thermostat date discrepancy preserved. Owner reported B's 28 applicable tests and completed live run. C development checks run on Linux Node 22; Windows, live incremental flow, exact-period manual reconciliation, full repository QA and CI still pending. Personal-mode availability/authorization and token longevity are not confirmed on owner account. No guide or date edits, raw export inclusion or public analytics changes.

## Final local qualification - 2026-12-16

Status: PASSED. Ready for pull request and hosted CI.

### Authentication

- Original External Testing OAuth configuration qualified.
- Replacement OAuth client successfully authorized.
- All four read-only Search Console API endpoints passed.
- Windows DPAPI CurrentUser encryption verified.
- Credentials and refresh tokens remain outside Git and Vercel.
- Personal mode is the intended replacement configuration.
- Previous credentials retained locally for recovery.
- Tokens remain subject to Google's normal revocation and expiration policies.

### Measurement baseline

Property: sc-domain:northwardmeridian.com
Search type: Web
Period: 2026-11-16 through 2026-12-13

- Clicks: 28
- Impressions: 3,936
- CTR: 0.711%
- Average position: 16.027
- Manual Search Console interface reconciliation: PASSED.
- Published guides: 141
- Initial confirmed indexed guides: 133
- Indexing not confirmed: 8
- Reported canonical mismatches: 0

### Incremental inspection qualification

- Portfolio observations: 141/141
- Historical observations reused: 132
- Fresh inspections: 9
- Inspection elapsed time: 59 seconds
- Previous remaining-portfolio inspection: approximately 12 minutes
- Progress counter and ETA: PASSED.
- Original observation timestamps preserved.

### Full repository QA

- Automated QA: PASSED.
- Chromium browser tests: 314 passed.
- Optional browser tests: 141 skipped.
- Structural coverage: 141/141.
- Functional coverage: 140/140.
- Release coverage gate: PASSED.
- Total QA runtime: 177.9 seconds.

### Remaining nonblocking items

- Thermostat setback guide publication/revision date conflict.
- Eight initially unconfirmed indexed URLs require targeted review.
- Search Console query data remains sparse and potentially incomplete.
- Personal mode audience configuration should be retained and verified.
- Hosted CI and merge remain pending.

### Ongoing operating procedure

Run npm run gsc:weekly approximately once per week.
Use incremental inspection by default.
Use full inspection when due or explicitly required.
Keep raw reports and credentials owner-local.

No public dashboard, automated editorial changes, indexing submissions,
scheduled jobs, or additional runtime dependencies were introduced.

### Strategic handoff

Prioritize DISTRIBUTION-1, followed by LOCALE-1 and TOOL-UX-1.
Retain FLAGSHIP-1 as the planned differentiated product initiative.

Review the 40/20/30/10 resource allocation on 2027-01-10.
Use GSC-1 reports as evidence for acquisition and product decisions,
not as automatic instructions to modify existing content.
