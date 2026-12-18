import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { SITE_PATHS } from '../../lib/locales.ts';
import { sitemapCheck } from '../../scripts/production-check-core.mjs';
import { catalogErrors, metadataCheck } from '../../scripts/dev2-core.mjs';

const origin = 'https://www.northwardmeridian.com';
const published = guides.filter(g => g.published);

// ============================================================
// SITEMAP AND UNIQUE METADATA VALIDATION
// ============================================================

test('sitemap and unique guide metadata', async ({
  request,
  page,
}) => {
  // Preserve the complete rendered metadata check at larger inventory sizes.
  test.setTimeout(Math.max(240000, published.length * 2000));

  const res = await request.get('/sitemap.xml');

  expect(res.ok()).toBeTruthy();

  const xml = await res.text();

  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map(m => m[1]);

  // Verify there are no duplicate sitemap URLs.
  expect(new Set(urls).size).toBe(urls.length);

  // Verify all expected pages appear in the sitemap.
  for (const path of [
    ...SITE_PATHS,
    ...published.map(g => g.href),
  ]) {
    expect(
      urls.map(u => u.replace(/\/$/, ''))
    ).toContain(
      (origin + path).replace(/\/$/, '')
    );
  }

  // Verify unique titles and descriptions across all guides.
  const titles = new Set();
  const descriptions = new Set();

  for (const g of published) {
    await page.goto(g.href);

    const title = await page.title();

    const desc = await page
      .locator('meta[name=description]')
      .getAttribute('content');

    expect(titles.has(title), g.slug).toBeFalsy();
    expect(descriptions.has(desc), g.slug).toBeFalsy();

    titles.add(title);
    descriptions.add(desc);
  }
});

// Inexpensive incremental metadata check; the rendered uniqueness sweep above
// remains a required full-release test and is not replaced by this one.
test(metadataCheck, async ({ request }) => {
  expect(catalogErrors(guides)).toEqual([]);
  const res = await request.get('/sitemap.xml');
  expect(res.ok()).toBeTruthy();
  const result = sitemapCheck(await res.text(), guides);
  expect(result.errors).toEqual([]);
  expect(result.count).toBe(SITE_PATHS.length + published.length);
  expect(result.guideCount).toBe(published.length);
});
