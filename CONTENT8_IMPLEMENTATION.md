# CONTENT-8 implementation - integrated development candidate

Date: December 9, 2026. Status: **implemented candidate, not release-cleared**. No commit, push, merge, deployment, production verification or IndexNow submission was performed.

## Exact source baseline

Both supplied archives were byte-identical. Git archive comment: `683d2f95ca961ada98f8512c9e299293550636f3`. Archive SHA-256: `0de7abc69ec6e40a1be2db8585fcd7c36ef35e2d88c19d2515cc627e06b096be`. The ZIP contained 441 files, no Git object database. The archive identity and complete extracted file inventory were verified before editing; a missing `.git` means this environment could not independently resolve the commit from Git objects. The installer requires the real checkout's exact HEAD, clean state and all 441 expected Git blob IDs before installation.

Baseline registry: 131 published guides / 130 tools (123 EN / 8 ES). GROWTH-1 deployment and 268 passing required browser tests are owner-supplied baseline facts, not newly reproduced here. Candidate registry: **141 published guides / 140 tools (131 EN / 10 ES; 130 EN tools / 10 ES tools)**. Deep comparison preserves every field in all 131 prior registry entries. All prior route files, publication dates, canonical URLs, founder wording, GROWTH-1 analytics, priority navigation and the original Chromium release runner/configuration are unchanged. The only shared layout change is optional `leadTool`; existing pages do not supply it.

## Routes and shared implementation

| Number | Canonical path | Locale | Engine/UI kind |
|---|---|---|---|
| 132 | `/guides/csv-import-preflight-checker` | en | `csv` |
| 133 | `/guides/text-encoding-line-ending-checker` | en | `text` |
| 134 | `/guides/cross-platform-file-name-path-compatibility-checker` | en | `filenames` |
| 135 | `/guides/exif-gps-privacy-checker` | en | `metadata` |
| 136 | `/guides/photo-print-resolution-crop-planner` | en | `photo` |
| 137 | `/guides/srt-webvtt-subtitle-preflight-checker` | en | `subtitles` |
| 138 | `/guides/shipping-box-fit-dim-optimizer` | en | `shipping` |
| 139 | `/guides/3d-printing-filament-inventory-job-planner` | en | `filament` |
| 140 | `/es/guides/revisar-metadatos-exif-gps-fotos` | es | `metadata` |
| 141 | `/es/guides/revisar-csv-delimitador-codificacion-filas` | es | `csv` |

English and Spanish CSV/EXIF wrappers use the same `FilePreflightTool`, worker and parser. Only labels, defaults, public registry identity and article content differ. Spanish CSV defaults the warning convention to decimal comma; semicolon files are parsed by the same engine. Stable report keys/diagnostic codes remain language-neutral. New metadata dates are 2026-12-09; no previous dates were refreshed.

## Architecture

`lib/utilities/` contains pure typed engines, diagnostic collection, reports, limits, worker protocol/controller, localization and the opt-in inventory store. `app/components/utilities/` contains the reused interactive interfaces; tiny guide-colocated `GuideTool.tsx` wrappers own literal registry anchors. No server action, upload endpoint, external parser, map, image optimizer, account or external storage was added.

`useUtilityJob` constructs the module worker with inline `new Worker(new URL(..., import.meta.url))`. Each job lazily imports its engine. File/Blob handles are structured-cloned rather than materialized on the React thread. Text reads are sliced at 64 KiB with streaming decoder state; CSV parser state survives chunk and quoted-newline boundaries. Image metadata is a separately bounded full-byte read, never a pixel decode. Photo previews are admitted only after dimension checks, use local Blob URLs and are revoked on replacement/unmount. Workers terminate on completion, cancellation, replacement, error or a 120-second timeout; job identity suppresses stale callbacks. No unbounded fallback executes a large parser on the UI thread when workers are unavailable.

The UI is tool-first after the unchanged article hero, ahead of the decision snapshot. Controls use native file inputs, keyboard-operable buttons, text-editable numerical values, visible error/status text and a focusable result heading. Diagnostics are paginated 25 at a time. The persistent `data-nm-result-scope` exists before asynchronous completion; only complete results receive the ready marker. Reset buttons carry `data-nm-action="reset"`. These retain GROWTH-1's start/result/reset semantics without changing its event schema.

### Explicit workload contracts

| Workload | Admission / retained-state limits |
|---|---|
| Text | 128 MiB; 64 KiB reads; UTF-8, BOM/explicit UTF-16LE/BE, explicitly selected Windows-1252 |
| CSV | 64 MiB; 1,000,000 logical records; 1,024 columns; 262,144 UTF-16 field units; 1,048,576 record characters; 10,000 duplicate-candidate fingerprints |
| Subtitle | 16 MiB; 100,000 cue blocks; 131,072 characters per block |
| Image metadata | 32 MiB compressed; JPEG/PNG/WebP/classic TIFF; 4,096 container segments; 8 EXIF blocks; 2,048 TIFF entries and 64 directories per EXIF block; bounded values/field inventory |
| Image preview | Static JPEG/PNG/WebP; above byte cap plus 24,000,000 pixels and 16,384 pixels per side; orientation applied before preview |
| Filenames | 10,000 paths; 2,000,000 combined characters; 32,768 characters per path; user-selected destination budget |
| Filament | 100 spools / 100 jobs; 256 KiB JSON import; bounded versioned schema |
| Shared diagnostics | First 200 retained, all severity totals still counted; 25 displayed per page |
| CSV preview | 5 rows x 20 columns x 160 characters; never full-file rendering |
| Worker lifetime | 120 seconds; hard termination on cancel; progress throttled to about 100 ms |

Limits are product admission rules, not measured maximum browser capacities or mobile memory guarantees. Oversized CSV fields/records yield an explicitly incomplete report. Whole-file pre-admission failures, worker timeouts and malformed binary structures yield a recoverable error, not a passing report. Duplicate row fingerprints are only candidates, not equality proofs. File and path labels are not used as report download names.

### Processing details

- CSV: conservative delimiter guess with override; quoted fields, doubled quotes, embedded newlines; no coercion/repair. Checks quoting, widths, headers, leading zeros, unsafe integers, formula prefixes, date/type ambiguity and bounded duplicate candidates.
- Text: deterministic BOMs, incremental strict UTF-8 validity, decoded control/NUL counts and CRLF/LF/CR across read boundaries. UTF-16 without BOM is heuristic. Invalid or ambiguous input is not confidently labeled as a legacy encoding.
- Paths: common Windows naming rules, UTF-16 versus UTF-8 component budgets, configurable total-path budgets, NFC/case/trailing-character collisions, file/folder conflicts and non-applied rename suggestions. Not a simulation of every filesystem or cloud provider.
- EXIF: safe offset-checked classic TIFF directories inside supported containers; location/time/device/identity/workflow categories. Known XMP/IPTC/MakerNote/PNG text presence is flagged rather than decoded. This is not complete image-integrity validation: e.g. PNG CRCs and compressed JPEG pixel streams are not validated. Absence of supported metadata does not establish anonymity.
- Photo: independent axis/crop/border math, editable target PPI, aspect ratio, loss percentage and local orientation-aware preview. Sliders reposition the crop; no processed image is exported.
- Subtitles: pragmatic SRT and bounded WebVTT timing/header/settings checks, ordering, nested overlap, numbering and configurable CPS/WPM/line/duration warnings. This is not full WebVTT, CSS/region, accessibility or platform certification.
- Shipping: one rectangular item; all six, upright-only or fixed orientations; padding on every face; **interior** box fit versus **exterior** dimensional weight; editable divisor, threshold, rounding and optional modeled cost. Finite physical input bounds prevent underflow/overflow; near-equality is adjusted only within eight machine epsilons, not a physical clearance allowance. No carrier-price promise or universal divisor. Units are explicitly inches/pounds.
- Filament: measured gross minus tare, aggregate job reservation by spool, reserve allowance, cost per nominal gram, reorder warnings, versioned JSON backups, explicit deduct-and-clear operation preventing double consumption. IndexedDB opens only after Save/Load/Delete; saving requires opt-in and is never automatic. Browser storage may be evicted and is not a backup service.

## Privacy and report contract

Custom analytics retain only the existing fixed action names and public registry values: `guide_slug`, `guide_language`, `tool_type`. No file size bucket, name, MIME-derived user value, diagnostic, input, output, coordinates, preview, inventory or error content enters analytics. No new `fetch`, XHR, beacon, `gtag`, server endpoint or transport code is present in the utility processing layer. This source-level audit is verified; live Next.js network/privacy regressions are authored but not executed in this environment.

JSON is the machine-readable report: schema `northward-meridian.utility-report`, version 1, timestamp, locale, tool kind, completion flag, settings, summaries, counts and retained diagnostic codes. Private evidence, paths, destination prefixes and preview/detail data are excluded by default. An explicit checkbox includes retained evidence; JSON then includes detail objects. CSV/text contain diagnostic evidence but not the complete JSON detail object. Reports can still contain user-selected numerical settings and computed summaries: downloading is an intentional local export, never telemetry. Filament inventory backups intentionally include all inventory values and are separately labeled.

CSV fields are quoted and embedded quotes doubled; formula-leading `=`, `+`, `-`, `@` (including whitespace-prefixed forms) and leading tab/newline are prefixed with an apostrophe. JSON preserves opted-in Unicode content. Treat exported reports/backups as private when shared. Reports are not repaired versions of original source files.

## Intermediate checkpoints actually executed

1. Foundation: 19 unit groups, Python CSV oracle and 2,000 seeded invariants before media/planner integration.
2. Media/lifecycle: 10 groups, independent Pillow metadata fixtures, crop math, subtitle arithmetic and lifecycle cancellation.
3. Planners: 7 groups including 1,000 seeded rotation/inventory properties before UI integration.
4. Integration: 6 groups covering new registry/anchors, message contracts, limits, exports and source-level privacy.
5. Real-thread protocol: 6 groups exercising the actual production worker module through a Node worker_threads adapter, cancellation/recovery, all six worker job kinds, malformed inputs and an 8 MiB streaming scan. This is not browser evidence.

## Deferred features / unresolved release risks

Deferred extensions: importer-specific schemas and CSV repair; full deduplication; text transcoding; ZIP entry extraction in the new filename tool; cloud-sync rule profiles; HEIC/RAW/BigTIFF and comprehensive XMP/IPTC/MakerNote interpretation; metadata removal and verification of a sanitized image; batch photos; image export and freehand crop dragging; complete WebVTT/player certification or subtitle conversion; multi-item shipping/metric units/live rates; printer integration/QR labels/cloud inventory. These are not silently advertised as implemented.

Unresolved verification risks, not confirmed runtime defects: exact Next 16.4.6/Turbopack worker emission and initial bundle impact, full React type/lint/build compatibility, real-browser file/Blob/IndexedDB behavior, live network privacy, download behavior, mobile overflow and visual quality, Firefox/WebKit compatibility, current npm advisories and PowerShell execution. The installer treats failures as blockers and never deploys. No known failing executed engine assertion remains, but that does not establish absence of UI defects.

See `CONTENT8_VALIDATION.md`, `CONTENT8_DEPENDENCIES.md` and `CONTENT8_INSTALLATION.md`.


## Local qualification corrections

The filament workspace disables native form restoration with `autoComplete="off"` on its form and prevents submission; explicit inventory loading remains required. Scoped `.gitattributes` preserves byte-sensitive regression inputs. Neither change alters engine calculations or analytics. See `CONTENT8_VALIDATION.md` for final local results and pending release evidence.
