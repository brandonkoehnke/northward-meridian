import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';
const M='mortgage-cash-flow-calculator', I='extra-mortgage-payment-vs-invest';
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
  const name=slug===M?'Extra payments and ownership assumptions':'Return scenarios and extra cash';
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

const region=(t,name)=>t.getByRole('region',{name,exact:true});
const row=(t,table,name)=>region(t,table).getByRole('row',{name});
const comparison='Same horizon, same cash budget';
const cashBreakdown='First month and first-year cash breakdown';
async function tableRow(t,table,name,values){await expect(row(t,table,name).getByRole('cell')).toHaveText(values);}

test(`functional ${M}`,async({page})=>{
 const t=await open(page,M);await expect(ready(t)).toHaveCount(0);await preset(t,'Monthly housing payment');await assertMetric(t,'Scheduled principal and interest','$1,438.92');await assertMetric(t,'Month 1 cash requirement','$1,963.92');await assertMetric(t,'Initial cash','$60,000.00');await capturePopulated(page,t,M);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Home purchase price')).toHaveValue('300000');
});
test(`functional ${I}`,async({page})=>{
 const t=await open(page,I);await expect(ready(t)).toHaveCount(0);await preset(t,'Zero-rate budget check');await assertMetric(t,'Matched monthly budget','$200.00');await assertMetric(t,'Invest-first minus pay-first','$0.00');await tableRow(t,comparison,/Mortgage payoff/,['6 months','12 months']);await tableRow(t,comparison,/Modeled investment balance/,['$1,200.00','$1,200.00']);await capturePopulated(page,t,I);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Current mortgage balance')).toHaveValue('240000');
});
test('foundations1 C2: purchase and direct principal modes with zero interest',async({page})=>{
 const t=await open(page,M);await radio(t,'Current or planned loan balance').check();await fill(t,[['Loan balance','1200'],['Annual note interest rate','0'],['Remaining loan term (months)','12'],['Annual property taxes','1200'],['Annual homeowners insurance','1200'],['Monthly mortgage insurance (PMI)','0'],['Monthly HOA dues','50']]);await assertMetric(t,'Scheduled principal and interest','$100.00');await assertMetric(t,'Month 1 cash requirement','$350.00');await assertMetric(t,'Initial cash','$0.00');await expect(field(t,'Home purchase price')).toHaveCount(0);
});
test('foundations1 C2: cash purchase retains ownership and reserve, ignores unused debt assumptions',async({page})=>{
 const t=await open(page,M);await preset(t,'Cash purchase');await assertMetric(t,'Scheduled principal and interest','$0.00');await assertMetric(t,'Modeled payoff','No loan');await assertMetric(t,'Month 1 outflow before reserve','$450.00');await assertMetric(t,'Month 1 cash requirement','$600.00');await assertMetric(t,'Initial cash','$303,000.00');await expect(field(t,'Annual note interest rate')).toHaveCount(0);await tableRow(t,cashBreakdown,/Maintenance reserve allocation/,['$150.00','$1,800.00']);
});
test('foundations1 C2: annual step changes and reserve allocation',async({page})=>{
 const t=await open(page,M);await preset(t,'Extra principal and rising costs');await advanced(t,M);await assertMetric(t,'Month 1 cash requirement','$2,207.25');await assertMetric(t,'Modeled payoff','100 months');await assertMetric(t,'Initial cash','$1,000.00');await disclosure(t,'Monthly housing schedule');await button(t,'Next 12 months').click();const r=row(t,'Monthly housing cash flow',/^13 /);await expect(r).toContainText('$309.00');await expect(r).toContainText('$105.00');await expect(r).toContainText('$51.00');await expect(r).toContainText('$154.50');await expect(r).toContainText('$2,226.75');await disclosure(t,'Annual ownership schedule');await capturePopulated(page,t,'foundations1-c2-mortgage-advanced');
});
test('foundations1 C2: PMI stops at payoff and ownership cash continues',async({page})=>{
 const t=await open(page,M);await preset(t,'Extra principal and rising costs');await advanced(t,M);await fill(t,[['Loan balance','1200'],['Annual note interest rate','0'],['Remaining loan term (months)','12'],['Monthly extra principal','100'],['Last month of PMI','12'],['Projection horizon (months)','8']]);await assertMetric(t,'Modeled payoff','6 months');await tableRow(t,cashBreakdown,/^PMI /,['$75.00','$450.00']);await disclosure(t,'Monthly housing schedule');await expect(row(t,'Monthly housing cash flow',/^7 /)).toContainText('$600.00');await expect(row(t,'Monthly housing cash flow',/^7 /).getByRole('cell').last()).toHaveText('$0.00');
});
test('foundations1 C2: invalid down payment suppresses stale calculation and exports',async({page})=>{
 const t=await open(page,M);await preset(t,'Monthly housing payment');await field(t,'Down payment').fill('300001');await expect(field(t,'Down payment')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download mortgage CSV')).toHaveCount(0);await expect(button(t,'Copy summary')).toHaveCount(0);await capturePopulated(page,t,'foundations1-c2-mortgage-invalid');await field(t,'Down payment').fill('60000');await assertMetric(t,'Month 1 cash requirement','$1,963.92');
});
test('foundations1 C2: invalid advanced ownership assumptions and manual PMI stop',async({page})=>{
 const t=await open(page,M);await preset(t,'Monthly housing payment');const d=t.locator('[data-nm-advanced="Extra payments and ownership assumptions"]');await advanced(t,M);await field(t,'Annual property tax change').fill('-100');await expect(field(t,'Annual property tax change')).toHaveAttribute('aria-invalid','true');await expect(d).toHaveAttribute('open','');await expect(ready(t)).toHaveCount(0);await field(t,'Annual property tax change').fill('0');await field(t,'Last month of PMI').fill('0');await assertMetric(t,'Month 1 cash requirement','$1,888.92');
});
test('foundations1 C2: long high-rate fixed-term schedule has no false residual debt',async({page})=>{
 const t=await open(page,M);await preset(t,'Monthly housing payment');await field(t,'Annual note interest rate').fill('100');await assertMetric(t,'Modeled payoff','360 months');await assertMetric(t,'Remaining loan','$0.00');
});
test('foundations1 C2: annual grouping and mortgage CSV with partial last year',async({page})=>{
 const t=await open(page,M);await preset(t,'Monthly housing payment');await advanced(t,M);await field(t,'Projection horizon (months)').fill('13');await disclosure(t,'Annual ownership schedule');await expect(row(t,'Annual housing cash and remaining debt',/^2 /).getByRole('cell').first()).toHaveText('1');const csv=await downloaded(page,button(t,'Download mortgage CSV'));expect(csv.name).toBe('nm-mortgage-cash-flow.csv');const rows=csv.text.trim().split(/\r?\n/);expect(rows).toHaveLength(14);const v=rows[1].split(',').map(Number);expect(v[1]).toBeCloseTo(1438.9212603666,8);expect(v[3]).toBe(1200);expect(v[5]).toBe(300);expect(v[12]).toBeCloseTo(1963.9212603666,8);expect(csv.text).not.toMatch(/NaN|Infinity/);
});
test('foundations1 C2: signed terminal comparison and effective annual hurdle',async({page})=>{
 const t=await open(page,I);await preset(t,'Compare a monthly surplus');await assertMetric(t,'Invest-first minus pay-first','-$421.77');await assertMetric(t,'Difference in start-period dollars','-$313.84');await assertMetric(t,'Break-even annual return','6.167781%');await tableRow(t,comparison,/Remaining debt/,['$151,681.94','$200,845.74']);await tableRow(t,comparison,/Modeled investment balance/,['$0.00','$48,742.03']);
});
test('foundations1 C2: zero-rate midpoint has different liquidity but equal net position',async({page})=>{
 const t=await open(page,I);await preset(t,'Zero-rate budget check');await field(t,'Comparison horizon (months)').fill('6');await tableRow(t,comparison,/Remaining debt/,['$0.00','$600.00']);await tableRow(t,comparison,/Modeled investment balance/,['$0.00','$600.00']);await tableRow(t,comparison,/Portfolio less debt/,['$0.00','$0.00']);await assertMetric(t,'Invest-first minus pay-first','$0.00');
});
test('foundations1 C2: matched windfall, early payoff and reinvestment',async({page})=>{
 const t=await open(page,I);await preset(t,'Windfall and early payoff');await advanced(t,I);await assertMetric(t,'Invest-first minus pay-first','$103.89');await assertMetric(t,'Total matched cash budget','$29,146.50');await tableRow(t,comparison,/Mortgage payoff/,['15 months','24 months']);await tableRow(t,comparison,/Modeled investment balance/,['$17,836.09','$17,939.98']);await disclosure(t,'Investment growth and return scenarios');await capturePopulated(page,t,'foundations1-c2-invest-advanced');
});
test('foundations1 C2: exact hurdle ties and neighboring rates reverse the sign',async({page})=>{
 const t=await open(page,I);await preset(t,'Compare a monthly surplus');await field(t,'Assumed net annual investment return').fill('4');await assertMetric(t,'Invest-first minus pay-first','-$5,155.03');await field(t,'Assumed net annual investment return').fill('6.167781186449957');await assertMetric(t,'Invest-first minus pay-first','$0.00');await field(t,'Assumed net annual investment return').fill('8');await assertMetric(t,'Invest-first minus pay-first','$4,873.48');
});
test('foundations1 C2: zero surplus or final-month-only allocation has no distinct hurdle',async({page})=>{
 const t=await open(page,I);await preset(t,'Compare a monthly surplus');await field(t,'Monthly surplus').fill('0');await assertMetric(t,'Break-even annual return','No distinct crossing');await assertMetric(t,'Invest-first minus pay-first','$0.00');await advanced(t,I);await button(t,'Add extra payment').click();await fill(t,[['Extra payment 1 month','120'],['Extra payment 1 amount','300']]);await assertMetric(t,'Break-even annual return','No distinct crossing');await assertMetric(t,'Invest-first minus pay-first','$0.00');await field(t,'Extra payment 1 month').fill('119');await assertMetric(t,'Break-even annual return','6.167781%');
});
test('foundations1 C2: duplicate post-payoff events and capped final payments allocate all cash',async({page})=>{
 const t=await open(page,I);await preset(t,'Zero-rate budget check');await field(t,'Comparison horizon (months)').fill('14');await advanced(t,I);await button(t,'Add extra payment').click();await fill(t,[['Extra payment 1 month','14'],['Extra payment 1 amount','200']]);await button(t,'Add extra payment').click();await fill(t,[['Extra payment 2 month','14'],['Extra payment 2 amount','300']]);await assertMetric(t,'Total matched cash budget','$3,300.00');await tableRow(t,comparison,/Modeled investment balance/,['$2,100.00','$2,100.00']);await disclosure(t,'Monthly allocation schedule');await button(t,'Next 12 months').click();await expect(row(t,'Monthly cash allocation',/^14 /)).toContainText('$700.00');
});
test('foundations1 C2: invalid investment return and event month withhold results',async({page})=>{
 const t=await open(page,I);await preset(t,'Windfall and early payoff');await field(t,'Assumed net annual investment return').fill('-100');await expect(field(t,'Assumed net annual investment return')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download comparison CSV')).toHaveCount(0);await capturePopulated(page,t,'foundations1-c2-invest-invalid');await field(t,'Assumed net annual investment return').fill('8');await advanced(t,I);await field(t,'Extra payment 1 month').fill('37');await expect(ready(t)).toHaveCount(0);await expect(field(t,'Extra payment 1 month')).toHaveAttribute('aria-invalid','true');await field(t,'Extra payment 1 month').fill('3');await assertMetric(t,'Invest-first minus pay-first','$103.89');
});
test('foundations1 C2: sensitivity holds loan, horizon and budget fixed',async({page})=>{
 const t=await open(page,I);await preset(t,'Compare a monthly surplus');await disclosure(t,'Investment growth and return scenarios');await tableRow(t,'Sensitivity to assumed net annual return',/Lower return/,['4%','-$5,155.03']);await tableRow(t,'Sensitivity to assumed net annual return',/Higher return/,['8%','$4,873.48']);await field(t,'Assumed net annual investment return').fill('-20');await expect(metric(t,'Invest-first minus pay-first')).toHaveText(/^-/);await advanced(t,I);await field(t,'Assumed annual inflation').fill('-10');await expect(metric(t,'Difference in start-period dollars')).toHaveText(/^-/);await assertMetric(t,'Matched monthly budget','$1,738.92');
});
test('foundations1 C2: comparison CSV preserves cash conservation and separate strategies',async({page})=>{
 const t=await open(page,I);await preset(t,'Zero-rate budget check');const csv=await downloaded(page,button(t,'Download comparison CSV'));expect(csv.name).toBe('nm-mortgage-invest-comparison.csv');const rows=csv.text.trim().split(/\r?\n/);expect(rows).toHaveLength(25);expect(csv.text).toContain('"pay",6,200,200,0,0,0,0,0,0');expect(csv.text).toContain('"invest",6,200,100,100,0,0,600,600,0');await disclosure(t,'Monthly allocation schedule');await t.getByLabel('Schedule to inspect',{exact:true}).selectOption('invest');await expect(row(t,'Monthly cash allocation',/^6 /)).toContainText('$600.00');await expect(button(t,'Next 12 months')).toBeDisabled();
});
test('foundations1 C2: copy feedback, print selection mock and cleanup',async({page})=>{
 for(const [slug,name,value] of [[M,'Monthly housing payment','$1,963.92'],[I,'Windfall and early payoff','$103.89']]){
 const t=await open(page,slug);await preset(t,name);await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__c2Copied=text;}}}));await button(t,'Copy summary').click();await expect.poll(()=>page.evaluate(()=>window.__c2Copied)).toContain(value);await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}}));await button(t,'Copy summary').click();await expect(t.getByText(/Could not copy automatically/)).toBeVisible();const section=await disclosure(t,'Summary to copy');await page.evaluate(()=>{window.print=()=>{};});await button(section,'Print summary').click();const sheet=page.locator('[data-nm-print-active]');await expect(sheet).toHaveCount(1);await expect(sheet).toContainText(value);await page.emulateMedia({media:'print'});await expect(sheet.locator('.nm-print-heading')).toBeVisible();await expect(button(section,'Print summary')).toBeHidden();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});await expect(sheet).toHaveCount(0);
 }
});
test('foundations1 C2: all six public examples load fixed values and clean canonicals',async({page})=>{
 for(const [slug,id,label,value] of [[M,'mortgage-payment-v1','Month 1 cash requirement','$1,963.92'],[M,'mortgage-ownership-v1','Modeled payoff','100 months'],[M,'cash-home-v1','Initial cash','$303,000.00'],[I,'mortgage-surplus-v1','Invest-first minus pay-first','-$421.77'],[I,'equal-budget-zero-v1','Matched monthly budget','$200.00'],[I,'mortgage-windfall-v1','Invest-first minus pay-first','$103.89']]){const t=await open(page,slug,'?preset='+id);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Public example loaded');await assertMetric(t,label,value);await expect(ready(t)).toHaveCount(1);await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',origin+'/guides/'+slug);}
});
test('foundations1 C2: public share ignores private values and rejects unknown or mixed query state',async({page})=>{
 const t=await open(page,I,'?preset=mortgage-surplus-v1');await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Compare a monthly surplus');await field(t,'Current mortgage balance').fill('918273.61');await disclosure(t,'Load or share a public example');await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__c2Link=text;}}}));await button(t,'Copy link: Compare a monthly surplus').click();await expect.poll(()=>page.evaluate(()=>window.__c2Link)).toBe(origin+'/guides/'+I+'?preset=mortgage-surplus-v1#nm-'+I);await page.evaluate(slug=>history.pushState({},'',`/guides/${slug}?preset=equal-budget-zero-v1`),I);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Zero-rate budget check');await assertMetric(t,'Matched monthly budget','$200.00');await page.goBack();await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Compare a monthly surplus');await assertMetric(t,'Invest-first minus pay-first','-$421.77');for(const query of ['?preset=unknown','?preset=mortgage-surplus-v1&balance=918273.61','?preset=mortgage-surplus-v1&preset=mortgage-surplus-v1']){const clean=await open(page,I,query);await expect(clean.locator('[data-nm-public-preset-arrival]')).toContainText('Unrecognized link');await expect(ready(clean)).toHaveCount(0);}
});
test('foundations1 C2: directory aliases, tasks, favorites and no-JS inventory',async({page,browser,baseURL})=>{
 await page.goto('/tools');for(const [slug,queries] of [[M,['mortgage payment calculator','PITI calculator','mortgage calculator with taxes and insurance']],[I,['pay mortgage early or invest','mortgage payoff vs investing','break even investment return']]])for(const query of queries){await page.getByLabel('Search tools',{exact:true}).fill(query);await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();}await page.getByRole('button',{name:'Clear filters',exact:true}).click();await page.getByLabel('Filter by task',{exact:true}).selectOption('loan-debt');for(const slug of [M,I])await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();await page.getByRole('button',{name:'Save tool: Mortgage Cash-Flow Planner',exact:true}).click();await page.reload();await page.getByLabel('Your tools',{exact:true}).selectOption('favorites');await expect(page.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(1);const context=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await context.newPage();await p.goto('/tools');await expect(p.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(guides.filter(g=>g.published&&g.locale==='en'&&g.tool).length);for(const [slug,name] of [[M,'Home purchase price'],[I,'Current mortgage balance']]){await p.goto('/guides/'+slug);await expect(p.getByRole('spinbutton',{name,exact:true})).toBeDisabled();}}finally{await context.close();}
});
for(const [slug,presetName,privateField,defaultValue] of [[M,'Monthly housing payment','Home purchase price','300000'],[I,'Compare a monthly surplus','Current mortgage balance','240000']]){
 test(`foundations1 C2: ${slug} private values never enter URLs, storage or requests`,async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??'',method:r.method()}));const t=await open(page,slug);await preset(t,presetName);await field(t,privateField).fill('918273.61');await expect(ready(t)).toHaveCount(1);expect(new URL(page.url()).search).toBe('');expect(new URL(page.url()).hash).toBe('');const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toMatch(/918273|918,273/);expect(JSON.stringify(requests)).not.toMatch(/918273|918,273/);expect(requests.every(r=>new URL(r.url).origin===new URL(page.url()).origin&&['GET','HEAD'].includes(r.method)&&!r.body)).toBe(true);await page.reload();await expect(field(t,privateField)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);
 });
 test(`foundations1 C2: ${slug} responsive advanced controls, labels and keyboard navigation`,async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,slug);await preset(t,slug===M?'Extra principal and rising costs':'Windfall and early payoff');const jump=button(t,'View results');await expect(jump).toBeEnabled();await jump.focus();await expect(jump).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator(`#nm-${slug}-results`)).toBeFocused();expect(new URL(page.url()).hash).toBe('');await advanced(t,slug);await disclosure(t,slug===M?'Monthly housing schedule':'Monthly allocation schedule');for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const size=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(size.scroll).toBeLessThanOrEqual(size.client+1);}for(const control of await t.locator('input:visible,select:visible').all())expect(await control.evaluate(el=>Boolean(el.getAttribute('aria-label')||el.labels?.length))).toBe(true);
 });
}
test('foundations1 C2: blocked storage leaves both calculators and search usable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{configurable:true,value:()=>{throw Error('storage blocked');}});Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value:()=>{throw Error('storage blocked');}});});for(const [slug,name,label,value] of [[M,'Monthly housing payment','Month 1 cash requirement','$1,963.92'],[I,'Windfall and early payoff','Invest-first minus pay-first','$103.89']]){const t=await open(page,slug);await preset(t,name);await assertMetric(t,label,value);}await page.goto('/tools');await page.getByLabel('Search tools',{exact:true}).fill('mortgage payment calculator');await expect(page.locator(`a[href="/guides/${M}#nm-${M}"]`)).toBeVisible();
});
