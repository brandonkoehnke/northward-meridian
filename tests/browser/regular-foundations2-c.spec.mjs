import {test,expect} from '@playwright/test';
import {capturePopulated} from '../support/populated.mjs';
test.describe.configure({mode:'parallel'});
// Fixed independently calculated displayed values; no production engine imported.
const scenarios=[
 ['stress-strain-youngs-modulus-calculator',[['Axial stress','10 MPa'],['Microstrain','50 µε'],['Length change','0.05 mm']],[['Axial force','-2000']],[['Axial stress','-20 MPa'],['Length change','-0.1 mm']],'Axial force','1000'],
 ['beam-deflection-bending-stress-calculator',[['Maximum deflection','0.833333 mm'],['Maximum bending stress magnitude','25 MPa']],[['Support and loading','cantilever-point',true]],[['Maximum deflection','13.333333 mm'],['Maximum bending stress magnitude','100 MPa']],'Span','2'],
 ['area-moment-of-inertia-calculator',[['Centroidal Ix','106,666.666667 mm⁴'],['Centroidal Sx','5,333.333333 mm³']],[['Outer height','20']],[['Centroidal Ix','13,333.333333 mm⁴'],['Section area','400 mm²']],'Outer width','20'],
 ['shaft-torsion-calculator',[['Outer shear stress magnitude','7.957747 MPa'],['Signed angle of twist','0.004974 rad']],[['Signed torque','-100']],[['Signed outer shear stress','-7.957747 MPa'],['Signed angle of twist','-0.004974 rad']],'Signed torque','100'],
 ['static-kinetic-friction-calculator',[['Static friction limit','40 N'],['Signed static friction','-25 N']],[['Motion state','slide-negative',true]],[['Signed kinetic friction','30 N'],['Net horizontal force','55 N']],'Normal force','100'],
 ['bolt-preload-torque-estimator',[['Modeled nominal torque','20 N·m'],['Preload at upper K (fixed torque)','8,000 N']],[['Entered hypothetical preload','20000']],[['Modeled nominal torque','40 N·m'],['Modeled nominal preload','20,000 N']],'Entered hypothetical preload','10000'],
 ['bearing-l10-life-calculator',[['Basic rating life L10','8 million rev'],['Basic rating life L10h','133.333333 h']],[['Equivalent dynamic bearing load P','20']],[['Basic rating life L10','1 million rev'],['Basic rating life L10h','16.666667 h']],'Basic dynamic load rating C','20'],
 ['euler-column-buckling-calculator',[['Ideal Euler critical load','493,480.220054 N'],['Elastic critical stress','246.74011 MPa']],[['Effective length factor K','2']],[['Ideal Euler critical load','123,370.055014 N'],['Elastic critical stress','61.685028 MPa']],'Weak-axis area moment of inertia','1000000'],
 ['mechanical-power-torque-rpm-calculator',[['Mechanical power','3,141.592654 W'],['Mechanical horsepower','4.212945 hp']],[['Signed rotational speed','-3000']],[['Mechanical power','-3,141.592654 W'],['Mechanical power (kW)','-3.141593 kW']],'Signed torque','10'],
 ['mass-moment-of-inertia-calculator',[['Centroidal mass moment of inertia','0.2 kg·m²'],['Rotational kinetic energy','10 J']],[['Parallel-axis offset','0.3']],[['Mass moment about selected axis','1.1 kg·m²'],['Rotational kinetic energy','55 J']],'Mass','10'],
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
 if(slug==='beam-deflection-bending-stress-calculator'){
  await expect(t.getByRole('img',{name:/Beam deflection shape/})).toBeVisible();
  await expect(t.getByRole('table').getByRole('row')).toHaveCount(10);
  await field(t,'Support and loading').selectOption('simple-udl');await results(t,[['Maximum deflection','1.041667 mm'],['Maximum bending stress magnitude','25 MPa']]);
  await field(t,'Support and loading').selectOption('cantilever-udl');await results(t,[['Maximum deflection','10 mm'],['Maximum bending stress magnitude','100 MPa']]);
 }
 if(slug==='stress-strain-youngs-modulus-calculator'){
  await field(t,'Calculation').selectOption('extension');await results(t,[['Axial force','1,000 N'],['Axial stress','10 MPa']]);
  await field(t,'Calculation').selectOption('load');
 }
 if(slug==='static-kinetic-friction-calculator'){
  await field(t,'Motion state').selectOption('rest');await field(t,'Signed horizontal applied force').fill('41');await results(t,[['Rest equilibrium','Not possible'],['Signed static friction','No static equilibrium']]);
  await expect(t.locator('[data-metric="Net horizontal force"]')).toHaveCount(0);
 }
 await field(t,blank).fill('');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();await expect(button(t,'Copy summary')).toHaveCount(0);
 await button(t,'Reset example').click();await expect(field(t,blank)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);await run.click();await results(t,initial);
 for(const width of [390,320]){await page.setViewportSize({width,height:800});const dims=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(dims.scroll).toBeLessThanOrEqual(dims.client+1);}
});
test('foundations2 C: local values, print cleanup, and explicit summary',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push(r.url()+' '+(r.postData()??'')));
 const t=await open(page,'stress-strain-youngs-modulus-calculator');const canary='918273.125';await field(t,'Axial force').fill(canary);await results(t,[['Axial stress','9,182.73125 MPa']]);
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText(canary);await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
 expect(JSON.stringify(requests)).not.toContain(canary);expect(page.url()).not.toContain(canary);const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain(canary);await page.reload();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Axial force')).toHaveValue('1000');
});
