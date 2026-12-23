import {test,expect} from '@playwright/test';
import {capturePopulated} from '../support/populated.mjs';
test.describe.configure({mode:'parallel'});
// Independent worked examples; do not derive expected UI output from production models.
const scenarios=[
 ['investment-fee-impact-calculator',[['Ending balance scenario A','11,000 USD'],['Ending balance scenario B','10,890 USD'],['Fees paid B','110 USD']],[['Annual fee scenario B','2']],[['Ending balance scenario B','10,780 USD'],['Fees paid B','220 USD']],'Initial investment','10000'],
 ['annualized-investment-return-calculator',[['Annualized return','10 %'],['Total return','21 %']],[['Ending value','1440']],[['Annualized return','20 %'],['Total return','44 %']],'Starting value','1000'],
 ['dividend-reinvestment-calculator',[['Reinvested share count','105 shares'],['Cash-only distributions','100 USD']],[['Distributions per share','2']],[['Reinvested share count','110 shares'],['Cash-only distributions','200 USD']],'Initial shares','100'],
 ['net-present-value-payback-calculator',[['Net present value','4.132231 USD'],['First discounted payback period','2']],[['Discount rate per period','0']],[['Net present value','20 USD'],['First discounted payback period','2']],'Cash flows including period zero','-100, 60, 60'],
 ['portfolio-allocation-rebalance-calculator',[['Total increases','200 USD'],['Total decreases','200 USD']],[['Additional cash','100']],[['Total increases','240 USD'],['Total decreases','140 USD'],['Net increase','100 USD']],'Current asset amounts','800, 200'],
 ['fixed-rate-bond-price-yield-calculator',[['Bond price','1,000 USD'],['Coupon per payment','50 USD']],[['Nominal annual yield','0']],[['Bond price','1,150 USD'],['Nominal annual yield','0 %']],'Face value','1000'],
 ['engineering-unit-conversion-workbench',[['Converted value','25.4 mm']],[['Value to convert','2']],[['Converted value','50.8 mm']],'Value to convert','1'],
 ['dimensional-analysis-checker',[['Dimension comparison','Dimensions match'],['Left base dimensions','kg m s^-2']],[['Left-side factors','kg m^2 s^-2']],[['Dimension comparison','Dimensions differ']],'Left-side factors','kg m s^-2'],
 ['date-elapsed-time-calculator',[['Signed elapsed days','2 days'],['Inclusive calendar dates','3 days']],[['End date','2024-03-02']],[['Signed elapsed days','3 days'],['Inclusive calendar dates','4 days']],'Start date','2024-02-28'],
 ['fuel-economy-consumption-converter',[['Fuel consumption','9.408583 L/100 km'],['Trip fuel in US gallons','4 US gal']],[['Fuel economy or consumption','50']],[['Fuel consumption','4.704292 L/100 km'],['Trip fuel in US gallons','2 US gal']],'Fuel economy or consumption','25'],
];
const field=(t,label)=>t.getByLabel(label,{exact:true});
const button=(t,name)=>t.getByRole('button',{name,exact:true});
const ready=t=>t.locator('[data-nm-result="ready"]');
async function open(page,slug){await page.goto('/guides/'+slug);const t=page.locator('#nm-'+slug);await expect(t).toBeVisible();await expect(button(t,'Calculate results')).toBeEnabled();return t;}
async function results(t,expected){await expect(ready(t)).toHaveCount(1);for(const [label,value] of expected)await expect(t.locator(`[data-metric="${label}"]`).getByText(value,{exact:true})).toBeVisible();}
for(const [slug,initial,changes,after,blank,defaultValue] of scenarios)test(`functional ${slug}`,async({page,browserName})=>{
 const t=await open(page,slug);await expect(ready(t)).toHaveCount(0);const run=button(t,'Calculate results');await run.focus();await expect(run).toBeFocused();await page.keyboard.press('Enter');await results(t,initial);
 if(browserName==='chromium')await capturePopulated(page,t,slug);
 for(const [label,value] of changes)await field(t,label).fill(value);await results(t,after);
 if(slug==='investment-fee-impact-calculator'){
  await field(t,'Years').fill('20');await expect(t.getByRole('table').getByRole('row')).toHaveCount(15);await button(t,'Next rows').click();await expect(t.getByRole('table').getByRole('row')).toHaveCount(7);
 }
 if(slug==='annualized-investment-return-calculator'){
  await field(t,'Calculate').selectOption('end');await results(t,[['Ending value','1,210 USD']]);await field(t,'Calculate').selectOption('years');await field(t,'Ending value').fill('1210');await results(t,[['Elapsed years','2 years']]);await field(t,'Annualized return').fill('0');await expect(t.getByRole('alert')).toBeVisible();
 }
 if(slug==='dividend-reinvestment-calculator'){
  await field(t,'Reinvestment convention').selectOption('whole');await field(t,'Distributions per share').fill('0.29');await field(t,'Reinvestment prices').fill('1');await results(t,[['Reinvested share count','129 shares'],['Cash retained with reinvestment','0 USD']]);
 }
 if(slug==='net-present-value-payback-calculator'){
  await field(t,'Cash flows including period zero').fill('-100,100,-10');await results(t,[['Net present value','-10 USD'],['Payback status','Temporary crossing; later negative']]);
 }
 if(slug==='portfolio-allocation-rebalance-calculator'){
  await field(t,'Target weights').fill('60,39');await expect(t.getByRole('alert')).toBeVisible();await field(t,'Target weights').fill('60,40');await results(t,[['Net increase','100 USD']]);
 }
 if(slug==='fixed-rate-bond-price-yield-calculator'){
  await field(t,'Calculate').selectOption('yield');await results(t,[['Nominal annual yield','5 %']]);await field(t,'Bond price').fill('1150');await results(t,[['Nominal annual yield','0 %']]);
 }
 if(slug==='engineering-unit-conversion-workbench'){
  await field(t,'Quantity').selectOption('absolute');await field(t,'From unit').selectOption('F');await field(t,'To unit').selectOption('C');await field(t,'Value to convert').fill('32');await results(t,[['Converted value','0 deg C']]);await field(t,'Value to convert').fill('-500');await expect(t.getByRole('alert')).toBeVisible();await field(t,'Quantity').selectOption('difference');await field(t,'From unit').selectOption('dF');await field(t,'To unit').selectOption('dK');await field(t,'Value to convert').fill('18');await results(t,[['Converted value','10 K difference']]);
 }
 if(slug==='dimensional-analysis-checker'){
  await field(t,'Left-side factors').fill('V A');await field(t,'Right-side factors').fill('W');await results(t,[['Dimension comparison','Dimensions match']]);await field(t,'Left-side factors').fill('m^13');await expect(t.getByRole('alert')).toBeVisible();
 }
 if(slug==='date-elapsed-time-calculator'){
  await field(t,'Calculate').selectOption('add');await field(t,'Signed days to add').fill('1');await results(t,[['End date','2024-02-29']]);await field(t,'Start date').fill('1900-02-29');await expect(t.getByRole('alert')).toBeVisible();
 }
 if(slug==='fuel-economy-consumption-converter'){
  await field(t,'Entered fuel economy unit').selectOption('l100');await field(t,'Fuel economy or consumption').fill('8');await field(t,'Trip distance unit').selectOption('km');await field(t,'Trip distance').fill('200');await results(t,[['Fuel economy','12.5 km/L'],['Trip fuel','16 L']]);
 }
 await field(t,blank).fill('');await expect(ready(t)).toHaveCount(0);await expect(t.getByRole('alert')).toBeVisible();await expect(button(t,'Copy summary')).toHaveCount(0);
 await button(t,'Reset example').click();await expect(field(t,blank)).toHaveValue(defaultValue);await expect(ready(t)).toHaveCount(0);await run.click();await results(t,initial);
 for(const width of [390,320]){await page.setViewportSize({width,height:800});const dims=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));expect(dims.scroll).toBeLessThanOrEqual(dims.client+1);}
});
test('foundations2 F: local values, print cleanup, and explicit summary',async({page})=>{
 const requests=[];await page.addInitScript(()=>localStorage.setItem('nm:analytics-consent:v1','declined'));page.on('request',r=>requests.push(r.url()+' '+(r.postData()??'')));
 const t=await open(page,'investment-fee-impact-calculator');const canary='918273.125';await field(t,'Initial investment').fill(canary);await results(t,[['Ending balance scenario A','1,010,100.4375 USD']]);
 await t.getByText('Summary to copy',{exact:true}).click();await page.evaluate(()=>{window.print=()=>{};});await button(t,'Print summary').click();await expect(page.locator('[data-nm-print-active]')).toContainText(canary);await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(page.locator('[data-nm-print-active]')).toHaveCount(0);
 expect(JSON.stringify(requests)).not.toContain(canary);expect(page.url()).not.toContain(canary);const stored=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},cookies:document.cookie}));expect(stored).not.toContain(canary);await page.reload();await expect(ready(t)).toHaveCount(0);await expect(field(t,'Initial investment')).toHaveValue('10000');
});
