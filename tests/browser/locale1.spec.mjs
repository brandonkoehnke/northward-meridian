import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { SITE_PAIRS, GUIDE_PAIRS, SITE_PATHS, localeForPath, languageDestination } from '../../lib/locales.ts';
import { localePageCheck, pageCheck, directoryInventory } from '../../scripts/production-check-core.mjs';

const es = guides.filter(g=>g.published&&g.locale==='es');
const paired = [...SITE_PAIRS,...GUIDE_PAIRS];

for (const pair of paired) {
  test(`locale1 reciprocal ${pair[1]}`, async ({page,request})=>{
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    for(const path of pair) {
      const response=await request.get(path);expect(response.ok()).toBe(true);
      const html=await response.text();
      expect([...localePageCheck(html,path),...pageCheck(html,path)],path).toEqual([]);
    }
    await page.goto(pair[0]);
    const switcher=page.locator('[data-nm-language-switch]');
    await expect(switcher).toHaveAttribute('href',pair[1]);
    await switcher.click();
    await expect(page).toHaveURL(url=>url.pathname===pair[1]);
    await expect(page.locator('html')).toHaveAttribute('lang','es');
    await expect(switcher).toHaveAttribute('href',pair[0]);
    await switcher.click();
    await expect(page).toHaveURL(url=>url.pathname===pair[0]);
    await expect(page.locator('html')).toHaveAttribute('lang','en');
    expect(errors).toEqual([]);
  });
}

test('locale1: Spanish support navigation, complete directories and mobile width',async({page,request})=>{
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));
  for(const path of SITE_PATHS.filter(p=>localeForPath(p)==='es')) {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    const nav=page.locator('nav').first();
    for(const [name,href] of [['Guías','/es/guias'],['Herramientas','/es/herramientas'],['Acerca de','/es/acerca-de']]) await expect(nav.getByRole('link',{name,exact:true})).toHaveAttribute('href',href);
    for(const [name,href] of [['Contacto','/es/contacto'],['Privacidad','/es/privacidad'],['Términos','/es/terminos']]) await expect(page.locator('footer').getByRole('link',{name,exact:true})).toHaveAttribute('href',href);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),path).toBe(true);
  }
  for(const path of ['/es/guias','/es/herramientas']) {
    const response=await request.get(path);expect(directoryInventory(await response.text(),path,guides).errors).toEqual([]);
  }
  await page.goto('/es/herramientas');
  for(const g of es.filter(g=>g.tool)) await expect(page.locator(`a[data-nm-directory-entry="tools-es"][href="${g.href}#${g.tool.anchor}"]`)).toHaveCount(1);
  await page.goto('/es/acerca-de');await expect(page.locator('#founder')).toContainText('Brandon Koehnke');
  await page.goto('/es/contacto');await expect(page.locator('a[href="mailto:hello@northwardmeridian.com"]')).toBeVisible();
});

test('locale1: untranslated guide fallback does not imply equivalent translation',async({page})=>{
  const pairedPaths=new Set(GUIDE_PAIRS.flat());
  for(const g of [guides.find(g=>g.published&&g.locale==='en'&&!pairedPaths.has(g.href)),...es.filter(g=>!pairedPaths.has(g.href))]) {
    await page.goto(g.href);const dest=languageDestination(g.href);
    const switcher=page.locator('[data-nm-language-switch]');
    await expect(switcher).toHaveText(dest.label);await expect(switcher).toHaveAttribute('href',dest.href);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
  }
});

test('locale1: one consent panel per language, shared choice, legacy anchor and no local Google tag',async({page,context})=>{
  const external=[];context.on('request',r=>{if(/googletagmanager\.com|google-analytics\.com/.test(r.url()))external.push(r.url());});
  await page.goto('/es');
  await expect(page.locator('[data-nm-consent="notice"] a')).toHaveAttribute('href','/es/privacidad#analytics-preferences');
  await page.locator('[data-nm-consent="notice"] a').click();
  await expect(page).toHaveURL(/\/es\/privacidad#analytics-preferences$/);
  const spanish=page.locator('[data-nm-consent="es"]'),english=page.locator('[data-nm-consent="en"]');
  await expect(english).toHaveCount(0);await expect(page.locator('[data-nm-consent="notice"]')).toHaveCount(0);
  await spanish.getByRole('button',{name:'Aceptar analítica',exact:true}).click();
  await page.locator('[data-nm-language-switch]').click();
  await expect(spanish).toHaveCount(0);await expect(english.locator('[data-nm-consent-state]')).toHaveAttribute('data-nm-consent-state','accepted');
  await english.getByRole('button',{name:'Withdraw analytics consent'}).click();
  await page.goto('/privacy#analytics-preferences-es');
  await page.locator('#analytics-preferences-es a').click();
  await expect(spanish.locator('[data-nm-consent-state]')).toHaveAttribute('data-nm-consent-state','declined');
  expect(await page.evaluate(()=>localStorage.getItem('nm:analytics-consent:v1'))).toBe('declined');
  expect(external).toEqual([]);await expect(page.locator('#nm-ga-tag')).toHaveCount(0);
});
