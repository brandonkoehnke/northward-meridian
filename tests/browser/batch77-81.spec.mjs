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
test('functional usps-awaiting-delivery-scan',async({page})=>{
  const slug='usps-awaiting-delivery-scan';
  const {t,errors}=await openTool(page,slug);
  const status='Latest USPS tracking status', received='Has the recipient received this package?', elapsed='Has more than one full postal business day passed since this status?';
  await button(t,'Check next steps').click();
  await heading(t,'Confirm how much postal business time has passed');
  await select(t,elapsed,'recent'); await heading(t,'Monitor tracking through the next postal business day');
  await select(t,elapsed,'late'); await heading(t,'Submit a service request if eligible');
  await select(t,status,'not-updated'); await expect(t.locator('#scan-summary')).toHaveValue(/Delivery Status Not Updated/);
  await select(t,received,'yes'); await heading(t,'Package received; no missing-package request needed');
  await select(t,received,'unknown'); await heading(t,'Confirm whether the package has arrived');
  await select(t,status,'other'); await heading(t,'Follow the latest tracking status');
  await select(t,status,'awaiting'); await select(t,received,'no'); await heading(t,'Submit a service request if eligible');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  const summary=await t.locator('#scan-summary').inputValue();
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__nmCopiedText=text;}}}));
  await button(t,'Copy next steps').click(); await expect(t.getByRole('status')).toHaveText('Copied to clipboard.');
  expect(await page.evaluate(()=>window.__nmCopiedText)).toBe(summary);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Clipboard unavailable');}}}));
  await button(t,'Copy next steps').click(); await expect(t.getByRole('status')).toContainText('Copy failed.');
  await button(t,'Reset').click(); await expect(t.locator('#scan-summary')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('functional 401k-employer-match-vesting-leaving-job',async({page})=>{
  const slug='401k-employer-match-vesting-leaving-job';
  const {t,errors}=await openTool(page,slug);
  const aNow='Source A vested now (%)',aLater='Source A vested later (%)',bBalance='Employer source B balance ($)',own='Own and other fully vested balance ($)';
  await button(t,'Calculate comparison').click();
  await heading(t,'Scenario results');
  await metric(t,'Total modeled account','$43,000.00');
  await metric(t,'Vested if leaving now','$31,300.00');
  await metric(t,'Potentially unvested now','$11,700.00');
  await metric(t,'Vested at later percentages','$35,200.00');
  await metric(t,'Potentially unvested later','$7,800.00');
  await metric(t,'Additional vested balance','$3,900.00');
  await metric(t,'Source A vested now','$4,800.00'); await metric(t,'Source B vested now','$1,500.00');
  await text(t,bBalance,0); await metric(t,'Additional vested balance','$2,400.00');
  await text(t,aLater,40); await metric(t,'Additional vested balance','$0.00');
  await text(t,aNow,41); await expect(t.getByRole('alert')).toContainText('cannot be lower');
  await text(t,aNow,40); await text(t,own,-1); await expect(t.getByRole('alert')).toContainText('nonnegative');
  await text(t,own,25000); await text(t,aLater,60); await text(t,bBalance,6000);
  await metric(t,'Additional vested balance','$3,900.00');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await button(t,'Reset').click(); await expect(t.getByRole('heading',{name:'Scenario results',exact:true})).toHaveCount(0);
  await expect(t.getByRole('textbox',{name:aLater,exact:true})).toHaveValue('60');
  expect(errors).toEqual([]);
});

test('functional size-on-disk-larger-than-file-size',async({page})=>{
  const slug='size-on-disk-larger-than-file-size';
  const {t,errors}=await openTool(page,slug);
  const sizes='File sizes, one byte count per line', a='Allocation unit A (bytes)', b='Allocation unit B (bytes)';
  await button(t,'Compare allocation').click(); await heading(t,'Estimated file-data allocation');
  await metric(t,'File count','4'); await metric(t,'Logical file size','8,194 bytes');
  await metric(t,'Allocated at A','16,384 bytes'); await metric(t,'Allocated at B','393,216 bytes');
  await metric(t,'Slack at A','8,190 bytes'); await metric(t,'Slack at B','385,022 bytes');
  await metric(t,'Additional bytes at B vs A','376,832 bytes'); await metric(t,'Zero-byte files','1');
  await select(t,b,'4096'); await metric(t,'Additional bytes at B vs A','0 bytes');
  await select(t,a,'131072'); await metric(t,'Additional bytes at B vs A','-376,832 bytes');
  await text(t,sizes,'-1'); await expect(t.getByRole('alert')).toBeVisible();
  await t.getByLabel('Select files for allocation comparison',{exact:true}).setInputFiles([payload('one.bin',Buffer.alloc(1)),payload('exact.bin',Buffer.alloc(4096)),payload('over.bin',Buffer.alloc(4097)),payload('empty.bin',Buffer.alloc(0))]);
  await expect(t.getByRole('status')).toContainText('4 selected files');
  await expect(t.getByRole('textbox',{name:sizes,exact:true})).toHaveValue('1\n4096\n4097\n0');
  await select(t,a,'4096'); await select(t,b,'131072'); await metric(t,'Additional bytes at B vs A','376,832 bytes');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await button(t,'Reset').click(); await expect(t.getByRole('heading',{name:'Estimated file-data allocation',exact:true})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('functional windows-zip-destination-path-too-long',async({page})=>{
  const slug='windows-zip-destination-path-too-long';
  const {t,errors}=await openTool(page,slug);
  const a='Destination A (absolute Windows folder)', b='Destination B (absolute Windows folder)', paths='Relative file paths, one per line';
  const fileInput=t.getByLabel('Select ZIP for path screening',{exact:true});
  await button(t,'Compare paths').click(); await heading(t,'Legacy path screening results');
  await metric(t,'Over 259 units at A','1'); await metric(t,'Over 259 units at B','0');
  await text(t,a,'C:\\A'); await text(t,b,'C:\\');
  await text(t,paths,['a'.repeat(254),'b'.repeat(255),'c'.repeat(256),'x😀.jpg','../outside.txt','CON.txt','nested/file.txt'].join('\n'));
  await metric(t,'File paths supplied','7'); await metric(t,'Paths screened','5');
  await metric(t,'Over 259 units at A','2'); await metric(t,'Over 259 units at B','0');
  await metric(t,'Longest path at A','261'); await metric(t,'Longest path at B','259');
  await metric(t,'Overlong components','1'); await metric(t,'Unsupported paths','2');
  await text(t,a,'relative'); await expect(t.getByRole('alert')).toContainText('absolute drive-letter');
  await text(t,a,'C:\\A');
  await fileInput.setInputFiles(payload('synthetic.zip',zipDirectory([entry('a'.repeat(255)),entry('folder/'),entry('../bad.txt')],true)));
  await expect(t.getByRole('status')).toContainText('2 ZIP file entries');
  await metric(t,'File paths supplied','2'); await metric(t,'Paths screened','1'); await metric(t,'Unsupported paths','1');
  await metric(t,'Over 259 units at A','1'); await metric(t,'Over 259 units at B','0');
  await fileInput.setInputFiles(payload('invalid.zip','bad')); await expect(t.getByRole('alert')).toContainText('ZIP scan incomplete');
  await expect(t.getByRole('heading',{name:'Legacy path screening results',exact:true})).toHaveCount(0);
  await button(t,'Use manual paths').click(); await metric(t,'File paths supplied','7');
  await mobileCheck(page,t);
  await button(t,'Reset').click(); await button(t,'Compare paths').click(); await metric(t,'Over 259 units at A','1');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await button(t,'Reset').click(); await expect(t.getByRole('heading',{name:'Legacy path screening results',exact:true})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('functional ev-charging-per-minute-vs-kwh',async({page})=>{
  const slug='ev-charging-per-minute-vs-kwh';
  const {t,errors}=await openTool(page,slug);
  const kw='Average billable charging power (kW)', fee='Time-priced additional fees ($)',rate='Time-priced rate ($/minute)';
  await button(t,'Calculate comparison').click(); await heading(t,'Scenario results');
  await metric(t,'Estimated billable time','30 min'); await metric(t,'Energy-priced total','$20.00'); await metric(t,'Time-priced total','$19.00');
  await metric(t,'Energy-priced effective cost','$0.500/kWh'); await metric(t,'Time-priced effective cost','$0.475/kWh');
  await metric(t,'Energy minus time-priced cost','$1.00'); await metric(t,'Break-even billable time','32 min'); await metric(t,'Break-even average power','75 kW');
  await text(t,kw,40); await metric(t,'Estimated billable time','60 min'); await metric(t,'Energy minus time-priced cost','-$14.00');
  await text(t,kw,75); await metric(t,'Energy minus time-priced cost','$0.00');
  await text(t,fee,20); await metric(t,'Break-even average power','No finite positive crossover');
  await expect(t.locator('[data-tariff-note]')).toContainText('fixed fees alone');
  await text(t,fee,4); await text(t,rate,0); await metric(t,'Time-priced total','$4.00'); await expect(t.locator('[data-tariff-note]')).toContainText('No variable time charge');
  await text(t,kw,0); await expect(t.getByRole('alert')).toBeVisible();
  await text(t,kw,80); await text(t,rate,'0.50'); await metric(t,'Break-even average power','75 kW');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await button(t,'Reset').click(); await expect(t.getByRole('heading',{name:'Scenario results',exact:true})).toHaveCount(0);
  expect(errors).toEqual([]);
});
