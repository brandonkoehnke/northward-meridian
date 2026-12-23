# Northward Meridian

## Current release status — December 23, 2026

FOUNDATIONS-2 A–F accepted and committed at `c332a0189e7f414717a86d0c90746219dd719c84` (tree `7106715bd40ac728bab98ebc90786e1f188ff454`). Candidate: 322 guides / 321 tools (300/299 EN, 22/22 ES), expected 336 sitemap URLs. Owner combined E+F QA: 959 browser passes, 322 intentional skips, 322/322 structural and 321/321 functional coverage; F focused 33/33; manual acceptance YES. All 50 additions implemented, 1,106 new model tests. G registers five cohorts with unknown release dates pending verified deployment. Production remains 272/271 until verified. Run final full `npm run qa` before PR per AGENTS, hosted checks, then verify production and record actual UTC release date before collecting baseline or submitting approved URLs. DISTRIBUTION-1 is next; January 10 review unchanged.

Earlier dated status sections below are historical where superseded.

## Current baseline and next work — December 22, 2026

CONTENT-9 released (PR #24, `747e75a101806a3ae9e37935a287e19f0a342074`): 272 guides / 271 tools (250/249 EN, 22/22 ES), 286 sitemap URLs; 123 changed URLs verified and accepted by IndexNow, not proven indexed. GSC-2 merged PR #25 at `01ff550ca66b914d51eb70f9f23628ccd1e6687b`, tree `d3d0c9eb26671ede31e834f3cdbe06cf5e427ed2`; 85 applicable Windows tests, three browser dashboard/print engines, full QA (854 passes, 272 intentional skips), post-merge offline review passed, clean synchronized main. No public runtime change or IndexNow for GSC-2. See `CONTENT9_CHECKPOINT_H.md` and `GSC2_CHECKPOINT_F.md` for evidence. Owner elected bounded FOUNDATIONS-2 development on December 22 and DISTRIBUTION-1 on December 23. A specifies a 50-tool plan; B–D are owner accepted and committed (`83880c0` D); E owner reported focused qualification passed and authorized F (E commit pending at packaging). F candidate completes the 50 additions (322 guides/321 tools, not production). Run one combined ordinary E+F gate using D as the base and focused F cross-engine qualification; final G full release gate remains mandatory. Read `FOUNDATIONS2_CHECKPOINT_F.md`, `FOUNDATIONS2_CHECKPOINT_A.md` and the linked plan contract. Preserve distribution priority, January 10, 2027 review, and 40/20/30/10 planning allocation. All older dated candidate sections are historical snapshots, not active instructions.

### Owner-local search intelligence

Use `npm run gsc:weekly` for ordinary collection; resume the same saved run with `npm run gsc:inspect -- --run ID --limit 200` if pending. `npm run gsc:weekly -- --cohort CONTENT-9 --limit 120` refreshes exactly that release. `npm run gsc:review` regenerates intelligence, lifecycle, findings and dashboard offline for the latest saved performance run; `-- --run ID` selects an explicit run. Open `analytics/gsc/<run>/dashboard.html` locally; filter before printing if a smaller report is desired. Individual `gsc:intelligence`, `gsc:lifecycle`, `gsc:findings`, `gsc:dashboard`, and legacy `gsc:report` commands remain available. Optional ignored `analytics/gsc/findings-thresholds.json` overrides owner-review heuristics. These reports are not live diagnosis or indexing requests. Keep raw snapshots, generated reports and credentials private and outside Git/Vercel. `npm run test:gsc`, `npm run qa:gsc:dashboard` and full `npm run qa` qualify the final candidate. See F for the collection calendar, interpretation, recovery and release gates.

## Historical release baseline — CONTENT-9H (December 21, 2026)

All 120 CONTENT-9 additions are implemented and committed. Application candidate `4daee18` has 272 guides / 271 tools (250/249 EN, 22/22 ES); prior production remains 152/151 until verified release. Integrated three-browser qualification: 2,562 passes, 816 optional screenshot skips, zero unexpected failures reported, full 272/271 coverage. Source verification: 99 OK, 25 provisional warnings, zero confirmed 404/410. See `CONTENT9_CHECKPOINT_H.md` for evidence, acceptance limitations and release procedure. H4 is documentation-only; required CI, PR/merge, production smoke, bulk verification and explicit IndexNow remain pending. Historical status sections below are not current.

## Historical development baseline — DEV-2 (December 18, 2026)

FOUNDATIONS-1 is released: 152 guides / 151 tools (142/141 EN, 10/10 ES). Owner confirmed Wave 3's 166 sitemap URLs, five route/canonical/sitemap checks and five accepted IndexNow submissions. Recovery tree `a821f75481bedc1fed73231f6905e2bb7b3abf87`; final Wave 3 local qualification 571 required passes / 152 optional skips, 1,430 model groups and both matrices. Actual merge SHA and production smoke/real GA ingestion remain distinct. DEV-2 is an unqualified tooling candidate, not a deployment. Read `DEV2_IMPLEMENTATION.md` for the current workflow. Stage changes, `npm run qa:affected -- --plan`, then `npm run qa:affected -- --links` for each local 10–20-guide checkpoint; `npm run qa` once before the integrated production PR (and unchanged CI). Post-merge `npm run release:batch -- --base <prior-production-commit> --plan`, verify correct Vercel deployment and smoke, then `--submit` explicitly. Targeted QA does not replace the full gate. Older status sections are historical.

## Historical development baseline - FOUNDATIONS-1 B1 candidate (December 17, 2026)

TOOL-UX-1 and DEV-1 are merged; production/main recovery point is `7bc5ff0`. Checkpoint A is qualified and committed at `96c4618` on `growth/foundations-1-wave1` (owner full QA 408 required passes / 141 optional skips, 141/141 structural, 140/140 functional). DEV-1 preserves eight local workers and two CI workers. These are historical owner-local results, not a live production guarantee.

B1 adds the Savings Goal and Target-Date Planner and Loan Amortization and Extra-Payment Planner, with shared bounded `lib/finance/` models, direct basic modes, month-specific deposits/payments, inverse calculations, schedules, local exports and fixed public presets. Candidate inventory is 143 guides / 142 tools. See `FOUNDATIONS1_CHECKPOINT_B1.md` for implementation, evidence and pending qualification; this candidate is not yet committed or deployed. No dependency, legacy financial engine, analytics transport or consent changes. Sensitive figures remain in page memory except user-requested copies/prints/downloads.

`npm run test:foundations1` runs the new mathematical/integration and source-audit tests; `npm run qa:foundations1:browsers` runs the focused three-engine suite after a production build. Use the package qualification runner or the commands in `QA_SETUP.md`, then full `npm run qa` last. Expected final gate: 431 required Chromium passes, 143 optional skips, 143/143 structural and 142/142 functional. Actual browser collection/execution and visual/native-print acceptance remain owner-local. Read `FOUNDATIONS1_CHECKPOINT_A.md`, `AGENTS.md` and `TOOL_UX_STANDARD.md` before further work. B2 completes the first publishing wave; no new infrastructure initiative or unsolicited external action.

## Historical TOOL-UX-1 release candidate — December 17, 2026

Owner-local December 17, 2026 qualification: 408 required Chromium passes, 141 optional skips, 141/141 structural and 140/140 functional; separate matrix 513/513 (171 each Chromium, Firefox, WebKit), no flaky/skipped/unexpected results. 38 selected routes; 141 guides and 140 registered tools unchanged. Native EN/ES raise printing owner-confirmed. Controlled real tag 18/18 checks, all eight collector attempts blocked; no ingestion tested. Twelve-route compressed asset comparison accepted (maximum +10.32 KiB, shared +2.37 KiB); repeated synthetic file timings no material regression observed. No new dependencies.

Current development branch `growth/tool-ux-1`, G commit `bd0a831` plus staged H1 fixes and H2 documentation; not merged or deployed. See `TOOLUX1_CHECKPOINT_H2.md` for manual acceptance and release gates, `TOOLUX1_CAPABILITIES.md` for reusable components and `maintenance/toolux1-h1-acceptance.json` for route-specific evidence. `npm run test:toolux` runs the model/contract suite (63 tests in the qualified candidate); `npm run qa` remains the full release gate. For affected features run `npx playwright test --config=playwright.toolux1-h1.config.mjs` before final QA; see `QA_SETUP.md` for scope and future cohort updates. Older candidate sections below are historical, not current status.

New functionality: shared bilingual calculator UI with editable input drafts, labeled examples and methodology, selected comparisons/sensitivity/inverse calculations, privacy-conscious local-file demos/reports, bilingual searchable/filterable tool directory, local favorites and opt-in recent history, fixed public preset links on three guides, user-initiated print summaries. Tool discovery is registry-driven; local library stores only public IDs (not private input state). Read the current `TOOL_UX_STANDARD.md` and `AGENTS.md` before implementing new tools. No new account, upload, arbitrary share state or telemetry event type.

## Historical LOCALE-1 candidate — December 16, 2026

Six new Spanish supporting routes; existing guide URLs remain `/guides/<slug>` and `/es/guides/<slug>`. Locale pairs and fallback destinations are explicit in `lib/locales.ts`; all 141 registry entries and tool engines preserved. English and Spanish privacy controls use the same browser-local preference, each in its own language. `npm run test:locale` is part of `npm run qa`; `npm run verify:production -- --all` also checks localized static pages, directories, document language and reciprocal alternates. See `LOCALE1_IMPLEMENTATION.md` for release qualification and post-deploy targeted IndexNow. Candidate not yet qualified in a production build. Current strategy: LOCALE-1, TOOL-UX-1, FOUNDATIONS-1, CONTENT-9, then DISTRIBUTION-1; see CONTENT_STRATEGY.md.

## Owner-local Google Search Console reporting

GSC-1 is the read-only Windows-local collection and authentication foundation for GSC-2. For current reporting and collection instructions use `GSC2_CHECKPOINT_F.md`; the original commands below remain supported. See `GSC1_CHECKPOINT_C.md` for setup, qualification, inspection cache semantics and OAuth recovery; `GSC1_CHECKPOINT_A.md` and `GSC1_CHECKPOINT_B.md` retain historical implementation evidence. Run `npm run gsc:weekly` for the normal weekly report; `npm run gsc:weekly -- --full` forces a full scan, `npm run gsc:inspect` resumes, and `npm run gsc:report` regenerates offline. Data stays under ignored `analytics/gsc/`; OAuth credentials and DPAPI tokens remain outside Git and Vercel. No indexing submissions or scheduled tasks.

## Historical GROWTH-2 finalization candidate — December 11, 2026

The production baseline is CONTENT-8 merge `41a194c`, with 141 guides / 140 tools. This candidate adds no public routes or runtime dependencies. For current install/QA and strategy, read `GROWTH2_FINALIZATION.md`, `GROWTH2_INSTALLATION.md`, `GROWTH2_IMPLEMENTATION.md`, `GROWTH2_VALIDATION.md`, `GROWTH2_MEASUREMENT.md` and `DISTRIBUTION1_PILOT.md` before older instructions. GROWTH-2 adds six homepage shortcuts, optional task filters, Spanish anchor navigation, exact directory membership checks and risk-based maintenance reporting (`npm run maintenance:report`). All existing guide dates and engine behavior are preserved. **The analytics activation instructions here supersede the earlier GROWTH-1 GA tag setup:** production collection is off unless affirmative versioned browser-local analytics consent is present, the canonical origin and safe route match, and both the existing measurement ID and `NEXT_PUBLIC_NM_ANALYTICS_READY=1` are set at build time after owner GA stream and actual-tag privacy clearance. Advertising consent stays denied. Decline/withdrawal do not restrict any tool. The owner-qualified core 312-test gate is historical; final amended candidate requires 314 required Chromium tests and 50 targeted Firefox/WebKit invocations. Keep local analytics off; the QA mock is not proof of real collection. See runbook before deploying. Candidate requires full local QA, focused cross-browser and visual review, then owner-approved CI/deployment. Do not claim new release or performance results before verification.

Northward Meridian is a decision-guide website designed to help people
make practical real-world decisions using research, evidence, math, and
useful decision tools.

The site is not organized around a single subject such as homeownership,
automotive, technology, travel, or personal finance.

The unifying niche is the type of question:

-   Is X worth it?
-   Should I do X or Y?
-   Does X actually save money?
-   Should I repair or replace X?
-   Should I pay for X?
-   When does X make financial sense?
-   Does X actually improve Y?

A Northward Meridian guide should address a concrete decision with
meaningful tradeoffs and provide a useful framework for making that
decision.

------------------------------------------------------------------------

## Tech Stack

Northward Meridian currently uses:

-   Next.js 16
-   React
-   TypeScript
-   Tailwind CSS
-   Vercel
-   Cloudflare (DNS only; Vercel serves site)
-   Google Analytics / GA4
-   Google Search Console
-   Bing Webmaster Tools
-   IndexNow

------------------------------------------------------------------------

## Project Structure

Important project locations:

``` text
app/
├── components/
│   └── article/
│       ├── GuideLayout.tsx
│       ├── GuidedEntry.tsx
│       ├── GuideSection.tsx
│       ├── GuidePrimitives.tsx
│       ├── DecisionChecklist.tsx
│       ├── QuestionsToAsk.tsx
│       ├── KeyTakeaways.tsx
│       ├── Sources.tsx
│       ├── RelatedDecisions.tsx
│       └── WhyThisMatters.tsx
│
├── guides/
│   ├── [guide-slug]/
│   │   ├── page.tsx
│   │   └── [guide-specific components when appropriate]
│   └── ...
│
└── sitemap.ts

lib/
└── guides.ts

scripts/
├── validate-guides.mjs
├── check-guide-links.mjs
└── submit-indexnow.mjs
```

### Shared article components

Components intended for use across many guides belong in:

``` text
app/components/article/
```

Examples include:

-   `GuideLayout`
-   `GuidedEntry`
-   `GuideSection`
-   `DecisionChecklist`
-   `QuestionsToAsk`
-   `KeyTakeaways`
-   `Sources`
-   `RelatedDecisions`

### Guide-specific components

New components that exist only for one guide should generally be
colocated with that guide.

Example:

``` text
app/guides/is-a-water-softener-worth-it/
├── page.tsx
└── WaterSoftenerPaybackCheck.tsx
```

The page can then import the component locally:

``` tsx
import WaterSoftenerPaybackCheck from "./WaterSoftenerPaybackCheck";
```

All current guide-specific calculators and decision checks are colocated
with their owning guide.

The convention is:

> Shared across guides → `app/components/article/`\
> Specific to one guide → colocate with that guide

------------------------------------------------------------------------

## Guide Registry

The canonical guide metadata registry is:

``` text
lib/guides.ts
```

Guide-level metadata belongs there rather than being duplicated inside
individual `page.tsx` files.

Current guide metadata includes fields such as:

-   `slug`
-   `title`
-   `description`
-   `category`
-   `href`
-   `tags`
-   `published`
-   `clusters`
-   `updated`
-   `lastModified`
-   `readingTime`
-   `recommendedFor`
-   `bottomLine`
-   `locale`
-   optional `tool` (`type`, `name`, `anchor`, optional `description`)

Guide pages retrieve their metadata from the registry.

Typical pattern:

``` tsx
const guide = (() => {
    const found = getGuideBySlug(
        "guide-slug",
    );

    if (!found) {
        throw new Error(
            "Guide not found: guide-slug",
        );
    }

    return found;
})();
```

Do not reintroduce separate guide metadata objects inside individual
guide pages.

------------------------------------------------------------------------

## What Stays Inside Each Guide

Content specific to an individual decision belongs in that guide's
`page.tsx`.

Examples include:

-   section definitions
-   Guided Entry scenarios
-   article copy
-   decision scenarios
-   checklist items
-   questions to ask
-   sources
-   structured data
-   guide-specific explanations

The registry contains shared metadata, not the entire article.

------------------------------------------------------------------------

## Standard Guide Architecture

Recent guides generally follow this progression:

``` text
GuideLayout
↓
GuidedEntry
↓
guide-specific calculator or decision check
↓
WhyThisMatters
↓
research-backed GuideSections
↓
real-world scenarios
↓
DecisionChecklist
↓
QuestionsToAsk
↓
KeyTakeaways
↓
Sources
↓
RelatedDecisions
```

This is a useful default, not a rigid template.

The structure should serve the decision.

Use a Calculator when quantitative modeling is appropriate, a Decision Check for conditional assessment, or a Utility for a practical user task. Register interactive tools in `lib/guides.ts`; the Tools directory is registry-driven. A static guide or checklist is valid when interaction would add no value; omit its tool metadata.

A guide should not include an article section merely because another
guide includes one.

------------------------------------------------------------------------

## Calculators and Decision Tools

Interactive tools are an important part of Northward Meridian's
differentiation.

A calculator should expose variables that materially affect the
decision.

Useful calculator patterns include:

``` text
Inputs
↓
Result metrics
↓
Interpretation
↓
Break-even / decision threshold when appropriate
↓
Important caveats
```

Calculators should not imply more precision than the underlying evidence
supports.

When a variable cannot be estimated responsibly, either:

1.  allow the reader to enter their own assumption,
2.  present it separately as a qualitative factor, or
3.  leave it out of the model.

Do not invent precise assumptions simply to make a calculator more
complete.

------------------------------------------------------------------------

## Sources

Prefer authoritative primary sources whenever practical.

Examples include:

-   government agencies
-   regulators
-   universities and extension programs
-   manufacturers for product specifications
-   technical standards organizations
-   academic research
-   official program documentation

Secondary sources can be useful for:

-   identifying questions consumers are asking
-   understanding the existing search landscape
-   finding potential research directions
-   providing context

Core factual claims should use stronger sources when those sources are
available.

------------------------------------------------------------------------

## Related Decisions

Related-guide relationships are controlled by:

``` text
clusters
```

in:

``` text
lib/guides.ts
```

A guide can belong to one or more clusters.

`getRelatedGuides()` automatically returns other published guides that
share at least one cluster with the current guide and excludes the
current guide itself. Reciprocal relationships therefore do not need to
be maintained manually.

Example:

``` ts
clusters: ["home-selling"],
```

Every published guide in the `home-selling` cluster can automatically
surface the other published guides in that cluster.

Use:

``` ts
clusters: [],
```

when a guide does not currently have a meaningful cluster relationship.

Only create clusters that represent genuine editorial relationships. Do
not create a generic `misc` cluster merely to populate Related
Decisions, and do not group guides together simply because they share a
broad category.

A guide may belong to multiple clusters when there is a genuine overlap.

Current cluster names include:

-   `purchase-financing`
-   `home-selling`
-   `automotive-efficiency`
-   `home-energy`
-   `data-storage-backup`

When no meaningful related guide exists, the site can direct the reader
to the broader guide library.

------------------------------------------------------------------------

## Sitemap

The sitemap is generated by:

``` text
app/sitemap.ts
```

Published guide entries are derived automatically from:

``` text
lib/guides.ts
```

Do not manually duplicate individual guide URLs in `app/sitemap.ts`.

When adding or materially updating a guide, maintain its `lastModified`
value in the guide registry. Published guides are then included
automatically in the sitemap.

------------------------------------------------------------------------

## Guide Validation

Northward Meridian includes:

``` text
scripts/validate-guides.mjs
```

The validator checks important registry and routing relationships,
including:

-   registered guide count
-   duplicate slugs
-   duplicate hrefs
-   href/slug consistency
-   whether every guide has a valid `clusters` array
-   duplicate cluster assignments within a guide
-   whether legacy `relatedSlugs` references are absent
-   whether registered guides have corresponding route folders
-   whether guide route folders are represented in the registry

The validator intentionally uses plain JavaScript / ESM and does not
require additional TypeScript execution dependencies.

------------------------------------------------------------------------

## Required Checks

The mandatory release command is:

```powershell
npm run qa
```

It runs registry and source-anchor validation, unit tests, lint, production build and Chromium browser tests, and enforces complete passing structural and functional tool coverage plus site-wide checks. See `QA_SETUP.md` for setup, report locations, screenshot commands and limitations. Partial checks cannot replace full QA.

For new or substantively revised guides, also run `npm run check-guide-links -- --guide <slug>` and verify factual support. Review independently expected tool scenarios, relevant edge cases and desktop/mobile visuals. A passing automated suite is not editorial or visual approval.

------------------------------------------------------------------------

## New Guide Workflow

1. Synchronize `main`; research candidate decisions, search intent, competing resources, overlap, source quality and available search data.
2. Select the strongest opportunity and create a development branch.
3. Build the guide and optional tool; register metadata, meaningful clusters, locale and substantive `lastModified` in `lib/guides.ts`. Preserve existing entries and dates.
4. Add independently expected functional browser tests for interactive tools, appropriate unit cases and a verified populated screenshot hook. Structural coverage is generated from the registry.
5. Run the targeted source-link audit and verify claims, assumptions, wording and decision branches.
6. Generate and inspect targeted desktop/mobile page and populated tool screenshots as applicable; check accessibility and copy behavior where relevant.
7. Run full `npm run qa` after targeted runs. Inspect coverage and HTML reports.
8. Review and stage only intended changes; commit, push the branch and open a PR to `main`. Wait for required `qa` CI and human review before merging. Do not bypass branch protection.
9. Synchronize local `main`, remove the completed branch, and verify Vercel production page, tool, canonical URL and live sitemap.
10. Submit only new or materially revised canonical URLs to IndexNow after deployment; monitor GSC, Bing and GA4.

Do not sacrifice research or QA merely to increase guide count. Documentation-only and QA-only PRs still require the CI gate, but do not require guide-specific visual review or IndexNow notification.

------------------------------------------------------------------------

## Deployment

The production site is:

``` text
https://www.northwardmeridian.com
```

The application is deployed through Vercel.

Code is maintained in Git, and pushing the production branch triggers
the deployment workflow.

Cloudflare is also part of the site's infrastructure.

After deployment, verify the live page rather than assuming a successful
Git push means the production page is correct.

------------------------------------------------------------------------

## Search and Analytics

Northward Meridian currently uses:

-   Google Search Console
-   Google Analytics / GA4
-   Bing Webmaster Tools
-   IndexNow

Search Console data should increasingly inform guide selection as the
site accumulates impressions and query data.

The long-term feedback loop is:

``` text
publish
→ index
→ collect query data
→ identify signals
→ improve winners
→ build adjacent guides
→ strengthen internal links
→ repeat
```

See `CONTENT_STRATEGY.md` for the broader explore-vs.-exploit strategy
and long-term sector and multilingual plans.

------------------------------------------------------------------------

## Editorial Documentation

The main project documents serve different purposes:

### `README.md`

How the project is structured and operated.

### `STYLE_GUIDE.md`

How Northward Meridian guides should be written and presented.

### `CONTENT_STRATEGY.md`

How topics, sectors, clusters, and future expansion should be selected.

### Meridian framework documentation

The underlying decision methodology used to turn a real-world question
into a useful evidence-backed decision guide.

These documents should complement one another rather than duplicate the
same instructions.

------------------------------------------------------------------------



---

## Implementation conventions

For the dated inventory and next task, see `HANDOFF.md`. The current registry and validator output are authoritative.

### Language-aware guide routing

- English guide pages: `app/guides/<slug>/page.tsx`, with href `/guides/<slug>`.
- Spanish guide pages: `app/es/guides/<slug>/page.tsx`, with href `/es/guides/<slug>`.
- Spanish index/home: `/es`; the three existing Spanish guides form an auto-buying/financing family.
- `scripts/validate-guides.mjs` was updated to accept and check locale-aware hrefs and route directories. It verifies registry-to-route consistency separately for English and Spanish. Do not revert to an English-only expected-href rule.
- Related Decisions use meaningful shared `clusters`; locale boundaries must be respected in displayed recommendations. Verify actual locale filtering in the current code before changing it.
- Spanish source links should preferably be accessible and useful to Spanish-language readers; an English-language primary source is acceptable when necessary, but do not silently imply it is Spanish.

### Newer guide and tool conventions

Recent additions include Career decision guides on job-change raises, freelance hourly rates, fixed vs. unlimited PTO, remote-work value, and certification ROI; Automotive Maintenance includes DIY oil-change savings. Confirm exact cluster IDs from the current registry rather than inferring them from editorial categories.

- Use top-aligned grid fields (`items-start` and field wrappers without `justify-end`) when some inputs have notes; check multiline-label alignment visually.
- Do not put ref-reading functions in a field descriptor array mapped during render: React `react-hooks/refs` may reject the pattern. Use event-only handlers and lint-compatible analytics tracking. For the certification tool, `useState` replaced `useRef` for one-time-start tracking.
- For dependent numeric limits (such as employer reimbursement <= initial expenses), allow uninterrupted typing; normalize on `onBlur`, while calculations use a safe effective capped value. Test retyping, blank values, negative/zero values, and changing parent values.
- Separate cash savings from optional valuation of time. Label conditional payback and probability-weighted scenarios explicitly; do not treat them as forecasts.
- Verify calculator output *and wording* against independently calculated scenarios, including adverse cases. Lint/build do not replace visual and functional QA.

### Source-link checking

```powershell
npm run check-guide-links -- --guide <slug>
# Periodic site-wide audit:
npm run check-guide-links
```

The script scans literal external URLs in guide source files, including guide-specific client components. It follows redirects; investigate 404/410 and manually review 403, rate limits and timeouts. A 200 response does not prove factual support, and dynamically constructed URLs may escape detection. Verify the actual destination and cited claim. Search the repository for duplicate old URLs when repairing a source.

### IndexNow — operational, manual

Cloudflare currently provides **DNS only** for both apex and `www` CNAMEs; Vercel serves the site. Do not enable Cloudflare proxying merely for IndexNow.

- `public/64fdde9787544aa88891e8d479a801ad.txt` contains the matching key and is hosted at the canonical `www` domain.
- `scripts/submit-indexnow.mjs` and npm script `indexnow` support `--url`, `--all`, and `--dry-run`.
- On Windows, Node v24.19.0 needed `NODE_USE_SYSTEM_CA=1` to trust the certificate chain when fetching the deployed key/sitemap. This was set as a **User** environment variable; restart terminal/VS Code if it is not inherited. Never use `NODE_TLS_REJECT_UNAUTHORIZED=0`.
- On October 28, 2026, `npm run indexnow -- --all` retrieved the live sitemap and the IndexNow API returned **HTTP 200 for 48 URLs**, including 43 guides and five non-guide pages. A single-guide submission previously returned HTTP 202.
- HTTP 200/202 confirms acceptance of a notification, **not crawling, indexing, ranking, or clicks**. Verify those independently in Bing Webmaster Tools.
- The script is **manual**, not automatically triggered by Vercel. After a successful production deployment, notify only new or materially changed URLs:

```bash
npm run indexnow -- --url /guides/your-new-guide --dry-run
npm run indexnow -- --url /guides/your-new-guide
```

For a Spanish page, use `/es/guides/<slug>`. Avoid routine `--all` resubmission after every deployment. Keep the sitemap as the primary complete URL inventory.

For the complete current release sequence, use **New Guide Workflow** above. The historical October 28 submission is not a current indexing or traffic measurement.

## Current Development Principle

Northward Meridian should prioritize publishing high-quality decision
guides over unnecessary architectural work.

Refactor when there is a concrete benefit to:

-   maintainability
-   reliability
-   consistency
-   performance
-   search visibility
-   reader experience

Do not refactor working systems solely because a different structure
would be marginally cleaner.

The project should become more systematic as it scales without allowing
architecture work to replace the core objective:

> Build genuinely useful decision resources, measure what earns search
> visibility, and expand intelligently from the evidence.


## Automated QA and protected main

QA-1 through QA-4 are merged. `QA_SETUP.md` is the operational reference for Node/Playwright setup, mandatory full QA, targeted screenshot commands, coverage reporting and known limitations. `HANDOFF.md` records the dated verified baseline and current next task. `main` requires a pull request and passing GitHub Actions `qa` check, with up-to-date branches and no administrator bypass; independent approval is not required for solo development. Do not bypass protection.

Retrospective QA is complete; maintain tests as guides are added and address concrete defects or risks. Do not initiate another general infrastructure overhaul. Preserve all existing guide metadata and substantive revision dates.

## Growth measurement and production checks (GROWTH-1)

After Vercel deploy, from synchronized `main`, run `npm run verify:production`. This verifies the published sitemap inventory and guide revision dates, robots sitemap reference, canonical/description metadata, English/Spanish directory counts and a sample of eight guide routes/registered tool anchors. Use `npm run verify:production -- --all` for every published guide. These read-only HTTP checks detect stale or incomplete deploys; they do not request indexing or verify Google indexing. Node 24 is required. Inspect About/Privacy and the tools manually; the HTML checks are limited and not a browser interaction test. Do not run this as PR CI against a deployment that has not yet merged.

The root client observer uses the current registered guide and tool anchor. No custom event on initial render. `tool_start` is the first trusted supported tool interaction per guide visit (130 routes). `tool_result` is at most once per visit after interaction when an explicitly instrumented rendered result is ready (46 routes initially, including six revised guides and the 40 routes in CONTENT-6/7). It may be a default/example result, not necessarily a user-entered successful calculation. `tool_reset` is emitted after an active reset on 40 newer routes. `tool_export` is emitted only after successful clipboard write in the two pilot guides. `related_tool_click` counts same-origin links from registered guides to other registered tools, not just the related-links section. Guided entry events retain only public guide identity. Legacy tool-specific start/result-change events and their data payloads are retired. Use static `data-nm-result-scope` and `data-nm-result="ready"` markers on actual rendered valid result states, not on error states. Use `trackToolAction` with a fixed action and registered anchor only after successful export or an actual reset.

In GA4 Admin, register event-scoped custom dimensions `guide_slug`, `guide_language`, `tool_type`, `related_guide_slug`, `related_guide_language` (these are custom event parameters, not automatically reported dimensions). Do not mark every event as a key event. Check Realtime/DebugView with a non-sensitive sample. Tool result/start comparisons are valid only for instrumented routes, and event counts are not unique visitors or proof of success. Record the go-live date; earlier event names and counts are not comparable.

The production GA tag is restricted to the canonical origin and a valid measurement ID, with ad personalization and Google signals disabled in tag configuration. Local/preview loads are excluded; no analytics secrets are needed. GA4's own automatic enhanced measurement is separate from our custom schema: in the Web data stream review/disable form interactions, file downloads, site search and outbound click events where they could expose private inputs, file names or query strings. Review URL redaction, consent/opt-out controls, retention, and applicable privacy requirements before enabling or expanding collection. No files, inputs, calculations, selected answers, clipboard contents, raw links or paths are included in NM custom event payloads. This is not a claim of anonymity or that all third-party collection is prevented. GA4 configuration has not been changed by this patch. See Privacy and the project QA notes.


## Historical CONTENT-8 local utility candidate

The integrated #132-141 candidate adds shared browser-local processing and ten tool-first guides, for 141 registry guides / 140 tools. See `CONTENT8_IMPLEMENTATION.md` (scope/limits), `CONTENT8_DEPENDENCIES.md` (dependency/bundle review), `CONTENT8_VALIDATION.md` (local results and outstanding evidence) and `CONTENT8_INSTALLATION.md` (guarded installation and QA). Owner-local full Chromium QA (295 passes), targeted Firefox/WebKit (34 passes) and overall visual review passed. Production release remains pending. The full Chromium release gate is preserved; targeted Firefox/WebKit tests supplement it. No commit, push, merge or deployment is performed by the installer.

### FOUNDATIONS-1 Wave 1 candidate (B2)

Debt Payoff Strategy and Effective Compensation join the B1 savings and loan planners in the development branch: 145 guides / 144 tools expected. Basic calculators remain directly discoverable; advanced comparisons, transparent assumptions, local exports and fixed public examples are available without an account. See FOUNDATIONS1_CHECKPOINT_B2.md and QA_SETUP.md for the guarded installation, model conventions and wave qualification. This candidate is not a production release until the owner completes qualification and hosted release checks.

## FOUNDATIONS-1 Wave 1 qualification summary

The locally qualified Wave 1 candidate contains:

- 145 guides.
- 144 interactive tools.
- 457 passing required Chromium tests.
- 135 passing FOUNDATIONS cross-browser executions.
- 513 passing legacy cross-browser executions.
- Complete structural and functional release coverage.

The Wave 1 financial toolkit includes savings, loan amortization,
debt payoff and effective compensation planners.

Full local QA completed in 111.5 seconds.

Production status must be confirmed separately following merge
and deployment verification. See FOUNDATIONS1_CHECKPOINT_B2.md
for qualification evidence and limitations.

## Historical Wave 1 released; C1 candidate

Wave 1 PR #20 (`669d0e7`) is live: 145 guides, 144 interactive tools, 457 required Chromium tests at release qualification. Vercel Ready, all four new pages HTTP 200 with matching www canonicals and sitemap entries, and IndexNow accepted all four submissions. C1 candidate expands the toolkit with a mathematical annual-rate/borrowing-yield converter and a forward inflation/real-return planner. Candidate inventory 147 guides / 146 tools; local full QA and visual acceptance pending. See `FOUNDATIONS1_CHECKPOINT_C1.md`. The live canonical origin is `https://www.northwardmeridian.com`; the apex host redirects. IndexNow acceptance is not indexing.

## Historical FOUNDATIONS-1 C2 candidate

Wave 1 remains live (145 guides / 144 tools). C1 is committed; C2 adds mortgage cash-flow and matched-budget mortgage-vs-invest tools, bringing the local candidate to 149 guides / 148 tools. See `FOUNDATIONS1_CHECKPOINT_C2.md` for independent model evidence, numerical bounds and pending release gates. No new dependencies.

## Historical FOUNDATIONS-1 Wave 3 in development

Wave 2 production has 149 guides/148 tools; owner verified the four new routes, canonicals, sitemap and IndexNow acceptance. D1 candidate adds Opportunity Cost and Time Value of Money (151 guides/150 tools) with equal-resource comparisons and signed periodic cash flows. See FOUNDATIONS1_CHECKPOINT_D1.md for qualification status and limitations. Production publication remains pending Wave 3 completion.

## Historical FOUNDATIONS-1 D2 candidate

All eleven planned financial products are implemented locally. D2 adds a retirement savings target and starting contribution gap planner, bringing the candidate to 152 guides / 151 tools. See `FOUNDATIONS1_CHECKPOINT_D2.md`. Production remains at Wave 2's 149 guides / 148 tools until D2 qualification, E maintenance and final Wave 3 release. No new dependencies or retirement-law calculations.

## Historical FOUNDATIONS-1 final maintenance candidate

D2 reported successful local automated QA (564 required passes, 152 optional skips). E repairs long/high-rate loan and debt arithmetic; 152 guides/151 tools unchanged. All 1430 FOUNDATIONS model groups and four source-audit groups passed in the development environment. Full browser qualification, performance measurements, human acceptance and production release remain pending; see `FOUNDATIONS1_CHECKPOINT_E.md` and `QA_SETUP.md`. No new dependencies or analytics policy changes.
