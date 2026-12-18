import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';
const D='debt-payoff-strategy-calculator', C='effective-compensation-calculator';
const origin='https://www.northwardmeridian.com';
const button=(t,name)=>t.getByRole('button',{name,exact:true});
const field=(t,name)=>t.getByRole('spinbutton',{name,exact:true});
const metric=(t,name)=>t.locator(`[data-metric=${JSON.stringify(name)}]`).locator('p').nth(1);
const ready=t=>t.locator('[data-nm-result="ready"]');
const radio=(t,name)=>t.getByRole('radio',{name,exact:true});
async function open(page,slug,query=''){
  expect((await page.goto(`/guides/${slug}${query}`)).status()).toBe(200);
  const t=page.locator(`#nm-${slug}`);await expect(t.getByRole('spinbutton').first()).toBeEnabled();return t;
}
async function disclosure(t,label){
  const node=t.locator('details').filter({has:t.page().locator('summary').filter({hasText:new RegExp('^'+label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')})});
  if(!await node.evaluate(el=>el.open))await node.locator(':scope > summary').click();return node;
}
async function advanced(t,slug){
  const name=slug===D?'Multiple debts, minimums and windfalls':'PTO, actual hours, bonus and benefits';
  const node=t.locator(`[data-nm-advanced=${JSON.stringify(name)}]`);
  if(!await node.evaluate(el=>el.open))await node.locator(':scope > summary').click();return node;
}
async function preset(t,name){
  const node=await disclosure(t,'Load or share a public example');await button(t,name).click();
  await expect(t.locator('[data-nm-preset-notice]').first()).toContainText('Loaded '+name);await expect(ready(t)).toHaveCount(1);await node.locator(':scope > summary').click();
}
async function downloaded(page,control){
  const promise=page.waitForEvent('download');await control.click();const download=await promise;expect(await download.failure()).toBeNull();return {name:download.suggestedFilename(),text:await fs.readFile(await download.path(),'utf8')};
}
const fill=async(t,entries)=>{for(const [name,value] of entries)await field(t,name).fill(value);};
const assertMetric=async(t,name,value)=>await expect(metric(t,name)).toHaveText(value);

test(`functional ${D}`,async({page})=>{
  const t=await open(page,D);await expect(ready(t)).toHaveCount(0);await preset(t,'Zero-rate rollover');
  await assertMetric(t,'Debt-free month','2 months');await assertMetric(t,'First debt cleared','1 month');await assertMetric(t,'Interest accrued','$0.00');await assertMetric(t,'Actual cash paid','$300.00');
  await capturePopulated(page,t,D);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Debt 1 balance')).toHaveValue('3000');
});
test(`functional ${C}`,async({page})=>{
  const t=await open(page,C);await expect(ready(t)).toHaveCount(0);await preset(t,'Salary conversion');
  await assertMetric(t,'Base hourly equivalent','$25.00/hr');await assertMetric(t,'Annual base pay','$52,000.00');await assertMetric(t,'Effective cash per worked hour','$25.00/hr');
  await capturePopulated(page,t,C);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Annual base salary')).toHaveValue('52000');
});
test('foundations1 B2: single balance supports simple credit-card payoff',async({page})=>{
  const t=await open(page,D);await preset(t,'Single-debt example');await assertMetric(t,'Debt-free month','18 months');await assertMetric(t,'Interest accrued','$424.15');await assertMetric(t,'Actual cash paid','$3,424.15');
  await field(t,'Debt 1 annual interest rate').fill('0');await assertMetric(t,'Debt-free month','15 months');await assertMetric(t,'Interest accrued','$0.00');
});
test('foundations1 B2: compare same budget and windfall across strategies; custom ordering works',async({page})=>{
  const t=await open(page,D);await preset(t,'Two debts and windfall');await assertMetric(t,'Debt-free month','10 months');await assertMetric(t,'First debt cleared','8 months');await assertMetric(t,'Interest accrued','$230.05');
  await advanced(t,D);await radio(t,'Snowball').check();await assertMetric(t,'First debt cleared','4 months');await assertMetric(t,'Interest accrued','$283.78');
  await radio(t,'Custom order').check();await assertMetric(t,'Interest accrued','$283.78');await button(t,'Move debt 2 up').click();await assertMetric(t,'Interest accrued','$230.05');
  await expect(field(t,'Debt 2 balance')).toBeVisible();await expect(field(t,'Debt 1 balance')).toBeVisible();
  await disclosure(t,'Monthly debt schedule');await t.getByLabel('Schedule detail',{exact:true}).selectOption('2');await expect(t.getByRole('table',{name:'Debt 2 monthly allocation'})).toBeVisible();
  await capturePopulated(page,t,'foundations1-b2-debt-advanced');
});
test('foundations1 B2: capped minima, same-month rollover, duplicate and post-payoff windfalls',async({page})=>{
  const t=await open(page,D);await preset(t,'Zero-rate rollover');await advanced(t,D);
  await fill(t,[['Debt 1 balance','20'],['Debt 1 fixed minimum','100'],['Debt 2 balance','100'],['Monthly debt budget','100']]);
  await button(t,'Add extra payment').click();await fill(t,[['Extra payment 1 month','1'],['Extra payment 1 amount','100']]);
  await button(t,'Add extra payment').click();await fill(t,[['Extra payment 2 month','3'],['Extra payment 2 amount','200']]);
  await assertMetric(t,'Debt-free month','1 month');await assertMetric(t,'Actual cash paid','$120.00');await assertMetric(t,'Unused scheduled windfalls','$280.00');
  await button(t,'Add extra payment').click();await fill(t,[['Extra payment 3 month','1'],['Extra payment 3 amount','50']]);await assertMetric(t,'Unused scheduled windfalls','$330.00');
  await button(t,'Remove extra payment 3').click();await assertMetric(t,'Unused scheduled windfalls','$280.00');
});
test('foundations1 B2: under-budget and invalid debt drafts withhold stale exports',async({page})=>{
  const t=await open(page,D);await preset(t,'Zero-rate rollover');await advanced(t,D);await field(t,'Monthly debt budget').fill('99');
  await expect(field(t,'Monthly debt budget')).toHaveAttribute('aria-invalid','true');await expect(t.getByText(/recurring budget cannot cover/)).toBeVisible();await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download debt CSV')).toHaveCount(0);
  await button(t,'Add extra payment').click();await field(t,'Extra payment 1 amount').fill('1000');await expect(ready(t)).toHaveCount(0);await expect(t.getByText(/one-off windfall does not resolve/)).toBeVisible();
  await capturePopulated(page,t,'foundations1-b2-debt-invalid');await field(t,'Monthly debt budget').fill('150');await expect(ready(t)).toHaveCount(1);
  await field(t,'Debt 2 balance').fill('-10');await expect(field(t,'Debt 2 balance')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);
});
test('foundations1 B2: unpaid interest and incomplete projection are not lifetime savings',async({page})=>{
  const t=await open(page,D);await advanced(t,D);await fill(t,[['Debt 1 balance','1000'],['Debt 1 annual interest rate','24'],['Monthly debt budget','5'],['Projection horizon (months)','6']]);
  await assertMetric(t,'Debt-free month','Not reached');await assertMetric(t,'Remaining debt','$1,094.62');await assertMetric(t,'Interest accrued','$124.62');await assertMetric(t,'Actual cash paid','$30.00');
  await expect(t.getByText(/Unpaid interest increases/)).toBeVisible();await expect(t.getByText(/At least one strategy does not pay off in 6 months/)).toBeVisible();await expect(t.getByText(/Compared with snowball/)).toHaveCount(0);
});
test('foundations1 B2: adding and removing numbered debts preserves stable custom order',async({page})=>{
  const t=await open(page,D);await advanced(t,D);await fill(t,[['Debt 1 balance','100'],['Debt 1 annual interest rate','0'],['Monthly debt budget','75'],['Debt 1 fixed minimum','0']]);
  await button(t,'Add debt').click();await fill(t,[['Debt 2 balance','100'],['Debt 2 fixed minimum','0']]);
  await radio(t,'Custom order').check();await button(t,'Move debt 2 up').click();await expect(button(t,'Move debt 2 up')).toBeDisabled();await assertMetric(t,'Debt-free month','3 months');
  await disclosure(t,'Monthly debt schedule');await t.getByLabel('Schedule detail',{exact:true}).selectOption('2');const row=t.getByRole('table',{name:'Debt 2 monthly allocation'}).getByRole('row').nth(1);await expect(row).toContainText('$75.00');await expect(row).toContainText('$25.00');
  await button(t,'Remove debt 2').click();await assertMetric(t,'Debt-free month','2 months');await expect(button(t,'Remove debt 1')).toBeDisabled();
});
test('foundations1 B2: calendar and paginated schedule with precise allocation CSV',async({page})=>{
  const t=await open(page,D);await preset(t,'Single-debt example');await advanced(t,D);await t.getByLabel('First payment month (optional)',{exact:true}).fill('2027-12');
  await disclosure(t,'Monthly debt schedule');await expect(t.getByRole('table',{name:'Monthly total cash and balances'})).toContainText('2027-12');await button(t,'Next 12 months').click();await expect(t.getByText('Rows 13-18 of 18',{exact:true})).toBeVisible();await expect(t.getByRole('table',{name:'Monthly total cash and balances'})).toContainText('2028-12');
  await preset(t,'Zero-rate rollover');const csv=await downloaded(page,button(t,'Download debt CSV'));expect(csv.name).toBe('nm-debt-schedules.csv');expect(csv.text).toContain('"Avalanche",1,"Month 1","All debts",300,0,100,50,150,0,150,0,150,150,0,0,0');expect(csv.text).toContain('"Snowball"');expect(csv.text).toContain('"Custom order"');
});
test('foundations1 B2: paid leave, cash bonus and noncash benefits use distinct denominators',async({page})=>{
  const t=await open(page,C);await preset(t,'Salary with PTO and benefits');await assertMetric(t,'Base hourly equivalent','$25.00/hr');await assertMetric(t,'Effective cash per worked hour','$27.00/hr');await assertMetric(t,'Total compensation per worked hour','$30.00/hr');await assertMetric(t,'Gross annual cash','$54,000.00');await assertMetric(t,'Modeled annual compensation','$60,000.00');
  await advanced(t,C);await disclosure(t,'Actual-hours sensitivity');const table=t.getByRole('table',{name:'Hold annual compensation fixed; vary actual regular hours'});await expect(table).toContainText('$30.86/hr');await expect(table).toContainText('$26.67/hr');
  await field(t,'Actual hours per worked week').fill('50');await assertMetric(t,'Effective cash per worked hour','$21.60/hr');await assertMetric(t,'Modeled annual compensation','$60,000.00');
});
test('foundations1 B2: hourly overtime is added once and only in worked weeks',async({page})=>{
  const t=await open(page,C);await preset(t,'Hourly with overtime');await assertMetric(t,'Annual base pay','$50,000.00');await assertMetric(t,'Gross annual cash','$59,000.00');await assertMetric(t,'Effective cash per worked hour','$27.31/hr');
  await advanced(t,C);await expect(t.getByRole('table',{name:'Pay and time breakdown'})).toContainText('2,160');await expect(t.getByRole('table',{name:'Pay and time breakdown'})).toContainText('$9,000.00');await capturePopulated(page,t,'foundations1-b2-compensation-advanced');
  await radio(t,'Salary to hourly').check();await assertMetric(t,'Annual base pay','$52,000.00');await assertMetric(t,'Gross annual cash','$52,000.00');await expect(field(t,'Additional overtime hours per worked week')).toHaveCount(0);
});
test('foundations1 B2: paid weeks, blank actual-hours override and salary/hourly round trip',async({page})=>{
  const t=await open(page,C);await fill(t,[['Annual base salary','48000'],['Paid weeks per year','48']]);await assertMetric(t,'Base hourly equivalent','$25.00/hr');
  await advanced(t,C);await field(t,'PTO weeks within paid weeks').fill('2');await assertMetric(t,'Annual base pay','$48,000.00');await assertMetric(t,'Effective cash per worked hour','$26.09/hr');
  await radio(t,'Hourly to annual salary').check();await field(t,'Base hourly pay').fill('25');await assertMetric(t,'Annual base pay','$48,000.00');await field(t,'Regular paid hours per week').fill('30');await assertMetric(t,'Annual base pay','$36,000.00');await assertMetric(t,'Effective cash per worked hour','$26.09/hr');
});
test('foundations1 B2: invalid PTO, worked-hour cap and invalid pay clear exports',async({page})=>{
  const t=await open(page,C);await preset(t,'Salary with PTO and benefits');await advanced(t,C);await field(t,'PTO weeks within paid weeks').fill('53');
  await expect(field(t,'PTO weeks within paid weeks')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download compensation CSV')).toHaveCount(0);await capturePopulated(page,t,'foundations1-b2-compensation-invalid');
  await field(t,'PTO weeks within paid weeks').fill('2');await expect(ready(t)).toHaveCount(1);await radio(t,'Hourly to annual salary').check();await field(t,'Actual regular hours per worked week').fill('160');await field(t,'Additional overtime hours per worked week').fill('9');await expect(field(t,'Additional overtime hours per worked week')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);
  await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await field(t,'Annual base salary').fill('');await expect(field(t,'Annual base salary')).toHaveAttribute('aria-invalid','true');
});
test('foundations1 B2: zero actual work leaves annual figures available but no hourly effective rate',async({page})=>{
  const t=await open(page,C);await advanced(t,C);await field(t,'PTO weeks within paid weeks').fill('52');await assertMetric(t,'Annual base pay','$52,000.00');await assertMetric(t,'Base hourly equivalent','$25.00/hr');await assertMetric(t,'Effective cash per worked hour','Not available');await assertMetric(t,'Total compensation per worked hour','Not available');await expect(t.getByText(/Actual annual worked hours are zero/)).toBeVisible();
});
test('foundations1 B2: compensation CSV preserves pay, overtime and actual work independently',async({page})=>{
  const t=await open(page,C);await preset(t,'Hourly with overtime');const csv=await downloaded(page,button(t,'Download compensation CSV'));expect(csv.name).toBe('nm-compensation.csv');expect(csv.text).toContain('"overtime_pay",9000,"USD"');expect(csv.text).toContain('"annual_worked_hours",2160,"hours"');expect(csv.text).toContain('"cash",59000,"USD"');expect(csv.text).not.toMatch(/NaN|Infinity/);
});
test('foundations1 B2: copy feedback, native print selection mock and cleanup',async({page})=>{
  for(const [slug,name,value] of [[D,'Two debts and windfall','$230.05'],[C,'Salary with PTO and benefits','$60,000.00']]){
    const t=await open(page,slug);await preset(t,name);await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__b2Copied=text;}}}));await button(t,'Copy summary').click();await expect.poll(()=>page.evaluate(()=>window.__b2Copied)).toContain(value);
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}}));await button(t,'Copy summary').click();await expect(t.getByText(/Could not copy automatically/)).toBeVisible();
    const section=await disclosure(t,'Summary to copy');await page.evaluate(()=>{window.print=()=>{};});await button(section,'Print summary').click();const sheet=page.locator('[data-nm-print-active]');await expect(sheet).toHaveCount(1);await expect(sheet).toContainText(value);await page.emulateMedia({media:'print'});await expect(sheet.locator('.nm-print-heading')).toBeVisible();await expect(button(section,'Print summary')).toBeHidden();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});await expect(sheet).toHaveCount(0);
  }
});
test('foundations1 B2: all six public examples arrive with canonical clean URLs',async({page})=>{
  for(const [slug,id,label,value] of [[D,'single-debt-v1','Interest accrued','$424.15'],[D,'two-debt-windfall-v1','Interest accrued','$230.05'],[D,'zero-rate-rollover-v1','Debt-free month','2 months'],[C,'salary-base-v1','Base hourly equivalent','$25.00/hr'],[C,'salary-pto-benefits-v1','Total compensation per worked hour','$30.00/hr'],[C,'hourly-overtime-v1','Gross annual cash','$59,000.00']]){
    const t=await open(page,slug,'?preset='+id);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Public example loaded');await assertMetric(t,label,value);await expect(ready(t)).toHaveCount(1);await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',origin+'/guides/'+slug);
  }
});
test('foundations1 B2: fixed public share ignores private values, invalid query and history',async({page})=>{
  const t=await open(page,C,'?preset=salary-base-v1');await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Salary conversion');await field(t,'Annual base salary').fill('918273.61');await disclosure(t,'Load or share a public example');await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__b2Link=text;}}}));await button(t,'Copy link: Salary conversion').click();await expect.poll(()=>page.evaluate(()=>window.__b2Link)).toBe(origin+'/guides/'+C+'?preset=salary-base-v1#nm-'+C);
  await page.evaluate(slug=>history.pushState({},'',`/guides/${slug}?preset=salary-pto-benefits-v1`),C);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Salary with PTO and benefits');await assertMetric(t,'Total compensation per worked hour','$30.00/hr');await page.goBack();await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Salary conversion');await assertMetric(t,'Base hourly equivalent','$25.00/hr');
  for(const query of ['?preset=unknown','?preset=salary-base-v1&salary=918273.61','?preset=salary-base-v1&preset=salary-base-v1']){const clean=await open(page,C,query);await expect(clean.locator('[data-nm-public-preset-arrival]')).toContainText('Unrecognized link');await expect(ready(clean)).toHaveCount(0);}
});
test('foundations1 B2: search aliases, debt and job task filters, no-JS inventory',async({page,browser,baseURL})=>{
  await page.goto('/tools');for(const [slug,queries] of [[D,['debt snowball','debt avalanche','credit card payoff','windfalls']],[C,['salary to hourly','hourly to salary','total compensation','PTO','benefits']]])for(const query of queries){await page.getByLabel('Search tools',{exact:true}).fill(query);await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();}
  await page.getByRole('button',{name:'Clear filters',exact:true}).click();for(const [slug,task] of [[D,'loan-debt'],[C,'job-change']]){await page.getByLabel('Filter by task',{exact:true}).selectOption(task);await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();}
  await page.getByRole('button',{name:'Save tool: Effective Compensation Calculator',exact:true}).click();await page.reload();await page.getByLabel('Your tools',{exact:true}).selectOption('favorites');await expect(page.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(1);
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await context.newPage();await p.goto('/tools');await expect(p.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(guides.filter(g=>g.published&&g.locale==='en'&&g.tool).length);for(const [slug,name] of [[D,'Debt 1 balance'],[C,'Annual base salary']]){await p.goto('/guides/'+slug);await expect(p.getByRole('spinbutton',{name,exact:true})).toBeDisabled();}}finally{await context.close();}
});
for(const [slug,presetName,privateField,defaultValue] of [[D,'Zero-rate rollover','Debt 1 balance','3000'],[C,'Salary conversion','Annual base salary','52000']]){
  test(`foundations1 B2: ${slug} private values never enter URLs, storage or requests`,async({page})=>{
    const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??'',method:r.method()}));const t=await open(page,slug);await preset(t,presetName);await field(t,privateField).fill('918273.61');await expect(ready(t)).toHaveCount(1);expect(new URL(page.url()).search).toBe('');expect(new URL(page.url()).hash).toBe('');const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toMatch(/918273|918,273/);expect(JSON.stringify(requests)).not.toMatch(/918273|918,273/);expect(requests.every(r=>new URL(r.url).origin===new URL(page.url()).origin&&['GET','HEAD'].includes(r.method)&&!r.body)).toBe(true);await page.reload();await expect(field(t,privateField)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);
  });
  test(`foundations1 B2: ${slug} responsive advanced controls, labels and keyboard result navigation`,async({page})=>{
    await page.setViewportSize({width:320,height:800});const t=await open(page,slug);await preset(t,presetName);const jump=button(t,'View results');await expect(jump).toBeEnabled();await jump.focus();await expect(jump).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator(`#nm-${slug}-results`)).toBeFocused();expect(new URL(page.url()).hash).toBe('');await advanced(t,slug);await disclosure(t,slug===D?'Monthly debt schedule':'Actual-hours sensitivity');
    for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const size=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(size.scroll).toBeLessThanOrEqual(size.client+1);}
    for(const control of await t.locator('input:visible,select:visible').all())expect(await control.evaluate(el=>Boolean(el.getAttribute('aria-label')||el.labels?.length))).toBe(true);
  });
}
test('foundations1 B2: blocked storage leaves both tools and directory search usable',async({page})=>{
  await page.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{configurable:true,value:()=>{throw Error('storage blocked');}});Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value:()=>{throw Error('storage blocked');}});});
  for(const [slug,name,label,value] of [[D,'Zero-rate rollover','Debt-free month','2 months'],[C,'Salary with PTO and benefits','Total compensation per worked hour','$30.00/hr']]){const t=await open(page,slug);await preset(t,name);await assertMetric(t,label,value);}await page.goto('/tools');await page.getByLabel('Search tools',{exact:true}).fill('salary to hourly');await expect(page.locator(`a[href="/guides/${C}#nm-${C}"]`)).toBeVisible();
});
