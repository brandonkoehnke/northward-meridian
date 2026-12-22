# CONTENT-9H — Integrated release qualification and closeout

## Final production closeout — December 22, 2026

H5/H6 completed. PR #24 merged to main at `747e75a101806a3ae9e37935a287e19f0a342074`, tree `057708aa94b19416f36ffccdd27617b8275dc566`. CI identified a 320px IPv6 guide overflow; diagnostics `fc69968` and wrapping fix `dbc6777` corrected shared DecisionSnapshot/KeyTakeaways. Post-correction local full QA 854 required Chromium passes / 272 skips, 272/272 structural and 271/271 functional, 249.8 s; targeted Firefox/WebKit regression 2/2; required hosted checks passed. Earlier complete 1,708-case Firefox/WebKit matrix preceded the correction. Owner explicitly accepted production deployment and representative interactive smoke; no independent claim of all manual tests. Initial read-only verification stopped at old 166-URL sitemap; subsequent verification passed new 286-URL sitemap, robots, 14 static and 123 selected guide routes (120 new, three revised). Owner-authorized `release:batch -- --base 18626abb22e44f9e4d6a88cbb4ac723834c5c939 --submit --ack-shared` passed; 100 + 23 IndexNow URLs accepted HTTP 200, not indexed. Receipt `qa-reports/dev2/production/747e75a101806a3ae9e37935a287e19f0a342074.json` stays ignored. Both feature branches deleted, synchronized main clean per owner. 25 provisional source warnings remain maintenance. Owner later reported 286 discovered sitemap URLs; GSC-2 full baseline establishes actual stored observations separately. Historical H5/H6 instructions below are preserved; do not repeat release or submission.

December 21, 2026. H1–H3 completed; H4 documentation-only release preparation. H5/H6 remain pending. No production publication is claimed.

## Qualified application identity

- Branch: `content/content-9`
- Original production comparison base: `18626abb22e44f9e4d6a88cbb4ac723834c5c939`
- Last application commit: `4daee18c3ee3432d4fe0b7b17c43433c0c86dc2d`
- Qualified application tree: `b89ccf04f5ba9443c98e4dc7e98339b454f4d1e3`
- 1,115 tracked application-baseline entries; clean owner working tree.
- Six committed batches, 120 new guides/tools, three revised pre-existing guides (translation pairs); 272 guides / 271 tools, 250/249 English and 22/22 Spanish. Expected sitemap 286 URLs; actual production must be verified.
- Application comparison: 396 files changed, 45,620 insertions, 44 deletions (before H4 documentation).

## Integrated qualification evidence

| Gate | Actual result |
|---|---|
| Full DEV-2 fallback | Passed; original production comparison base |
| Full ordinary QA | Passed; 241.2 s, browser 171.8 s |
| Chromium | 854 passed, 272 optional screenshot skips (owner and G gate) |
| Firefox/WebKit | 1,708 passed, 544 optional skips, zero unexpected/flaky, 334.1 s |
| Total required browser passes | 2,562 |
| Structure / function | 272/272 and 271/271 |
| G visual evidence | 80 PNG integrity checks passed; 20 populated and 20 initial scenarios |
| Sources | 369 source files, 124 unique literal URLs, 99 OK, 25 warnings, zero confirmed 404/410 |

Owner-local archives `CONTENT9G-Qualification.zip`, `CONTENT9H-Qualification.zip` (comprehensive), `CONTENT9H-Compact.zip` (machine-readable subset) and source terminal output remain outside Git. Compact archive contains exact candidate-specific full fallback receipt and cross-browser JSON. No claim of independent full-resolution inspection of every screenshot. Local H3 cross-browser command reported 5.6 minutes. H4 only changes Markdown documents, preserving the qualified application files and tests; required CI remains mandatory for final release commit.

## Manual acceptance and exceptions

The owner replied “let's do it” after the explicit request to accept desktop/mobile visual quality, Spanish editorial quality, native print/cancellation and provisional retention of all 25 source warnings. Recorded as owner authorization to proceed, not independently verified execution of each manual step. The earlier G prompt returned blank and was not a successful acceptance gate; the subsequent confirmation is the basis for release preparation. If owner finds any issue before release, stop and resolve it. No claim that the warning URLs were individually accessible or their content newly verified.

18 HTTP 403, five HTTP 429 and two HTTP 503 warnings are retained provisionally. Recheck during maintenance and replace genuinely unavailable references with authoritative relevant alternatives. HTTP status alone does not establish source relevance or validity.

| HTTP | Reference | Disposition |
|---|---|---|
| 403 | <https://www.analog.com/en/resources/analog-dialogue/articles/ac-and-dc-data-acquisition-signal-chains-made-easy.html> | Provisional retention; manual recheck |
| 403 | <https://www.analog.com/en/resources/technical-articles/types-of-adcs-and-dacs.html> | Provisional retention; manual recheck |
| 403 | <https://www.digikey.com/en/resources/datasheets/vishay-bc-components/k-series-datasheet> | Provisional retention; manual recheck |
| 403 | <https://www.interstatebatteries.com/support/glossary> | Provisional retention; manual recheck |
| 403 | <https://www.omc-stepperonline.com/support?journal_blog_post_id=40> | Provisional retention; manual recheck |
| 503 | <https://fueleconomy.gov/feg/label/learn-more-electric-label.shtml> | Provisional retention; manual recheck |
| 429 | <https://www.rfc-editor.org/rfc/rfc4632> | Provisional retention; manual recheck |
| 429 | <https://www.rfc-editor.org/rfc/rfc5952> | Provisional retention; manual recheck |
| 403 | <https://www.tek.com/en/documents/application-note/how-oscilloscope-probes-affect-your-measurement> | Provisional retention; manual recheck |
| 403 | <https://pcisig.com/how-does-pcie-30-8gts-double-pcie-20-5gts-bit-rate> | Provisional retention; manual recheck |
| 403 | <https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-smd-resistor-code> | Provisional retention; manual recheck |
| 403 | <https://www.analog.com/en/resources/analog-dialogue/articles/how-to-select-and-design-the-best-rtd-temperature-sensing-system.html> | Provisional retention; manual recheck |
| 403 | <https://www.osha.gov/etools/powered-industrial-trucks/types-fundamentals/power-sources> | Provisional retention; manual recheck |
| 403 | <https://www.analog.com/en/resources/glossary/aliasing.html> | Provisional retention; manual recheck |
| 429 | <https://www.rfc-editor.org/rfc/rfc8259> | Provisional retention; manual recheck |
| 503 | <https://www.fueleconomy.gov/feg/findacar.shtml> | Provisional retention; manual recheck |
| 429 | <https://www.rfc-editor.org/rfc/rfc4291> | Provisional retention; manual recheck |
| 403 | <https://www.thomsonlinear.com/en/support/tips/what-is-the-difference-between-pitch-and-lead-when-referring-to-a-screw> | Provisional retention; manual recheck |
| 403 | <https://www.analog.com/en/resources/app-notes/an-1024.html> | Provisional retention; manual recheck |
| 403 | <https://pcisig.com/what-bit-rates-does-pcie-50-specification-support-and-how-does-it-compare-prior-pcie-generations> | Provisional retention; manual recheck |
| 403 | <https://www.analog.com/en/resources/app-notes/AN-0970.html> | Provisional retention; manual recheck |
| 403 | <https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-resistor-color-code> | Provisional retention; manual recheck |
| 403 | <https://www.kingston.com/unitedkingdom/en/blog/servers-and-data-centers/understanding-ssd-endurance-tbw-dwpd> | Provisional retention; manual recheck |
| 429 | <https://www.rfc-editor.org/rfc/rfc4180> | Provisional retention; manual recheck |
| 403 | <https://www.analog.com/en/resources/glossary/voltage-divider.html> | Provisional retention; manual recheck |

## H5/H6 release gates

1. Install and commit H4 documentation-only closeout on exact qualified parent; verify only the intended Markdown paths changed. Retain previous production commit as rollback reference.
2. Push one `content/content-9` branch, open one PR to main. Required GitHub CI must pass on the final candidate; review any changes before merge. No bypass or unreviewed scope additions. Merge only after owner approval.
3. Synchronize local main with origin/main, confirm clean status and exact Vercel Ready deployment for merged commit. Perform live interactive smoke (representative products across all batches, Spanish pairs/navigation, mobile, analytics consent and print where applicable). Do not infer runtime readiness from metadata alone.
4. Run `npm run release:batch -- --base 18626abb22e44f9e4d6a88cbb4ac723834c5c939 --plan` on synchronized main. Review expected 120 new / three revised existing guide URLs and shared impact. Check actual output; investigate discrepancies before continuing. Run the same command without `--plan` for read-only production verification, confirming sitemap inventory, robots, directory membership, HTTP, canonical, metadata, locale and tool anchors.
5. Only after successful verification and explicit owner authorization, run the same command with `--submit --ack-shared` (shared locale/table changes reviewed; add any genuinely material extra slugs if required). IndexNow batches at most 100 URLs, preserves partial receipts, and does not guarantee indexing. No automatic retry after failure. Preserve production receipt and actual merge SHA, deployment and smoke evidence. H6 is not complete until these are recorded.

## After publication

Prioritize distribution and acquisition, eligible analytics cohorts and maintenance over another broad development/infrastructure effort. Preserve 40/20/30/10 acquisition/analytics/development/maintenance planning allocation and January 10, 2027 strategic review. DISTRIBUTION-1 external contributions remain owner-approved; FLAGSHIP-1 and FOUNDATIONS-2 follow evidence. No traffic, indexing, provider ingestion or monetization success claimed from QA.
