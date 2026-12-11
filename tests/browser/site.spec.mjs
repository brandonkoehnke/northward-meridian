import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';

const origin = 'https://www.northwardmeridian.com';

const published = guides.filter(g => g.published);

const tools = published.filter(
  g => g.locale === 'en' && g.tool
);

const routes = new Set([
  '/',
  '/guides',
  '/tools',
  '/es',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  ...published.map(g => g.href),
]);

// ============================================================
// GUIDE STRUCTURAL VALIDATION
// ============================================================

for (const g of published) {
  test(`structure ${g.slug}`, async ({ page }) => {
    const errors = [];

    page.on('pageerror', e => errors.push(e.message));

    const response = await page.goto(g.href);

    expect(response.status()).toBe(200);

    // Verify heading structure.
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();

    // Verify canonical URL.
    await expect(page.locator('link[rel=canonical]'))
      .toHaveAttribute('href', origin + g.href);

    // Verify metadata.
    expect((await page.title()).trim()).not.toBe('');

    expect(
      (await page.locator('meta[name=description]')
        .getAttribute('content')).trim()
    ).not.toBe('');

    // Verify registered tool anchor.
    if (g.tool) {
      await expect(
        page.locator(`[id="${g.tool.anchor}"]`)
      ).toHaveCount(1);
    }

    // Verify internal links and same-page anchors.
    const links = await page.locator('a[href]')
      .evaluateAll(as => as.map(a => a.getAttribute('href')));

    for (const link of links) {
      const u = new URL(link, origin + g.href);

      if (u.origin !== origin) continue;

      expect(
        routes.has(u.pathname.replace(/\/$/, '') || '/'),
        link
      ).toBeTruthy();

      if (u.hash && u.pathname === g.href) {
        await expect(
          page.locator(
            `[id=${JSON.stringify(
              decodeURIComponent(u.hash.slice(1))
            )}]`
          )
        ).toHaveCount(1);
      }
    }

    // ========================================================
    // MOBILE HORIZONTAL OVERFLOW VALIDATION
    // ========================================================

    await page.setViewportSize({
      width: 390,
      height: 844,
    });

    await page.evaluate(() => document.fonts.ready);

    const mobileLayout = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
    }));

    const actualWidth = Math.max(
      mobileLayout.scrollWidth,
      mobileLayout.bodyWidth
    );

    const allowedWidth = mobileLayout.clientWidth + 1;

    // Automatically identify offending elements when overflow
    // is detected. Diagnostics run before the assertion fails.
    if (actualWidth > allowedWidth) {
      const offenders = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;

        return [...document.querySelectorAll('body *')]
          .map(el => {
            const rect = el.getBoundingClientRect();

            return {
              tag: el.tagName,
              id: el.id,
              class: el.getAttribute('class'),
              text: el.textContent?.trim().slice(0, 100),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
            };
          })
          .filter(el => el.right > limit + 1);
      });

      console.log(
        `\nOVERFLOW DIAGNOSTICS: ${g.slug}\n` +
        JSON.stringify(offenders, null, 2)
      );
    }

    // Allow one pixel for browser rounding.
    expect(
      actualWidth,
      `${g.slug}: mobile horizontal overflow ` +
      `(${JSON.stringify(mobileLayout)})`
    ).toBeLessThanOrEqual(allowedWidth);

    // Verify that no JavaScript runtime errors occurred.
    expect(errors).toEqual([]);
  });
}

// ============================================================
// TOOLS DIRECTORY VALIDATION
// ============================================================

test('directory inventory and filtering', async ({ page }) => {
  await page.goto('/tools');

  await expect(page.getByRole('status').filter({ hasText: /^Showing / }))
    .toHaveText(`Showing ${tools.length} of ${tools.length} tools`);

  // Verify every registered English tool is listed.
  for (const g of tools) {
    await expect(
      page.locator(`a[href="${g.href}#${g.tool.anchor}"]`)
    ).toHaveCount(1);
  }

  // Verify empty search results.
  await page.getByRole('searchbox').fill('zz-no-match-zz');

  await expect(
    page.getByText('No matching tools.', { exact: false })
  ).toBeVisible();

  // Verify category filtering.
  await page.getByRole('button', {
    name: 'Clear filters',
  }).click();

  await page.getByLabel('Filter by topic')
    .selectOption('Career');

  const count = tools.filter(
    g => g.category === 'Career'
  ).length;

  await expect(page.getByRole('status').filter({ hasText: /^Showing / }))
    .toHaveText(`Showing ${count} of ${tools.length} tools`);

  // Verify filter reset.
  await page.getByRole('button', {
    name: 'Clear filters',
  }).click();

  await expect(page.getByRole('status').filter({ hasText: /^Showing / }))
    .toHaveText(`Showing ${tools.length} of ${tools.length} tools`);
});

// ============================================================
// SITEMAP AND UNIQUE METADATA VALIDATION
// ============================================================

test('sitemap and unique guide metadata', async ({
  request,
  page,
}) => {
  test.setTimeout(240000);

  const res = await request.get('/sitemap.xml');

  expect(res.ok()).toBeTruthy();

  const xml = await res.text();

  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map(m => m[1]);

  // Verify there are no duplicate sitemap URLs.
  expect(new Set(urls).size).toBe(urls.length);

  // Verify all expected pages appear in the sitemap.
  for (const path of [
    '/',
    '/guides',
    '/tools',
    '/es',
    '/about',
    '/contact',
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