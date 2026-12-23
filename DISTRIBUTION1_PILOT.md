# DISTRIBUTION-1 — owner-reviewed pilot kit

## Current release status — December 23, 2026

FOUNDATIONS-2 A–F accepted and committed at `c332a0189e7f414717a86d0c90746219dd719c84` (tree `7106715bd40ac728bab98ebc90786e1f188ff454`). Candidate: 322 guides / 321 tools (300/299 EN, 22/22 ES), expected 336 sitemap URLs. Owner combined E+F QA: 959 browser passes, 322 intentional skips, 322/322 structural and 321/321 functional coverage; F focused 33/33; manual acceptance YES. All 50 additions implemented, 1,106 new model tests. G registers five cohorts with unknown release dates pending verified deployment. Production remains 272/271 until verified. Run final full `npm run qa` before PR per AGENTS, hosted checks, then verify production and record actual UTC release date before collecting baseline or submitting approved URLs. DISTRIBUTION-1 is next; January 10 review unchanged.

Earlier dated status sections below are historical where superseded.

## Current pilot disposition — December 22, 2026

CONTENT-9 is live; GSC-2 is merged and verified locally. Owner elected FOUNDATIONS-2 development on December 22; start the existing six-product pilot on December 23 without waiting for all development or adding infrastructure scope. No external contributions are evidenced by the supplied records; the log remains a template until actual activity is recorded. Reconfirm routes/anchors, available demo controls and each community's current rules before outreach. The photo-date troubleshooting guide returned 718 impressions / 2 clicks (Nov 22–Dec 19); this is adjacent demand, not usage of Photo Date Checker. Start with small owner-approved contributions, and distinguish GSC from consented GA4 and referral evidence. Retain January 10 review and assess 14/28-day pilot windows as available.

**Prepared by GROWTH-2; not sent or published externally.** The original five CONTENT-8 tools were chosen for task-specific utility, repeat-use and referral potential, not demonstrated popularity; they were too new for the December 7 Search Console cutoff. The owner-approved sixth is Photo Date Checker, connected to demonstrated adjacent photo-date search visibility. Do not attribute that adjacent guide traffic directly to this checker. Run GSC-1 and distribution in parallel after release, not as sequential infrastructure gates. Start only after production qualification and measurement/privacy clearance. No automated posting, unsolicited bulk outreach, paid placements, synthetic reviews or link exchanges. Check each community's current rules, disclose the founder affiliation, contribute useful answers first, and share a canonical link only where permitted. Do not collect audience files or ask users to share private metadata. No arbitrary UTM/query strings; use the offline pilot log and aggregate referral channels.

## Six product briefs

Suggested sequence: Photo Date, EXIF, CSV, filename, encoding, subtitle. Group photo/data preservation and file compatibility/processing. Order is a qualitative hypothesis; change it based on observed use.

### Photo Date Checker

- Link: https://www.northwardmeridian.com/guides/photo-date-checker#photo-date-tool
- Audience: photographers, personal archive and migration users, documentation maintainers. Channels: relevant photo-management and Google Takeout troubleshooting resources where sharing is allowed.
- Demo: Use a clearly fictional JPEG and matching synthetic Google Takeout JSON from existing QA fixtures or generated locally; compare the embedded capture field, browser-reported file modification date and JSON dates. No built-in sample control for this tool yet; plan one in TOOL-UX-1. JPEG EXIF only (first 16 MiB), JSON limit 2 MiB; no HEIC, PNG, video, XMP, filesystem creation date, automatic sidecar matching or date authentication. Preserve original files.
- Contribution draft: “I maintain Northward Meridian. When exported photos show a new modification date, that does not prove their original capture date changed. This browser-local checker compares the dates it can read from a JPEG and an optional Takeout JSON sidecar. [Link above, if permitted.] It does not authenticate dates or automatically reconcile metadata.”


### CSV Import Preflight Checker

- Link: https://www.northwardmeridian.com/guides/csv-import-preflight-checker#nm-csv-import-preflight-checker
- Audience: spreadsheet/data analysts, import troubleshooting and developer support teams. Channels: documentation/help-center maintainers; relevant data and spreadsheet discussion communities with permitted tools/resources threads.
- Demo: Load example, Analyze file, observe two data rows and two columns. For an additional synthetic failure, `name,count\nExample,2\nBroken` illustrates a mismatched row. Use a redacted report. Bounded browser-local analysis identifies hazards; not a universal dialect guarantee, automatic repair, spreadsheet recalculation, or importer-specific validation.
- Contribution draft: “I maintain Northward Meridian. If an import fails, check the actual delimiter, quoting and number of fields per record rather than relying on the spreadsheet preview. I built a free local-file CSV preflight checker with a synthetic example and a redacted report; it may help isolate the problem. [Link above, if permitted.] It does not repair the file or guarantee that a particular importer accepts it.”
- Spanish companion: https://www.northwardmeridian.com/es/guides/revisar-csv-delimitador-codificacion-filas#nm-revisar-csv-delimitador-codificacion-filas.

### EXIF/GPS Privacy Checker

- Link: https://www.northwardmeridian.com/guides/exif-gps-privacy-checker#nm-exif-gps-privacy-checker
- Audience: photographers, journalists, digital privacy educators. Channels: privacy/how-to resource authors; photography or digital-safety communities where resource links are accepted.
- Demo: Load example, Analyze file. Synthetic 300 × 200 JPEG has fictional capture, identity, serial and location fields. Expand GPS evidence only to demonstrate fictional coordinates. Download the default JSON report, which omits precise evidence. No upload; does not strip metadata or prove an image is safe. Supported formats and bounded parser limitations apply; no comprehensive XMP/IPTC/MakerNote or HEIC/RAW coverage.
- Contribution draft: “I maintain Northward Meridian. An image can retain more than its visible pixels. I made a browser-local EXIF/GPS inspection tool with an explicitly synthetic example, so you can try it without selecting a personal photo. [Link above, if permitted.] It reports metadata it can inspect, not a guarantee that all private information has been found or removed.”
- Spanish companion: https://www.northwardmeridian.com/es/guides/revisar-metadatos-exif-gps-fotos#nm-revisar-metadatos-exif-gps-fotos.

### Cross-Platform Filename Compatibility Checker

- Link: https://www.northwardmeridian.com/guides/cross-platform-file-name-path-compatibility-checker#nm-cross-platform-file-name-path-compatibility-checker
- Audience: IT support, migration/documentation teams, developers and designers. Channels: cross-platform file transfer documentation; migration support communities.
- Demo: Use the built-in six-path example; select relevant target platforms and run Check paths. Default example has two colliding paths under its default compatibility rules. Results reflect selected constraints; not an enumeration of the actual filesystem, every cloud provider or every destination's policy. No automatic rename.
- Contribution draft: “I maintain Northward Meridian. Before moving a directory between systems, check reserved names, trailing characters and case/normalization collisions, not just path length. I put those checks in a free browser-local utility with an example list. [Link above, if permitted.] Actual destination filesystem limits can differ.”

### Text Encoding and Line-Ending Checker

- Link: https://www.northwardmeridian.com/guides/text-encoding-line-ending-checker#nm-text-encoding-line-ending-checker
- Audience: developers and data migration specialists. Channels: importer/developer troubleshooting documentation; encoding or cross-platform tooling discussions.
- Demo: Load example and Analyze file; one CRLF, one LF and one CR sequence. Try a synthetic invalid UTF-8 byte file if needed; do not upload or transmit customer content. Detectable signatures/validity and line endings are useful evidence, not reliable arbitrary legacy-encoding identification or a universal repair service.
- Contribution draft: “I maintain Northward Meridian. When a text import fails across operating systems, byte encoding and newline conventions are worth checking independently. This small local-file checker reports those properties and includes a mixed-ending sample. [Link above, if permitted.] It does not magically identify every possible legacy encoding.”

### SRT/WebVTT Subtitle Preflight Checker

- Link: https://www.northwardmeridian.com/guides/srt-webvtt-subtitle-preflight-checker#nm-srt-webvtt-subtitle-preflight-checker
- Audience: video editors, accessibility and localization practitioners. Channels: captioning guidance/resource authors; relevant post-production or localization forums.
- Demo: Load example, Analyze file; two valid cues and maximum six characters per second. Try a synthetic invalid time range to show timing diagnostics. This is preflight, not full WebVTT standards compliance, semantic caption quality or accessibility certification.
- Contribution draft: “I maintain Northward Meridian. Before handing off a subtitle file, it helps to check timestamp ranges, cue overlaps and reading-speed warnings. I made a browser-local preflight tool with a synthetic sample and report. [Link above, if permitted.] It doesn't replace editorial caption or full standards-compliance review.”

## Pilot execution (owner-controlled)

Choose a small number of relevant existing discussions or resource maintainers after reading their rules. Provide a real useful answer or ask permission before sharing. Aim to learn which use cases recur, not to hit a link quota. Do not send private user inputs to NM, analytics, or external posts. If a relevant community prohibits self-promotion, participate without the link or do not post. Avoid claiming superiority, popularity, compliance or accuracy beyond tested scope. If a recipient asks for changes, record the specific missing workflow and evidence; do not promise unsupported features. Review after 14 days, compare a 28-day cohort after measurement is cleared.

Use `analytics/distribution-pilot-log.csv` (empty template, no invented contacts or actions). Record actual owner-approved activity, audience, exact canonical page, permitted channel, observed referral evidence, qualitative feedback and decision. Keep counts aggregated. No names, private messages, email addresses or user files. Early traffic may be too small to distinguish channels; report uncertainty. No outreach is performed by the installation runner.

Capture only synthetic states for promotional screenshots: initial tool plus useful populated result, 1440 px desktop or 390 px mobile, with clearly visible sample label and limitations. The QA screenshot set includes 15 guide states and a dedicated loaded EXIF state in both locales. Crop only to improve readability; do not remove error/limit notices or imply unsupported behavior. Prefer a canonical link and short problem/solution example over a generic marketing image.

## Wave 1 financial product preparation (not additional approved outreach)

Retain the existing six-product pilot and order. For later owner review, consider a small financial-tool demonstration using the synthetic two-debt-and-windfall example (same cash budget, different first-debt dates and modeled interest) and the synthetic salary/PTO/benefits example (paid-hour vs worked-hour cash vs noncash compensation). Only after release, use the canonical new routes and fixed public examples; explain monthly fixed-rate/fixed-minimum and gross-pay assumptions. No claim about actual borrowing terms, overtime eligibility, user savings, traffic or guaranteed financial outcomes. No private statements/paystubs, outbound contacts, posts or measurement changes. Review observed GSC queries and actual engagement before expanding the pilot.
