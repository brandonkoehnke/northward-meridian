// Dependency-free, read-only checks for the public canonical deployment.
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
  for (const path of ['/', '/guides', '/tools', '/es', '/about', '/contact']) {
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
  if (canonical.length !== 1 || canonical[0].href !== ORIGIN + path) errors.push(`${path}: canonical mismatch (expected ${ORIGIN + path})`);
  const title = decode(head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '');
  const description = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attrs(m[0])).find(a => a.name === 'description')?.content;
  if (!title || !description?.trim()) errors.push(`${path}: missing title or description`);
  if (strictDescription && guide && description !== guide.description) errors.push(`${path}: deployed description does not match this revision`);
  if (guide?.tool && ![...html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').matchAll(/<[a-z][^>]*>/gi)].some(m => attrs(m[0]).id === guide.tool.anchor)) errors.push(`${path}: registered tool anchor missing`);
  const robots = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attrs(m[0])).filter(a => ['robots','googlebot'].includes(a.name?.toLowerCase())).some(a => /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(a.content ?? ''));
  if (robots) errors.push(`${path}: robots meta prevents indexing`);
  return errors;
}
export function directoryCheck(html, path, guides) {
  const published = guides.filter(g => g.published);
  // Next's server HTML inserts React comment separators between dynamic text nodes.
  const text = decode(html.replace(/<!--[^]*?-->/g, '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  const expected = path === '/guides' ? `${published.filter(g => g.locale === 'en').length} decision guides` : path === '/tools' ? `Showing ${published.filter(g => g.locale === 'en' && g.tool).length} of ${published.filter(g => g.locale === 'en' && g.tool).length} tools` : `${published.filter(g => g.locale === 'es').length} guías de decisión`;
  return text.includes(expected) ? [] : [`${path}: expected inventory label ${JSON.stringify(expected)}`];
}
