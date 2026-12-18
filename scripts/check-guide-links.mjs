#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const args = process.argv.slice(2);
const help = args.includes('--help');
const dryRun = args.includes('--dry-run');
const selected = new Set();
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--guide') {
    const slug = args[++i];
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('--guide requires a guide slug');
    selected.add(slug);
  } else if (args[i] === '--guide-file') {
    const file = args[++i];
    if (!file || file.startsWith('--')) throw new Error('--guide-file requires a JSON path');
    const slugs = JSON.parse(await fs.readFile(file, 'utf8'));
    if (!Array.isArray(slugs) || !slugs.length || slugs.some(s => typeof s !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s))) throw new Error('Expected a nonempty JSON array of guide slugs');
    for (const slug of slugs) selected.add(slug);
  } else if (!['--help', '--dry-run'].includes(args[i])) throw new Error(`Unknown option: ${args[i]}`);
}
if (help) { console.log('Usage: node scripts/check-guide-links.mjs [--guide slug]... [--guide-file file.json] [--dry-run]'); process.exit(0); }

async function collect(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const nested = await Promise.all(entries.map(async e => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) return collect(p);
      return e.isFile() && /\.(?:tsx|ts|jsx|js|mdx)$/.test(e.name) ? [p] : [];
    }));
    return nested.flat();
  } catch (err) { if (err.code === 'ENOENT') return []; throw err; }
}

const roots = [path.join(root, 'app', 'guides'), path.join(root, 'app', 'es', 'guides')];
const allFiles = (await Promise.all(roots.map(collect))).flat();
const guideSlug = f => { const relative = path.relative(root, f).split(path.sep); return relative[1] === 'es' ? relative[3] : relative[2]; };
const files = allFiles.filter(f => !selected.size || selected.has(guideSlug(f)));
for (const slug of selected) if (!files.some(f => guideSlug(f) === slug)) { console.error(`No files found for guide: ${slug}`); process.exit(2); }
if (!files.length) { console.error('No guide source files found. Run from the NM project root.'); process.exit(2); }

const references = new Map();
for (const file of files) {
  const source = await fs.readFile(file, 'utf8');
  // Literal URLs only. Dynamically assembled URLs must be manually reviewed.
  const urls = source.match(/https?:\/\/[^\s"'`<>\\}]+/g) ?? [];
  for (const candidate of urls) {
    const raw = candidate.replace(/[),;]+$/, '').replace(/&amp;/g, '&');
    let url;
    try { url = new URL(raw); } catch { continue; }
    if (!['http:', 'https:'].includes(url.protocol)) continue;
    if (/[${}]/.test(raw) || url.hostname === 'schema.org') continue;
    if (/(^|\.)northwardmeridian\.com$/i.test(url.hostname)) continue;
    const key = url.href;
    if (!references.has(key)) references.set(key, new Set());
    references.get(key).add(path.relative(root, file));
  }
}
console.log(`Scanned ${files.length} source files; found ${references.size} unique external literal URLs.`);
if (dryRun) {
  for (const [url, locations] of references) console.log(`${url}\n  ${[...locations].join(', ')}`);
  console.log('DRY RUN: no network requests made.');
  process.exit(0);
}

const items = [...references];
let failures = 0, warnings = 0, ok = 0;
async function check([url, locations]) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    // GET rather than HEAD: many documentation sites reject HEAD requests.
    const response = await fetch(url, {
      method: 'GET', redirect: 'follow', signal: controller.signal,
      headers: { 'user-agent': 'NorthwardMeridianLinkCheck/1.0 (manual editorial QA)' },
    });
    // Consume no body; cancel the stream after receiving headers.
    await response.body?.cancel().catch(() => {});
    const location = [...locations].join(', ');
    if ([404, 410].includes(response.status)) {
      failures++;
      console.error(`FAIL ${response.status} ${url}\n  ${location}`);
    } else if (response.ok) {
      ok++;
      console.log(`OK ${response.status} ${url}${response.url !== url ? ` -> ${response.url}` : ''}`);
    } else {
      warnings++;
      console.warn(`WARN HTTP ${response.status} ${url}\n  ${location} (verify manually)`);
    }
  } catch (err) {
    warnings++;
    console.warn(`WARN ${err.name === 'AbortError' ? 'timeout' : err.message} ${url}\n  ${[...locations].join(', ')} (verify manually)`);
  } finally { clearTimeout(timer); }
}
// Limit parallel requests to avoid overloading official sites.
const workers = Array.from({ length: Math.min(3, items.length) }, async (_, worker) => {
  for (let i = worker; i < items.length; i += Math.min(3, items.length)) await check(items[i]);
});
await Promise.all(workers);
console.log(`Summary: ${ok} OK, ${warnings} warnings, ${failures} confirmed HTTP 404/410 failures.`);
if (failures) process.exitCode = 1;
