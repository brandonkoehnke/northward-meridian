import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';
import { cases } from '../fixtures/batch112-131.mjs';
const fmt=(value,metric,locale)=>{
  if(typeof value==='string')return value;
  if(value===null)return 'No positive crossover';
  if(metric.fmt==='money')return new Intl.NumberFormat(locale,{style:'currency',currency:'USD'}).format(Math.abs(value)<0.005?0:value)+metric.suffix;
  const digits=metric.fmt==='prec'?4:2;
  return new Intl.NumberFormat(locale,{maximumFractionDigits:digits}).format(Math.abs(value)<0.5*10**(-digits)?0:value)+metric.suffix;
};
async function metric(t,m,value,locale){const card=t.locator(`[data-metric=${JSON.stringify(m.label)}]`);await expect(card).toHaveCount(1);await expect(card.locator('p').last()).toHaveText(fmt(value,m,locale));}
async function apply(t,c,patch){for(const [key,value] of Object.entries(patch)){const f=c.fields[key];const control=t.getByRole(f.select?'combobox':'textbox',{name:f.label,exact:true});if(f.select)await control.selectOption(String(value));else await control.fill(String(value));}}
async function checkMobile(page,t){const original=page.viewportSize();try{await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.fonts.ready);const w=await page.evaluate(()=>({client:document.documentElement.clientWidth,actual:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(w.actual,'populated page overflow').toBeLessThanOrEqual(w.client+1);expect(await t.evaluate(el=>el.scrollWidth>el.clientWidth+1),'populated tool overflow').toBe(false);}finally{if(original)await page.setViewportSize(original);}}
async function checkLanguage(page,g,pair){
  const other=guides.find(x=>x.slug===pair);expect(other).toBeTruthy();
  if(g.locale==='es')expect(await page.locator('h1').evaluate(el=>Boolean(el.closest('[lang="es"]')))).toBe(true);
  for(const locale of ['en','es']){const expected=g.locale===locale?g:other;await expect(page.locator(`link[rel="alternate"][hreflang="${locale}"]`)).toHaveAttribute('href','https://www.northwardmeridian.com'+expected.href);}
  await expect(page.locator(`a[data-nm-language-switch][href="${other.href}"][lang="${other.locale}"]`)).toBeVisible();
}
for(const c of cases)test(`functional ${c.slug}`,async({page})=>{
  const g=guides.find(g=>g.slug===c.slug&&g.published&&g.tool);expect(g,c.slug).toBeTruthy();const errors=[];page.on('pageerror',e=>errors.push(e.message));const response=await page.goto(g.href);expect(response.status()).toBe(200);const t=page.locator(`[id="${g.tool.anchor}"]`);await expect(t).toBeVisible();
  if(c.pair)await checkLanguage(page,g,c.pair);
  const locale=c.locale==='es'?'es-US':'en-US';const calculate=t.getByRole('button',{name:c.ui.start,exact:true}),reset=t.getByRole('button',{name:c.ui.reset,exact:true});
  await calculate.click();await expect(t.getByRole('heading',{name:c.ui.heading,exact:true})).toBeVisible();
  for(const m of c.metrics)await metric(t,m,m.expected,locale);
  await checkMobile(page,t);await capturePopulated(page,t,c.slug);
  for(const v of c.changes){await reset.click();await apply(t,c,v.patch);await calculate.click();await metric(t,c.metrics.find(m=>m.key===v.key),v.expected,locale);}
  for(const [patch,key,expected] of c.extra){await reset.click();await apply(t,c,patch);await calculate.click();await metric(t,c.metrics.find(m=>m.key===key),expected,locale);}
  await reset.click();await apply(t,c,c.invalid);await calculate.click();await expect(t.getByRole('alert')).toBeVisible();await reset.click();await expect(t.getByRole('heading',{name:c.ui.heading,exact:true})).toHaveCount(0);
  for(const [key,value] of Object.entries(c.defaults)){const f=c.fields[key];await expect(t.getByRole(f.select?'combobox':'textbox',{name:f.label,exact:true})).toHaveValue(String(value));}
  expect(errors).toEqual([]);
});
// Both languages exercise the exact same calculation model, independent expected amounts and eligibility handling.
const travelSlugs=['precheck-global-entry-nexus-clear-comparison','precheck-global-entry-nexus-clear-comparacion'];
for(const slug of travelSlugs)test(`functional ${slug}`,async({page})=>{
 const g=guides.find(g=>g.slug===slug);expect(g?.tool).toBeTruthy();const es=g.locale==='es';const errors=[];page.on('pageerror',e=>errors.push(e.message));expect((await page.goto(g.href)).status()).toBe(200);await checkLanguage(page,g,travelSlugs.find(s=>s!==slug));
 const t=page.locator(`[id="${g.tool.anchor}"]`);await expect(t).toBeVisible();const compare=t.getByRole('button',{name:es?'Comparar planes del hogar':'Compare household plans',exact:true}),reset=t.getByRole('button',{name:es?'Restablecer':'Reset',exact:true});
 const heading=t.getByRole('heading',{name:es?'Comparación del hogar a cinco años':'Five-year household comparison',exact:true});
 const p=id=>t.locator(`[data-plan="${id}"]`);const value=(id,key)=>p(id).locator(`[data-metric="${key}"] dd`);
 const money=x=>new Intl.NumberFormat(es?'es-US':'en-US',{style:'currency',currency:'USD'}).format(x);const num=x=>new Intl.NumberFormat(es?'es-US':'en-US',{maximumFractionDigits:2}).format(x);
 const field=key=>t.locator(`[id="${g.tool.anchor}-${key}"]`);
 await compare.click();await expect(heading).toBeVisible();await expect(t.locator('[data-plan]')).toHaveCount(8);
 await expect(value('none','cost')).toHaveText(money(0));await expect(value('pre','gross')).toHaveText(money(239.25));await expect(value('pre','credit')).toHaveText(money(120));await expect(value('pre','cost')).toHaveText(money(119.25));await expect(value('global','cost')).toHaveText(money(170));await expect(value('global','uses')).toHaveText(num(50));await expect(value('global-clear','uses')).toHaveText(num(50));await expect(value('global-clear','hours')).toHaveText(num(15));await expect(value('none-clear','gross')).toHaveText(money(1970));await expect(value('nexus','cost')).toHaveText(money(340));
 await checkMobile(page,t);await capturePopulated(page,t,slug);
 // Expand advanced sections, edit eligibility and household credit, then validate the visible results.
 await t.locator('details').nth(1).locator('summary').click();await field('nexusEligible').selectOption('no');await expect(p('nexus').locator('[data-screen="unavailable"]')).toBeVisible();await expect(value('nexus','cost')).toHaveCount(0);await expect(p('nexus-clear').locator('[data-screen="unavailable"]')).toBeVisible();
 await field('globalEligible').selectOption('unknown');await expect(p('global').locator('[data-screen="verify"]')).toBeVisible();
 await t.locator('details').nth(2).locator('summary').click();await field('govCredit').fill('500');await expect(value('global','credit')).toHaveText(money(240));await expect(value('global','cost')).toHaveText(money(50));
 await field('guardianWaiver').selectOption('no');await expect(value('global','gross')).toHaveText(money(480));await expect(value('global','credit')).toHaveText(money(480));
 await field('adults').fill('0');await compare.click();await expect(t.getByRole('alert')).toBeVisible();await reset.click();await expect(heading).toHaveCount(0);await expect(field('adults')).toHaveValue('2');await expect(field('children')).toHaveValue('10, 15');await expect(field('govCredit')).toHaveValue('120');expect(errors).toEqual([]);
});
