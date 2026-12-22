import {test,expect} from '@playwright/test';
import {capturePopulated} from '../support/populated.mjs';
test.describe.configure({mode:'parallel'});
const scenarios=[
 ['percentage-change-difference-calculator',[['Percent change','25 %'],['Absolute change','20']],[['Calculation','difference',true]],[['Percent difference','22.222222 %']],'Starting value','80'],
 ['ratio-proportion-calculator',[['Reduced ratio','3:4'],['Decimal ratio','0.75']],[['First ratio term','12']],[['Reduced ratio','1:2'],['Decimal ratio','0.5']],'First ratio term','18'],
 ['weighted-average-calculator',[['Weighted average','85'],['Total weight','4']],[['Weights','1,1']],[['Weighted average','80'],['Total weight','2']],'Values or scores','70,90'],
 ['linear-bilinear-interpolation-calculator',[['Interpolated value','2.5'],['x fraction','0.25']],[['Interpolation','bilinear',true]],[['Interpolated value','12.5'],['y fraction','0.5']],'Target x coordinate','0.25'],
 ['significant-figures-rounding-calculator',[['Stated significant figures','4'],['Rounded decimal','0.00456'],['Scientific notation','4.56e-3']],[['Decimal or scientific notation','9.995']],[['Rounded decimal','10.0'],['Scientific notation','1.00e1']],'Decimal or scientific notation','0.004560'],
 ['triangle-geometry-calculator',[['Area','6 square units'],['Angle C','90 °']],[['Known triangle data','right',true],['Side a','5'],['Side b','12']],[['Area','30 square units'],['Side c','13']],'Side a','3'],
 ['area-volume-surface-area-calculator',[['Volume','37.699112 m³'],['Surface area','62.831853 m²']],[['Surface selection','one',true]],[['Surface area','50.265482 m²']],'Radius','2'],
 ['linear-equation-system-solver',[['x','3'],['y','1']],[['System size','3',true]],[['x','3'],['y','1'],['z','4']],'Equation 1 coefficients and right side','2,1,7'],
 ['descriptive-statistics-calculator',[['Mean','2.5'],['Variance','1.666667']],[['Variance convention','population',true]],[['Variance','1.25']],'Observations','1,2,3,4'],
 ['process-capability-cp-cpk-calculator',[['Cp','1.666667'],['Cpk','1.333333']],[['Process mean','100']],[['Cpk','1.666667'],['Ppk','1.111111']],'Lower specification limit','90'],
 ['confidence-interval-calculator',[['Lower confidence limit','9.174441'],['Upper confidence limit','10.825559']],[['Interval type','z',true]],[['Lower confidence limit','9.216014'],['Upper confidence limit','10.783986']],'Sample size','25'],
 ['sample-size-margin-of-error-calculator',[['Required sample size','385'],['Achieved planning margin','0.049945']],[['Population','finite',true]],[['Required sample size','278']],'Desired margin of error','0.05'],
 ['linear-regression-correlation-calculator',[['Slope','2'],['Pearson r','1'],['Predicted y','8']],[['Response values (y)','6,4,2']],[['Slope','-2'],['Pearson r','-1'],['Predicted y','0']],'Predictor values (x)','1,2,3'],
 ['measurement-uncertainty-propagation-calculator',[['Combined standard uncertainty','5'],['Expanded uncertainty','10']],[['Coverage factor k','3']],[['Expanded uncertainty','15']],'Standard uncertainties','3,4'],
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
 await results(t,after);await field(t,blank).fill('');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();await expect(button(t,'Copy summary')).toHaveCount(0);
 await button(t,'Reset example').click();await expect(field(t,blank)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);await run.click();await results(t,initial);
 await page.setViewportSize({width:320,height:800});const dims=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(dims.scroll).toBeLessThanOrEqual(dims.client+1);
});
test('foundations2 B: local values, print cleanup, and explicit summary',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push(r.url()+' '+(r.postData()??'')));
 const t=await open(page,'significant-figures-rounding-calculator');await field(t,'Decimal or scientific notation').fill('918273645.125');await results(t,[['Rounded decimal','918000000']]);
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText('918273645.125');await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
 expect(JSON.stringify(requests)).not.toContain('918273645.125');expect(page.url()).not.toContain('918273645');const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain('918273645.125');await page.reload();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Decimal or scientific notation')).toHaveValue('0.004560');
});
