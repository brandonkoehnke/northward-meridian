import { guides } from '../lib/guides.ts';
import { ORIGIN, sitemapCheck, pageCheck, directoryInventory, localePageCheck } from './production-check-core.mjs';

import { SITE_PATHS, GUIDE_PAIRS } from '../lib/locales.ts';

const args = process.argv.slice(2);
if (args.some(arg => !['--all', '--help'].includes(arg))) {
  console.error('Usage: npm run verify:production -- [--all]');
  process.exit(2);
}
if (args.includes('--help')) {
  console.log('Read-only live sitemap, robots, directory and sample guide validation. --all checks every published guide. Run from synchronized main after Vercel deploy. No indexing requests.');
  process.exit(0);
}
const published = guides.filter(g => g.published);
const growth = new Set(['usps-delivered-to-parcel-locker-no-key','why-do-my-photos-show-todays-date','idle-or-turn-car-off-fuel-efficiency','how-much-raise-changing-jobs-worth-it','engine-braking-automatic-transmission','why-is-my-external-ssd-so-slow']);
const errors = [];
async function get(path) {
  const response = await fetch(ORIGIN + path, { redirect: 'error', signal: AbortSignal.timeout(20000), cache: 'no-store', headers: { 'cache-control': 'no-cache', 'user-agent': 'NorthwardMeridianProductionCheck/1.0 (manual release verification)' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (/\b(noindex|none)\b/i.test(response.headers.get('x-robots-tag') ?? '')) errors.push(`${path}: X-Robots-Tag may block indexing`);
  return response.text();
}
async function run(path, check) {
  try {
    const issues = check(await get(path));
    errors.push(...issues);
    console.log(`${issues.length ? 'FAIL' : 'OK'} ${path}${issues.length ? ` (${issues.length} issue(s))` : ''}`);
  } catch (error) { errors.push(`${path}: ${error.message}`); console.error(`FAIL ${path}: ${error.message}`); }
}
await run('/sitemap.xml', xml => { const result = sitemapCheck(xml, guides); console.log(`Sitemap: ${result.guideCount}/${published.length} guide URLs, ${result.count} unique total URLs`); return result.errors; });
await run('/robots.txt', text => /^\s*Sitemap:\s*https:\/\/www\.northwardmeridian\.com\/sitemap\.xml\s*$/im.test(text) && !/^\s*Disallow:\s*\/\s*$/im.test(text) ? [] : ['robots.txt: sitemap reference missing or blanket disallow']);
const labels = {'guides-en':'English guides','tools-en':'English tools','guides-es':'Spanish guides','tools-es':'Spanish tools'};
const directories = ['/guides', '/tools', '/es', '/es/guias', '/es/herramientas'];
for (const path of directories) await run(path, html => {
  const result = directoryInventory(html,path,guides);
  for (const row of result.inventories) console.log(`${labels[row.marker]}: ${row.matched}/${row.expected} (${row.observed} marked entries)`);
  return [...pageCheck(html,path), ...localePageCheck(html,path), ...result.errors];
});
for (const path of SITE_PATHS.filter(path => !directories.includes(path))) await run(path, html => [...pageCheck(html,path), ...localePageCheck(html,path)]);
const paired = new Set(GUIDE_PAIRS.flat());
const samples = published.filter(g => args.includes('--all') || paired.has(g.href) || g.locale === 'es' || growth.has(g.slug) || ['precheck-global-entry-nexus-clear-comparison','precheck-global-entry-nexus-clear-comparacion'].includes(g.slug));
for (let i = 0; i < samples.length; i += 4) await Promise.all(samples.slice(i, i + 4).map(g => run(g.href, html => [...pageCheck(html, g.href, { guide: g, strictDescription: growth.has(g.slug) }), ...localePageCheck(html,g.href)])));
if (errors.length) { console.error(`\nPRODUCTION CHECK FAILED (${errors.length}):\n${errors.join('\n')}`); process.exitCode = 1; }
else console.log(`\nPRODUCTION INVENTORY PARITY PASSED: sitemap inventory, robots, 5 directories and localized supporting pages and ${samples.length} guide(s). This checks deployment/discoverability, not Google indexing or ranking.`);
