import {test,expect} from '@playwright/test';
import {capturePopulated} from '../support/populated.mjs';
test.describe.configure({mode:'parallel'});
// Fixed independently calculated displayed values; no production engine imported.
const scenarios=[
 ['sensible-latent-heat-calculator',[['Signed heat transfer','83,600 J'],['Ideal duration','83.6 s'],['Energy direction','Into material']],[['Signed temperature change','-10']],[['Signed heat transfer','-83,600 J'],['Ideal duration','83.6 s'],['Energy direction','Out of material']],'Material mass','2'],
 ['thermal-resistance-conduction-calculator',[['Total thermal resistance','1 K/W'],['Area-normalized resistance','2 m²·K/W'],['Signed heat transfer rate','20 W']],[['Common layer area','4']],[['Total thermal resistance','0.5 K/W'],['Signed heat transfer rate','40 W'],['Signed heat flux','10 W/m²']],'Common layer area','2'],
 ['reynolds-number-flow-regime-calculator',[['Reynolds number','10,000'],['Indicative flow regime','Turbulent range']],[['Mean flow velocity','0.02']],[['Reynolds number','1,000'],['Indicative flow regime','Laminar range']],'Internal pipe diameter','0.05'],
 ['bernoulli-pressure-velocity-head-calculator',[['Point 2 pressure','96 kPa'],['Point 2 speed','3 m/s'],['Pressure change (point 2 minus 1)','-4 kPa']],[['Point 2 speed','5']],[['Point 2 pressure','88 kPa'],['Pressure change (point 2 minus 1)','-12 kPa']],'Point 1 pressure','100'],
 ['pipe-pressure-loss-calculator',[['Total pressure-equivalent loss','10,000 Pa'],['Major friction loss','8,000 Pa'],['Minor fitting loss','2,000 Pa']],[['Mean flow velocity','1']],[['Total pressure-equivalent loss','2,500 Pa'],['Major friction loss','2,000 Pa'],['Minor fitting loss','500 Pa']],'Internal pipe diameter','0.05'],
 ['pump-hydraulic-power-calculator',[['Hydraulic power','1,000 W'],['Pump shaft input power','1,250 W'],['Estimated motor electrical input','1,388.888889 W']],[['Pump efficiency','50']],[['Pump shaft input power','2,000 W'],['Estimated motor electrical input','2,222.222222 W']],'Volumetric flow rate','0.01'],
];
const field=(t,label)=>t.getByLabel(label,{exact:true});
const button=(t,name)=>t.getByRole('button',{name,exact:true});
const ready=t=>t.locator('[data-nm-result="ready"]');
async function open(page,slug){await page.goto('/guides/'+slug);const t=page.locator('#nm-'+slug);await expect(t).toBeVisible();await expect(button(t,'Calculate results')).toBeEnabled();return t;}
async function results(t,expected){await expect(ready(t)).toHaveCount(1);for(const [label,value] of expected)await expect(t.locator(`[data-metric="${label}"]`).getByText(value,{exact:true})).toBeVisible();}
for(const [slug,initial,changes,after,blank,defaultValue] of scenarios)test(`functional ${slug}`,async({page,browserName})=>{
 const t=await open(page,slug);await expect(ready(t)).toHaveCount(0);const run=button(t,'Calculate results');await run.focus();await expect(run).toBeFocused();await page.keyboard.press('Enter');await results(t,initial);
 if(browserName==='chromium')await capturePopulated(page,t,slug);
 for(const [label,value,select] of changes){const control=field(t,label);await expect(control).toBeEnabled();if(select)await control.selectOption(value);else await control.fill(value);}
 await results(t,after);
 if(slug==='sensible-latent-heat-calculator'){
  await field(t,'Heat transfer mode').selectOption('latent');await results(t,[['Signed heat transfer','666,000 J'],['Ideal duration','666 s']]);
  await field(t,'Phase-change energy direction').selectOption('remove');await results(t,[['Signed heat transfer','-666,000 J'],['Energy direction','Out of material']]);
  await field(t,'Estimate duration').selectOption('no');await expect(t.locator('[data-metric="Ideal duration"]')).toHaveCount(0);
 }
 if(slug==='thermal-resistance-conduction-calculator'){
  await field(t,'Layer thicknesses').fill('0.1, 0.2');await expect(t.getByRole('alert')).toBeVisible();
  await field(t,'Layer thermal conductivities').fill('0.05, 0.1');await results(t,[['Total thermal resistance','1 K/W'],['Signed heat transfer rate','20 W']]);
  await expect(t.getByRole('table').getByRole('row')).toHaveCount(3);await expect(t.getByRole('table').getByRole('cell',{name:'20',exact:true}).first()).toBeVisible();
  await field(t,'Side 1 surface temperature').fill('0');await results(t,[['Signed heat transfer rate','-10 W'],['Heat flow direction','Side 2 to side 1']]);
 }
 if(slug==='reynolds-number-flow-regime-calculator'){
  await field(t,'Viscosity basis').selectOption('kinematic');await results(t,[['Reynolds number','1,000']]);
  await field(t,'Known flow quantity').selectOption('flow');await results(t,[['Reynolds number','10,000']]);
  await field(t,'Volumetric flow rate').fill('0');await results(t,[['Reynolds number','0'],['Indicative flow regime','At rest']]);
 }
 if(slug==='bernoulli-pressure-velocity-head-calculator'){
  await field(t,'Solve at point 2').selectOption('velocity');await results(t,[['Point 2 speed','3 m/s']]);
  await field(t,'Point 2 pressure').fill('101');await expect(t.getByRole('alert')).toContainText('negative squared speed');await expect(ready(t)).toHaveCount(0);
  await field(t,'Point 2 pressure').fill('96');await results(t,[['Point 2 speed','3 m/s']]);
  await field(t,'Solve at point 2').selectOption('continuity');await results(t,[['Point 2 speed','4 m/s'],['Point 2 pressure','92.5 kPa']]);
  await expect(t.getByRole('table').getByRole('row')).toHaveCount(3);
 }
 if(slug==='pipe-pressure-loss-calculator'){
  await field(t,'Darcy friction factor method').selectOption('laminar');await expect(t.getByRole('alert')).toContainText('below 2300');
  await field(t,'Mean flow velocity').fill('0.02');await results(t,[['Major friction loss','2.56 Pa'],['Minor fitting loss','0.2 Pa'],['Total pressure-equivalent loss','2.76 Pa'],['Darcy friction factor','0.064']]);
  await field(t,'Mean flow velocity').fill('0');await results(t,[['Total pressure-equivalent loss','0 Pa'],['Darcy friction factor','Undefined at rest']]);
 }
 if(slug==='pump-hydraulic-power-calculator'){
  await field(t,'Known pump duty quantity').selectOption('head');await results(t,[['Hydraulic power','980.665 W'],['Pump shaft input power','1,961.33 W']]);
  await field(t,'Electrical input estimate').selectOption('no');await expect(t.locator('[data-metric="Estimated motor electrical input"]')).toHaveCount(0);
  await field(t,'Pump efficiency').fill('0');await expect(t.getByRole('alert')).toBeVisible();await field(t,'Pump efficiency').fill('50');await results(t,[['Pump shaft input power','1,961.33 W']]);
 }
 await field(t,blank).fill('');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();await expect(button(t,'Copy summary')).toHaveCount(0);
 await button(t,'Reset example').click();await expect(field(t,blank)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);await run.click();await results(t,initial);
 for(const width of [390,320]){await page.setViewportSize({width,height:800});const dims=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(dims.scroll).toBeLessThanOrEqual(dims.client+1);}
});
test('foundations2 E: local values, print cleanup, and explicit summary',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push(r.url()+' '+(r.postData()??'')));
 const t=await open(page,'sensible-latent-heat-calculator');const canary='918273.125';await field(t,'Material mass').fill(canary);await results(t,[['Signed heat transfer','38,383,816,625 J']]);
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText(canary);await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
 expect(JSON.stringify(requests)).not.toContain(canary);expect(page.url()).not.toContain(canary);const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain(canary);await page.reload();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Material mass')).toHaveValue('2');
});
