// Dependency-free, read-only checks for the public canonical deployment.
import { SITE_PATHS, localeForPath, translationPair } from '../lib/locales.ts';
export const ORIGIN = 'https://www.northwardmeridian.com';
const decode = (s) => s.replace(/&(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, entity => {
  const named = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
  if (named[entity.toLowerCase()]) return named[entity.toLowerCase()];
  const value = entity.startsWith('&#x') || entity.startsWith('&#X') ? Number.parseInt(entity.slice(3, -1), 16) : Number.parseInt(entity.slice(2, -1), 10);
  return Number.isInteger(value) && value >= 0 && value <= 0x10ffff ? String.fromCodePoint(value) : entity;
});
export function sitemapCheck(xml, guides) {
  const errors = [];
  if (!/<urlset\b/i.test(xml) || /<sitemapindex\b/i.test(xml)) return { count: 0, guideCount: 0, errors: ['Expected a URL sitemap'] };
  const entries = new Map();
  for (const [, block] of xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)) {
    const loc = block.match(/<loc\b[^>]*>([\s\S]*?)<\/loc>/i)?.[1];
    if (!loc) { errors.push('Sitemap entry missing loc'); continue; }
    const url = decode(loc.trim());
    const lastmod = block.match(/<lastmod\b[^>]*>([\s\S]*?)<\/lastmod>/i)?.[1]?.trim();
    try {
      const parsed = new URL(url);
      if (parsed.origin !== ORIGIN || parsed.search || parsed.hash || parsed.username || parsed.password || (parsed.href !== url && url !== ORIGIN)) errors.push(`Noncanonical sitemap URL: ${url}`);
    } catch { errors.push(`Invalid sitemap URL: ${url}`); }
    if (entries.has(url)) errors.push(`Duplicate sitemap URL: ${url}`);
    entries.set(url, lastmod);
  }
  const published = guides.filter(g => g.published);
  const expected = new Set(published.map(g => ORIGIN + g.href));
  const guideUrls = [...entries.keys()].filter(u => /^https:\/\/www\.northwardmeridian\.com\/(?:es\/)?guides\//.test(u));
  for (const path of SITE_PATHS) {
    if (!entries.has(path === '/' ? ORIGIN : ORIGIN + path) && !(path === '/' && entries.has(ORIGIN + '/'))) errors.push(`Missing directory/static URL: ${path}`);
  }
  for (const guide of published) {
    const url = ORIGIN + guide.href;
    if (!entries.has(url)) errors.push(`Missing guide URL: ${guide.href}`);
    else if (entries.get(url)?.slice(0, 10) !== guide.lastModified) errors.push(`Revision date mismatch: ${guide.href}; expected ${guide.lastModified}, saw ${entries.get(url) ?? 'none'}`);
  }
  for (const url of guideUrls) if (!expected.has(url)) errors.push(`Unexpected guide URL: ${url}`);
  return { count: entries.size, guideCount: guideUrls.length, errors };
}
function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m => [m[1].toLowerCase(), decode(m[2] ?? m[3] ?? m[4])]));
}
export function pageCheck(html, path, { guide, strictDescription = false } = {}) {
  const errors = [];
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? html;
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(m => attrs(m[0]));
  const canonical = links.filter(a => a.rel?.split(/\s+/).includes('canonical'));
  if (canonical.length !== 1 || (canonical[0].href !== ORIGIN + path && !(path === "/" && canonical[0].href === ORIGIN))) errors.push(`${path}: canonical mismatch (expected ${ORIGIN + path})`);
  const title = decode(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '');
  const description = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attrs(m[0])).find(a => a.name === 'description')?.content;
  if (!title || !description?.trim()) errors.push(`${path}: missing title or description`);
  if (strictDescription && guide && description !== guide.description) errors.push(`${path}: deployed description does not match this revision`);
  if (guide?.tool && ![...html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').matchAll(/<[a-z][^>]*>/gi)].some(m => attrs(m[0]).id === guide.tool.anchor)) errors.push(`${path}: registered tool anchor missing`);
  const robots = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attrs(m[0])).filter(a => ['robots','googlebot'].includes(a.name?.toLowerCase())).some(a => /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(a.content ?? ''));
  if (robots) errors.push(`${path}: robots meta prevents indexing`);
  return errors;
}
/** Narrow parser for our server-rendered marked anchor contract. Not a general HTML parser.
 * Exclude non-rendered/serialized blocks; respect quoted > characters and decode entities.
 */
function visibleMarkup(html) {
  return html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
}
export function directoryInventory(html, path, guides) {
  const published = guides.filter(g => g.published);
  const expectedByMarker = new Map();
  const en = published.filter(g => g.locale === 'en'), es = published.filter(g => g.locale === 'es');
  if (path === '/guides') expectedByMarker.set('guides-en', en.map(g => g.href));
  else if (path === '/tools') expectedByMarker.set('tools-en', en.filter(g=>g.tool).map(g=>g.href+'#'+g.tool.anchor));
  else if (path === '/es') {
    expectedByMarker.set('guides-es', es.map(g=>g.href));
    expectedByMarker.set('tools-es', es.filter(g=>g.tool).map(g=>g.href+'#'+g.tool.anchor));
  } else if (path === '/es/guias') expectedByMarker.set('guides-es', es.map(g => g.href));
  else if (path === '/es/herramientas') expectedByMarker.set('tools-es', es.filter(g=>g.tool).map(g=>g.href+'#'+g.tool.anchor));
  else return { inventories: [], errors: [`Unsupported directory: ${path}`] };
  // React splits text with comments. Remove comments with no separator so numbers are retained.
  const markup = visibleMarkup(html.replace(/<!--[\s\S]*?-->/g, ''));
  const text = decode(markup.replace(/<[^>]+>/g, ' ')).replace(/\s+/g,' ');
  const enToolCount = en.filter(g=>g.tool).length, esToolCount = es.filter(g=>g.tool).length;
  const labels = path === '/guides' ? [`${en.length} decision guides`,`Showing ${en.length} of ${en.length} guides`] : path === '/tools' ? [`Showing ${enToolCount} of ${enToolCount} tools`] : path === '/es/guias' ? [`${es.length} guías de decisión`] : path === '/es/herramientas' ? [`${esToolCount} herramientas`] : [`${es.length} guías de decisión`,`${esToolCount} herramientas`];
  const errors = [];
  for (const label of labels) if (!new RegExp(`(?:^|\\s)${label}(?:\\s|[.!]|$)`).test(text)) errors.push(`${path}: expected inventory label ${JSON.stringify(label)}`);
  const observed = new Map([...expectedByMarker].map(([marker])=>[marker,[]]));
  // Consume complete tags, not anchor-like strings inside a different tag's quoted attributes.
  for (const [tag,name] of markup.matchAll(/<([a-z][\w:-]*)(?:\s+(?:"[^"]*"|'[^']*'|[^'">])*)?\s*\/?>/gi)) {
    const a = attrs(tag), marker = a['data-nm-directory-entry'];
    if (!marker) continue;
    if (name.toLowerCase() !== 'a' || !expectedByMarker.has(marker)) { errors.push(`${path}: unexpected marked element ${marker}`); continue; }
    const href = a.href ?? '';
    const canonical = href.startsWith(ORIGIN + '/') ? href.slice(ORIGIN.length) : href;
    if (!/^\/(?!\/)[a-z0-9/-]+(?:#[a-zA-Z0-9_-]+)?$/.test(canonical) || canonical.includes('//') || canonical.split('#')[0].endsWith('/')) {
      errors.push(`${path}: invalid marked href ${JSON.stringify(href)}`); continue;
    }
    if ('hidden' in a || a['aria-hidden'] === 'true' || /\s(?:hidden|inert)(?:\s|=|>)/i.test(tag)) errors.push(`${path}: hidden marked link ${canonical}`);
    observed.get(marker).push(canonical);
  }
  const inventories = [];
  for (const [marker,urls] of expectedByMarker) {
    const expected = new Set(urls), entries = observed.get(marker), unique = new Set(entries);
    const missing = urls.filter(url=>!unique.has(url));
    const unexpected = [...unique].filter(url=>!expected.has(url));
    const duplicates = [...unique].filter(url=>entries.filter(value=>value===url).length>1);
    for (const url of missing) errors.push(`${path} ${marker}: missing ${url}`);
    for (const url of unexpected) errors.push(`${path} ${marker}: unexpected ${url}`);
    for (const url of duplicates) errors.push(`${path} ${marker}: duplicate ${url}`);
    inventories.push({marker,expected:urls.length,observed:entries.length,matched:urls.length-missing.length,missing,unexpected,duplicates});
  }
  return { inventories, errors };
}
export function directoryCheck(html, path, guides) { return directoryInventory(html,path,guides).errors; }

/** Verify document language and reciprocal alternate links in the raw server HTML. */
export function localePageCheck(html, path) {
  const errors = [];
  const root = attrs(html.match(/<html\b[^>]*>/i)?.[0] ?? '');
  if (root.lang !== localeForPath(path)) errors.push(`${path}: incorrect document language`);
  const pair = translationPair(path);
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? html;
  const alternatives = [...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0])).filter(a=>a.rel === 'alternate' && a.hreflang);
  for (const lang of ['en','es']) {
    const matches = alternatives.filter(a=>a.hreflang === lang);
    if (pair ? matches.length !== 1 || (matches[0].href !== ORIGIN + pair[lang === 'en' ? 0 : 1] && !(pair[lang === 'en' ? 0 : 1] === '/' && matches[0].href === ORIGIN)) : matches.length > 0) errors.push(`${path}: incorrect ${lang} alternate`);
  }
  return errors;
}
