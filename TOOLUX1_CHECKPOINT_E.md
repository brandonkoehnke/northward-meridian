# TOOL-UX-1 — Checkpoint E: Browser-local utilities

Baseline: owner-qualified `a600984` (D); 371 Chromium tests, 141/141 structural and 140/140 functional. E is a candidate pending local full QA and human visual review. No new dependencies, registry changes, date changes, fixture changes, uploads or file repair operations.

## Scope and evidence

- Photo Date Checker: synthetic JPEG (existing geometric EXIF demo) and matching synthetic JSON. Embedded capture string 2024:01:02 03:04:05, sidecar recorded date 2024-01-02T03:04:05Z, file modification and sidecar creation 2026-01-02T00:00:00Z. These are illustrative fields, not authenticated dates; EXIF lacks a zone. Selection is visible. Cancel invalidates the generation, suppressing late completion; an already-started browser read may finish in the background. No upload or write.
- SHA-256: real worker hashes the three ASCII bytes `abc`, without newline. Independent Node crypto verifies `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`. Match does not prove trust or safety.
- Duplicate finder: four synthetic files, 3 equal-size candidates, 1 unique-size file, 1 group, 3 logical extra bytes. Counts-only download omits filenames/paths; detailed download remains explicit. No deletion.
- Folder comparison: four files per side, five unique paths, 1 missing, 1 extra, 1 size difference, 2 pending pairs. Actual worker verification produces 1 match, 2 different overall. Counts-only export marks incomplete/unperformed content verification independently of transient notices. Demo uses in-memory File objects with synthetic relative paths, not a filesystem scan. No folder identity/completeness guarantee.
- CSV: existing example retained; additional inconsistent-width example (EN/ES). Text: mixed CRLF/LF/CR demo retained; additional invalid UTF-8 byte sequence. Subtitles: two-cue example retained; additional overlap example. Load example resets options to their known defaults and clears stale analysis. File name shown locally. Actionable review guidance; existing parsers and workers unchanged.
- EXIF: existing independently verified synthetic image reused. Shared result component includes default-redacted text preview, independent of private-evidence download toggle. Counts/diagnostic codes/settings remain potentially sensitive; review before sharing. Preview omits timestamp; actual export still uses generation time.
- Filename: explicit reload of existing six paths with two collisions and reserved name; next-step guidance. Existing parser unchanged.
- Photo date troubleshooting: two answer presets and reset; selected-answer diagnostic engine unchanged; copy status cleared when answers change.

Shared preflight and result changes reach Spanish CSV and EXIF as well. Full localized cohort reconciliation remains G. Shared result preview also reaches other existing AnalysisResult consumers; no change to report schema or serialization. Existing folder/hash/utility worker engines remain unchanged. All samples constructed locally on explicit action; no network call or private data analytics added.

## Qualification

Development Node 22: 46/46 TOOL-UX unit tests (6 new); standalone TypeScript helper check; 9 modified TS/TSX syntax checks; guide/tool validation; GROWTH-2 19 groups; LOCALE-1 6 tests; CONTENT-8 media 10 and integration 6 groups. Browser spec adds 11 tests, 10 desktop/mobile screenshot pairs. Existing protected fixture bytes unchanged. Actual React/Next types, lint, production build and browser execution not run here. No exact installed dependency tree. Owner: full `npm run qa` first (expected 382 required Chromium passes, 141 optional skips), then focused screenshot suite and review. Selected-run coverage does not replace full release gate. Final cross-browser, performance/privacy and accessibility qualification at H; no complete visual audit claimed.
