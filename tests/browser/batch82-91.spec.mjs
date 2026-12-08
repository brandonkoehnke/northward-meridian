import { test, expect } from '@playwright/test';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';
import { zipDirectory, entry, payload } from '../fixtures/file-qa.mjs';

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


// Independent expected results; no model imports.
async function copyCheck(page,t,summaryLabel,buttonLabel,ok,fail){
  const summary=await t.getByRole('textbox',{name:summaryLabel,exact:true}).inputValue();
  expect(summary.length).toBeGreaterThan(20);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__nmCopiedText=text;}}}));
  await button(t,buttonLabel).click();await expect(t.getByRole('status')).toHaveText(ok);
  expect(await page.evaluate(()=>window.__nmCopiedText)).toBe(summary);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Clipboard unavailable');}}}));
  await button(t,buttonLabel).click();await expect(t.getByRole('status')).toContainText(fail);
}
async function finish(page,t,slug,errors,headingName='Scenario results',reset='Reset'){
  await mobileCheck(page,t);await capturePopulated(page,t,slug);
  await button(t,reset).click();await expect(t.getByRole('heading',{name:headingName,exact:true})).toHaveCount(0);
  expect(errors).toEqual([]);
}
test('functional usps-insufficient-address-no-such-number',async({page})=>{
  const slug='usps-insufficient-address-no-such-number';const {t,errors}=await openTool(page,slug);
  const status='Latest USPS status',role='Your role',returned='Has the sender confirmed the return arrived?';
  await button(t,'Check next steps').click();await heading(t,'Contact the sender about the address exception');
  await select(t,role,'sender');await heading(t,'Monitor the return and verify the address');
  await select(t,returned,'yes');await heading(t,'Coordinate a corrected shipment');
  await select(t,status,'forwarded');await heading(t,'Monitor the forwarding status');
  await select(t,status,'other');await heading(t,'Follow the latest tracking status');
  await select(t,status,'address');await select(t,role,'recipient');await select(t,returned,'no');await heading(t,'Contact the sender about the address exception');
  await mobileCheck(page,t);await capturePopulated(page,t,slug);
  await copyCheck(page,t,'Next steps to copy','Copy next steps','Copied to clipboard.','Copy failed.');
  await button(t,'Reset').click();await expect(t.getByRole('textbox',{name:'Next steps to copy'})).toHaveCount(0);expect(errors).toEqual([]);
});
test('functional usps-entregado-a-agente-no-recibi-paquete',async({page})=>{
  const slug='usps-entregado-a-agente-no-recibi-paquete';const {t,errors}=await openTool(page,slug);
  const place='¿Dónde se dirigió el paquete?',received='¿El posible receptor confirmó que tiene el paquete?',elapsed='¿Pasó más de un día hábil postal desde la entrega registrada?';
  await button(t,'Ver pasos').click();await heading(t,'Confirme quién recibió el paquete');
  await select(t,received,'yes');await heading(t,'Coordine la recogida');
  await expect(t.getByRole('textbox',{name:'Mensaje en inglés para copiar'})).toHaveValue(/where and when I can collect it/);
  await select(t,received,'no');await heading(t,'Contacte a la oficina postal');
  await select(t,place,'forwarder');await expect(t.getByText('Consulte al servicio de reenvío.',{exact:true})).toBeVisible();
  await select(t,elapsed,'past');await heading(t,'Solicite ayuda a USPS si corresponde');
  await select(t,place,'managed');await expect(t.getByRole('textbox',{name:'Mensaje en inglés para copiar'})).toHaveValue(/More than one full postal business day/);
  await mobileCheck(page,t);await capturePopulated(page,t,slug);
  await copyCheck(page,t,'Mensaje en inglés para copiar','Copiar mensaje','Mensaje copiado.','No se pudo copiar.');
  await button(t,'Restablecer').click();await expect(t.getByRole('textbox',{name:'Mensaje en inglés para copiar'})).toHaveCount(0);
  const origin='https://www.northwardmeridian.com',en='/guides/usps-delivered-to-agent-no-package',es='/es/guides/'+slug;
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href',origin+en);
  await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href',origin+es);
  await expect(page.getByRole('link',{name:'Read the English guide',exact:true})).toHaveAttribute('href',en);
  await page.goto(en);await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href',origin+en);await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href',origin+es);
  await expect(page.getByRole('link',{name:'Leer en español',exact:true})).toHaveAttribute('href',es);expect(errors).toEqual([]);
});
test('functional 401k-max-out-early-miss-employer-match',async({page})=>{
  const slug='401k-max-out-early-miss-employer-match';const {t,errors}=await openTool(page,slug);
  const front='Paychecks used for front-loaded schedule',target='Annual employee deferral target ($)';
  await button(t,'Calculate comparison').click();await heading(t,'Scenario results');
  await metric(t,'Front-loaded deferral per check','$2,000.00');await metric(t,'Even deferral per check','$1,000.00');await metric(t,'Front-loaded per-check match total','$2,500.00');await metric(t,'Even per-check match total','$5,000.00');await metric(t,'Modeled annual-formula match','$5,000.00');await metric(t,'Match gap without true-up','$2,500.00');await metric(t,'Hypothetical front-loaded true-up','$2,500.00');await metric(t,'Hypothetical even true-up','$0.00');
  await text(t,front,20);await metric(t,'Match gap without true-up','$0.00');await text(t,front,10);await text(t,target,1000);await metric(t,'Modeled annual-formula match','$1,000.00');await metric(t,'Match gap without true-up','$0.00');
  await text(t,target,100000);await expect(t.getByRole('alert')).toContainText('exceeds gross eligible pay');await text(t,target,20000);await text(t,front,21);await expect(t.getByRole('alert')).toBeVisible();await text(t,front,10);await metric(t,'Match gap without true-up','$2,500.00');
  await finish(page,t,slug,errors);await expect(t.getByRole('textbox',{name:front,exact:true})).toHaveValue('10');
});
test('functional auto-loan-refinance-longer-term-cost',async({page})=>{
  const slug='auto-loan-refinance-longer-term-cost';const {t,errors}=await openTool(page,slug);
  const exit='Compare payoff after how many months?',rolled='Financed refinance costs ($)',term='New loan term (months)',rate='New annual interest rate (%)';
  await button(t,'Calculate comparison').click();await heading(t,'Scenario results');
  await metric(t,'Current monthly payment','$597.86');await metric(t,'New monthly payment','$364.98');await metric(t,'Monthly payment reduction','$232.88');await metric(t,'Current total remaining cost','$21,522.87');await metric(t,'Refinance total remaining cost','$22,198.51');await metric(t,'Total scheduled savings','-$675.63');await metric(t,'Current balance at exit','$12,700.52');await metric(t,'New balance at exit','$14,950.08');await metric(t,'Savings at selected exit','$245.03');
  await text(t,exit,0);await text(t,rolled,600);await metric(t,'Savings at selected exit','-$900.00');await metric(t,'New balance at exit','$18,600.00');await text(t,rolled,0);await text(t,exit,120);await metric(t,'New balance at exit','$0.00');await metric(t,'Savings at selected exit','-$675.63');
  await text(t,term,0);await expect(t.getByRole('alert')).toBeVisible();await text(t,term,60);await text(t,rate,0);await metric(t,'New monthly payment','$300.00');await text(t,rate,8);await text(t,exit,12);await metric(t,'Savings at selected exit','$245.03');
  await finish(page,t,slug,errors);await expect(t.getByRole('textbox',{name:exit,exact:true})).toHaveValue('12');
});
test('functional car-insurance-pay-in-full-vs-monthly',async({page})=>{
  const slug='car-insurance-pay-in-full-vs-monthly';const {t,errors}=await openTool(page,slug);
  const count='Number of later installments',fee='Other one-time installment cost ($)';
  await button(t,'Calculate comparison').click();await heading(t,'Scenario results');
  await metric(t,'Pay-in-full total','$900.00');await metric(t,'Installment total','$970.00');await metric(t,'Extra installment cost','$70.00');await metric(t,'Additional cash today if paid in full','$700.00');await metric(t,'Pay-in-full average per month','$150.00');await metric(t,'Installment average per month','$161.67');await metric(t,'Break-even later base payment','$136.00');
  await text(t,fee,30);await metric(t,'Installment total','$1,000.00');await metric(t,'Additional cash today if paid in full','$670.00');await text(t,count,0);await metric(t,'Break-even later base payment','No later installments');await text(t,count,'1.5');await expect(t.getByRole('alert')).toBeVisible();await text(t,count,5);await text(t,fee,0);await metric(t,'Extra installment cost','$70.00');
  await finish(page,t,slug,errors);
});
test('functional zip-extraction-disk-space-needed',async({page})=>{
  const slug='zip-extraction-disk-space-needed';const {t,errors}=await openTool(page,slug);
  const free='Destination free space (bytes)',unit='Allocation unit (bytes)',archive='Additional archive copy (bytes)',sizes='File sizes, one byte count per line',file=t.getByLabel('Select ZIP for size screening',{exact:true});
  await button(t,'Calculate estimate').click();await heading(t,'Estimate results');
  await metric(t,'Listed file entries','3');await metric(t,'Declared logical file bytes','8,194 bytes');await metric(t,'Modeled allocated file bytes','16,384 bytes');await metric(t,'Additional archive copy','2,000 bytes');await metric(t,'Total modeled need','28,384 bytes');await metric(t,'Free-space margin','1,616 bytes');await metric(t,'Space shortfall','0 bytes');
  await text(t,free,28383);await metric(t,'Space shortfall','1 bytes');await text(t,unit,0);await expect(t.getByRole('alert')).toBeVisible();await text(t,unit,4096);await text(t,sizes,'-1');await expect(t.getByRole('alert')).toBeVisible();
  await file.setInputFiles(payload('synthetic.zip',zipDirectory([entry('same.txt',1),entry('folder/'),entry('same.txt',4096),entry('over.txt',4097),entry('zero.txt',0)],true)));
  await expect(t.getByRole('status')).toContainText('4 file entries');await metric(t,'Listed file entries','4');await metric(t,'Declared logical file bytes','8,194 bytes');await metric(t,'Additional archive copy','0 bytes');await metric(t,'Total modeled need','26,384 bytes');
  await file.setInputFiles(payload('invalid.zip','bad'));await expect(t.getByRole('alert')).toContainText('ZIP scan incomplete');await expect(t.getByRole('heading',{name:'Estimate results',exact:true})).toHaveCount(0);
  await button(t,'Use manual sizes').click();await text(t,sizes,'1\n4096\n4097');await text(t,archive,2000);await text(t,free,30000);await metric(t,'Total modeled need','28,384 bytes');
  await finish(page,t,slug,errors,'Estimate results');
});
test('functional email-attachment-smaller-than-message-size-limit',async({page})=>{
  const slug='email-attachment-smaller-than-message-size-limit';const {t,errors}=await openTool(page,slug);
  const limit='Total message limit (bytes)',reserve='Message reserve (bytes)',sizes='File sizes, one byte count per line';
  await button(t,'Calculate estimate').click();await heading(t,'Estimate results');
  await metric(t,'File count','2');await metric(t,'Raw attachment bytes','115 bytes');await metric(t,'Base64 characters','156 bytes');await metric(t,'CRLF bytes','6 bytes');await metric(t,'Message reserve','20 bytes');await metric(t,'Estimated message size','182 bytes');await metric(t,'Message-size margin','18 bytes');await metric(t,'Size over limit','0 bytes');
  await text(t,limit,181);await metric(t,'Size over limit','1 bytes');await text(t,limit,0);await expect(t.getByRole('alert')).toBeVisible();await text(t,limit,200);await text(t,sizes,'-1');await expect(t.getByRole('alert')).toBeVisible();
  await t.getByLabel('Select attachments for size estimate',{exact:true}).setInputFiles([payload('a.bin',Buffer.alloc(57)),payload('b.bin',Buffer.alloc(58)),payload('zero.bin',Buffer.alloc(0))]);await expect(t.getByRole('status')).toContainText('3 selected files');await metric(t,'File count','3');await metric(t,'Estimated message size','182 bytes');await text(t,reserve,0);await metric(t,'Estimated message size','162 bytes');await text(t,reserve,20);await text(t,sizes,'57\n58');await metric(t,'File count','2');await metric(t,'Estimated message size','182 bytes');
  await finish(page,t,slug,errors,'Estimate results');
});
test('functional android-phone-charges-but-no-usb-file-transfer',async({page})=>{
  const slug='android-phone-charges-but-no-usb-file-transfer';const {t,errors}=await openTool(page,slug);
  const mode='What is the phone USB mode?',cable='Tried a known data-capable cable on a direct port?',other='Does the phone transfer files on another trusted computer?';
  await button(t,'Check next steps').click();await heading(t,'Test a known data-capable USB cable');
  await select(t,mode,'locked');await heading(t,'Unlock and select File transfer');await select(t,mode,'transfer');await select(t,cable,'yes');await heading(t,'Compare with another trusted computer');await select(t,other,'yes');await heading(t,'Investigate the original computer connection');await select(t,other,'no');await heading(t,'Investigate the phone or shared connection');await select(t,mode,'working');await heading(t,'USB data connection is working');
  await select(t,mode,'missing');await select(t,other,'yes');await heading(t,'Investigate the original computer connection');
  await mobileCheck(page,t);await capturePopulated(page,t,slug);await copyCheck(page,t,'Next steps to copy','Copy next steps','Copied to clipboard.','Copy failed.');await button(t,'Reset').click();await expect(t.getByRole('textbox',{name:'Next steps to copy'})).toHaveCount(0);expect(errors).toEqual([]);
});
test('functional time-of-use-electricity-rate-plan-comparison',async({page})=>{
  const slug='time-of-use-electricity-rate-plan-comparison';const {t,errors}=await openTool(page,slug);
  const shift='Peak kWh shifted to off-peak',fee='TOU fixed charges ($)',peak='Peak rate ($/kWh)';
  await button(t,'Calculate comparison').click();await heading(t,'Scenario results');
  await metric(t,'Total energy','1,000 kWh');await metric(t,'Flat-rate cost','$210.00');await metric(t,'TOU before shift','$210.00');await metric(t,'TOU savings before shift','$0.00');await metric(t,'TOU after shift','$185.00');await metric(t,'Savings from shifting','$25.00');await metric(t,'TOU savings after shift','$25.00');await metric(t,'Peak-to-off-peak shift to match flat cost','0 kWh (approx.)');
  await text(t,fee,40);await metric(t,'Peak-to-off-peak shift to match flat cost','100 kWh (approx.)');await metric(t,'TOU savings after shift','$0.00');await text(t,fee,100);await metric(t,'Peak-to-off-peak shift to match flat cost','Not reachable with available peak kWh');await text(t,fee,15);await text(t,shift,301);await expect(t.getByRole('alert')).toBeVisible();await text(t,shift,100);await text(t,peak,'0.05');await expect(t.getByRole('alert')).toBeVisible();await text(t,peak,'0.35');await metric(t,'TOU after shift','$185.00');await finish(page,t,slug,errors);
});
test('functional dash-cam-sd-card-recording-time',async({page})=>{
  const slug='dash-cam-sd-card-recording-time';const {t,errors}=await openTool(page,slug);
  const other='Other simultaneous recording streams (MB)',duration='Sample duration (minutes)',capacity='Usable loop capacity A (GB)';
  await button(t,'Calculate comparison').click();await heading(t,'Scenario results');await metric(t,'Combined recording data rate','150 MB/min');await metric(t,'Data per recording hour','9 GB');await metric(t,'Estimated hours on A','11.11 h');await metric(t,'Estimated hours on B','22.22 h');await metric(t,'Usable capacity for target','108 GB');await metric(t,'Additional capacity needed beyond A','8 GB');
  await text(t,other,0);await metric(t,'Data per recording hour','6 GB');await metric(t,'Usable capacity for target','72 GB');await text(t,capacity,0);await metric(t,'Estimated hours on A','0 h');await text(t,duration,0);await expect(t.getByRole('alert')).toBeVisible();await text(t,duration,3);await text(t,capacity,100);await text(t,other,150);await metric(t,'Estimated hours on A','11.11 h');await finish(page,t,slug,errors);
});
