import {test,expect} from '@playwright/test';
async function open(page,slug,anchor){expect((await page.goto(`/guides/${slug}`)).status()).toBe(200);return page.locator(`#${anchor}`);}
const button=(t,name)=>t.getByRole('button',{name,exact:true});
const field=(t,name)=>t.getByRole('textbox',{name,exact:true});
const metric=(t,label)=>t.locator(`[data-metric=${JSON.stringify(label)}]`).locator('p').last();
const ready=t=>t.locator('[data-nm-result="ready"]');
test('toolux1 financial: mortgage presets, holding sensitivity and invalid exit',async({page})=>{
 const slug='mortgage-discount-points-break-even',t=await open(page,slug,`nm-${slug}`);
 await button(t,'Exit after 12 months').click();await expect(metric(t,'Cost savings B through common exit')).toHaveText('-$2,999.57');await expect(t.getByRole('row',{name:/^120 /})).toContainText('$5,912.23');
 await button(t,'Exit after 120 months').click();await expect(metric(t,'Cost savings B through common exit')).toHaveText('$5,912.23');
 const months=field(t,'Common holding period (months)');await months.fill('361');await expect(months).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(button(t,'Copy summary')).toHaveCount(0);
 await button(t,'Reset').click();await expect(months).toHaveValue('60');await expect(ready(t)).toHaveCount(0);
});
test('toolux1 financial: trailing interest presets, errors and formula copy',async({page})=>{
 const slug='credit-card-interest-after-paying-off-balance',t=await open(page,slug,`nm-${slug}`);
 await button(t,'Payoff posts in 5 days').click();await expect(metric(t,'Estimated trailing interest')).toHaveText('$6.58');await button(t,'Payoff posts in 25 days').click();await expect(metric(t,'Estimated trailing interest')).toHaveText('$32.88');
 const apr=field(t,'Annual percentage rate (%)');await apr.fill('');await expect(apr).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);
 await button(t,'Reset').click();await button(t,'Evaluate example or inputs').click();await expect(metric(t,'Estimated trailing interest')).toHaveText('$19.73');
 await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.__copied=v;}}}));
 await t.getByText('How this is calculated',{exact:true}).click();await button(t,'Copy formula').click();await expect.poll(()=>page.evaluate(()=>window.__copied)).toMatch(/Daily periodic rate/);expect(await page.evaluate(()=>window.__copied)).not.toMatch(/2000|2,000/);
});
test('toolux1 financial: vesting presets and source-specific errors',async({page})=>{
 const t=await open(page,'401k-employer-match-vesting-leaving-job','vesting-comparison');await button(t,'One employer source').click();await expect(metric(t,'Additional vested balance')).toHaveText('$2,400.00');await button(t,'Already fully vested').click();await expect(metric(t,'Additional vested balance')).toHaveText('$0.00');
 const later=field(t,'Source A vested later (%)');await later.fill('99');await expect(later).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toContainText('cannot be lower');await button(t,'Reset').click();await expect(later).toHaveValue('60');
});
test('toolux1 financial: freelance reverse solving and validation',async({page})=>{
 const t=await open(page,'what-freelance-hourly-rate-equals-my-salary','freelance-rate-calculator');
 await button(t,'50% billable time').click();await expect(t.getByText('Salary-equivalent hourly rate',{exact:true}).locator('..').locator('p').nth(1)).toHaveText('$116.67/hr');
 const quoted=t.getByRole('spinbutton',{name:'Quoted hourly rate',exact:true});await expect(t.getByText(/1,120 hours\/year \(58.33%/)).toBeVisible();await quoted.fill('50');await expect(t.getByText(/Not feasible within/)).toBeVisible();await quoted.fill('0');await expect(quoted).toHaveAttribute('aria-invalid','true');
 const salary=t.getByRole('spinbutton',{name:'Annual employee salary',exact:true});await salary.fill('');await expect(salary).toHaveAttribute('aria-invalid','true');await expect(ready(t)).toHaveCount(0);await button(t,'Reset example').click();await expect(ready(t)).toHaveCount(1);await expect(quoted).toHaveValue('100');
});
for(const [slug,anchor] of [['how-much-is-working-from-home-worth','remote-work-value-calculator'],['compare-commute-costs','commute-cost-calculator']])test(`toolux1 financial: mobile result jump ${anchor}`,async({page})=>{
 await page.setViewportSize({width:320,height:800});const t=await open(page,slug,anchor);const jump=button(t,'View results');await expect(jump).toBeEnabled();await jump.focus();await expect(jump).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator(`#${anchor}-results`)).toBeFocused();expect(new URL(page.url()).hash).toBe('');await expect(ready(t)).toHaveCount(1);
});
