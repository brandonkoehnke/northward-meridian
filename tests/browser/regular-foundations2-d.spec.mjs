import {test,expect} from '@playwright/test';
import {capturePopulated} from '../support/populated.mjs';
test.describe.configure({mode:'parallel'});
// Fixed independently calculated displayed values; no production engine imported.
const scenarios=[
 ['ohms-law-power-calculator',[['Voltage','12 V'],['Current','2 A'],['Resistance','6 Ω'],['Dissipated power','24 W']],[['Voltage magnitude','6']],[['Current','1 A'],['Dissipated power','6 W']],'Voltage magnitude','12'],
 ['series-parallel-resistance-calculator',[['Equivalent resistance','300 Ω'],['Source current','0.04 A'],['Total dissipated power','0.48 W']],[['Connection','parallel',true]],[['Equivalent resistance','66.666667 Ω'],['Source current','0.18 A'],['Total dissipated power','2.16 W']],'Resistance values','100, 200'],
 ['series-parallel-capacitance-calculator',[['Equivalent capacitance','6.666667 µF'],['Source charge magnitude','80 µC'],['Stored energy','0.00048 J']],[['Connection','parallel',true]],[['Equivalent capacitance','30 µF'],['Source charge magnitude','360 µC'],['Stored energy','0.00216 J']],'Capacitance values','10, 20'],
 ['ac-single-three-phase-power-calculator',[['Real power','5,542.562584 W'],['Apparent power','6,928.20323 VA'],['Reactive power','4,156.921938 var']],[['Current phase','lead',true]],[['Real power','5,542.562584 W'],['Reactive power','-4,156.921938 var']],'RMS line current','10'],
 ['power-factor-correction-calculator',[['Ideal compensation magnitude','7.5 kvar'],['Target apparent power','10 kVA']],[['Target lagging power factor','0.8']],[['Ideal compensation magnitude','0 kvar'],['Target apparent power','12.5 kVA']],'Initial lagging power factor','0.8'],
 ['dc-ac-voltage-drop-calculator',[['Estimated signed voltage drop','2 V'],['Estimated receiving voltage','22 V'],['Conductor resistive loss','10 W']],[['One-way conductor length','20']],[['Estimated signed voltage drop','4 V'],['Estimated receiving voltage','20 V'],['Conductor resistive loss','20 W']],'One-way conductor length','10'],
 ['series-rlc-impedance-resonance-calculator',[['Ideal resonance frequency','1,591.549431 Hz'],['Impedance magnitude','96.840785 Ω']],[['Frequency','1591.5494309189535']],[['Impedance magnitude','10 Ω'],['RMS current','0.1 A']],'Frequency','1000'],
 ['transformer-turns-ratio-calculator',[['Secondary voltage','12 V RMS'],['Primary current','0.2 A RMS'],['Ideal apparent power','24 VA']],[['Secondary turns','200']],[['Secondary voltage','24 V RMS'],['Primary current','0.4 A RMS'],['Ideal apparent power','48 VA']],'Primary turns','1000'],
 ['battery-series-parallel-calculator',[['Nominal pack voltage','14.4 V'],['Nominal pack capacity','5 Ah'],['Nominal pack energy','72 Wh']],[['Identical cells in parallel','3']],[['Nominal pack capacity','7.5 Ah'],['Nominal pack energy','108 Wh']],'Identical cells in parallel','2'],
 ['rms-peak-peak-to-peak-calculator',[['AC-only RMS','7.071068 V'],['Peak-to-peak voltage','20 V'],['Total RMS (AC + DC)','7.071068 V']],[['Signed DC offset','5']],[['Total RMS (AC + DC)','8.660254 V'],['Maximum instantaneous voltage','15 V'],['Minimum instantaneous voltage','-5 V']],'Known voltage magnitude','10'],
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
 if(slug==='ohms-law-power-calculator'){
  await field(t,'Voltage magnitude').fill('12');for(const pair of ['ir','vi','pr','pv','pi']){await field(t,'Known quantities').selectOption(pair);await results(t,[['Current','2 A'],['Dissipated power','24 W']]);}
  await field(t,'Known quantities').selectOption('vr');
 }
 if(slug==='series-parallel-resistance-calculator'){
  await expect(t.getByRole('table').getByRole('row')).toHaveCount(3);await expect(t.getByRole('table').getByRole('cell',{name:'0.12',exact:true})).toBeVisible();
  await field(t,'Resistance input unit').selectOption('kohm');await results(t,[['Equivalent resistance','66,666.666667 Ω']]);
 }
 if(slug==='series-parallel-capacitance-calculator'){
  await field(t,'Connection').selectOption('series');await expect(t.getByRole('table').getByRole('row')).toHaveCount(3);await expect(t.getByRole('table').getByRole('cell',{name:'8',exact:true})).toBeVisible();
 }
 if(slug==='ac-single-three-phase-power-calculator'){
  await field(t,'Circuit').selectOption('single');await results(t,[['Real power','3,200 W'],['Reactive power','-2,400 var']]);
  await field(t,'Calculation').selectOption('current');await results(t,[['RMS line current','15.625 A']]);await field(t,'Calculation').selectOption('power');
 }
 if(slug==='power-factor-correction-calculator'){
  await field(t,'Target lagging power factor').fill('1');await field(t,'Ideal capacitor calculation').selectOption('wye');await results(t,[['Ideal capacitance per branch','149.207759 µF']]);
  await field(t,'Ideal capacitor calculation').selectOption('delta');await results(t,[['Ideal capacitance per branch','49.73592 µF']]);
 }
 if(slug==='dc-ac-voltage-drop-calculator'){
  await field(t,'Circuit').selectOption('single');await field(t,'Resistance per conductor per metre').fill('0');await field(t,'Current phase').selectOption('lead');await results(t,[['Estimated signed voltage drop','-0.6 V'],['Estimated receiving voltage','24.6 V']]);
  await field(t,'Resistance per conductor per metre').fill('2');await results(t,[['Estimated receiving voltage','Outside model range']]);
 }
 if(slug==='series-rlc-impedance-resonance-calculator'){
  await expect(t.getByRole('img',{name:/Impedance versus frequency/})).toBeVisible();await expect(t.getByRole('table').getByRole('row')).toHaveCount(15);await button(t,'Next rows').click();await expect(t.getByRole('table').getByRole('row')).toHaveCount(4);
 }
 if(slug==='transformer-turns-ratio-calculator'){
  await field(t,'Secondary RMS current').fill('0');await results(t,[['Reflected impedance magnitude','Open load (ideal)']]);
 }
 if(slug==='battery-series-parallel-calculator'){
  await field(t,'Ideal runtime').selectOption('power');await results(t,[['Ideal runtime','9 h']]);
 }
 if(slug==='rms-peak-peak-to-peak-calculator'){
  await field(t,'Ideal waveform').selectOption('square');await results(t,[['AC-only RMS','10 V'],['Total RMS (AC + DC)','11.18034 V']]);
  await field(t,'Ideal waveform').selectOption('triangle');await results(t,[['AC-only RMS','5.773503 V']]);
  await field(t,'Known quantity').selectOption('total');await field(t,'Known voltage magnitude').fill('4');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();
 }
 await field(t,blank).fill('');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();await expect(button(t,'Copy summary')).toHaveCount(0);
 await button(t,'Reset example').click();await expect(field(t,blank)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);await run.click();await results(t,initial);
 for(const width of [390,320]){await page.setViewportSize({width,height:800});const dims=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(dims.scroll).toBeLessThanOrEqual(dims.client+1);}
});
test('foundations2 D: local values, print cleanup, and explicit summary',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push(r.url()+' '+(r.postData()??'')));
 const t=await open(page,'ohms-law-power-calculator');const canary='918273.125';await field(t,'Voltage magnitude').fill(canary);await results(t,[['Current','153,045.520833 A']]);
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText(canary);await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
 expect(JSON.stringify(requests)).not.toContain(canary);expect(page.url()).not.toContain(canary);const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain(canary);await page.reload();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Voltage magnitude')).toHaveValue('12');
});
