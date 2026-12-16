# GSC-1 — Checkpoint B: local search performance reporting

December 16, 2026. Additive operational tooling on GROWTH-2 commit `82b305356a2dd7aa1564b3cc34bce17fa8321296` plus the exact Checkpoint A patch. Owner confirmed all 15 applicable Windows authentication tests, DPAPI round trip, four live API endpoints, and reusable local connection. Checkpoint B is not live-qualified until owner executes the commands below. No public website, calculation engine, dependency, package-lock, guide metadata, analytics activation, or external outreach changes.

## Workflow

Use the existing Windows local OAuth client and DPAPI protected refresh token. No additional cloud configuration, scopes, secrets, or service-account key. External OAuth Testing refresh grants generally expire in seven days; on invalid grant run `node scripts/gsc-connect.mjs --authorize` locally, then retry. Do not share credential JSON, token, callback or authorization URL. Only the existing read-only scope is used. All API calls go to the same fixed Google endpoints qualified in A. Never run simultaneous GSC commands for the same run.

```powershell
npm run test:gsc
npm run gsc:weekly -- --limit 5
```

This creates a fresh dated run, fetches six performance windows, daily rows, current 28-day page/query detail and sitemap metadata, inspects the first five registry guides, and generates reports. The intentional partial inspection is a smoke test; uninspected does not mean unindexed. If successful, finish the same run without refetching performance:

```powershell
npm run gsc:inspect
npm run gsc:report
```

The default selects the most recent completed performance snapshot. To select a specific snapshot, copy its run ID from the console: `npm run gsc:inspect -- --run ID` and `npm run gsc:report -- --run ID`. `--limit N` bounds new inspection calls (1–200, default 200); inspected rows are retained after each successful response, and the next invocation resumes missing URLs for the same snapshot. If the API returns an error, stop rather than repeatedly retry; recover authorization or quota as needed. Partial scan results remain available. A finished scan is not refreshed in place; create a new performance run. At today's 141 guides, the default limit covers the entire portfolio. Future inventories over 200 require additional invocations. URL Inspection returns Google's stored indexing view, not a live URL test. No indexing submissions are made.

After the pilot, a single `npm run gsc:weekly` is the normal manual weekly workflow. It fetches a fresh run, inspects up to 200 guides, and reports. It is not a scheduler. `npm run gsc:fetch` creates performance-only snapshots, `gsc:report` generates reports offline and needs no credential/token access. Inspect/report use the inventory captured in that snapshot, not a changed current registry. Do not run in parallel or use this as unattended production automation until Checkpoint C.

## Storage and reports

All outputs are under ignored `analytics/gsc/<run-id>/`; UTC timestamp plus random suffix prevents accidental overwrites. Do not force-add, publish, sync to public storage, or share raw files indiscriminately. Search queries can include personal or sensitive text. The new ignore rule is scoped to this directory; existing analytics configuration remains tracked. The raw files are local plaintext performance data, not a protected vault; only refresh tokens are encrypted by DPAPI. No secret or authorization headers are written to reports. The `summary.json` receipt deliberately omits search query strings and non-guide URLs; review before sharing. Raw data may still require appropriate handling. Run IDs are restricted to the generated format and path traversal is rejected.

| File | Meaning |
|---|---|
| performance.json | Versioned exact guide inventory, six query windows, daily and 28-day page/query breakdown, sitemap metadata and cap indicators |
| index.json | Resumable observed verdict, coverage, declared/selected canonical, crawl and observation time for each inspected URL |
| weekly.md | Actionable site, guide, cluster, language, query, indexing and milestone summary |
| periods.csv / daily.csv | Property-level totals and returned date rows |
| guides.csv / groups.csv | Current and previous 28-day guide, locale and cluster metrics; publication and revision dates |
| queries.csv / page-query.csv | Current and previous 28-day query comparison, current page-query detail |
| pages-all-periods.csv / queries-all-periods.csv | Returned detail for six independent windows |
| indexing.csv | One row per snapshot guide, including uninspected URLs |
| analysis.json | Derived report inputs, including query details |
| summary.json | Compact owner-review receipt, no raw query strings |

CSV CTR is a fraction (0.01 = 1%); average position weighted by impressions. CSV string cells starting with formula characters or control whitespace are prefixed with an apostrophe. Markdown escapes markup from external strings. Raw JSON retains search terms verbatim. No data is sent to any third-party except the authorized Google requests.

## Measurement rules

- Web search only, domain property, Pacific calendar; request final data through PT today minus three days. This is a conservative lag, not a guarantee of completeness. Report shows latest returned daily date and returned-day counts for every window. No rows are manufactured for missing dates, pages or queries. A returned zero is different from a missing row. The previous 90-day window may substantially predate site history; do not interpret it as a comparable full period.
- 7/28/90-day current and adjacent preceding periods, direct site totals independently queried by property. Page and query dimensions are retrieved separately; page/query detail only for current 28 days. Page aggregation differs from property aggregation and Google may omit rows even without hitting a local cap. Each query is bounded to four 25,000-row pages; cap reached is explicitly flagged, duplicate keys across pages are rejected. Snapshot is written only after performance collection succeeds. The normal small-portfolio fetch uses 21 requests (18 period queries, daily, page-query, sitemap), plus the property gate; pagination adds calls. URL inspection is serial and pauses 250ms between requests; no automatic retries. Google load quotas vary; stop on failures. See official docs below.
- Exact canonical URL matching. Non-guide/noncanonical page rows are retained separately rather than silently attributed. All published guides are included, even missing traffic. Cluster totals may overlap; do not sum them. Guide aggregation is based on returned page rows, not the property total. Dates extracted from explicit Article `datePublished` literal or local `published` literal; unsupported patterns stop collection. Registry `lastModified` stays separate. One baseline conflict exists: `does-turning-the-thermostat-down-at-night-save-money` declares published 2026-09-25 and revised 2026-09-24. Preserve and flag, exclude from age-based candidate ranking. Do not modify dates in this release.
- CTR candidate: age >=28 days at cutoff, >=100 impressions, average position 1–15, CTR <1%, no date conflict. Top returned query associations (>=5 page impressions) are shown when present. This is a review queue, not a benchmark or causal claim. Emerging observed query: >=10 current impressions, absent in returned prior rows or >=2x previous and +10 impressions. Absence does not prove a query is new. Overlap: >=2 canonical guide URLs with >=5 impressions each for exact same query, not proof of cannibalization. These thresholds are deliberately simple initial heuristics, not validated demand predictors. No automatic edits or search submissions.
- URL Inspection PASS with differing selected canonical is separately flagged; non-PASS is not confirmed indexed, and uninspected is unknown. A PASS without selected canonical is an index verdict, not canonical equality proof. Sitemap metadata is not an index count. No full coverage or indexing claim from aggregate export alone.
- Progress toward 100 and 1,000 clicks is the current rolling 28-day property total, not calendar-month total. Other milestones (consenting result-bearing sessions, earned domains, visitors, recurrence, revenue) are not inferred from GSC. Keep December 11 engagement baseline, six-product distribution pilot and 40/20/30/10 allocation; review after 30 days. No custom dashboard.

## Local qualification and handoff

Development environment: Node 22 on Linux; 28 applicable tests passed, Windows DPAPI skipped. Tests cover actual registry shape/publication sources, synthetic API request bodies, disjoint windows, pagination caps/duplicate rejection, missing vs zero, weighted CTR/position, opportunity/overlap rules, saved snapshot corruption, partial/resumed scans, CSV safety and CLI flags. Checkpoint A Windows test is already owner-qualified but rerun all GSC tests after applying B. `test:gsc` is now part of `test-guides` (mocked API, no credentials needed on CI). Expected Windows: 29 tests, 28 passed, one non-Windows test skipped, zero failures. No actual Google calls were made by the development environment. Full repository lint/build/CI not yet performed for B. Checkpoint C must validate matched-period totals vs manual export (same domain property, Web, exact PT date interval, filters, final data; allow documented report differences), inspect outputs and source metadata conflict, check Git ignore, resolve OAuth longevity and record actual results. Run repository QA before merge, not for every pilot call. No new URLs or production changes required.

Official API references (reviewed Dec 16):
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- https://developers.google.com/webmaster-tools/v1/how-tos/all-your-data
- https://developers.google.com/webmaster-tools/limits
