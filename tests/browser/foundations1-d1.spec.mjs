import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';
const O='opportunity-cost-calculator', T='time-value-of-money-calculator';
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
  const name=slug===O?'Recurring cash, inflation and debt':'Regular cash flows and timing';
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

const comparison='Compare alternatives at the same horizon';
const region=(t,name)=>t.getByRole('region',{name,exact:true});
const row=(t,table,name)=>region(t,table).getByRole('row',{name});
async function tableRow(t,name,values){await expect(row(t,comparison,name).getByRole('cell')).toHaveText(values);}
const select=(t,name)=>t.getByLabel(name,{exact:true});
test(`functional ${O}`,async({page})=>{
 const t=await open(page,O);await expect(ready(t)).toHaveCount(0);await preset(t,'One-time purchase');await assertMetric(t,'Invest instead of spend','$1,276.28');await assertMetric(t,'Foregone investment growth','$276.28');await assertMetric(t,'Total discretionary cash','$1,000.00');await capturePopulated(page,t,O);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Available cash now')).toHaveValue('1000');
});
test(`functional ${T}`,async({page})=>{
 const t=await open(page,T);await expect(ready(t)).toHaveCount(0);await preset(t,'Present value');await assertMetric(t,'Present value','$7,835.26');await assertMetric(t,'Future value','$10,000.00');await assertMetric(t,'Ending minus target','$0.00');await capturePopulated(page,t,T);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Present balance')).toHaveValue('1000');
});
test('foundations1 D1: distinguish foregone principal, negative growth and zero horizon',async({page})=>{
 const t=await open(page,O);await preset(t,'One-time purchase');await field(t,'Assumed net annual investment return').fill('-5');await assertMetric(t,'Invest instead of spend','$773.78');await assertMetric(t,'Foregone investment growth','-$226.22');await field(t,'Comparison horizon (months)').fill('0');await assertMetric(t,'Invest instead of spend','$1,000.00');await assertMetric(t,'Foregone investment growth','$0.00');await field(t,'Available cash now').fill('0');await assertMetric(t,'Invest instead of spend','$0.00');
});
test('foundations1 D1: recurring spend and separate retained cash at zero return',async({page})=>{
 const t=await open(page,O);await preset(t,'Recurring spending');await assertMetric(t,'Total discretionary cash','$1,300.00');await tableRow(t,/^Assets less debt /,['$0.00','$1,300.00','$1,300.00']);await advanced(t,O);await field(t,'Assumed annual cash return').fill('5');await expect(row(t,comparison,/^Cash retained /).getByRole('cell').nth(1)).toHaveText('$1,332.26');await assertMetric(t,'Invest instead of spend','$1,300.00');
});
test('foundations1 D1: inflation applies to the common-horizon difference',async({page})=>{
 const t=await open(page,O);await preset(t,'One-time purchase');await advanced(t,O);await field(t,'Assumed annual inflation').fill('3');await assertMetric(t,'Difference in start-period dollars','$1,100.93');await assertMetric(t,'Invest instead of spend','$1,276.28');await field(t,'Assumed annual inflation').fill('0');await assertMetric(t,'Difference in start-period dollars','$1,276.28');
});
test('foundations1 D1: optional debt applies time-zero and recurring cash with equal budgets',async({page})=>{
 const t=await open(page,O);await preset(t,'Cash or debt repayment');await advanced(t,O);await assertMetric(t,'Scheduled debt payment','$100.00');await assertMetric(t,'Total matched cash budget','$3,000.00');await tableRow(t,/^Debt payoff month /,['12','12','12','3']);await tableRow(t,/^Assets less debt /,['$0.00','$1,800.00','$1,800.00','$1,800.00']);await capturePopulated(page,t,'foundations1-d1-opportunity-advanced');
});
test('foundations1 D1: immediate debt payoff allocates excess cash and preserves budget',async({page})=>{
 const t=await open(page,O);await preset(t,'Cash or debt repayment');await field(t,'Available cash now').fill('2000');await field(t,'Comparison horizon (months)').fill('0');await tableRow(t,/^Debt payoff month /,['Not reached','Not reached','Not reached','0']);await tableRow(t,/^Investment balance /,['$0.00','$0.00','$2,000.00','$800.00']);await tableRow(t,/^Remaining debt /,['$1,200.00','$1,200.00','$1,200.00','$0.00']);await tableRow(t,/^Assets less debt /,['-$1,200.00','$800.00','$800.00','$800.00']);
});
test('foundations1 D1: debt interest and original fixed payment remain distinct',async({page})=>{
 const t=await open(page,O);await preset(t,'Cash or debt repayment');await advanced(t,O);await field(t,'Annual debt note rate').fill('6');await field(t,'Assumed net annual investment return').fill('5');await field(t,'Assumed annual cash return').fill('2');await assertMetric(t,'Scheduled debt payment','$103.28');await tableRow(t,/^Interest accrued /,['$39.36','$39.36','$39.36','$5.99']);await tableRow(t,/^Assets less debt /,['$0.00','$1,822.96','$1,857.26','$1,863.61']);
});
test('foundations1 D1: invalid debt and inflation clear stale outputs; hidden debt ignored',async({page})=>{
 const t=await open(page,O);await preset(t,'Cash or debt repayment');await advanced(t,O);await field(t,'Current debt balance').fill('0');await expect(field(t,'Current debt balance')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download comparison CSV')).toHaveCount(0);await capturePopulated(page,t,'foundations1-d1-opportunity-invalid');await t.getByRole('checkbox',{name:'Include fixed-rate debt comparison'}).uncheck();await expect(ready(t)).toHaveCount(1);await assertMetric(t,'Invest instead of spend','$1,800.00');await field(t,'Assumed annual inflation').fill('-100');await expect(ready(t)).toHaveCount(0);await expect(field(t,'Assumed annual inflation')).toHaveAttribute('aria-invalid','true');
});
test('foundations1 D1: time-zero rows and paginated schedule show full cash allocation',async({page})=>{
 const t=await open(page,O);await preset(t,'Cash or debt repayment');await disclosure(t,'Monthly allocation schedule');await select(t,'Alternative to inspect').selectOption('debt');const table='Monthly use of equal cash resources';await expect(row(t,table,/^0 /)).toContainText('$600.00');await expect(row(t,table,/^3 /)).toContainText('$0.00');await button(t,'Next 12 months').click();await expect(row(t,table,/^12 /)).toContainText('$1,800.00');await expect(button(t,'Next 12 months')).toBeDisabled();await button(t,'Previous 12 months').click();await expect(button(t,'Previous 12 months')).toBeDisabled();
});
test('foundations1 D1: PV/FV round trip and annual payment timing',async({page})=>{
 const t=await open(page,T);await preset(t,'Future value');await assertMetric(t,'Future value','$1,276.28');await radio(t,'Present value').check();await field(t,'Target future balance').fill('1276.2815625');await assertMetric(t,'Present value','$1,000.00');await radio(t,'Future value').check();await advanced(t,T);await field(t,'Signed periodic payment').fill('100');await assertMetric(t,'Future value','$1,828.84');await select(t,'Payment timing').selectOption('beginning');await assertMetric(t,'Future value','$1,856.47');await capturePopulated(page,t,'foundations1-d1-tvm-advanced');
});
test('foundations1 D1: solve periodic payment with ordinary and due contributions',async({page})=>{
 const t=await open(page,T);await preset(t,'Solve monthly deposit');await assertMetric(t,'Required periodic payment','$100.00');await assertMetric(t,'Future value','$2,200.00');await field(t,'Effective annual return').fill('5');await field(t,'Target future balance').fill('2277.257752959728');await assertMetric(t,'Required periodic payment','$100.00');await advanced(t,T);await select(t,'Payment timing').selectOption('beginning');await assertMetric(t,'Required periodic payment','$99.59');
});
test('foundations1 D1: signed payment and negative balance limit',async({page})=>{
 const t=await open(page,T);await preset(t,'Future value');await field(t,'Effective annual return').fill('0');await field(t,'Number of periods').fill('10');await radio(t,'Periodic payment').check();await field(t,'Target future balance').fill('0');await assertMetric(t,'Required periodic payment','-$100.00');await assertMetric(t,'Future value','$0.00');await radio(t,'Future value').check();await advanced(t,T);await field(t,'Signed periodic payment').fill('-101');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download schedule CSV')).toHaveCount(0);
});
test('foundations1 D1: unique effective annual rate and bounded root',async({page})=>{
 const t=await open(page,T);await preset(t,'Future value');await radio(t,'Required annual return').check();await field(t,'Target future balance').fill('1276.2815625');await assertMetric(t,'Required annual return','5%');await field(t,'Target future balance').fill('1000');await assertMetric(t,'Required annual return','0%');await field(t,'Target future balance').fill('100000000');await expect(t.getByRole('alert')).toContainText('No solution within bounds');await expect(ready(t)).toHaveCount(0);
});
test('foundations1 D1: ambiguous rate, mixed sign and no period payment identification',async({page})=>{
 const t=await open(page,T);await preset(t,'Future value');await radio(t,'Required annual return').check();await fill(t,[['Present balance','0'],['Target future balance','0']]);await expect(t.getByRole('alert')).toContainText('No unique supported solution');await field(t,'Target future balance').fill('1');await expect(t.getByRole('alert')).toContainText('No solution within bounds');await field(t,'Present balance').fill('1000');await advanced(t,T);await field(t,'Signed periodic payment').fill('-1');await expect(t.getByRole('alert')).toContainText('nonnegative deposits');await radio(t,'Periodic payment').check();await fill(t,[['Number of periods','0'],['Target future balance','1000']]);await expect(t.getByRole('alert')).toContainText('No unique supported solution');await field(t,'Target future balance').fill('2000');await expect(t.getByRole('alert')).toContainText('No solution within bounds');
});
test('foundations1 D1: term finds earliest upward and downward whole periods',async({page})=>{
 const t=await open(page,T);await preset(t,'Future value');await radio(t,'Whole periods to target').check();await select(t,'Payment cadence').selectOption('monthly');await fill(t,[['Target future balance','1550'],['Maximum periods to search','12'],['Effective annual return','0']]);await advanced(t,T);await field(t,'Signed periodic payment').fill('100');await assertMetric(t,'Earliest target period','6');await assertMetric(t,'Future value','$1,600.00');await assertMetric(t,'Ending minus target','$50.00');await select(t,'Target direction').selectOption('at-most');await field(t,'Target future balance').fill('550');await field(t,'Signed periodic payment').fill('-100');await assertMetric(t,'Earliest target period','5');await assertMetric(t,'Future value','$500.00');await field(t,'Target future balance').fill('1000');await assertMetric(t,'Earliest target period','0');
});
test('foundations1 D1: invalid numeric drafts and cadence limit withhold stale exports',async({page})=>{
 const t=await open(page,T);await preset(t,'Future value');await field(t,'Effective annual return').fill('-100');await expect(field(t,'Effective annual return')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download schedule CSV')).toHaveCount(0);await capturePopulated(page,t,'foundations1-d1-tvm-invalid');await field(t,'Effective annual return').fill('5');await field(t,'Number of periods').fill('51');await expect(ready(t)).toHaveCount(0);await select(t,'Payment cadence').selectOption('monthly');await expect(ready(t)).toHaveCount(1);await expect(field(t,'Number of periods')).toHaveValue('51');await field(t,'Present balance').fill('');await expect(ready(t)).toHaveCount(0);
});
test('foundations1 D1: annual and monthly schedule and zero-period result',async({page})=>{
 const t=await open(page,T);await preset(t,'Future value');await disclosure(t,'Cash-flow schedule');await expect(row(t,'Annual regular cash flows',/^5 /)).toContainText('$1,276.28');await select(t,'Payment cadence').selectOption('monthly');await fill(t,[['Number of periods','12'],['Effective annual return','0']]);await advanced(t,T);await field(t,'Signed periodic payment').fill('100');await assertMetric(t,'Future value','$2,200.00');await expect(row(t,'Regular cash flows',/^12 /)).toContainText('$2,200.00');await field(t,'Number of periods').fill('0');await assertMetric(t,'Future value','$1,000.00');await expect(t.getByText('No monthly periods in this result.',{exact:true})).toBeVisible();
});
test('foundations1 D1: independent export cash allocation and signed payment rows',async({page})=>{
 let t=await open(page,O);await preset(t,'Cash or debt repayment');let csv=await downloaded(page,button(t,'Download comparison CSV'));expect(csv.name).toBe('nm-opportunity-cost.csv');expect(csv.text).toContain('"debt",0,600,0,600,0,600,0,0');expect(csv.text).toContain('"invest",0,600,0,0,0,1200,0,600');expect(csv.text.trim().split(/\r?\n/)).toHaveLength(53);
 t=await open(page,T);await preset(t,'Solve monthly deposit');csv=await downloaded(page,button(t,'Download schedule CSV'));expect(csv.name).toBe('nm-time-value-of-money.csv');expect(csv.text).toContain('12,2100,100,0,2200');expect(csv.text.trim().split(/\r?\n/)).toHaveLength(14);expect(csv.text).not.toMatch(/NaN|Infinity/);
});
test('foundations1 D1: copy feedback, print selection mock and cleanup',async({page})=>{
 for(const [slug,name,value] of [[O,'One-time purchase','$1,276.28'],[T,'Present value','$7,835.26']]){
 const t=await open(page,slug);await preset(t,name);await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__d1Copied=text;}}}));await button(t,'Copy summary').click();await expect.poll(()=>page.evaluate(()=>window.__d1Copied)).toContain(value);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}}));await button(t,'Copy summary').click();await expect(t.getByText(/Could not copy automatically/)).toBeVisible();
 const section=await disclosure(t,'Summary to copy');await page.evaluate(()=>{window.print=()=>{};});await button(section,'Print summary').click();const sheet=page.locator('[data-nm-print-active]');await expect(sheet).toHaveCount(1);await expect(sheet).toContainText(value);await page.emulateMedia({media:'print'});await expect(sheet.locator('.nm-print-heading')).toBeVisible();await expect(button(section,'Print summary')).toBeHidden();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});await expect(sheet).toHaveCount(0);
 }
});
test('foundations1 D1: all six public examples arrive with clean canonicals',async({page})=>{
 for(const [slug,id,label,value] of [[O,'spend-once-v1','Invest instead of spend','$1,276.28'],[O,'monthly-spending-v1','Invest instead of spend','$1,300.00'],[O,'debt-choice-v1','Total matched cash budget','$3,000.00'],[T,'future-lump-v1','Future value','$1,276.28'],[T,'present-lump-v1','Present value','$7,835.26'],[T,'monthly-payment-v1','Required periodic payment','$100.00']]){
 const t=await open(page,slug,'?preset='+id);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Public example loaded');await assertMetric(t,label,value);await expect(ready(t)).toHaveCount(1);await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',origin+'/guides/'+slug);
 }
});
test('foundations1 D1: public share excludes private values and validates history',async({page})=>{
 const t=await open(page,O,'?preset=spend-once-v1');await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('One-time purchase');await field(t,'Available cash now').fill('918273.61');await disclosure(t,'Load or share a public example');await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__d1Link=text;}}}));await button(t,'Copy link: One-time purchase').click();await expect.poll(()=>page.evaluate(()=>window.__d1Link)).toBe(origin+'/guides/'+O+'?preset=spend-once-v1#nm-'+O);
 await page.evaluate(slug=>history.pushState({},'',`/guides/${slug}?preset=monthly-spending-v1`),O);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Recurring spending');await assertMetric(t,'Invest instead of spend','$1,300.00');await page.goBack();await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('One-time purchase');await assertMetric(t,'Invest instead of spend','$1,276.28');
 for(const query of ['?preset=unknown','?preset=spend-once-v1&amount=918273.61','?preset=spend-once-v1&preset=spend-once-v1']){const clean=await open(page,O,query);await expect(clean.locator('[data-nm-public-preset-arrival]')).toContainText('Unrecognized link');await expect(ready(clean)).toHaveCount(0);}
});
test('foundations1 D1: directory aliases, task filters, favorites and no-JS inventory',async({page,browser,baseURL})=>{
 await page.goto('/tools');for(const [slug,queries] of [[O,['opportunity cost calculator','cost of spending','spend vs save','foregone future value','debt vs invest']],[T,['present value calculator','future value calculator','payment calculator','TVM']]])for(const query of queries){await page.getByLabel('Search tools',{exact:true}).fill(query);await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();}
 await page.getByRole('button',{name:'Clear filters',exact:true}).click();await page.getByLabel('Filter by task',{exact:true}).selectOption('saving-investing');for(const slug of [O,T])await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();await page.getByRole('button',{name:'Save tool: Time Value of Money Workbench',exact:true}).click();await page.reload();await page.getByLabel('Your tools',{exact:true}).selectOption('favorites');await expect(page.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(1);
 const context=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await context.newPage();await p.goto('/tools');await expect(p.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(guides.filter(g=>g.published&&g.locale==='en'&&g.tool).length);for(const [slug,name] of [[O,'Available cash now'],[T,'Present balance']]){await p.goto('/guides/'+slug);await expect(p.getByRole('spinbutton',{name,exact:true})).toBeDisabled();}}finally{await context.close();}
});
for(const [slug,presetName,privateField,defaultValue] of [[O,'One-time purchase','Available cash now','1000'],[T,'Future value','Present balance','1000']]){
 test(`foundations1 D1: ${slug} private values never enter URLs, storage or requests`,async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??'',method:r.method()}));const t=await open(page,slug);await preset(t,presetName);await field(t,privateField).fill('918273.61');await expect(ready(t)).toHaveCount(1);expect(new URL(page.url()).search).toBe('');expect(new URL(page.url()).hash).toBe('');const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toMatch(/918273|918,273/);expect(JSON.stringify(requests)).not.toMatch(/918273|918,273/);expect(requests.every(r=>new URL(r.url).origin===new URL(page.url()).origin&&['GET','HEAD'].includes(r.method)&&!r.body)).toBe(true);await page.reload();await expect(field(t,privateField)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);
 });
 test(`foundations1 D1: ${slug} responsive disclosure, labels and keyboard result navigation`,async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,slug);await preset(t,slug===O?'Cash or debt repayment':'Solve monthly deposit');const jump=button(t,'View results');await expect(jump).toBeEnabled();await jump.focus();await expect(jump).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator(`#nm-${slug}-results`)).toBeFocused();expect(new URL(page.url()).hash).toBe('');await advanced(t,slug);await disclosure(t,slug===O?'Monthly allocation schedule':'Cash-flow schedule');
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const size=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(size.scroll).toBeLessThanOrEqual(size.client+1);}for(const control of await t.locator('input:visible,select:visible').all())expect(await control.evaluate(el=>Boolean(el.getAttribute('aria-label')||el.labels?.length))).toBe(true);
 });
}
test('foundations1 D1: blocked storage leaves both tools and directory search usable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{configurable:true,value:()=>{throw Error('storage blocked');}});Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value:()=>{throw Error('storage blocked');}});});for(const [slug,name,label,value] of [[O,'One-time purchase','Invest instead of spend','$1,276.28'],[T,'Present value','Present value','$7,835.26']]){const t=await open(page,slug);await preset(t,name);await assertMetric(t,label,value);}await page.goto('/tools');await page.getByLabel('Search tools',{exact:true}).fill('opportunity cost calculator');await expect(page.locator(`a[href="/guides/${O}#nm-${O}"]`)).toBeVisible();
});
