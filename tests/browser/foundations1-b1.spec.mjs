import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';

const S = 'savings-goal-calculator';
const L = 'loan-amortization-extra-payment-calculator';
const origin = 'https://www.northwardmeridian.com';
const button = (t, name) => t.getByRole('button', { name, exact: true });
const field = (t, name) => t.getByRole('spinbutton', { name, exact: true });
const metric = (t, name) => t.locator(`[data-metric=${JSON.stringify(name)}]`).locator('p').nth(1);
const ready = t => t.locator('[data-nm-result="ready"]');
async function open(page, slug, query = '') {
  const response = await page.goto(`/guides/${slug}${query}`);
  expect(response.status()).toBe(200);
  const t = page.locator(`#nm-${slug}`);
  await expect(t.getByRole('spinbutton').first()).toBeEnabled();
  return t;
}
async function disclosure(t, label) {
  const node = t.locator('details').filter({ has: t.page().locator('summary').filter({ hasText: new RegExp('^' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) });
  if (!await node.evaluate(el => el.open)) await node.locator(':scope > summary').click();
  return node;
}
async function advanced(t, slug) {
  const label = slug === S ? 'Timing, one-off deposits and scenarios' : 'One-off extras, dates and balance checks';
  const node = t.locator(`[data-nm-advanced=${JSON.stringify(label)}]`);
  if (!await node.evaluate(el => el.open)) await node.locator(':scope > summary').click();
  return node;
}
async function preset(t, label) {
  const examples = await disclosure(t, 'Load or share a public example');
  await button(t, label).click();
  await expect(t.locator('[data-nm-preset-notice]').first()).toContainText('Loaded ' + label);
  await expect(ready(t)).toHaveCount(1);
  await examples.locator(':scope > summary').click();
}
async function overflow(page) {
  const w = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) }));
  expect(w.scroll).toBeLessThanOrEqual(w.client + 1);
}
async function downloaded(page, control) {
  const promise = page.waitForEvent('download'); await control.click();
  const download = await promise;
  expect(await download.failure()).toBeNull();
  return { name: download.suggestedFilename(), text: await fs.readFile(await download.path(), 'utf8') };
}

test(`functional ${S}`, async ({ page }) => {
  const t = await open(page, S);
  await expect(ready(t)).toHaveCount(0);
  await preset(t, 'Monthly target example');
  await expect(metric(t, 'Required monthly savings')).toHaveText('$147.70');
  await expect(metric(t, 'Projected balance')).toHaveText('$3,000.03');
  await capturePopulated(page, t, S);
  await button(t, 'Reset example').click(); await expect(ready(t)).toHaveCount(0);
  await expect(field(t, 'Initial savings')).toHaveValue('2000');
});
test(`functional ${L}`, async ({ page }) => {
  const t = await open(page, L); await expect(ready(t)).toHaveCount(0);
  await preset(t, 'One-off extra example');
  await expect(metric(t, 'Regular monthly payment')).toHaveText('$1,066.19');
  await expect(metric(t, 'Interest avoided')).toHaveText('$46.84');
  await expect(metric(t, 'Payoff with extras')).toHaveText('12 months');
  await capturePopulated(page, t, L);
  await button(t, 'Reset example').click(); await expect(ready(t)).toHaveCount(0);
  await expect(field(t, 'Current loan balance')).toHaveValue('12000');
});
test('foundations1 B1: savings growth, beginning timing, zero and negative returns', async ({ page }) => {
  const t = await open(page, S); await preset(t, 'Compound-growth example');
  await expect(metric(t, 'Projected balance')).toHaveText('$2,395.08');
  await expect(metric(t, 'Modeled growth')).toHaveText('$195.08');
  await advanced(t, S); await t.getByRole('radio', { name: 'Beginning of each month', exact: true }).check();
  await expect(metric(t, 'Projected balance')).toHaveText('$2,407.76');
  await field(t, 'Effective annual growth rate').fill('0');
  await expect(metric(t, 'Projected balance')).toHaveText('$2,200.00');
  await field(t, 'Monthly contribution').fill('0'); await field(t, 'Effective annual growth rate').fill('-10');
  await expect(metric(t, 'Projected balance')).toHaveText('$900.00');
  await expect(metric(t, 'Modeled growth')).toHaveText('-$100.00');
});
test('foundations1 B1: savings target month, inflation, calendar labels and ignored later events', async ({ page }) => {
  const t = await open(page, S);
  await t.getByRole('radio', { name: 'Target month', exact: true }).check();
  for (const [name, value] of [['Initial savings','0'],['Savings target','1200'],['Monthly contribution','100'],['Horizon (months)','24'],['Effective annual growth rate','0']]) await field(t,name).fill(value);
  await expect(metric(t, 'Earliest target month')).toHaveText('12 months');
  await advanced(t, S); await t.getByLabel('First contribution month (optional)', { exact: true }).fill('2027-12');
  await button(t, 'Add contribution').click(); await field(t,'Contribution 1 month').fill('24'); await field(t,'Contribution 1 amount').fill('500');
  await expect(t.getByText(/1 later one-off entries are outside/)).toBeVisible();
  await t.getByRole('checkbox', { name: "Target is in today's dollars", exact: true }).check();
  await field(t,'Assumed annual inflation').fill('12');
  await expect(metric(t,'Earliest target month')).toHaveText('14 months');
  await expect(t.locator('[data-metric="Earliest target month"]')).toContainText('2029-01');
  await field(t,'Horizon (months)').fill('12'); await expect(field(t,'Contribution 1 month')).toHaveAttribute('aria-invalid','true');
  await button(t,'Remove contribution 1').click(); await expect(metric(t,'Earliest target month')).toHaveText('Not reached');
});
test('foundations1 B1: savings required return, ambiguous no-growth timing and bounded failure', async ({ page }) => {
  const t = await open(page,S); await t.getByRole('radio',{name:'Required return',exact:true}).check();
  for (const [name,value] of [['Initial savings','1000'],['Monthly contribution','0'],['Savings target','1100'],['Horizon (months)','12']]) await field(t,name).fill(value);
  await expect(metric(t,'Required effective annual return')).toHaveText('10%');
  await field(t,'Savings target').fill('100000000'); await expect(ready(t)).toHaveCount(0); await expect(t.getByRole('alert')).toContainText('No effective annual return');
  for (const [name,value] of [['Initial savings','0'],['Monthly contribution','100'],['Savings target','100'],['Horizon (months)','1']]) await field(t,name).fill(value);
  await expect(t.getByRole('alert')).toContainText('independent of return'); await expect(button(t,'Download savings CSV')).toHaveCount(0);
});
test('foundations1 B1: savings invalid drafts, duplicate contributions, zero horizon and overflow', async ({ page }) => {
  const t = await open(page,S); await preset(t,'Compound-growth example');
  await field(t,'Horizon (months)').fill('1'); await field(t,'Effective annual growth rate').fill('0');
  await advanced(t,S); for (let i=1;i<=2;i++) { await button(t,'Add contribution').click(); await field(t,`Contribution ${i} amount`).fill('100'); }
  await expect(metric(t,'Projected balance')).toHaveText('$1,300.00');
  await field(t,'Contribution 2 month').fill('2'); await expect(ready(t)).toHaveCount(0);
  await expect(field(t,'Contribution 2 month')).toHaveAttribute('aria-invalid','true');
  await capturePopulated(page,t,'foundations1-b1-savings-invalid');
  await button(t,'Reset example').click(); await t.getByRole('radio',{name:'Balance growth',exact:true}).check();
  await field(t,'Horizon (months)').fill('0'); await expect(metric(t,'Projected balance')).toHaveText('$2,000.00');
  await field(t,'Initial savings').fill(''); await expect(ready(t)).toHaveCount(0); await expect(field(t,'Initial savings')).toHaveAttribute('aria-invalid','true');
  await field(t,'Initial savings').fill('100000000'); await field(t,'Effective annual growth rate').fill('100'); await field(t,'Horizon (months)').fill('600');
  await expect(t.getByRole('alert')).toContainText('$1 trillion');
});
test('foundations1 B1: savings scenario semantics and paginated accessible schedule', async ({ page }) => {
  const t = await open(page,S); await preset(t,'Compound-growth example');
  await field(t,'Horizon (months)').fill('24'); await advanced(t,S);
  await button(t,'Add contribution').click(); await field(t,'Contribution 1 month').fill('6'); await field(t,'Contribution 1 amount').fill('250');
  await disclosure(t,'Compare return and contribution assumptions');
  const region=t.getByRole('region',{name:'Lower, base and higher returns',exact:true});
  await expect(region).toBeVisible(); await region.focus(); await expect(region).toBeFocused();
  await expect(region.getByRole('rowheader',{name:'Base',exact:true})).toBeVisible();
  const schedule=await disclosure(t,'Monthly savings schedule');
  await expect(schedule.getByText('Rows 1-12 of 24',{exact:true})).toBeVisible();
  await button(schedule,'Next 12 months').click(); await expect(schedule.getByText('Rows 13-24 of 24',{exact:true})).toBeVisible();
  await button(schedule,'Previous 12 months').click();
  await capturePopulated(page,t,'foundations1-b1-savings-advanced');
});
test('foundations1 B1: contractual loan underpayment distinguishes extra interest and principal', async ({ page }) => {
  const t=await open(page,L); await t.getByRole('radio',{name:'Use my contractual payment',exact:true}).check();
  for (const [name,value] of [['Current loan balance','1000'],['Annual note interest rate','12'],['Contractual monthly payment','5'],['Extra each month','8']]) await field(t,name).fill(value);
  await advanced(t,L); await field(t,'Balance check month').fill('3'); await field(t,'Projection horizon (months)').fill('3');
  await expect(metric(t,'Interest avoided')).toHaveText('Not available');
  await expect(t.getByText(/A payment is below that month's interest/)).toBeVisible();
  await disclosure(t,'Monthly amortization schedule');
  const row=t.getByRole('region',{name:'Monthly amortization schedule',exact:true}).getByRole('rowheader',{name:'Month 1',exact:true}).locator('..');
  await expect(row).toContainText('$5.00'); await expect(row).toContainText('$3.00'); await expect(row).toContainText('$997.00');
  await capturePopulated(page,t,'foundations1-b1-loan-underpayment');
});
test('foundations1 B1: loan zero interest, capped extras and unused later one-offs', async ({ page }) => {
  const t=await open(page,L); await preset(t,'Zero-interest example');
  await expect(metric(t,'Payoff with extras')).toHaveText('11 months'); await expect(metric(t,'Interest avoided')).toHaveText('$0.00');
  await field(t,'Current loan balance').fill('1000'); await field(t,'Remaining term (months)').fill('10'); await field(t,'Extra each month').fill('2000');
  await advanced(t,L); await button(t,'Add extra payment').click(); await field(t,'Extra payment 1 month').fill('2'); await field(t,'Extra payment 1 amount').fill('500');
  await expect(metric(t,'Payoff with extras')).toHaveText('1 month');
  await expect(t.getByText(/\$500\.00 of planned one-off extra cash is unused/)).toBeVisible();
  await expect(t.getByRole('region',{name:'Same loan, two payment schedules',exact:true}).getByRole('row').filter({hasText:'Actual cash paid'})).toContainText('$1,000.00');
});
test('foundations1 B1: loan alternative term, independent balance check and calendar schedule', async ({ page }) => {
  const t=await open(page,L); await t.getByRole('radio',{name:'Use my contractual payment',exact:true}).check();
  for (const [name,value] of [['Current loan balance','1000'],['Annual note interest rate','0'],['Contractual monthly payment','80'],['Extra each month','0']]) await field(t,name).fill(value);
  await advanced(t,L); await field(t,'Projection horizon (months)').fill('24'); await field(t,'Balance check month').fill('6'); await field(t,'Alternative payoff term (months)').fill('3');
  await t.getByLabel('First payment month (optional)',{exact:true}).fill('2027-12');
  await expect(metric(t,'Regular monthly payment')).toHaveText('$80.00'); await expect(metric(t,'Payment for alternative term')).toHaveText('$333.34');
  const table=t.getByRole('region',{name:'Same loan, two payment schedules',exact:true});
  await expect(table.getByRole('row').filter({hasText:'Balance at 2028-05'})).toContainText('$520.00');
  await disclosure(t,'Monthly amortization schedule'); await button(t,'Next 12 months').click();
  await expect(t.getByText('Rows 13-13 of 13',{exact:true})).toBeVisible();
  await expect(t.getByRole('region',{name:'Monthly amortization schedule',exact:true})).toContainText('2028-12');
  await capturePopulated(page,t,'foundations1-b1-loan-advanced');
});
test('foundations1 B1: loan invalid inputs clear results and advanced errors are disclosed', async ({ page }) => {
  const t=await open(page,L); await preset(t,'Standard loan example');
  await field(t,'Remaining term (months)').fill('1.5'); await expect(ready(t)).toHaveCount(0); await expect(field(t,'Remaining term (months)')).toHaveAttribute('aria-invalid','true');
  await field(t,'Remaining term (months)').fill('12'); await field(t,'Annual note interest rate').fill('-1'); await expect(ready(t)).toHaveCount(0);
  await field(t,'Annual note interest rate').fill('12'); await advanced(t,L); await button(t,'Add extra payment').click(); await field(t,'Extra payment 1 month').fill('601');
  await expect(field(t,'Extra payment 1 month')).toHaveAttribute('aria-invalid','true'); await expect(button(t,'Download loan CSV')).toHaveCount(0);
  await button(t,'Reset example').click(); await expect(ready(t)).toHaveCount(0);
});
test('foundations1 B1: explicit CSV downloads preserve independent numbers and loan cash allocation', async ({ page }) => {
  let t=await open(page,S); await preset(t,'Compound-growth example');
  const saving=await downloaded(page,button(t,'Download savings CSV'));
  expect(saving.name).toBe('nm-savings-schedule.csv'); expect(saving.text.trim().split('\r\n')).toHaveLength(14); expect(saving.text).toMatch(/2395\.07533145/);
  t=await open(page,L); await preset(t,'One-off extra example');
  const loan=await downloaded(page,button(t,'Download loan CSV'));
  expect(loan.name).toBe('nm-loan-schedules.csv'); expect(loan.text.trim().split('\r\n')).toHaveLength(25);
  expect(loan.text).toContain('extra_to_interest_usd'); expect(loan.text).toMatch(/"accelerated",3,/); expect(loan.text).toContain('519.342827');
  const summary=await downloaded(page,button(t,'Download summary')); expect(summary.name).toBe('nm-loan-summary.txt'); expect(summary.text).toContain('$46.84');
});
test('foundations1 B1: copy feedback, print selection and cleanup for both financial summaries', async ({ page }) => {
  for (const [slug,name,expected] of [[S,'Compound-growth example','$2,395.08'],[L,'One-off extra example','$46.84']]) {
    const t=await open(page,slug); await preset(t,name);
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__b1Copied=text;}}}));
    await button(t,'Copy summary').click(); await expect.poll(()=>page.evaluate(()=>window.__b1Copied)).toContain(expected);
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}}));
    await button(t,'Copy summary').click(); await expect(t.getByText(/Could not copy automatically/)).toBeVisible();
    const summary=await disclosure(t,'Summary to copy'); await page.evaluate(()=>{window.print=()=>{};}); await button(summary,'Print summary').click();
    const sheet=page.locator('[data-nm-print-active]'); await expect(sheet).toHaveCount(1); await expect(sheet).toContainText(expected);
    await page.emulateMedia({media:'print'}); await expect(sheet.locator('.nm-print-heading')).toBeVisible(); await expect(button(summary,'Print summary')).toBeHidden();
    await page.evaluate(()=>window.dispatchEvent(new Event('afterprint'))); await page.emulateMedia({media:'screen'}); await expect(sheet).toHaveCount(0);
  }
});
test('foundations1 B1: all six public preset links load actual examples and retain clean canonicals', async ({ page }) => {
  for (const [slug,id,label,value] of [
    [S,'compound-growth-v1','Projected balance','$2,395.08'],[S,'monthly-target-v1','Required monthly savings','$147.70'],[S,'zero-growth-v1','Required monthly savings','$500.00'],
    [L,'standard-loan-v1','Regular monthly payment','$1,066.19'],[L,'extra-payment-v1','Interest avoided','$46.84'],[L,'zero-interest-v1','Payoff with extras','11 months']]) {
    const t=await open(page,slug,'?preset='+id); await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Public example loaded');
    await expect(metric(t,label)).toHaveText(value); await expect(ready(t)).toHaveCount(1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',origin+'/guides/'+slug);
  }
});
test('foundations1 B1: public copy ignores private values, rejects unsafe queries and supports history', async ({ page }) => {
  const t=await open(page,S,'?preset=compound-growth-v1'); await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Compound-growth example');
  await field(t,'Initial savings').fill('918273.61'); await disclosure(t,'Load or share a public example');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__b1Link=text;}}}));
  await button(t,'Copy link: Compound-growth example').click();
  await expect.poll(()=>page.evaluate(()=>window.__b1Link)).toBe(origin+'/guides/'+S+'?preset=compound-growth-v1#nm-'+S);
  await page.evaluate(slug=>history.pushState({},'',`/guides/${slug}?preset=zero-growth-v1`),S);
  await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Zero-growth example'); await expect(metric(t,'Required monthly savings')).toHaveText('$500.00');
  await page.goBack(); await expect(t.locator('[data-nm-public-preset-arrival]')).toContainText('Compound-growth example'); await expect(metric(t,'Projected balance')).toHaveText('$2,395.08');
  for (const query of ['?preset=unknown','?preset=compound-growth-v1&balance=918273.61','?preset=compound-growth-v1&preset=compound-growth-v1']) {
    const clean=await open(page,S,query); await expect(clean.locator('[data-nm-public-preset-arrival]')).toContainText('Unrecognized link'); await expect(ready(clean)).toHaveCount(0);
  }
});
test('foundations1 B1: directory aliases, workflow filters, saved tools and JavaScript-free inventory', async ({ page, browser, baseURL }) => {
  await page.goto('/tools');
  for (const [slug,queries] of [[S,['compound interest calculator','investment growth','monthly savings']],[L,['loan payment calculator','amortization schedule','extra principal']]]) {
    for (const q of queries) { await page.getByLabel('Search tools',{exact:true}).fill(q); await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${slug}#nm-${slug}"]`)).toBeVisible(); }
  }
  await page.getByRole('button',{name:'Clear filters',exact:true}).click(); await page.getByLabel('Filter by task',{exact:true}).selectOption('saving-investing');
  await expect(page.locator(`a[data-nm-directory-entry="tools-en"][href="/guides/${S}#nm-${S}"]`)).toBeVisible();
  await page.getByRole('button',{name:'Save tool: Savings Goal and Target-Date Planner',exact:true}).click();
  await page.reload(); await page.getByLabel('Your tools',{exact:true}).selectOption('favorites');
  await expect(page.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(1);
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});
  try { const p=await context.newPage(); await p.goto('/tools'); await expect(p.locator('a[data-nm-directory-entry="tools-en"]')).toHaveCount(guides.filter(g=>g.published&&g.locale==='en'&&g.tool).length);
    await p.goto('/guides/'+S); await expect(p.getByRole('spinbutton',{name:'Initial savings',exact:true})).toBeDisabled();
  } finally { await context.close(); }
});
for (const [slug,presetName,privateField] of [[S,'Compound-growth example','Initial savings'],[L,'Standard loan example','Current loan balance']]) {
  test(`foundations1 B1: ${slug} private inputs do not enter URLs, storage or requests`, async ({ page }) => {
    const requests=[];
    await page.addInitScript(()=>{localStorage.setItem('nm:analytics-consent:v1','declined');});
    page.on('request',r=>requests.push({url:r.url(),body:r.postData()??'',method:r.method()}));
    const t=await open(page,slug); await preset(t,presetName); await field(t,privateField).fill('918273.61');
    await expect(ready(t)).toHaveCount(1);
    expect(new URL(page.url()).search).toBe(''); expect(new URL(page.url()).hash).toBe('');
    const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));
    expect(stored).not.toMatch(/918273|918,273/); expect(JSON.stringify(requests)).not.toMatch(/918273|918,273/);
    expect(requests.every(r=>new URL(r.url).origin===new URL(page.url()).origin && ['GET','HEAD'].includes(r.method) && !r.body)).toBe(true);
    await page.reload(); await expect(field(t,privateField)).toHaveValue(slug===S?'2000':'12000'); await expect(ready(t)).toHaveCount(0);
  });
  test(`foundations1 B1: ${slug} responsive disclosure, labels and keyboard result navigation`, async ({ page }) => {
    await page.setViewportSize({width:320,height:800}); const t=await open(page,slug); await preset(t,presetName);
    const jump=button(t,'View results'); await expect(jump).toBeEnabled(); await jump.focus(); await expect(jump).toBeFocused(); await page.keyboard.press('Enter');
    await expect(page.locator(`#nm-${slug}-results`)).toBeFocused(); expect(new URL(page.url()).hash).toBe('');
    await advanced(t,slug); await disclosure(t,slug===S?'Monthly savings schedule':'Monthly amortization schedule');
    for (const width of [320,390,1440]) { await page.setViewportSize({width,height:900}); await overflow(page); }
    const controls=t.locator('input:visible,select:visible');
    for (const control of await controls.all()) { const labeled=await control.evaluate(el=>Boolean(el.getAttribute('aria-label')||el.labels?.length)); expect(labeled).toBe(true); }
  });
}
test('foundations1 B1: blocked storage leaves both calculators and directory searches usable', async ({ page }) => {
  await page.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{configurable:true,value:()=>{throw Error('storage blocked');}});Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value:()=>{throw Error('storage blocked');}});});
  for (const [slug,name,label,expected] of [[S,'Compound-growth example','Projected balance','$2,395.08'],[L,'One-off extra example','Interest avoided','$46.84']]) {
    const t=await open(page,slug); await preset(t,name); await expect(metric(t,label)).toHaveText(expected);
  }
  await page.goto('/tools'); await page.getByLabel('Search tools',{exact:true}).fill('compound interest calculator');
  await expect(page.locator(`a[href="/guides/${S}#nm-${S}"]`)).toBeVisible();
});
