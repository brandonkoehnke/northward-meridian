import {test,expect} from '@playwright/test';
import {capturePopulated} from '../support/populated.mjs';
const raise='/guides/how-much-raise-changing-jobs-worth-it',financing='/guides/zero-percent-financing-vs-cash';
const open=async(page,path,anchor)=>{expect((await page.goto(path)).status()).toBe(200);return page.locator(`#${anchor}`);};
const btn=(t,name)=>t.getByRole('button',{name,exact:true});
const field=(t,name)=>t.getByRole('spinbutton',{name,exact:true});
const metric=(t,label)=>t.locator('p').filter({hasText:new RegExp('^'+label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).locator('..').locator('p').nth(1);
const ready=t=>t.locator('[data-nm-result="ready"]');
test('toolux1 comparison: raise capture, presets and same-horizon requirement',async({page})=>{
 const t=await open(page,raise,'break-even-raise-calculator');await btn(t,'Higher costs and lower benefits').click();await expect(metric(t,'Break-even new salary')).toHaveText('$100,333');await expect(metric(t,'Offer advantage over horizon')).toHaveText('+$14,000');
 await btn(t,'Capture current offer as A').click();await btn(t,'Lower costs and better benefits').click();await expect(metric(t,'Break-even new salary')).toHaveText('$86,533');await expect(t.getByRole('row',{name:/^Horizon advantage/})).toContainText('+$2,400');await expect(t.getByRole('row',{name:/^Extra commute hours\/year/})).toContainText('-180');await capturePopulated(page,t,'toolux1-raise-comparison');
 await field(t,'Expected time at new job').fill('4');await expect(t.getByText(/Comparison unavailable/)).toBeVisible();await btn(t,'Clear comparison').click();await expect(t.getByText(/Scenario A captured/)).toHaveCount(0);
 await btn(t,'Reset example').click();await expect(field(t,'Expected time at new job')).toHaveValue('3');await expect(ready(t)).toHaveCount(0);
});
test('toolux1 comparison: raise invalid fields, optional offer and sensitivity',async({page})=>{
 const t=await open(page,raise,'break-even-raise-calculator');const years=field(t,'Expected time at new job');await years.fill('2');await expect(metric(t,'Break-even new salary')).toHaveText('$101,000');await expect(t.getByRole('row',{name:/^5 /})).toContainText('$99,800');
 await field(t,'Proposed base salary').fill('');await expect(field(t,'Proposed base salary')).toHaveAttribute('aria-invalid','false');await expect(metric(t,'Break-even new salary')).toHaveText('$101,000');await expect(btn(t,'Capture current offer as A')).toBeDisabled();await years.fill('0');await expect(years).toHaveAttribute('aria-invalid','true');await expect(metric(t,'Break-even new salary')).toHaveText('Not available');await expect(ready(t)).toHaveCount(0);await expect(btn(t,'Copy summary')).toHaveCount(0);
});
test('toolux1 comparison: financing presets and independently verified sensitivity',async({page})=>{
 const t=await open(page,financing,'cash-vs-zero-percent-calculator');await btn(t,'Same price, 12 months').click();await expect(metric(t,'Net financing advantage')).toHaveText('$108.98');await expect(t.getByRole('row',{name:/^0% /})).toContainText('$0.00');
 await btn(t,'Cash discount and fees').click();await expect(metric(t,'Net financing advantage')).toHaveText('-$199.02');await expect(metric(t,'Scheduled-payment cash shortfall')).toHaveText('$99.02');await expect(t.getByText('Additional cash required',{exact:true})).toBeVisible();await expect(ready(t)).toHaveCount(1);await capturePopulated(page,t,'toolux1-financing-warning');
 await btn(t,'No earnings on cash').click();await expect(metric(t,'Net financing advantage')).toHaveText('$0.00');await expect(metric(t,'Funding-aware break-even return')).toHaveText('0% after tax');
});
test('toolux1 comparison: financing duration and down payment validation, deferred warning',async({page})=>{
 const t=await open(page,financing,'cash-vs-zero-percent-calculator');const term=field(t,'Promotional period');await term.fill('121');await expect(term).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await term.fill('12');await field(t,'Down payment').fill('5001');await expect(field(t,'Down payment')).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await btn(t,'Reset example').click();await t.getByRole('radio',{name:'Deferred interest'}).check();await expect(t.getByText(/Deferred-interest warning: retroactive interest is not modeled/)).toBeVisible();await expect(ready(t)).toHaveCount(1);await expect(field(t,'APR after the promotional period')).toHaveCount(0);
});
for(const [path,anchor] of [[raise,'break-even-raise-calculator'],[financing,'cash-vs-zero-percent-calculator']])test(`toolux1 comparison: mobile result navigation ${anchor}`,async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,path,anchor);const jump=btn(t,'View results');await expect(jump).toBeEnabled();await jump.focus();await expect(jump).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator(`#${anchor}-results`)).toBeFocused();expect(new URL(page.url()).hash).toBe('');
 const width=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));expect(width.scroll).toBeLessThanOrEqual(width.client+1);
});
