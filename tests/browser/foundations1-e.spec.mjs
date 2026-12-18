import { test, expect } from '@playwright/test';
import { capturePopulated } from '../support/populated.mjs';
import { mountTransport, transportQueue } from '../support/growth2-transport-harness.mjs';
import { guides } from '../../lib/guides.ts';
import { publicPresets } from '../../lib/public-presets.ts';

const slug = 'loan-amortization-extra-payment-calculator';
const origin = 'https://www.northwardmeridian.com';
const field = (t, name) => t.getByRole('spinbutton', { name, exact: true });
const metric = (t, name) => t.locator(`[data-metric=${JSON.stringify(name)}]`).locator('p').nth(1);
const radio = (t, name) => t.getByRole('radio', { name, exact: true });
const ready = t => t.locator('[data-nm-result="ready"]');
const fill = async (t, entries) => { for (const [label, value] of entries) await field(t, label).fill(value); };
async function open(page) {
  expect((await page.goto(`/guides/${slug}`)).status()).toBe(200);
  const t = page.locator(`#nm-${slug}`);
  await expect(field(t, 'Current loan balance')).toBeEnabled();
  return t;
}
async function advanced(t) {
  const node = t.locator('[data-nm-advanced="One-off extras, dates and balance checks"]');
  if (!await node.evaluate(el => el.open)) await node.locator(':scope > summary').click();
}

test('foundations1 E: known term preserves the 600-month high-rate payoff', async ({ page }) => {
  const t = await open(page);
  await fill(t, [['Current loan balance','1000'],['Annual note interest rate','100'],['Remaining term (months)','600']]);
  await expect(metric(t,'Regular monthly payment')).toHaveText('$83.33');
  await expect(metric(t,'Payoff with extras')).toHaveText('600 months');
  await expect(metric(t,'Interest with extras')).toHaveText('$49,000.00');
  await expect(metric(t,'Final payment with extras')).toHaveText('$83.33');
  await advanced(t);
  await field(t,'Alternative payoff term (months)').fill('600');
  await expect(metric(t,'Payment for alternative term')).toHaveText('$83.34');
  await capturePopulated(page,t,'foundations1-e-loan-known-term');
});

test('foundations1 E: contractual high-rate cent payment keeps independently verified final cash', async ({ page }) => {
  const t = await open(page);
  await radio(t,'Use my contractual payment').check();
  await fill(t,[['Current loan balance','100000000'],['Annual note interest rate','100'],['Contractual monthly payment','8333333.34']]);
  await expect(metric(t,'Payoff with extras')).toHaveText('262 months');
  await expect(metric(t,'Final payment with extras')).toHaveText('$5,824,373.54');
  await expect(metric(t,'Interest with extras')).toHaveText('$2,080,824,375.28');
  await capturePopulated(page,t,'foundations1-e-loan-entered-payment');
});

test('foundations1 E: interest-only and positive sub-cent debt never imply payoff', async ({ page }) => {
  const t = await open(page);
  await radio(t,'Use my contractual payment').check();
  await fill(t,[['Current loan balance','1200'],['Annual note interest rate','100'],['Contractual monthly payment','100']]);
  await expect(metric(t,'Payoff with extras')).toHaveText('Not reached');
  await expect(metric(t,'Interest avoided')).toHaveText('Not available');
  await advanced(t); await field(t,'Alternative payoff term (months)').fill('600');
  await expect(metric(t,'Payment for alternative term')).toHaveText('$100.01');
  await fill(t,[['Current loan balance','1000'],['Annual note interest rate','0'],['Contractual monthly payment','333.333'],['Balance check month','3'],['Projection horizon (months)','3']]);
  await expect(metric(t,'Payoff with extras')).toHaveText('Not reached');
  await expect(t.getByText('A positive remaining balance rounds to $0.00. That schedule is not marked paid off.',{exact:true})).toBeVisible();
  await capturePopulated(page,t,'foundations1-e-loan-subcent');
});

test('foundations1 E: genuine negative amortization overflow fails closed without stale export', async ({ page }) => {
  const t = await open(page);
  await radio(t,'Use my contractual payment').check();
  await fill(t,[['Current loan balance','100000000'],['Annual note interest rate','100'],['Contractual monthly payment','8333333.34']]);
  await expect(ready(t)).toHaveCount(1);
  await field(t,'Contractual monthly payment').fill('0');
  await expect(ready(t)).toHaveCount(0);
  await expect(t.getByRole('alert')).toContainText('$1 trillion');
  await expect(t.getByRole('button',{name:'Download loan CSV',exact:true})).toHaveCount(0);
  await capturePopulated(page,t,'foundations1-e-loan-overflow');
});

test('foundations1 E: all eleven accepted synthetic transport contexts are public-only and withdrawal blocks events', async ({ page }) => {
  const slugs = ['savings-goal-calculator',slug,'debt-payoff-strategy-calculator','effective-compensation-calculator','apy-apr-effective-rate-converter','real-return-purchasing-power-calculator','mortgage-cash-flow-calculator','extra-mortgage-payment-vs-invest','opportunity-cost-calculator','time-value-of-money-calculator','retirement-contribution-gap-calculator'];
  const requests = await mountTransport(page,{start:'/tools',consent:null});
  expect(await transportQueue(page)).toEqual([]);
  expect(requests.filter(r=>r.url.includes('googletagmanager.com'))).toEqual([]);
  expect(await page.evaluate(()=>window.__nmChoose('accepted'))).toBe(true);
  await expect.poll(()=>page.evaluate(()=>window.__nmStubLoaded??0)).toBe(1);
  let previous = origin+'/tools';
  for (const id of slugs) {
    const g = guides.find(guide=>guide.slug===id);
    expect(g?.tool).toBeTruthy();
    const preset = publicPresets[g.href].ids[0];
    const context = {href:g.href,slug:g.slug,locale:g.locale,tool:g.tool};
    expect(await page.evaluate(({context,preset})=>{
      if(!window.__nmNavigate(context.href+'?preset='+preset+'#PRIVATE-E-HASH'))return false;
      return window.__nmSend('tool_result',context);
    },{context,preset})).toBe(true);
    const queue = await transportQueue(page);
    expect(queue.at(-1)).toEqual(['event','tool_result',{guide_slug:g.slug,guide_language:g.locale,tool_type:g.tool.type,page_location:origin+g.href,page_title:g.title,page_referrer:previous}]);
    previous = origin+g.href;
  }
  const queue = await transportQueue(page);
  expect(queue.filter(q=>q[1]==='tool_result')).toHaveLength(11);
  expect(JSON.stringify(queue)).not.toMatch(/PRIVATE-E-HASH|preset=/);
  expect(await page.evaluate(()=>window.__nmChoose('declined'))).toBe(false);
  expect(await page.evaluate(()=>window['ga-disable-G-TESTONLY'])).toBe(true);
  expect(await page.evaluate(()=>window.__nmNavigate('/tools'))).toBe(false);
  expect(await transportQueue(page)).toEqual(queue);
  expect(requests.filter(r=>r.url.includes('googletagmanager.com')).map(r=>r.url)).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-TESTONLY']);
});

const debtSlug='debt-payoff-strategy-calculator';
async function openDebt(page){expect((await page.goto(`/guides/${debtSlug}`)).status()).toBe(200);const t=page.locator(`#nm-${debtSlug}`);await expect(field(t,'Debt 1 balance')).toBeEnabled();return t;}
test('foundations1 E: debt strategy high-rate entered budget agrees with independent final cash',async({page})=>{
  const t=await openDebt(page);
  await fill(t,[['Debt 1 balance','100000000'],['Debt 1 annual interest rate','100'],['Monthly debt budget','8333333.34']]);
  await expect(metric(t,'Debt-free month')).toHaveText('262 months');
  await expect(metric(t,'Interest accrued')).toHaveText('$2,080,824,375.28');
  await expect(metric(t,'Actual cash paid')).toHaveText('$2,180,824,375.28');
  await capturePopulated(page,t,'foundations1-e-debt-high-rate');
});
test('foundations1 E: debt strategy preserves outstanding sub-cent amounts and rejects overflow',async({page})=>{
  const t=await openDebt(page);
  await fill(t,[['Debt 1 balance','1000'],['Debt 1 annual interest rate','0'],['Monthly debt budget','333.333']]);
  const node=t.locator('[data-nm-advanced="Multiple debts, minimums and windfalls"]');
  if(!await node.evaluate(el=>el.open))await node.locator(':scope > summary').click();
  await field(t,'Projection horizon (months)').fill('3');
  await expect(metric(t,'Debt-free month')).toHaveText('Not reached');
  await expect(t.getByText('A positive remaining account balance rounds to $0.00. That account is not marked paid off.',{exact:true})).toBeVisible();
  await capturePopulated(page,t,'foundations1-e-debt-subcent');
  await fill(t,[['Debt 1 balance','100000000'],['Debt 1 annual interest rate','100'],['Monthly debt budget','0'],['Projection horizon (months)','600']]);
  await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toContainText('$1 trillion');
  await expect(t.getByRole('button',{name:'Download debt CSV',exact:true})).toHaveCount(0);
});
