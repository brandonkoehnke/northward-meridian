import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';

async function openTool(page, slug) {
  const guide=guides.find(g=>g.slug===slug&&g.published&&g.tool);
  expect(guide,slug).toBeTruthy();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(guide.href);
  expect(response.status()).toBe(200);
  const t=page.locator(`[id="${guide.tool.anchor}"]`);
  await expect(t).toBeVisible();
  return {t,errors};
}
const fill=(t,name,value)=>t.getByRole('spinbutton',{name,exact:true}).fill(String(value));
const text=(t,name,value)=>t.getByRole('textbox',{name,exact:true}).fill(String(value));
const select=(t,name,value)=>t.getByRole('combobox',{name,exact:true}).selectOption(value);
const button=(t,name)=>t.getByRole('button',{name,exact:true});
const heading=(t,name)=>expect(t.getByRole('heading',{name,exact:true})).toBeVisible();
async function metric(t,name,value) {
  const card=t.locator(`[data-metric=${JSON.stringify(name)}]`);
  await expect(card).toHaveCount(1);
  await expect(card.locator('p').last()).toHaveText(value);
}
async function mobileCheck(page,t) {
  const original=page.viewportSize();
  try {
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(()=>document.fonts.ready);
    const layout=await page.evaluate(()=>({client:document.documentElement.clientWidth,actual:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));
    expect(layout.actual,'populated page overflow').toBeLessThanOrEqual(layout.client+1);
    expect(await t.evaluate(el=>el.scrollWidth>el.clientWidth+1),'populated tool overflow').toBe(false);
  } finally { if(original) await page.setViewportSize(original); }
}

// All expected values are derived from independent worked examples, not model imports.
test('functional home-insurance-claim-or-pay-out-of-pocket',async({page})=>{
  const slug='home-insurance-claim-or-pay-out-of-pocket';
  const {t,errors}=await openTool(page,slug);
  const repair='Total repair cost ($)', eligible='Estimated eligible repair amount before deductible ($)', deductible='Applicable deductible ($)', extra='Hypothetical additional annual premium and lost discounts ($)', years='Years of assumed extra cost';
  await button(t,'Calculate comparison').click();
  await heading(t,'Scenario results');
  await metric(t,'Modeled claim payment','$1,000.00');
  await metric(t,'Repair cost after modeled payment','$2,500.00');
  await metric(t,'Hypothetical extra premium total','$750.00');
  await metric(t,'Total claim scenario cost','$3,250.00');
  await metric(t,'Net financial advantage of claim scenario','$250.00');
  await metric(t,'Break-even extra annual cost','$333.33');
  await fill(t,extra,400); await metric(t,'Net financial advantage of claim scenario','-$200.00');
  await metric(t,'Total claim scenario cost','$3,700.00');
  await fill(t,extra,0); await metric(t,'Net financial advantage of claim scenario','$1,000.00');
  await fill(t,deductible,4000); await metric(t,'Modeled claim payment','$0.00');
  await metric(t,'Net financial advantage of claim scenario','$0.00');
  await fill(t,deductible,2000); await fill(t,eligible,3501); await expect(t.getByRole('alert')).toContainText('cannot exceed');
  await fill(t,eligible,3000); await fill(t,years,0); await expect(t.getByRole('alert')).toContainText('1–20');
  await fill(t,years,3); await fill(t,repair,''); await expect(t.getByRole('alert')).toBeVisible();
  await fill(t,repair,3500); await fill(t,extra,250); await metric(t,'Net financial advantage of claim scenario','$250.00');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await button(t,'Reset').click(); await expect(t.getByRole('heading',{name:'Scenario results'})).toHaveCount(0);
  await expect(t.getByRole('spinbutton',{name:extra,exact:true})).toHaveValue('250');
  expect(errors).toEqual([]);
});

test('functional highway-speed-fuel-cost-time-savings',async({page})=>{
  const slug='highway-speed-fuel-cost-time-savings';
  const {t,errors}=await openTool(page,slug);
  const limit='Applicable speed limit (mph)', faster='Higher speed (mph)', slower='Lower speed (mph)', mpg='Fuel economy at higher speed (US MPG)', other='Other travel time in both scenarios (min)';
  await button(t,'Calculate comparison').click();
  await metric(t,'Lower-speed total time','150 min'); await metric(t,'Higher-speed total time','132.86 min');
  await metric(t,'Theoretical minutes saved','17.14 min');
  await metric(t,'Lower-speed segment fuel cost','$14.00'); await metric(t,'Higher-speed segment fuel cost','$16.80');
  await metric(t,'Extra segment fuel cost at higher speed','$2.80'); await metric(t,'Extra fuel cost per hour saved','$9.80');
  await fill(t,other,0); await metric(t,'Lower-speed total time','120 min'); await metric(t,'Theoretical minutes saved','17.14 min');
  await fill(t,other,30); await fill(t,limit,65); await expect(t.getByRole('alert')).toContainText('at or below the entered limit');
  await fill(t,limit,70); await fill(t,faster,60); await metric(t,'Theoretical minutes saved','0 min'); await metric(t,'Extra fuel cost per hour saved','Not applicable');
  await fill(t,faster,70); await fill(t,mpg,40); await metric(t,'Extra segment fuel cost at higher speed','-$3.50');
  await fill(t,mpg,0); await expect(t.getByRole('alert')).toBeVisible();
  await fill(t,mpg,25); await fill(t,slower,75); await expect(t.getByRole('alert')).toBeVisible();
  await fill(t,slower,60); await metric(t,'Extra fuel cost per hour saved','$9.80');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await button(t,'Reset').click(); await expect(t.getByRole('heading',{name:'Scenario results'})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('functional heat-pump-auxiliary-heat-cost',async({page})=>{
  const slug='heat-pump-auxiliary-heat-cost';
  const {t,errors}=await openTool(page,slug);
  const low='Hours at lower stage only', high='Hours at higher stage', days='Days in the period', highKw='Higher stage total strip power (kW)', cop='Assumed heat pump COP for equivalent heat';
  await button(t,'Calculate comparison').click();
  await metric(t,'Lower stage electricity','100 kWh'); await metric(t,'Higher stage electricity','100 kWh');
  await metric(t,'Total strip electricity','200 kWh'); await metric(t,'Estimated strip cost','$40.00');
  await metric(t,'Lower stage cost per hour','$1.00'); await metric(t,'Higher stage cost per hour','$2.00');
  await metric(t,'Equivalent heat pump electricity','80 kWh'); await metric(t,'Equivalent heat pump cost','$16.00'); await metric(t,'Hypothetical cost difference','$24.00');
  await fill(t,cop,1); await metric(t,'Hypothetical cost difference','$0.00');
  await fill(t,cop,0.5); await metric(t,'Hypothetical cost difference','-$40.00');
  await fill(t,cop,2.5); await fill(t,days,1); await expect(t.getByRole('alert')).toContainText('nonoverlapping');
  await fill(t,low,14); await metric(t,'Total strip electricity','170 kWh');
  await fill(t,highKw,4); await expect(t.getByRole('alert')).toContainText('ascending order');
  await fill(t,highKw,5); await fill(t,high,0); await metric(t,'Estimated strip cost','$14.00');
  await fill(t,days,30); await fill(t,low,20); await fill(t,highKw,10); await fill(t,high,10);
  await metric(t,'Estimated strip cost','$40.00');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await button(t,'Reset').click(); await expect(t.getByRole('heading',{name:'Scenario results'})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('functional file-too-large-for-fat32',async({page})=>{
  const slug='file-too-large-for-fat32';
  const {t,errors}=await openTool(page,slug);
  const largest='Largest individual file (bytes)', total='Total selected file bytes', free='Destination free space (bytes, optional)';
  await button(t,'Check sizes').click(); await heading(t,'At least one file exceeds the FAT32 limit');
  await metric(t,'FAT32 per-file maximum','4,294,967,295 bytes'); await metric(t,'Bytes above per-file limit','705,032,705 bytes');
  await metric(t,'Raw space shortfall','0 bytes');
  await text(t,largest,4294967295); await heading(t,'Largest file fits the FAT32 per-file limit');
  await text(t,largest,4294967296); await metric(t,'Bytes above per-file limit','1 byte');
  await text(t,free,1000000000); await metric(t,'Raw space shortfall','5,000,000,000 bytes');
  await text(t,free,''); await metric(t,'Raw space shortfall','Unknown');
  await text(t,total,1); await expect(t.getByRole('alert')).toContainText('cannot be smaller');
  // Actual selected files: only sizes, not file contents, are used. Large-file boundaries use exact manual sizes.
  await t.getByLabel('Select files for size screening',{exact:true}).setInputFiles([{name:'a.txt',mimeType:'text/plain',buffer:Buffer.from('abc')},{name:'b.txt',mimeType:'text/plain',buffer:Buffer.from('defg')}]);
  await expect(t.getByRole('status')).toContainText('2 selected files; 0 exceed');
  await metric(t,'Largest individual file','4 bytes'); await metric(t,'Total file bytes','7 bytes');
  await heading(t,'Largest file fits the FAT32 per-file limit');
  await text(t,largest,'9007199254740992'); await expect(t.getByRole('alert')).toContainText('safe integer');
  await button(t,'Reset').click(); await button(t,'Check sizes').click();
  await metric(t,'Bytes above per-file limit','705,032,705 bytes');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  expect(errors).toEqual([]);
});

test('functional usps-paquete-casillero-sin-llave',async({page})=>{
  const slug='usps-paquete-casillero-sin-llave';
  const {t,errors}=await openTool(page,slug);
  const access='¿Qué falta o no funciona?', building='¿Hay administración o sala de correo en el edificio?', elapsed='¿Ha pasado más de un día hábil postal desde Delivered?';
  await button(t,'Ver pasos').click(); await heading(t,'Confirme el tiempo desde la entrega registrada');
  await expect(t.locator('#locker-message-en')).toHaveValue(/did not receive a parcel locker key/);
  await select(t,access,'key'); await expect(t.locator('#locker-message-en')).toHaveValue(/key does not work/);
  await select(t,access,'code'); await expect(t.locator('#locker-message-en')).toHaveValue(/access code does not work/);
  await select(t,building,'yes'); await expect(t.getByRole('listitem').filter({hasText:'Consulte con la administración o la sala de correo del edificio.'})).toHaveCount(1);
  await select(t,elapsed,'recent'); await heading(t,'Revise el acceso y confirme el estado');
  await select(t,elapsed,'late'); await heading(t,'Solicite ayuda de USPS si el paquete sigue sin aparecer');
  await select(t,access,'none');
  await expect(t.locator('#locker-message-en')).toHaveValue(/I did not receive a parcel locker key or access code/);
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  const summary=await t.locator('#locker-message-en').inputValue();
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__nmCopiedText=text;}}}));
  await button(t,'Copiar mensaje').click(); await expect(t.getByRole('status')).toHaveText('Mensaje copiado.');
  expect(await page.evaluate(()=>window.__nmCopiedText)).toBe(summary);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Clipboard unavailable');}}}));
  await button(t,'Copiar mensaje').click(); await expect(t.getByRole('status')).toContainText('No se pudo copiar.');
  await button(t,'Restablecer').click(); await expect(t.locator('#locker-message-en')).toHaveCount(0);
  const origin='https://www.northwardmeridian.com';
  const en='/guides/usps-delivered-to-parcel-locker-no-key', es=`/es/guides/${slug}`;
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href',origin+en);
  await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href',origin+es);
  await expect(page.getByRole('link',{name:'Read the English guide',exact:true})).toHaveAttribute('href',en);
  await page.goto(en);
  await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href',origin+es);
  await expect(page.getByRole('link',{name:'Leer la guía en español',exact:true})).toHaveAttribute('href',es);
  expect(errors).toEqual([]);
});
