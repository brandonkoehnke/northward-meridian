# CONTENT-9B - Computing and data utilities

Status: implementation complete; owner-side qualification pending. This is a local checkpoint, not release authorization.

Baseline: `18626abb22e44f9e4d6a88cbb4ac723834c5c939`, tree `95faa72e48738b537705bd8ce945b4ad7e4da5a3`, branch `content/content-9`.

## Products

| ID | Slug | Scope |
|---|---|---|
| C9-001 | raid-zfs-usable-capacity-calculator | Equal-size disk groups, mirrors, RAIDZ parity, spare and reserve allowances; nominal capacity, not a filesystem guarantee. |
| C9-002 | backup-retention-storage-planner | Daily forward-incremental chains, retained whole chains, peak and ending storage. |
| C9-003 | backup-restore-time-cost-calculator | Local/cloud throughput, daily transfer windows, staging and user-entered fees/sensitivity. |
| C9-004 | ssd-endurance-tbw-dwpd-calculator | Rated write budget and workload comparisons, not a drive-life prediction. |
| C9-005 | router-vs-internet-plan-upgrade | Wired baseline, Wi-Fi result, demand and upgrade quote comparison. |
| C9-006 | display-bandwidth-monitor-scaling-calculator | Two-display physical scaling and active-pixel payload with explicit overhead; no compatibility certification. |
| C9-007 | text-json-csv-byte-size-inspector | Browser-local UTF-8 byte counting, line endings, logical CSV records and JSON whitespace overhead. |
| C9-008 | internet-data-cap-planner | Activity usage and decimal-safe billing-increment count, with user-supplied charges. |
| C9-009 | api-pagination-call-time-calculator | Known record count, page size, bounded concurrency/pacing and transfer budget. |
| C9-010 | ipv4-subnet-vlsm-planner | Exact IPv4 bounds, /31 and /32 conventions, largest-first LAN allocation. |
| C9-011 | ipv6-prefix-subnet-planner | Exact BigInt prefix, range, child index and subnet count. |
| C9-012 | local-llm-vram-context-calculator | Manual weight, KV cache, context and runtime reserve estimates; no model database. |
| C9-013 | embedding-vector-storage-calculator | Two dimension/precision configurations, metadata, index allowance and replicas. |
| C9-014 | inference-throughput-capacity-calculator | Measured per-worker token throughput and workload capacity; not a scheduler benchmark. |
| C9-015 | dns-ttl-cache-expiry-calculator | Current cache and conservative staged TTL timeline; no propagation guarantee. |
| C9-016 | pcie-lane-bandwidth-calculator | PCIe generations 1-5, negotiated lanes, encoding and payload allowance; excludes FLIT generations. |
| C9-017 | wifi-link-rate-transfer-time-calculator | Estimated payload and source/destination/other link bottlenecks. |
| C9-018 | video-recording-storage-bitrate-calculator | Average video/audio bitrate, recording duty and retention capacity. |
| C9-019 | audio-pcm-storage-calculator | Whole frames, stored versus valid bits, file count and overhead. |
| C9-020 | cloud-storage-cost-per-tb-year | Two user-entered quotes, provisioned versus occupied capacity and fees. |

## Integration and privacy

All 20 tools use isolated route-local models and existing Tool UX components. No new runtime dependencies, framework, analytics event, user account, remote processing, model database, or shared calculation engine. Inputs are browser-local; text inspection does not upload input or include raw text in copied summaries. Source links, formulas, worked examples, input limits and scope caveats are included. Existing guide identities/order and historical task/workflow contracts are retained, with additive registrations for the new products. Maintenance review records are not marked as completed.

Expected portfolio: 172 guides / 171 tools (162 / 161 English; 10 / 10 Spanish). No production publishing at this checkpoint.

## Development verification

- 116 new unit test groups pass (including independent worked expectations, invalid inputs and boundaries).
- All 20 pure models pass strict TypeScript and unused-symbol checks.
- Registry, tool anchors, DEV-2 policy, GROWTH-2, FOUNDATIONS model and source-audit, TOOL-UX, locale, GSC and available CONTENT-8 suites checked locally.
- 24 new browser cases registered in source (20 functional guide cases and four additional integration cases). Actual collection/execution is owner-side.
- Local recovery reproduces the owner tree manifest, but two unchanged Playwright files were unavailable byte-for-byte in the development workspace. Neither is modified by this patch. Installer must verify the complete owner baseline and resulting candidate before qualification.
- Aggregate test-guides is unavailable locally because @noble/hashes is not installed. Installed Next documentation, full lint, app build, React type checking, native PowerShell and Playwright are not available here. Source availability and editorial support are checked at owner qualification; availability alone is not source support.

## Owner acceptance

Run the package installer and qualifier on the exact branch/baseline. Use the existing DEV-2 affected gate, which retains quick checks, full unit regression, actual test collection, selected Chromium, Firefox and WebKit checks, and desktop/mobile visual evidence. Never bypass a full fallback or missing-test protection. Review source warnings, full and populated visuals, and native print/cancellation. Preserve the exact qualified tree in the evidence receipt. Do not commit until evidence and manual review are accepted. Do not push, merge, deploy or submit indexing requests during intermediate checkpoints.

The full ordinary release gate remains mandatory before the final CONTENT-9 integration PR. No full-release acceptance, search ranking or analytics ingestion is claimed.


## Final local qualification

- Qualified candidate tree: ad6e07d1a53c94adce52bc9f122ffb150a627b4b.
- Published candidate inventory: 172 guides and 171 interactive tools.
- New unit groups: 116 passed.
- Full ordinary release gate: 616 passed, 172 optional screenshots skipped.
- Structural coverage: 172/172.
- Functional coverage: 171/171.
- Full ordinary QA duration: 193.0 seconds.
- Supplemental Chromium: 148 passed in 35.7 seconds.
- Targeted Firefox and WebKit: 120 passed in 29.5 seconds.
- Screenshot scenarios: 20 passed in 20.2 seconds.
- Supplemental qualification elapsed: 102.633 seconds.
- Visual evidence: 80 images.
- Evidence archive: 96 manifest-listed files independently hash verified.
- Source reachability: 19 HTTP successes, seven warnings, zero confirmed broken links.
- Historical CSV search assertion corrected to accommodate growing inventory while preserving positive and negative filtering checks.
- Manual visual, source, editorial and native print acceptance confirmed by owner.
- Qualification evidence retained outside repository.
- Local checkpoint only; production release deferred until CONTENT-9H.
