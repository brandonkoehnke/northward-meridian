# FOUNDATIONS-2G — Release integration

FOUNDATIONS-2 A–F accepted and committed at `c332a0189e7f414717a86d0c90746219dd719c84` (tree `7106715bd40ac728bab98ebc90786e1f188ff454`). Candidate: 322 guides / 321 tools (300/299 EN, 22/22 ES), expected 336 sitemap URLs. Owner combined E+F QA: 959 browser passes, 322 intentional skips, 322/322 structural and 321/321 functional coverage; F focused 33/33; manual acceptance YES. All 50 additions implemented, 1,106 new model tests. G registers five cohorts with unknown release dates pending verified deployment. Production remains 272/271 until verified. Run final full `npm run qa` before PR per AGENTS, hosted checks, then verify production and record actual UTC release date before collecting baseline or submitting approved URLs. DISTRIBUTION-1 is next; January 10 review unchanged.

## Qualification and release

- Exact F tree reconstructed, including local BigInt constructor substitutions. Preserve repository TypeScript target in future model checks.
- Historical 272-guide lifecycle and dashboard fixtures remain frozen; current manifest must exactly match all 322 published registry routes.
- GSC suite: 86 passed, one platform-specific skip on Linux; owner Windows and browser dashboard qualification pending.
- No application source changes in G. Final full local QA and hosted CI remain required.
- After deployment verify sitemap and changed URLs using existing release workflow; record actual UTC release date for all five groups in a separately reviewed metadata commit. Do not invent release dates or request indexing without owner approval.
- Preserve raw analytics and credentials locally. Historical reports retain their saved inventories.
