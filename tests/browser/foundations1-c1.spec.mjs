import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';
const A='apy-apr-effective-rate-converter', R='real-return-purchasing-power-calculator';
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
  const name=slug===A?'One-year deposit illustration':'Inflation sensitivity';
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

test(`functional ${A}`,async({page})=>{
 const t=await open(page,A);await expect(ready(t)).toHaveCount(0);await preset(t,'Nominal to effective');await assertMetric(t,'Effective annual yield','12.682503%');await assertMetric(t,'Interest per compounding period','1%');await assertMetric(t,'Balance after one year','$11,268.25');await capturePopulated(page,t,A);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Nominal annual interest rate')).toHaveValue('5');
});
test(`functional ${R}`,async({page})=>{
 const t=await open(page,R);await expect(ready(t)).toHaveCount(0);await preset(t,'Return after inflation');await assertMetric(t,'Real annual return','2.912621%');await assertMetric(t,'Nominal ending balance','$10,600.00');await assertMetric(t,'Purchasing power','$10,291.26');await capturePopulated(page,t,R);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Starting amount')).toHaveValue('10000');
});
test('foundations1 C1: all six frequencies hold nominal rate fixed',async({page})=>{
 const t=await open(page,A);await preset(t,'Nominal to effective');
 for(const [frequency,expected] of [['1','12%'],['2','12.36%'],['4','12.550881%'],['12','12.682503%'],['52','12.734099%'],['365','12.747462%']]){await t.getByLabel('Compounding frequency',{exact:true}).selectOption(frequency);await assertMetric(t,'Effective annual yield',expected);await assertMetric(t,'Nominal annual rate','12%');}
 await expect(t.getByRole('region',{name:'Compare compounding frequencies'}).getByRole('row',{name:/Daily \(365\).*selected/})).toContainText('12.747462%');
});
test('foundations1 C1: reverse conversion changes nominal rate while holding effective yield fixed',async({page})=>{
 const t=await open(page,A);await preset(t,'Effective to nominal');await assertMetric(t,'Nominal annual rate','4.908894%');await assertMetric(t,'Effective annual yield','5%');await assertMetric(t,'Balance after one year','$10,500.00');await t.getByLabel('Compounding frequency',{exact:true}).selectOption('1');await assertMetric(t,'Nominal annual rate','5%');await assertMetric(t,'Effective annual yield','5%');
});
test('foundations1 C1: zero, near-zero and deposit-only comparison',async({page})=>{
 const t=await open(page,A);await preset(t,'Nominal to effective');await field(t,'Nominal annual interest rate').fill('0');await assertMetric(t,'Effective annual yield','0%');await assertMetric(t,'Interest after one year','$0.00');await field(t,'Nominal annual interest rate').fill('0.0001');await assertMetric(t,'Effective annual yield','0.0001%');await advanced(t,A);await field(t,'Starting deposit').fill('0');await assertMetric(t,'Balance after one year','$0.00');await expect(ready(t)).toHaveCount(1);
});
test('foundations1 C1: upfront fee reduces proceeds, financed fee increases face balance',async({page})=>{
 const t=await open(page,A);await preset(t,'Loan with upfront fee');await assertMetric(t,'Net proceeds','$1,140.00');await assertMetric(t,'Effective annualized borrowing yield','10.008819%');await assertMetric(t,'Nominal annualized borrowing yield','9.577049%');await assertMetric(t,'Cost above net proceeds','$60.00');
 await capturePopulated(page,t,'foundations1-c1-rate-advanced');await field(t,'Equal monthly payment').fill('105');await radio(t,'Added to loan balance').check();await assertMetric(t,'Net proceeds','$1,200.00');await assertMetric(t,'Total scheduled payments','$1,260.00');await assertMetric(t,'Effective annualized borrowing yield','9.494327%');await expect(t.getByRole('region',{name:'Loan cash-flow breakdown'}).getByRole('row',{name:/Modeled loan balance/})).toContainText('$1,260.00');
});
test('foundations1 C1: equal-payment loan zero rate and bounded no-solution cases',async({page})=>{
 const t=await open(page,A);await radio(t,'Fixed monthly borrowing yield').check();await assertMetric(t,'Monthly borrowing yield','0%');await assertMetric(t,'Effective annualized borrowing yield','0%');await field(t,'Equal monthly payment').fill('99');await expect(ready(t)).toHaveCount(0);await expect(t.getByText(/Total payments are below net proceeds/)).toBeVisible();await expect(button(t,'Download rate CSV')).toHaveCount(0);await fill(t,[['Loan amount before fee','1'],['Equal monthly payment','100'],['Number of monthly payments','1']]);await expect(t.getByText(/No yield within the supported/)).toBeVisible();await expect(ready(t)).toHaveCount(0);
});
test('foundations1 C1: invalid financed payment, zero net receipt and hidden input isolation',async({page})=>{
 const t=await open(page,A);await preset(t,'Loan with upfront fee');await radio(t,'Added to loan balance').check();await expect(t.getByText(/Total payments are below the modeled loan balance/)).toBeVisible();await radio(t,'Paid upfront from cash').check();await field(t,'One-time fee').fill('1200');await expect(field(t,'One-time fee')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download rate CSV')).toHaveCount(0);await capturePopulated(page,t,'foundations1-c1-rate-invalid');await radio(t,'Nominal to effective (APY)').check();await assertMetric(t,'Effective annual yield','5.11619%');await expect(ready(t)).toHaveCount(1);
});
test('foundations1 C1: invalid rate drafts and advanced deposit errors withhold exports',async({page})=>{
 const t=await open(page,A);await preset(t,'Nominal to effective');await field(t,'Nominal annual interest rate').fill('');await expect(field(t,'Nominal annual interest rate')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await field(t,'Nominal annual interest rate').fill('12');await advanced(t,A);await field(t,'Starting deposit').fill('-1');await expect(field(t,'Starting deposit')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Copy summary')).toHaveCount(0);await field(t,'Starting deposit').fill('10000');await assertMetric(t,'Balance after one year','$11,268.25');
});
test('foundations1 C1: purchasing power in both directions and fixed nominal dollars',async({page})=>{
 const t=await open(page,R);await preset(t,'Future purchasing power');await assertMetric(t,'Purchasing power','$7,440.94');await assertMetric(t,'Fixed future amount','$10,000.00');await assertMetric(t,'Future amount needed','$13,439.16');await field(t,'Assumed annual inflation').fill('0');await assertMetric(t,'Purchasing power','$10,000.00');await assertMetric(t,'Future amount needed','$10,000.00');
});
test('foundations1 C1: required nominal return solves exact target, sensitivity does not re-solve',async({page})=>{
 const t=await open(page,R);await preset(t,'Target real return');await assertMetric(t,'Required nominal annual return','5.06%');await assertMetric(t,'Real annual return','3%');await assertMetric(t,'Purchasing power','$11,592.74');await advanced(t,R);await field(t,'Inflation sensitivity spread').fill('2');await disclosure(t,'Compare inflation scenarios');await expect(t.getByRole('region',{name:'Hold nominal return fixed; vary inflation'}).getByRole('row',{name:/Lower inflation/})).toContainText('5.06%');await assertMetric(t,'Required nominal annual return','5.06%');await capturePopulated(page,t,'foundations1-c1-real-advanced');
});
test('foundations1 C1: deflation, negative nominal return and real loss are signed',async({page})=>{
 const t=await open(page,R);await preset(t,'Return after inflation');await fill(t,[['Nominal annual return','-5'],['Assumed annual inflation','0']]);await assertMetric(t,'Real annual return','-5%');await assertMetric(t,'Purchasing power','$9,500.00');await fill(t,[['Nominal annual return','6'],['Assumed annual inflation','10']]);await assertMetric(t,'Real annual return','-3.636364%');await assertMetric(t,'Purchasing power','$9,636.36');await field(t,'Assumed annual inflation').fill('-10');await assertMetric(t,'Real annual return','17.777778%');await assertMetric(t,'Purchasing power','$11,777.78');
});
test('foundations1 C1: zero horizon, zero amount and invalid bounds',async({page})=>{
 const t=await open(page,R);await preset(t,'Return after inflation');await field(t,'Years').fill('0');await assertMetric(t,'Purchasing power','$10,000.00');await assertMetric(t,'Future amount needed','$10,000.00');await field(t,'Starting amount').fill('0');await assertMetric(t,'Purchasing power','$0.00');await field(t,'Assumed annual inflation').fill('-100');await expect(field(t,'Assumed annual inflation')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Download projection CSV')).toHaveCount(0);await capturePopulated(page,t,'foundations1-c1-real-invalid');
});
test('foundations1 C1: large projections fail closed; alternate scenario may be out of bounds',async({page})=>{
 const t=await open(page,R);await preset(t,'Return after inflation');await fill(t,[['Starting amount','100000000'],['Years','50'],['Nominal annual return','100'],['Assumed annual inflation','0']]);await expect(t.getByText(/projection exceeds the supported/)).toBeVisible();await expect(ready(t)).toHaveCount(0);await radio(t,'Future purchasing power').check();await fill(t,[['Amount to compare','10'],['Years','10'],['Assumed annual inflation','-50']]);await advanced(t,R);await field(t,'Inflation sensitivity spread').fill('49');await disclosure(t,'Compare inflation scenarios');await expect(t.getByRole('region',{name:'Hold nominal return fixed; vary inflation'}).getByRole('row',{name:/Lower inflation/})).toContainText('Outside model bounds');await assertMetric(t,'Purchasing power','$10,240.00');await expect(ready(t)).toHaveCount(1);
});
test('foundations1 C1: monthly schedule numerical alternative and pagination',async({page})=>{
 const t=await open(page,R);await preset(t,'Return after inflation');await disclosure(t,'Monthly projection schedule');const region=t.getByRole('region',{name:'Nominal and start-period dollars'});await expect(region.getByRole('row',{name:/^0 /})).toContainText('$10,000.00');await button(t,'Next 12 months').click();await expect(region.getByRole('row',{name:/^12 /})).toContainText('$10,291.26');await expect(button(t,'Next 12 months')).toBeDisabled();await button(t,'Previous 12 months').click();await expect(button(t,'Previous 12 months')).toBeDisabled();
});
test('foundations1 C1: rate and projection CSV preserve independent values',async({page})=>{
 let t=await open(page,A);await preset(t,'Nominal to effective');let csv=await downloaded(page,button(t,'Download rate CSV'));expect(csv.name).toBe('nm-rate-conversion.csv');expect(csv.text).toContain('12,"yes",12,12.682503');await preset(t,'Loan with upfront fee');csv=await downloaded(page,button(t,'Download rate CSV'));expect(csv.text).toContain('"net_proceeds",1140,"USD"');expect(csv.text).toContain('"cost_above_net_proceeds",60,"USD"');
 t=await open(page,R);await preset(t,'Return after inflation');csv=await downloaded(page,button(t,'Download projection CSV'));expect(csv.name).toBe('nm-real-return.csv');expect(csv.text.trim().split(/\r?\n/)).toHaveLength(14);expect(csv.text).toContain('12,10600,10291.262');expect(csv.text).not.toMatch(/NaN|Infinity/);
});
test('foundations1 C1: copy feedback, print selection mock and cleanup',async({page})=>{
 for(const [slug,name,value] of [[A,'Nominal to effective','12.682503%'],[R,'Return after inflation','$10,291.26']]){
 const t=await open(page,slug);await preset(t,name);await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__c1Copied=text;}}}));await button(t,'Copy summary').click();await expect.poll(()=>page.evaluate(()=>window.__c1Copied)).toContain(value);
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}}));await button(t,'Copy summary').click();await expect(t.getByText(/Could not copy automatically/)).toBeVisible();
 const section=await disclosure(t,'Summary to copy');await page.evaluate(()=>{window.print=()=>{};});await button(section,'Print summary').click();const sheet=page.locator('[data-nm-print-active]');await expect(sheet).toHaveCount(1);await expect(sheet).toContainText(value);await page.emulateMedia({media:'print'});await expect(sheet.locator('.nm-print-heading')).toBeVisible();await expect(button(section,'Print summary')).toBeHidden();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});await expect(sheet).toHaveCount(0);
 }
});
test('foundations1 C1: all six public examples arrive with clean canonicals',async({page})=>{
 for(const [slug,id,label,value] of [[A,'monthly-nominal-v1','Effective annual yield','12.682503%'],[A,'effective-to-nominal-v1','Nominal annual rate','4.908894%'],[A,'upfront-fee-v1','Net proceeds','$1,140.00'],[R,'real-return-v1','Purchasing power','$10,291.26'],[R,'future-purchasing-v1','Purchasing power','$7,440.94'],[R,'required-real-v1','Required nominal annual return','5.06%']]){
 const t=await open(page,slug,'?preset='+id);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Public example loaded');await assertMetric(t,label,value);await expect(ready(t)).toHaveCount(1);await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',origin+'/guides/'+slug);
 }
});
test('foundations1 C1: public share ignores private values, rejects unsafe queries and supports history',async({page})=>{
 const t=await open(page,R,'?preset=real-return-v1');await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Return after inflation');await field(t,'Starting amount').fill('918273.61');await disclosure(t,'Load or share a public example');await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__c1Link=text;}}}));await button(t,'Copy link: Return after inflation').click();await expect.poll(()=>page.evaluate(()=>window.__c1Link)).toBe(origin+'/guides/'+R+'?preset=real-return-v1#nm-'+R);
 await page.evaluate(slug=>history.pushState({},'',`/guides/${slug}?preset=future-purchasing-v1`),R);await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Future purchasing power');await assertMetric(t,'Purchasing power','$7,440.94');await page.goBack();await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Return after inflation');await assertMetric(t,'Purchasing power','$10,291.26');
 for(const query of ['?preset=unknown','?preset=real-return-v1&amount=918273.61','?preset=real-return-v1&preset=real-return-v1']){const clean=await open(page,R,query);await expect(clean.locator('[data-nm-public-preset-arrival]')).toContainText('Unrecognized link');await expect(ready(clean)).toHaveCount(0);}
});
test('foundations1 C1: directory aliases, tasks, favorites and no-JS inventory',async({page,browser,baseURL})=>{
 await page.goto('/tools');for(const [slug,queries] of [[A,['APY calculator','APR vs APY','effective annual rate','nominal interest']],[R,['inflation calculator','real return','future purchasing power','inflation adjusted']]])for(const query of queries){await page.getByLabel('Search tools',{exact:true}).fill(query);await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();}
 await page.getByRole('button',{name:'Clear filters',exact:true}).click();await page.getByLabel('Filter by task',{exact:true}).selectOption('saving-investing');for(const slug of [A,R])await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible();await page.getByRole('button',{name:'Save tool: Real Return and Purchasing-Power Calculator',exact:true}).click();await page.reload();await page.getByLabel('Your tools',{exact:true}).selectOption('favorites');await expect(page.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(1);
 const context=await browser.newContext({javaScriptEnabled:false,baseURL});try{const p=await context.newPage();await p.goto('/tools');await expect(p.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(guides.filter(g=>g.published&&g.locale==='en'&&g.tool).length);for(const [slug,name] of [[A,'Nominal annual interest rate'],[R,'Starting amount']]){await p.goto('/guides/'+slug);await expect(p.getByRole('spinbutton',{name,exact:true})).toBeDisabled();}}finally{await context.close();}
});
for(const [slug,presetName,privateField,defaultValue] of [[A,'Loan with upfront fee','Loan amount before fee','1200'],[R,'Return after inflation','Starting amount','10000']]){
 test(`foundations1 C1: ${slug} private values never enter URLs, storage or requests`,async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push({url:r.url(),body:r.postData()??'',method:r.method()}));const t=await open(page,slug);await preset(t,presetName);
 // Loan mode needs consistent payments and proceeds; use a distinctive fee smaller than the receipt.
 const name=slug===A?'One-time fee':privateField,value=slug===A?'918.27361':'918273.61';await field(t,name).fill(value);await expect(ready(t)).toHaveCount(1);expect(new URL(page.url()).search).toBe('');expect(new URL(page.url()).hash).toBe('');const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));const sentinel=slug===A?/918\.27361/:/918273|918,273/;expect(stored).not.toMatch(sentinel);expect(JSON.stringify(requests)).not.toMatch(sentinel);expect(requests.every(r=>new URL(r.url).origin===new URL(page.url()).origin&&['GET','HEAD'].includes(r.method)&&!r.body)).toBe(true);await page.reload();if(slug===A){await radio(t,'Fixed monthly borrowing yield').check();await expect(field(t,privateField)).toHaveValue(defaultValue);await expect(field(t,'One-time fee')).toHaveValue('0');}else{await expect(field(t,privateField)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);}
 });
 test(`foundations1 C1: ${slug} responsive layout, labels and keyboard result navigation`,async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,slug);await preset(t,slug===A?'Nominal to effective':presetName);const jump=button(t,'View results');await expect(jump).toBeEnabled();await jump.focus();await expect(jump).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator(`#nm-${slug}-results`)).toBeFocused();expect(new URL(page.url()).hash).toBe('');await advanced(t,slug);if(slug===R){await disclosure(t,'Compare inflation scenarios');await disclosure(t,'Monthly projection schedule');}
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});const size=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(size.scroll).toBeLessThanOrEqual(size.client+1);}for(const control of await t.locator('input:visible,select:visible').all())expect(await control.evaluate(el=>Boolean(el.getAttribute('aria-label')||el.labels?.length))).toBe(true);
 });
}
test('foundations1 C1: blocked storage leaves both tools and directory search usable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{configurable:true,value:()=>{throw Error('storage blocked');}});Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value:()=>{throw Error('storage blocked');}});});for(const [slug,name,label,value] of [[A,'Nominal to effective','Effective annual yield','12.682503%'],[R,'Return after inflation','Purchasing power','$10,291.26']]){const t=await open(page,slug);await preset(t,name);await assertMetric(t,label,value);}await page.goto('/tools');await page.getByLabel('Search tools',{exact:true}).fill('inflation calculator');await expect(page.locator(`a[href="/guides/${R}#nm-${R}"]`)).toBeVisible();
});
