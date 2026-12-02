import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
const origin = 'https://www.northwardmeridian.com';
const published = guides.filter(g => g.published);
const tools = published.filter(g => g.locale === 'en' && g.tool);
const routes = new Set(['/', '/guides', '/tools', '/es', '/about', '/contact', '/privacy', '/terms', ...published.map(g => g.href)]);
for (const g of published) {
  test(`structure ${g.slug}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const response = await page.goto(g.href);
    expect(response.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + g.href);
    expect((await page.title()).trim()).not.toBe('');
    expect((await page.locator('meta[name=description]').getAttribute('content')).trim()).not.toBe('');
    if (g.tool) await expect(page.locator(`[id="${g.tool.anchor}"]`)).toHaveCount(1);
    const links = await page.locator('a[href]').evaluateAll(as => as.map(a => a.getAttribute('href')));
    for (const link of links) {
      const u = new URL(link, origin + g.href);
      if (u.origin !== origin) continue;
      expect(routes.has(u.pathname.replace(/\/$/, '') || '/'), link).toBeTruthy();
      if (u.hash && u.pathname === g.href) await expect(page.locator(`[id=${JSON.stringify(decodeURIComponent(u.hash.slice(1)))}]`)).toHaveCount(1);
    }
    expect(errors).toEqual([]);
  });
}
test('directory inventory and filtering', async ({page}) => {
  await page.goto('/tools');
  await expect(page.getByRole('status')).toHaveText(`Showing ${tools.length} of ${tools.length} tools`);
  for (const g of tools) await expect(page.locator(`a[href="${g.href}#${g.tool.anchor}"]`)).toHaveCount(1);
  await page.getByRole('searchbox').fill('zz-no-match-zz');
  await expect(page.getByText('No matching tools.', {exact:false})).toBeVisible();
  await page.getByRole('button',{name:'Clear filters'}).click();
  await page.getByLabel('Filter by topic').selectOption('Career');
  const count = tools.filter(g => g.category === 'Career').length;
  await expect(page.getByRole('status')).toHaveText(`Showing ${count} of ${tools.length} tools`);
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expect(page.getByRole('status')).toHaveText(`Showing ${tools.length} of ${tools.length} tools`);
});
test('sitemap and unique guide metadata', async ({request, page}) => {
  test.setTimeout(240000);
  const res = await request.get('/sitemap.xml'); expect(res.ok()).toBeTruthy();
  const xml = await res.text(); const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  expect(new Set(urls).size).toBe(urls.length);
  for(const path of ['/', '/guides','/tools','/es','/about','/contact',...published.map(g=>g.href)]) expect(urls.map(u=>u.replace(/\/$/,''))).toContain((origin+path).replace(/\/$/,''));
  const titles = new Set(), descriptions = new Set();
  for(const g of published){ await page.goto(g.href); const title=await page.title(); const desc=await page.locator('meta[name=description]').getAttribute('content'); expect(titles.has(title),g.slug).toBeFalsy(); expect(descriptions.has(desc),g.slug).toBeFalsy(); titles.add(title); descriptions.add(desc); }
});
