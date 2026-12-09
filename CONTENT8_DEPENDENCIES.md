# CONTENT-8 dependency and bundle review

Date: December 9, 2026. **No runtime or development dependency was added. `package-lock.json` is byte-for-byte unchanged.** Existing dependency versions and scripts outside the additive CONTENT-8 commands remain in place. No vulnerability-free conclusion is made: npm registry access and the advisory endpoint were unavailable in this environment.

| Candidate | License / technical merit | Decision for this candidate | Tradeoff / remaining review |
|---|---|---|---|
| Papa Parse | MIT. Mature CSV dialect parser; documented chunk/step callbacks and worker support. An appropriate choice for broad import/repair workflows. | Evaluated, not adopted. The bounded read-only four-delimiter subset uses a first-party incremental scanner under the shared worker protocol. | This avoids an additional shipped dependency, but creates first-party parser maintenance responsibility. Python csv oracle fixtures, malformed cases and seeded chunk/quote invariants are mandatory; a mature parser should be reconsidered for broader dialect/schema/repair requirements. |
| exifr | MIT. Its official project documents dependency-free modular builds and substantially broader EXIF/XMP/container support than the narrow scanner here. | Evaluated, not adopted in the bounded MVP. | Narrow JPEG/PNG/WebP/classic TIFF support is explicitly disclosed. Comprehensive metadata inventory is deferred; no equivalence to exifr or ExifTool is claimed. Adoption is favored before expanding formats or metadata removal. |
| fast-check | MIT. Strong property generation and shrinking; development-only use need not add runtime browser bytes. | Evaluated, not adopted. Deterministic seeded property loops run without adding a dev dependency. | 3,000 seeded iterations are not a substitute for shrinking or broad generator coverage. No claim that fast-check would increase production bundle size. Reconsider for deeper parsers and larger failure-minimization needs. |

## Primary materials reviewed

- Papa Parse documentation: https://www.papaparse.com/docs ; source: https://github.com/mholt/PapaParse
- exifr official source and build descriptions: https://github.com/MikeKovarik/exifr
- fast-check official source: https://github.com/dubzzz/fast-check
- Next.js Turbopack documentation: https://nextjs.org/docs/app/api-reference/turbopack
- Next.js inline worker construction discussion: https://github.com/vercel/next.js/issues/61787
- Historical production-worker regression and fix discussion: https://github.com/vercel/next.js/issues/94015
- Browser worker guidance: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers

Public package/source snapshots inspected included Papa Parse 5.5.3, exifr 7.1.3 and a fast-check 4.11.0 source manifest. These observations are **not a verified latest-version inventory**, an installed package audit, or a maintenance SLA. A source manifest alone does not prove release freshness, advisory status, published artifact integrity or support for the exact locked build. Because none were added, there are no new third-party transitive packages or bundled third-party license notices to attribute. Existing package licenses are unchanged; this is not a new full-repository legal audit.

## Security review scope

The first-party scanner keeps parsed content inert, uses bounds checks for binary offsets, limits retained diagnostics/previews, disables automatic content repair, never interprets subtitle/CSV content as HTML and does not follow metadata URLs. The inventory importer whitelists known fields into a validated versioned object. CSV reports neutralize formula-leading cells. This reduces particular input risks; it is not proof of comprehensive parser security.

`npm audit --omit=dev --audit-level=high` was attempted and failed to reach the registry (EAI_AGAIN). The installer runs a fresh **full** `npm audit --audit-level=high` after `npm ci`, without `audit fix` or dependency updates. A high/critical finding or inaccessible audit service stops its default pipeline for review; it does not silently replace locked packages.

## Bundle impact

There is **zero added package dependency payload**, but the new first-party engines and interfaces still have nonzero bundle cost. Heavy file engines are worker-side dynamic imports; shared UI, messages and pure planner functions remain ordinary client code. Whether the installed bundler extracts shared constants and separates every engine as expected requires the real production build.

No actual Next.js production bundle could be built here because dependencies were unavailable. Do not substitute standalone TypeScript transpilation, source gzip totals or a package README's advertised size for production chunk measurements.

The PowerShell runner builds the exact baseline before applying the patch and records the byte and gzip sizes of all `.next/static` JavaScript/TypeScript/CSS assets. It measures the candidate after `qa:quick` and writes `qa-reports/content8-install/bundle-comparison.json` plus before/after inventories. This is an aggregate build comparison, not a per-route initial-transfer attribution: hashed chunk churn, shared code and lazy worker chunks require inspection. No arbitrary bundle threshold was invented. `-QaOnly` uses an existing baseline inventory when available and otherwise records the baseline comparison as unavailable. Review the inventory alongside the browser request/trace artifacts before approval.


## Local closeout

No new dependency was introduced by the Firefox or fixture corrections. Local build and browser gates passed; actual advisory output and aggregate bundle comparison have not been supplied for review. Do not infer a clean advisory result or measured bundle delta from the successful QA gate.

## Local release dependency and bundle verification — 2026-12-09

- npm audit --audit-level=high: 0 vulnerabilities reported.
- Aggregate uncompressed assets: 2,586,224 to 2,826,535 bytes (+9.29%).
- Aggregate gzip assets: 843,443 to 935,859 bytes (+10.96%).
- Additional gzip assets: 92,416 bytes.
- Aggregate increase accepted for CONTENT-8 scope.
- These measurements are not per-route first-load measurements.
- Per-route bundle optimization remains a future improvement.
