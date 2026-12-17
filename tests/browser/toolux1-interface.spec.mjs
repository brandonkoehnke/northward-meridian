import {test,expect} from '@playwright/test';
import {capturePopulated} from '../support/populated.mjs';
const button=(t,name)=>t.getByRole('button',{name,exact:true});
const raise='/guides/how-much-raise-changing-jobs-worth-it';
const tool=page=>page.locator('#break-even-raise-calculator');
const overflow=page=>page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));
const consent=page=>page.locator('[data-nm-consent="notice"]');
async function screenshot(page,locator,slug){await capturePopulated(page,locator,slug);}

test('toolux1 interface: advanced assumptions retain visible previews, edits and preset state',async({page})=>{
 await page.goto(raise);const t=tool(page),group=t.locator('[data-nm-advanced="Recurring compensation differences"]');
 await expect(group).not.toHaveAttribute('open','');await expect(group.locator('summary')).toContainText('-$3,800');
 await button(t,'Lower costs and better benefits').click();await expect(group.locator('summary')).toContainText('+$2,000');
 const summary=group.locator('summary');await expect(summary).toBeVisible();await summary.focus();await expect(summary).toBeFocused();await page.keyboard.press('Enter');await expect(group).toHaveAttribute('open','');
 const bonus=group.getByRole('spinbutton',{name:'Annual bonus difference (new − current)',exact:true});await bonus.fill('500');await expect(group.locator('summary')).toContainText('+$2,500');
 await group.locator('summary').click();await expect(group).not.toHaveAttribute('open','');await expect(bonus).toBeHidden();
 await group.locator('summary').click();await expect(bonus).toHaveValue('500');await group.locator('summary').click();
 await t.getByRole('spinbutton',{name:'Expected time at new job',exact:true}).fill('0');await expect(group).toHaveAttribute('open','');
 await button(t,'Reset example').click();await expect(group.locator('summary')).toContainText('-$3,800');await expect(t.locator('[data-nm-result="ready"]')).toHaveCount(0);
 await button(t,'Higher costs and lower benefits').click();await expect(t.locator('[data-nm-metric="primary"]').first()).toBeVisible();await screenshot(page,t,'toolux1-f1-raise');
});
for(const [path,accept,decline,slug] of [['/','Accept analytics','Decline analytics','en'],['/es','Aceptar analítica','Rechazar analítica','es']])test(`toolux1 interface: compact balanced consent ${slug}`,async({page})=>{
 const external=[];page.on('request',r=>{if(/googletagmanager\.com|google-analytics\.com|doubleclick\.net/.test(r.url()))external.push(r.url());});
 await page.setViewportSize({width:390,height:844});await page.goto(path);const n=consent(page);await expect(n).toBeVisible();
 const a=button(n,accept),d=button(n,decline);await expect(a).toBeVisible();await expect(d).toBeVisible();const ab=await a.boundingBox(),db=await d.boundingBox(),nb=await n.boundingBox();
 expect(ab.height).toBeGreaterThanOrEqual(44);expect(db.height).toBeGreaterThanOrEqual(44);expect(Math.abs(ab.width-db.width)).toBeLessThanOrEqual(2);expect(nb.height).toBeLessThan(310);
 await screenshot(page,n,`toolux1-f1-consent-${slug}`);await page.setViewportSize({width:320,height:800});const size=await overflow(page);expect(size.scroll).toBeLessThanOrEqual(size.client+1);await d.click();await expect(n).toHaveCount(0);expect(await page.evaluate(()=>localStorage.getItem('nm:analytics-consent:v1'))).toBe('declined');expect(external).toEqual([]);
});
test('toolux1 interface: compact technical table retains full status and keyboard region',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/guides/i2c-pull-up-resistor-range-checker');const t=page.locator('#nm-i2c-pull-up-resistor-range-checker');await button(t,'Original example').click();
 const region=t.getByRole('region',{name:'Illustrative nominal resistor candidates'});await expect(region.getByText('Exceeds limit',{exact:true}).first()).toBeVisible();await expect(region.getByText('At least one entered tolerance limit exceeds the modeled window',{exact:true}).first()).toHaveClass(/sr-only/);await expect(region).toBeVisible();await region.focus();await expect(region).toBeFocused();
 await page.setViewportSize({width:320,height:800});const size=await overflow(page);expect(size.scroll).toBeLessThanOrEqual(size.client+1);await screenshot(page,t,'toolux1-f1-technical');
});
test('toolux1 interface: explicitly selected print summary excludes surrounding page and cleans up',async({page})=>{
 await page.goto(raise);const t=tool(page);await button(t,'Higher costs and lower benefits').click();
 const details=t.locator('details').filter({has:page.locator('summary').filter({hasText:/^Summary to copy$/})});await details.locator('summary').click();await expect(button(details,'Print summary')).toBeVisible();
 await page.evaluate(()=>{window.print=()=>{};});await button(details,'Print summary').click();const sheet=page.locator('[data-nm-print-active]');await expect(sheet).toHaveCount(1);await expect(sheet).toContainText('$100,333');
 await page.emulateMedia({media:'print'});await expect(sheet.locator('.nm-print-heading')).toBeVisible();await expect(t.getByRole('heading',{name:'How much would the new job need to pay?'})).toBeHidden();await expect(button(details,'Print summary')).toBeHidden();
 if(process.env.NM_POPULATED_SCREENSHOTS==='1')await page.screenshot({path:'qa-reports/populated/desktop/toolux1-f1-print.png',fullPage:true});
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await page.emulateMedia({media:'screen'});await expect(sheet).toHaveCount(0);await expect(button(details,'Print summary')).toBeVisible();
});
test('toolux1 interface: active synthetic file clearly distinguished from empty picker',async({page})=>{
 await page.goto('/guides/csv-import-preflight-checker');const t=page.locator('#nm-csv-import-preflight-checker');await button(t,'Load example with issues').click();await expect(t.getByText(/Active synthetic example:/)).toBeVisible();await expect(t.getByText(/file picker above remains empty/)).toBeVisible();expect(await t.locator('input[type=file]').evaluate(el=>el.files.length)).toBe(0);
 await button(t,'Analyze file').click();await expect(t.locator('[data-diagnostic="CSV_WIDTH"]').first()).toBeVisible();await screenshot(page,t,'toolux1-f1-file');await button(t,'Reset').click();await expect(t.getByText(/Active synthetic example:/)).toHaveCount(0);
});
