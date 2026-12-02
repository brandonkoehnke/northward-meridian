import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';

// Expected values are hand-calculated scenarios, not imported production formulas.
const cases = [
 ['how-much-is-working-from-home-worth', [['Proposed office days per week','3']], [['Annual cash savings','$600'],['Commute hours recovered','96 hours']], ['Proposed office days per week','8',/Enter valid nonnegative values/]],
 ['how-much-raise-changing-jobs-worth-it', [['Expected time at new job','2']], [['Break-even new salary','$101,000'],['Raise needed to break even','+$11,000']], ['Expected time at new job','0','Not available','Break-even new salary']],
 ['what-freelance-hourly-rate-equals-my-salary', [['Billable share of working hours','50']], [['Target annual freelance revenue','$112,000'],['Salary-equivalent hourly rate','$116.67/hr']], ['Billable share of working hours','0','Not available','Salary-equivalent hourly rate']],
 ['leave-job-repay-tuition-reimbursement', [['Repayment if leaving now ($)','0']], [['Leave now: incremental value','$15,000'],['Wait, then leave: incremental value','$11,250']], ['Compare total financial impact over the next (months)','0',/Enter a comparison period above zero/]],
 ['is-a-professional-certification-worth-it', [['Estimated chance of that pay outcome','0']], [['Total cash cost over horizon','$2,600'],['Probability-weighted net cash outcome','-$2,600']], ['Evaluation horizon','0',/Enter nonnegative values/]],
 ['how-much-money-save-changing-your-own-oil', [['Oil changes per year','4']], [['Annual cash savings','$200.00'],['First-year net cash savings','$120.00']], ['Oil changes per year','1.5',/Enter valid nonnegative amounts/]],
 ['idle-or-turn-car-off-fuel-efficiency', [['Length of each stop','12']], [['Annual fuel','30.00 gal'],['Annual idle time','100 hr']]],
 ['roof-rack-gas-mileage-cost', [['Assumed MPG penalty','0']], [['Estimated MPG with rack','25 mpg'],['Extra fuel per year','0 gal']]],
 ['tonneau-cover-gas-savings-payback', [['Assumed highway MPG gain','0']], [['Estimated highway MPG with cover','20 mpg'],['Fuel saved per year','0 gal']]],
 ['is-all-wheel-drive-worth-it', [['Miles driven per year','6000']], [['FWD annual fuel use','200 gal'],['AWD annual fuel use','214 gal']]],
 ['is-tire-road-hazard-protection-worth-it', [['Price per tire','250']], [['Total tire purchase','$1,000']]],
 ['can-chest-freezer-save-money', [['Annual electricity use','100']], [['Annual electricity cost','$20.00'],['Net annual savings','$180.00']]],
 ['dishwasher-vs-hand-washing-cost', [['Equivalent loads per week','1']], [['Hand-washing water per load','14.4 gal'],['Annual water difference','582 gal']]],
 ['is-a-heat-pump-dryer-worth-it', [['Loads per week','10']], [['Annual dryer loads','520'],['Annual operating savings','$156']]],
 ['is-a-heat-pump-water-heater-worth-it', [['Estimated HPWH annual energy use','500']], [['Estimated HPWH annual operating cost','$100'],['Annual operating savings','$550']]],
 ['is-a-home-energy-audit-worth-it', [['Audit incentive or rebate','100']], [['Net audit cost','$300']]],
 ['is-a-water-softener-worth-it', [['Water hardness','0']], [['Annual salt use','0 lb'],['Annual regeneration water','0 gal']]],
 ['is-a-level-2-home-ev-charger-worth-it', [['Miles driven per day','40']], [['Level 1 charging time for your daily driving','10 hr']]],
 ['is-a-home-battery-backup-worth-it', [['Number of batteries','2']], [['Total usable battery capacity','27 kWh']]],
 ['does-turning-the-thermostat-down-at-night-save-money', [['Estimated savings rate','10']], [['Modeled annual savings','$200'],['Temperature setback','6°F']]],
 ['is-a-whole-house-generator-worth-it', [['Expected operating load','25']], [['Expected generator load','5.5 kW']]],
];
async function openTool(page,slug) {
 const g=guides.find(g=>g.published&&g.slug===slug&&g.tool);
 expect(g,slug).toBeTruthy(); await page.goto(g.href);
 return page.locator(`[id="${g.tool.anchor}"]`);
}
function field(t,label) { return t.getByRole('spinbutton',{name:new RegExp('^'+label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))}); }
async function metric(t,label,value) {
 const card=t.locator('p').filter({hasText:new RegExp('^'+label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).locator('..');
 await expect(card.locator('p').nth(1)).toHaveText(value);
}
for(const [slug,inputs,outputs,invalid] of cases) test(`functional ${slug}`,async({page})=>{
 const t=await openTool(page,slug);
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 const defaults=[];
 for(const [label,value] of inputs){const f=field(t,label); defaults.push([label,await f.inputValue()]); await f.fill(value); await f.press('Tab');}
 for(const [label,value] of outputs) await metric(t,label,value);
 await capturePopulated(page,t,slug);
 if(invalid){const [label,value,message,metricLabel]=invalid; await field(t,label).fill(value); if(metricLabel) await metric(t,metricLabel,message); else await expect(t.getByText(message)).toBeVisible();}
 await page.reload();
 for(const [label,value] of defaults) await expect(field(t,label)).toHaveValue(value);
 expect(errors).toEqual([]);
});
test('functional is-unlimited-pto-better-than-fixed-pto',async({page})=>{
 const t=await openTool(page,'is-unlimited-pto-better-than-fixed-pto');
 const f=field(t,'Days you expect to use with unlimited PTO');
 await f.fill('20'); await expect(t.getByText('Same number of days',{exact:true})).toBeVisible();
 await f.fill('21'); await expect(t.getByText('1 day more with unlimited PTO',{exact:true})).toBeVisible();
 await capturePopulated(page,t,'is-unlimited-pto-better-than-fixed-pto');
 await f.fill('366'); await expect(t.getByText('Enter valid day counts between 0 and 365.')).toBeVisible();
});
test('functional dirty-engine-air-filter-gas-mileage',async({page})=>{
 const t=await openTool(page,'dirty-engine-air-filter-gas-mileage');
 await t.getByRole('checkbox',{name:'A check-engine or other warning light is on'}).check();
 await expect(t.getByText('Do not assume the air filter explains the problem.',{exact:true})).toBeVisible();
 await capturePopulated(page,t,'dirty-engine-air-filter-gas-mileage');
});
test('functional engine-braking-automatic-transmission',async({page})=>{
 const t=await openTool(page,'engine-braking-automatic-transmission');
 await t.getByRole('checkbox',{name:'The road is slippery'}).check();
 await expect(t.getByText('Traction is the bigger concern here.',{exact:true})).toBeVisible();
 await t.getByRole('checkbox',{name:'A transmission or powertrain warning light is on'}).check();
 await expect(t.getByText('Do not use this tool to diagnose a transmission problem',{exact:true})).toBeVisible();
 await capturePopulated(page,t,'engine-braking-automatic-transmission');
});
test('functional closing-vents-unused-rooms-save-energy',async({page})=>{
 const t=await openTool(page,'closing-vents-unused-rooms-save-energy');
 await t.getByRole('combobox',{name:'Heating and cooling system'}).selectOption('boiler');
 await expect(t.getByText('This is a zoning question, not a supply-vent question.',{exact:true})).toBeVisible();
 await capturePopulated(page,t,'closing-vents-unused-rooms-save-energy');
});
