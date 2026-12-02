# QA infrastructure release (65-guide baseline)

Apply on a separate branch. This package replaces only listed files. Delete the obsolete `app/tools/toolAnchors.ts` after applying. Keep the existing `.gitignore` and append `qa-reports/` and `qa-batch1/` if absent. No guide article or existing modification date is intentionally changed. The dryer drainage checklist is static, so its misleading interactive tool registry entry was removed.

## First installation (PowerShell)

```powershell
git switch -c infrastructure/automated-qa
# Extract the patch into the repository now.
Remove-Item app/tools/toolAnchors.ts
npm install --save-dev --save-exact @playwright/test
npx playwright install chromium
npm run qa
```

Commit the resulting package-lock.json and package.json together. The patch does not include a fabricated lockfile or Playwright version: installation was blocked in the authoring environment. Do not merge if QA fails. Existing .env.local is not needed for QA; the runner disables GA for the local build. Keep credentials out of Git. Check that reports and qa-batch1 are ignored before staging. After migration, qa-batch1 may be deleted; tests generate fixtures in memory.

## Commands
- `npm run qa`: registry, source anchors, unit tests, lint, production build, Chromium tests, HTML report. Does not run external links or screenshots.
- `npm run qa:quick`: same checks without browser.
- `npm run qa:screenshots`: builds and captures all published guides in desktop and mobile sizes. Output under qa-reports/screenshots.
- `npm run qa:links`: existing external source audit; run separately because remote sites may rate-limit.
- `npm run indexnow -- --url /guides/example --url /guides/another --dry-run`: existing script already supports repeated URLs. Remove dry-run only after deployment.

## Coverage and limits
Structural browser tests are generated for all 65 published guides, including Spanish. They check rendered anchors, guide metadata, known internal routes and same-page fragments, and page exceptions. Directory tests cover inventory and filtering. Sitemap and unique guide metadata are checked. Five Batch #1 tools have dedicated browser tests and unit tests. The two new file tools check observed external requests during the tested actions; this is not proof of privacy, and same-origin exfiltration is not covered. Older tools do not yet have dedicated behavioral tests. Cancellation, clipboard, mobile overflow, accessibility, cross-page fragment checks, and the three older file utilities still need dedicated coverage. Screenshot capture is not automated visual approval. Source link availability is not factual verification.

GitHub Actions runs QA on pull requests and manual dispatch, using Node 24 and Chromium. It uploads HTML results. It does not deploy, merge or submit URLs. Configure required checks in GitHub only after a successful initial run. Vercel preview and production settings remain unchanged. The first browser run may uncover existing defects; fix on the branch, not by weakening assertions.

## Future guides
Add tool metadata only in lib/guides.ts: type (calculator, decision-check, utility), name, anchor, optional description. Omit tool for static articles. Add independently expected unit and browser cases for each interactive tool. No directory-specific registration is needed. Preserve existing guide dates. Review the generated report and visuals before merging.

## QA-2: retrospective file utilities
`npm run test-guides` now also runs the archive, folder inventory and photo metadata unit cases. `npm run qa` discovers three additional browser tests automatically. Dedicated browser scenarios are now implemented for 8 of 64 registered tools; the new scenarios require a successful integrated run before counting them as passed. Fixtures are synthetic directory/header records (not full extractable ZIPs or decodable photographs) and temporary real folders, generated on demand. The new privacy checks observe browser-context requests after navigation and allow local static assets only; they are not proof of absolute privacy. Cancellation, clipboard, full ZIP64 entry extras, and broader malformed-input coverage remain outstanding. No production source or guide dates changed.
