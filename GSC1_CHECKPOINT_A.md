# GSC-1 — Checkpoint A: local authentication and connectivity

Prepared December 16, 2026, against `82b305356a2dd7aa1564b3cc34bce17fa8321296` (GROWTH-2, PR #15). The supplied Git archive contains 546 files and passed ZIP integrity. This additive checkpoint does not modify application code, existing tests, package manifests, dependencies, or public routes. It is not a release or proof of live authorization. Checkpoint B will add reporting and integrate the tests into npm QA; the repository's full release gate is still required before a PR.

## Owner-local prerequisites

- Clean development branch `analytics/gsc-1` from the exact baseline; Node 24 on Windows.
- Northward Meridian Google Cloud project; Search Console API enabled; domain property `sc-domain:northwardmeridian.com`.
- Desktop OAuth client in Google Auth Platform, External / Testing. Add the Google account that owns the Search Console property as a test user. The earlier service account was created but Search Console rejected adding it; it has no key and is not used here.
- The only requested scope is `https://www.googleapis.com/auth/webmasters.readonly`. The owner account may have broader property privileges, but this OAuth authorization must not request broader scopes.
- Desktop OAuth client JSON is already at `%LOCALAPPDATA%\NorthwardMeridian\GSC\oauth-client.json`. Do not place it, refresh tokens or authorization URLs inside the repository or upload them. This client file is not encrypted by this script; use the user's protected Windows profile, not a shared folder. Desktop client secrets are not confidential in the same sense as server secrets, but do not disclose them unnecessarily.
- Run only on a trusted, authorized Windows computer. No admin rights, browser extension, additional npm dependency, API key, service-account key, or Vercel configuration is required.

## Run

From repository root, after reviewing and applying the additive patch:

```powershell
node --test tests/unit/gsc1-auth.mjs
node scripts/gsc-connect.mjs --dpapi-self-test
node scripts/gsc-connect.mjs --authorize
```

The last command opens a loopback listener and prints a Google authorization URL. Open that URL in your browser while the terminal is running. Check that the browser is on Google's actual domain, select the registered test user with access to the NM property, and grant the read-only scope. The callback is automatic; do not copy an authorization code into chat. If you encounter an unverified-app prompt, proceed only if the project/client name and requested permission match the app you just created. If you see Access blocked, confirm the test user and the configured client/scope. The listener expires after five minutes. If corporate browser/network rules prohibit the callback, stop and report the non-sensitive error; do not bypass those rules.

Expected (illustrative; counts and indexing verdict will vary):

```text
PASS Sites: sc-domain:northwardmeridian.com (...)
PASS Search Analytics: ... (PT, final data requested); ...
PASS Sitemaps: https://www.northwardmeridian.com/sitemap.xml; ...
PASS URL Inspection: https://www.northwardmeridian.com/guides/exif-gps-privacy-checker; ...
GSC-1 CONNECTIVITY PASSED (4/4 endpoints; read-only). Index verdict is not a live page test.
PASS Protected refresh token saved outside repository.
```

Run a second time with no arguments to verify reuse of the protected refresh token without opening a browser:

```powershell
node scripts/gsc-connect.mjs
```

Send only the PASS/FAILED lines, test summary and `git status --short`, not the authorization URL, browser callback URL, client JSON, token data or raw network headers. No API data files are persisted in Checkpoint A. The connectivity output is a small diagnostic summary, not the weekly report.

## Design and limits

- The desktop flow uses random state, S256 PKCE, an ephemeral port bound to `127.0.0.1`, exact callback host/path checks, duplicate parameter rejection, a five-minute timeout and a fixed Google token endpoint. It uses Google's installed-app flow, not a deprecated manual-code flow. No client secret is placed in the authorization URL. HTTP requests to Google use HTTPS and reject redirects. API/token error bodies are not printed.
- The only four Search Console endpoints called are Sites list, Search Analytics query, Sitemaps list and URL Inspection. Although the search and inspection endpoints use POST, these operations read information and do not submit URLs, change sites or request indexing. Scope validation rejects broader grants. The code checks the specific domain property before accessing its data and does not display unrelated properties.
- Refresh token is persisted only after the four calls succeed, in `refresh-token.dpapi` under the same user-local directory. DPAPI CurrentUser protects the token at rest; Node calls the system Windows PowerShell with fixed code and passes data through a pipe, not arguments. No plaintext token file or fallback. Access token stays in process memory. DPAPI is not a defense against software already running as the same Windows user. Do not run concurrent authorizations. Tokens are not portable to other machines/users. The original downloaded desktop client JSON remains separate.
- External Testing refresh tokens for this scope generally expire after seven days. Run `node scripts/gsc-connect.mjs --authorize` when expired or revoked. Do not publish the OAuth application merely to avoid initial test-mode expiry; assess the personal-use production OAuth path separately before unattended reporting. To remove local authorization, delete the protected token file and revoke app access in the Google Account third-party connections page if desired (deleting a local token does not revoke server-side grants).
- Search query is site-level web search totals, 28 inclusive Pacific-calendar days ending three days before the current Pacific date, final data requested. Missing rows are not evidence of zero traffic; freshness can vary. The property includes all domain variants. Index inspection checks Google's known index state, not live URL availability, and a non-indexed verdict is not a connectivity failure. The sitemap response is API-reported, not independent indexing evidence.
- One initial and one reuse run each consume one URL Inspection request and the other three calls. Do not loop on failures or repeatedly authorize unnecessarily. No scheduled job is created.

## Verification

Development environment Node 22.16.0 (Linux): 15 tests pass, 1 Windows-only DPAPI test intentionally skipped. Real loopback tests exercised wrong/duplicate state and code, path rejection, denial and timeout; token/API tests use synthetic mocked responses. Actual Windows DPAPI, Google authorization, endpoint access, Node 24 and repository lint/full QA remain owner-local requirements. No real user credentials were accessed or used here. The standalone tests deliberately do not alter existing QA in this checkpoint; Checkpoint B/C must register them in the required QA chain. No production deployment or external data modifications.

## Release continuity

GROWTH-2 is deployed and production inventory passed (141 guides, 140 tools, 147 sitemap URLs); consent-controlled analytics operational as of Dec 11, 2026. Retain the stale GA4 document-location attribution observation, separately unconfirmed production decline and global granular collection settings, and applicable privacy disclosure review. GSC-1 and DISTRIBUTION-1 run in parallel, all outreach requires owner approval. LOCALE-1 (Spanish supporting pages) is proposed; TOOL-UX-1 and read-only photo/data-preservation FLAGSHIP-1 follow. Maintain 40/20/30/10 effort allocation through the Jan 10 review. Do not treat synthetic owner tests as customer engagement. Checkpoint B/C will reconcile HANDOFF.md with the final verified state.

## Official references

- https://developers.google.com/identity/protocols/oauth2/native-app
- https://developers.google.com/identity/protocols/oauth2
- https://developers.google.com/webmaster-tools/v1/api_reference_index
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- https://developers.google.com/webmaster-tools/v1/sitemaps/list
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect
- https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.protecteddata
