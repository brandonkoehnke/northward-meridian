# CONTENT-8 validation summary

Date: December 9, 2026. **Local functional qualification passed; production release pending.**

Owner-local qualification, December 9, 2026: full `npm run qa` passed in 147.2 s (295 required Chromium tests, 141 optional screenshot skips, 141/141 structural and 140/140 dedicated functional coverage). Focused Firefox/WebKit passed 34/34 in 31.3 s after the filament form-restoration correction (three isolated Firefox repeats passed). Populated QA passed 140/140 with 280 nonempty screenshots; all 40 new initial/populated desktop/mobile captures were reviewed at contact-sheet scale with no obvious blocking layout defect. The initial Spanish CSV full-page capture failed, but both device images were present in the final archive. Twelve byte-sensitive fixtures match staged raw Git blobs; all 48 CONTENT-8 engine/integration groups and 3,000 seeded properties passed after fixture protection. These are scenario results, not exhaustive certification. Hosted CI, merge, deployment, production verification and IndexNow remain pending. Advisory output, bundle comparison, external link warning disposition and detailed accessibility review have not been supplied for final review.

## Closeout corrections

Manifest v2 reconciled all 441 authoritative baseline blobs (435 original raw CRLF mismatches, zero after Git normalization); all 84 original payload files were unchanged by repackaging. Corrected PowerShell verification and installation succeeded on the owner checkout. Firefox restored live form values independently of React defaults; the filament form now uses `autoComplete="off"` and prevents submission. The original assertion remains intact. Scoped `.gitattributes` protects 12 byte-sensitive inputs. These deliberate source changes supersede the original checksum-pinned candidate.

The following sections preserve historical development-host evidence, not current local status.

## Source and environment

Exact archive identity: `683d2f95ca961ada98f8512c9e299293550636f3`; input archive SHA-256 `0de7abc69ec6e40a1be2db8585fcd7c36ef35e2d88c19d2515cc627e06b096be`. Two uploads were identical. Filesystem reads/writes and code execution succeeded. An untouched baseline and a separate working copy were maintained. No Git commit/database was synthesized and no external Git/deployment action was taken.

Available: Linux, Node 22.16.0, npm 10.9.2, global TypeScript, Python 3.13.5/Pillow and a system Chromium executable. Required production runtime is Node 24. The project dependency tree could not be installed: registry DNS/network was unavailable. React, Next.js, ESLint, the JavaScript Playwright test package and `@noble/hashes` were not usable. A separate Chromium API harness was attempted, but navigation to localhost failed with `ERR_BLOCKED_BY_ADMINISTRATOR`. Browser policies were not changed. PowerShell was unavailable.

## Executed successfully

| Check | Result |
|---|---|
| All CONTENT-8 unit/protocol suites | **48 named groups passed**, including 3,000 seeded iterations, independent fixtures and real-thread worker checks |
| Foundation | 19 groups: CSV dialects/quoting/chunks, strict UTF-8/BOM/newlines, filename collisions, report redaction/escaping; Python csv oracle |
| Media/lifecycle | 10 groups: Pillow-generated/read-back EXIF/GPS reference, four image containers, malformed offsets/cycles, crop/border math, subtitle timing and controller lifecycle |
| Planners | 7 groups: all permitted rotations, interior/exterior distinction, thresholds/rounding, cost ranking, aggregate filament reservations and schema boundaries |
| Integration | 6 groups: ten routes/anchors/localization, persistent analytics scope/reset contracts, diagnostic message coverage, binary/CSV limits, reports and static no-transport checks |
| Real-thread protocol | 6 groups using the production worker module via a Node worker_threads adapter; all job kinds, malformed/error/incomplete paths, cancellation and recovery |
| Existing unit files | **10 passed, 1 blocked**; GROWTH-1, prior file QA and coverage accounting passed; `batch1.mjs` blocked by missing `@noble/hashes/sha2.js` |
| Registry validator | 141 published guides (131 EN / 10 ES); existing singleton-cluster warnings retained |
| Tool validator | 140 tools (130 EN / 10 ES); literal anchors and route registration pass |
| Baseline preservation | All 131 old registry objects deeply equal; no old route/content file removed or changed; original analytics/founder/full Chromium gate intact |
| Pure-engine strict TypeScript check | Passed using available global compiler; excludes React hook and framework components |
| TypeScript/TSX syntax parse | 425 source files parsed with no syntax diagnostics; **not** a full framework type check |

A representative 8 MiB text scan in a real Node worker completed with the exact 2,097,152 LF count, throttled progress and a responsive main-thread timer. The final working-copy run was approximately 262 ms. This is a development-host Node measurement, not browser/mobile performance, heap profiling, maximum-file testing or a service-level promise. The accompanying unit log records this run; package reconstruction is tested separately and timing varies.

## Historical development-host blockers (superseded where local results above exist)

| Check | Evidence / consequence |
|---|---|
| `npm ci` | Registry/network unavailable; unusable dependency tree. No package versions changed as a workaround. |
| `npm run lint` | `eslint: not found` |
| `npm run build` / full React+Next types | `next: not found`; no production output, worker chunks or per-route bundle measurements |
| `npm run qa` | Available Node 22 rejects the baseline's implicit `.ts` imports; the normal gate requires Node 24. Missing dependencies would independently prevent completion. |
| JavaScript Playwright discovery | Project `@playwright/test` absent; the unrelated available Python Playwright CLI reports unknown command `test`. |
| Full Chromium browser release gate | Not run. The owner's prior 268-pass baseline is not a result for this patch. |
| Targeted Firefox/WebKit | Not run; authored configuration selects only the 17 CONTENT-8 scenarios per browser. |
| Actual Next.js browser-local/network privacy | Not run. Static no-transport checks and report redaction passed, but they do not prove framework runtime behavior. |
| Actual UI downloads / IndexedDB / image decoding | Not run. Serialization, schema and offset math passed; browser API behavior remains unverified. |
| 390 px visual/layout/accessibility review | Responsive code and assertions authored, but no actual site screenshot or human visual approval obtained here. |
| External-source link script | Remote link audit not completed in this environment. Primary pages were reviewed separately; runner audits every new route and reports warnings for manual review. |
| npm security audit | Registry EAI_AGAIN; no clean vulnerability finding can be inferred. |
| PowerShell installer execution | Not run because PowerShell is unavailable; manifest/hash/application logic is independently exercised by Python package checks, not a PowerShell runtime test. |
| Real mobile, prolonged memory/soak, maximum admitted files | Not run. Admission boundaries use small fixtures/reader bounds where possible, not exhaustive 128 MiB browser tests. |

## Authored browser regression inventory

`tests/browser/content8.spec.mjs` adds ten exact `functional <slug>` scenarios, one for every new utility including both Spanish routes. Each verifies independent output expectations, invalid/recovery paths, report JSON, local sensitive sentinels, registered-only analytics payloads and 390 px overflow. It uses the unchanged populated-screenshot helper.

Seven additional scenarios cover real worker cancellation and recovery; oversized/incomplete CSV; CSV/JSON export opt-in and formula safety; inert hostile CSV markup; decoded-pixel admission; explicit IndexedDB persistence/import/consumption/deletion; and Spanish empty-file recovery/diagnostic pagination. These tests were authored in the development host and subsequently passed on the owner checkout.

The original Chromium configuration and full release runner are unchanged. The registry-driven structural suite automatically adds ten pages. Expected required Chromium total is **295 = 268 baseline + 10 structural + 10 functional + 7 additional**; actual Playwright discovery must confirm it. The focused matrix is **34 expected invocations = 17 new tests x Firefox/WebKit**, not three full site suites. `.github/workflows/content8-browsers.yml` adds a scoped separate CI job and does not modify the existing `qa` job.

## Artifacts and interpretation

The development patch contains source, synthetic fixtures, tests and updated repository documentation, plus evidence outside the installation payload. It excludes `node_modules`, `.next`, Git internals, secrets, unrelated files and unearned browser reports. The installer fails on checksum/baseline drift, applies only manifest-listed files, backs up originals, runs dependency/advisory/build/cross-browser/screenshot work and finishes with the unchanged full Chromium gate. Failed QA leaves the installed candidate available for inspection and does **not** call commit/push/merge/deployment commands.

No failing required local assertion remains in the supplied results. Before merge, review outstanding advisory, bundle and source-link evidence and obtain owner approval. The original installer is no longer applicable to the corrected source.
