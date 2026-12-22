# GROWTH-2 measurement and privacy runbook

**December 22, 2026 update:** GROWTH-2 is merged; owner reported live consent-gated GA4 testing, but do not infer every event ingested or every tool instrumented. Historical 140-tool inventory and candidate activation notes below describe their original scope. Keep consent/privacy gates, verify current registry and capabilities before claiming coverage, and separate owner/testing activity. GSC-2 is separate read-only owner-local search intelligence, not GA4 or user engagement evidence. Earlier dated candidate text below is retained as historical evidence.

## December 11 controlled probe and administration update

The owner-local controlled probe passed 13/13 checks after setting both `NEXT_PUBLIC_GA_MEASUREMENT_ID` and `NEXT_PUBLIC_NM_ANALYTICS_READY=1` in the local build shell. The first attempt failed to activate because the configuration was incomplete. Captured attempted page_view, tool_start and tool_result requests contained public route/tool identifiers and ordinary GA browser/session metadata; no synthetic private canaries or calculated hash were observed. Collector requests, fallback requests and tag diagnostics were blocked; only the exact loader GET was permitted. No ingestion or real-tag tool_export verification occurred. No requests observed before consent, after decline or after withdrawal in the tested scenarios. This is representative evidence, not exhaustive clearance.

Five event-scoped dimensions and two key events were verified in owner screenshots; Google Signals, user-provided data and ads personalization were disabled in reviewed settings. Confirm published Tag Manager version, stream Enhanced measurement off, canonical URL, regional granularity and acknowledgement disposition before activation. The acknowledgement remains deferred; do not claim legal compliance. The remaining manual cases in step 5 below still apply. Keep Vercel activation unset until owner approval. If deploying without collection, explicitly record the measurement gap and verify disabled production behavior.

**Finalization candidate — December 11, 2026.** Existing seven GROWTH-1 custom events are retained. Owner screenshots verified five event dimensions and configured `tool_result` and `tool_export` as key events; Google Signals, user-provided data and ads personalization were disabled in reviewed settings. Automatic event detection and tag user-provided capabilities were staged for publishing; verify actual published version, Enhanced measurement off, canonical stream URL and all-region granular location/device setting before activation. The acknowledgement was intentionally deferred. These are administrative observations, not live collector evidence. The production tag is off unless the visitor explicitly accepts optional analytics in this browser, the canonical origin/route gate passes, and `NEXT_PUBLIC_GA_MEASUREMENT_ID` plus `NEXT_PUBLIC_NM_ANALYTICS_READY=1` are set at build time. Do not enable the Vercel flag before owner clears the actual-tag privacy gate. If deploying while disabled, record the measurement gap explicitly.

## Event contract

| Event | Interpretation | Fields |
|---|---|---|
| `tool_start` | First supported trusted interaction during a guide visit | `guide_slug`, `guide_language`, `tool_type` |
| `tool_result` | First explicitly marked ready result after a recorded start | same |
| `tool_export` | Successful copy or initiation of a local download; not proof a file was saved | same |
| `tool_reset` | Explicit actual reset after start | same |
| `related_tool_click` | Registered related-guide navigation | source `guide_slug`, `guide_language`, `related_guide_slug`, `related_guide_language` |
| `guided_entry_selected` | Fixed guided-entry selection event | guide identity only |
| `guided_entry_destination_clicked` | Fixed guided-entry destination event | guide identity only |

Preserve the actual allowlist in `lib/analytics.ts` as controlling. Never send input values, local filenames or sizes, paths, query/search terms, scenario values, diagnostic details, coordinates, file counts, file contents or calculated results. No new error-reason events. `tool_result` is a result-display observation, not task completion, accuracy certification or exact paired funnel. It counts at most once per instrumented guide visit after a supported start; further resets do not generate additional result events. Default populated calculators can display a result after a first input; do not equate this with deliberate submission. Exports may repeat. Cancellation, a stale result, invalid/partial reads do not create pilot ready markers. Takeout match auditing deliberately suppresses ready on any skipped/unrecognized JSON, including harmless skipped album records; this conservative policy may undercount. Folder backup records the completed inventory comparison, not proof of equal content; cancelled verification cannot count as a new completed result. `analytics/tool-capabilities.json` is a 140-tool source-level inventory: 64 result-marker candidates (56 existing + eight pilots). It is not a list of verified delivered events. Keep its rows aligned with the registry and explicitly record runtime evidence after local/browser/stream validation. Do not divide all results by all starts.

## Consent and owner activation gate (before enabling production collection)

1. Keep the Vercel production/preview approval flag unset or `0`. The in-flow EN/ES notice has equal accept and decline controls. No blocking overlay, no collection before acceptance and no restriction on tools. Versioned browser-local `nm:analytics-consent:v1` stores only `accepted` or `declined`; invalid/missing preference is undecided. Legacy `nm:analytics-opt-out=1` remains a decline until explicitly accepted. Storage failure fails closed for that document; failed writes may leave older persisted state, so the UI warns users to clear site storage or use browser controls before returning. The notice can appear even on an analytics-disabled build, but preference alone does not activate a tag. No consent timestamp/account identifier or server-side proof of consent is stored.
2. On explicit acceptance only, the owned `gtag` queue sets all four consent mode defaults denied, then updates analytics storage to granted while all three advertising signals stay denied, then initializes the controlled tag. No advanced-mode cookieless pings are intentionally sent before consent; no provider script is loaded. The existing page metadata sanitization and fixed event contracts remain. Unsupported query/route, storage or provider failure blocks the document. Referrer/path sanitization is not proof that a third-party script cannot read the raw URL. On withdrawal set the measurement disable flag, stop site-controlled events, and reload documents that loaded the owned tag (including open same-origin tabs after storage changes). Warn that unsaved tool work may be lost; save it first. In-flight requests cannot be recalled; existing analytics cookies or previously collected data are not necessarily erased. If storage cannot persist withdrawal, disable current document and avoid reloading into a stale acceptance. `/privacy` has both EN and ES preferences, and owner can decline there. This is a basic consent-mode implementation, not legal-compliance certification or a substitute for reviewing applicable privacy obligations, disclosures, retention and necessary consent records.
3. In GA4 web stream, confirm Enhanced measurement off, canonical URL, expected measurement ID, and no duplicate destinations or script installation. Confirm published Tag Manager restrictions, no active extraction rules, Google Signals/user-provided data off, ads personalization disabled globally, granular location/device settings as intended, and consent overrides left off unless separately justified. Review the data-collection acknowledgement with owner only after the policy and consent review. Do not automatically acknowledge on the owner's behalf. Retain five event dimensions and configured key events `tool_result` and `tool_export` (once per event, no monetary values); neither is revenue or proof of task success. No derived duplicate events. Keep ordinary start/reset/pageview as non-key events.
4. Controlled actual-tag probe BEFORE production activation: use a fresh local build with intended measurement ID and approval flag enabled **only in the local shell**, not Vercel. Start it on loopback port 3100; the diagnostic `scripts/probe-analytics-real-tag.mjs` maps the canonical origin to that local build in an isolated synthetic Chromium context. It deliberately permits only the exact intended Google loader GET (ordinary request metadata such as IP is transmitted to Google), intercepts/blocks collector and other external HTTP requests, blocks service workers/WebSockets, records attempted URL, headers and bodies, and uses only synthetic canaries. It is optional owner-approved network work; do not use real visitor data. If loader dependencies are blocked or no collector attempts appear, the result is inconclusive, not approval. Inspect the full synthetic report, consent commands and event/pageview counts, including retries due to blocked collectors. No collector delivery is tested. Do not commit this record or share cookies/identifiers. Example, in PowerShell (only after code QA and owner approves the Google loader request):

```powershell
# Local shell only; keep Vercel flag unset.
$env:NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-REPLACE-WITH-YOUR-PUBLIC-ID'
$env:NEXT_PUBLIC_NM_ANALYTICS_READY = '1'
npm run build
# In this shell, start local server (Ctrl+C afterward).
npm run start -- --hostname 127.0.0.1 --port 3100
# In a second PowerShell at repository root:
$env:NM_TEST_GA_ID = 'G-REPLACE-WITH-YOUR-PUBLIC-ID'
node scripts/probe-analytics-real-tag.mjs --allow-google-script
Remove-Item Env:NM_TEST_GA_ID
# Stop server, remove the two temporary build variables in the first shell.
Remove-Item Env:NEXT_PUBLIC_NM_ANALYTICS_READY,Env:NEXT_PUBLIC_GA_MEASUREMENT_ID
```

5. The probe is a focused aid, not full verification. Also inspect actual attempted traffic for accepted initial load, client navigation, back/forward, hash-only changes, supported category navigation, unknown routes/queries, opted-out and withdrawn state, provider failure, and all seven custom events as applicable; one pageview per distinct supported path, no duplicate history events, no canary inputs/file names/contents/hashes/GPS/search values/results in any request, headers or query/body (including encodings). Test consent in both languages and across tabs. If any leak, unexplained collector behavior or duplicate exists, do not activate. App-level mocks and local source tests are not live tag certification; the probe script was syntax-checked only in development. Keep the flag off until owner review is satisfactory. Google tag settings may change and must be rechecked periodically.
6. After satisfactory admin and controlled real-tag checks, owner can set `NEXT_PUBLIC_NM_ANALYTICS_READY=1` with the existing measurement ID in **production** only and approve a deployment. Verify an owner-approved synthetic consenting visit in Realtime/DebugView; inspect network again and verify declined visit does not load tag. No personal data. If unexpected collection occurs, disable flag and redeploy; do not leave a leak active. Rebuild locally with QA variables off before further qualification; no permanent local env change required. Production delivery, actual collection and privacy compliance remain unverified until the evidence is reviewed. Owner testing should decline except for explicitly approved synthetic delivery tests; do not retroactively delete or fabricate historical metrics.

### References for admin review

Checkpoint B used Google's official pageview, event, redaction and filter guidance. Verify the current interface and settings during actual owner setup:

- https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- https://developers.google.com/tag-platform/security/concepts/consent-mode
- https://developers.google.com/analytics/devguides/collection/ga4/views
- https://developers.google.com/analytics/devguides/collection/ga4/reference/config
- https://support.google.com/analytics/answer/9216061
- https://support.google.com/analytics/answer/13544947
- https://support.google.com/analytics/answer/10104470
- https://support.google.com/analytics/answer/14240153
- https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications

## Business scorecard

Keep 7-day weekly windows and a rolling 28-day review, with non-overlapping comparison windows and deployment/activation dates, event schema and eligible cohorts. A target of **100 daily visitors sustained over 28 days** is the business direction, not a release or forecast promise. Track both daily floor and mean DAU separately; GA4 observes consenting visitors only and cannot estimate total visitors without separate lawful evidence. Do not extrapolate opt-in traffic to all users. Record activation/consent changes as measurement discontinuities. GA4 range-level unique users are not mean DAU. The supplied November 11–December 8 snapshot has 96 active users, 132 sessions, 409 views and zero key events; owner/testing and research activity can contaminate it. There is no verified independent user retention or conversion estimate. GA4 detailed event data were waived. Search Console data through December 7 show 3,020 impressions and 19 clicks in 28 days (0.63% CTR), 1,016 and 6 in seven days. The periods overlap; 73 current routes were dated after cutoff. Avoid a premature new title experiment: wait for a complete post-GROWTH-1 cohort. Record mobile share and page-table population separately from site-level totals.

| Measure | Denominator / method | Decision use |
|---|---|---|
| Mean DAU | Sum daily active-user counts / complete reported days | Compare progress to 100, not 96 period users / 28 |
| Organic visibility/clicks | GSC daily totals / reported days; pooled clicks/impressions | Monitor CTR and search growth after changes, not a forecast |
| Non-search sessions | GA4 sessions by channel/source, AI assistant/referral/direct separately | Track distribution with known owner exclusion limits |
| Engaged tool visits | Same-guide sessions with start / same-guide eligible visits or landings, consistently scoped | Diagnose access; do not compare event counts with unrelated pageviews |
| Result display | Eligible same-guide starts/results and ordered cohort if supported | Raw visit-event ratio is a proxy, not paired conversion |
| Export use | Distinct sessions with export among eligible engaged sessions where available | Otherwise raw export count; repeat exports possible |
| Return behavior | Returning users/weekly cohorts and cohort sizes | Qualitative early trend; privacy settings affect visibility |
| External references | Verified referral links/domains plus owner outreach log | Select repeatable distribution channels |

Always show raw denominators. Below 20 eligible starts per guide treat ratios as exploratory; below 100 in a comparable cohort do not infer stable funnel performance. These are decision thresholds, not statistical confidence bounds. Never invent a missing daily series or revenue. Export only aggregate data without user-level records. Recommended weekly log fields: period, commit/deployment, GA activation, owner filter state, source cutoff, raw GSC totals, daily GA counts if available, channel sessions, eligible guide/cohort, start/result/export counts or same-session numerators, notes and proposed action. Review in 28 days with the user before title or major tool changes.

## Approved milestone definitions (December 11)

| Target | Consistent measure |
|---|---|
| 100 monthly organic search clicks | Complete calendar month GSC Google web-search clicks; not visitors |
| 100 monthly result-bearing tool sessions | Distinct consenting GA4 sessions containing at least one `tool_result` on an eligible instrumented guide; raw event counts are not session counts; not task completion |
| 10 independently earned referring domains | Distinct verified domains with genuine external editorial/resource links, excluding own links and artificial link arrangements |
| 1,000 monthly organic search clicks | Same GSC definition; separate scale milestone |
| 100 daily visitors sustained over 28 days | Record each complete day; if using GA4, label consenting observable active users and report 28-day mean and minimum; entire audience is not directly observed |
| Measurable recurring use | Comparable returning-user or repeat-tool cohorts, with raw denominators and consent limitations; no arbitrary identification or tracking of declined users |
| First legitimate revenue | Verified cash/revenue from genuine transactions, net of refunds, tracked independently from engagement key events |

Targets, not forecasts. GSC-1 and DISTRIBUTION-1 proceed in parallel after release. Effort guidance 40% acquisition, 20% analytics, 30% product, 10% maintenance. Review weekly and after 28 complete days; record actual distribution activities in the pilot log, not speculative outreach. TOOL-UX-1 and FLAGSHIP-1 follow; public preset and custom-state URL privacy contract must be reviewed separately.
