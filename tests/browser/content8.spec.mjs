import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { guides } from '../../lib/guides.ts';
import { CsvScanner } from '../../lib/utilities/csv.ts';
import { capturePopulated } from '../support/populated.mjs';
const fixtures=fileURLToPath(new URL('../fixtures/content8/',import.meta.url));
const cases=JSON.parse(fs.readFileSync(path.join(fixtures,'registry.json'),'utf8'));
const bytes=name=>fs.readFileSync(path.join(fixtures,name));
const value=(tool,key)=>tool.locator(`[data-metric="${key}"] dd`);
async function setup(page,c){
 const requests=[],errors=[];
 page.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()??''}));page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.__nmEvents=[];window.__content8Executed=false;window.gtag=(...args)=>window.__nmEvents.push(args);});
 const response=await page.goto(c.href);expect(response.status()).toBe(200);
 await expect(page.locator('html')).toHaveAttribute('data-nm-analytics-guide',c.slug);
 const tool=page.locator(`[id="${c.anchor}"]`);await expect(tool).toBeVisible();
 return {tool,requests,errors};
}
async function privacy(page,c,requests,errors){
 expect(errors).toEqual([]);
 const origin=new URL(page.url()).origin;
 for(const request of requests){
  expect(['GET','HEAD']).toContain(request.method);
  expect(new URL(request.url).origin,'Unexpected external request while processing').toBe(origin);
  const transmitted=decodeURIComponent(request.url)+' '+request.body;
  expect(transmitted).not.toMatch(/PRIVATE-|40\.500000|-74\.000000/);
 }
 const events=await page.evaluate(()=>window.__nmEvents);
 for(const entry of events){
  expect(entry[0]).toBe('event');expect(['tool_start','tool_result','tool_export','tool_reset']).toContain(entry[1]);
  expect(entry[2]).toEqual({guide_slug:c.slug,guide_language:c.locale,tool_type:guides.find(g=>g.slug===c.slug).tool.type});
 }
 expect(JSON.stringify(events)).not.toMatch(/PRIVATE-|file_size|filename|coordinates|diagnostic|40\.500000/);
}
async function mobile(page,tool){
 const previous=page.viewportSize();await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.fonts.ready);
 const size=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));
 expect(size.scroll).toBeLessThanOrEqual(size.client+1);expect(await tool.evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(await tool.evaluate(el=>el.clientWidth+1));
 if(previous)await page.setViewportSize(previous);
}
async function download(page,tool,button){
 const [file]=await Promise.all([page.waitForEvent('download'),tool.getByRole('button',{name:button,exact:true}).click()]);
 expect(await file.failure()).toBeNull();const downloaded=await file.path();expect(downloaded).toBeTruthy();return fs.readFileSync(downloaded,'utf8');
}
async function defaultReport(page,tool,c){
 const text=await download(page,tool,c.locale==='es'?'Descargar JSON':'Download JSON');const report=JSON.parse(text);
 expect(report.schema).toBe('northward-meridian.utility-report');expect(report.version).toBe(1);expect(report.locale).toBe(c.locale);expect(report.sensitiveDetailsIncluded).toBe(false);
 expect(text).not.toMatch(/PRIVATE-|40\.500000|-74\.000000/);expect(report.details).toBeUndefined();
 return report;
}
async function language(page,c){
 if(!c.pair)return;
 const other=cases.find(r=>r.slug===c.pair);expect(other).toBeTruthy();
 for(const locale of ['en','es']){const target=c.locale===locale?c:other;await expect(page.locator(`link[rel="alternate"][hreflang="${locale}"]`)).toHaveAttribute('href','https://www.northwardmeridian.com'+target.href);}
 await expect(page.locator(`a[data-nm-language-switch][href="${other.href}"][lang="${other.locale}"]`)).toBeVisible();
 if(c.locale==='es')expect(await page.locator('h1').evaluate(el=>Boolean(el.closest('[lang="es"]')))).toBe(true);
}
for(const c of cases)test(`functional ${c.slug}`,async({page})=>{
 const {tool,requests,errors}=await setup(page,c);const es=c.locale==='es';await language(page,c);
 if(['csv','text','metadata','subtitles'].includes(c.kind)){
  const picker=tool.getByLabel(es?'Seleccione un archivo local':'Choose a local file',{exact:true});
  const run=tool.getByRole('button',{name:es?'Analizar archivo':'Analyze file',exact:true});
  let buffer,name;
  if(c.kind==='csv'){buffer=Buffer.from(es?'nombre;importe;nota\r\nJos\u00e9;12,50;PRIVATE-CONTENT\r\nAna;8,25;ok\r\n':'id,amount,note\r\n001,12.50,PRIVATE-CONTENT\r\n002,8.25,ok\r\n');name='PRIVATE-NAME.csv';}
  else if(c.kind==='text'){buffer=Buffer.from('PRIVATE-CONTENT\r\nsecond\nthird\r');name='PRIVATE-NAME.txt';}
  else if(c.kind==='metadata'){buffer=bytes('gps-orientation.jpg');name='PRIVATE-NAME.jpg';}
  else{buffer=bytes('valid.srt');name='PRIVATE-NAME.srt';}
  await picker.setInputFiles({name,mimeType:c.kind==='metadata'?'image/jpeg':'text/plain',buffer});await run.click();
  await expect(tool.locator('[data-analysis-complete="true"]')).toBeVisible();
  if(c.kind==='csv'){await expect(value(tool,'dataRows')).toHaveText('2');await expect(value(tool,'columns')).toHaveText('3');await expect(value(tool,'delimiter')).toHaveText(es?';':',');if(!es)await expect(tool.locator('[data-diagnostic="CSV_LEADING_ZERO"]').first()).toBeVisible();}
  if(c.kind==='text'){for(const key of ['crlf','lf','cr'])await expect(value(tool,key)).toHaveText('1');await expect(tool.locator('[data-diagnostic="MIXED_ENDINGS"]')).toBeVisible();}
  if(c.kind==='metadata'){await expect(value(tool,'gpsObserved')).toHaveText(es?'S\u00ed':'Yes');await expect(tool.locator('[data-diagnostic="META_LIMITATION"]')).toBeVisible();const location=tool.locator('[data-diagnostic="META_LOCATION"]').first();await location.locator('summary').click();await expect(location).toContainText('40.500000, -74.000000');}
  if(c.kind==='subtitles'){await expect(value(tool,'validCues')).toHaveText('2');await expect(value(tool,'maxCps')).toHaveText('6');}
  await mobile(page,tool);await capturePopulated(page,tool,c.slug);await defaultReport(page,tool,c);
  if(c.kind==='csv'){
   await picker.setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:bytes('malformed.csv')});await run.click();await expect(tool.locator('[data-diagnostic="CSV_UNCLOSED_QUOTE"]')).toBeVisible();
  }else if(c.kind==='text'){
   await picker.setInputFiles({name:'invalid.txt',mimeType:'text/plain',buffer:bytes('invalid-utf8.txt')});await run.click();await expect(tool.locator('[data-diagnostic="INVALID_UTF8"]')).toBeVisible();await expect(value(tool,'utf8Valid')).toHaveText('No');
  }else if(c.kind==='metadata'){
   await picker.setInputFiles({name:'bad.tiff',mimeType:'image/tiff',buffer:bytes('bad-offset.tiff')});await run.click();await expect(tool.getByRole('alert')).toContainText('IMAGE_TRUNCATED');await expect(tool.locator('[data-nm-result="ready"]')).toHaveCount(0);
  }else{
   await picker.setInputFiles({name:'invalid.vtt',mimeType:'text/vtt',buffer:bytes('invalid.vtt')});await run.click();await expect(tool.locator('[data-diagnostic="SUBTITLE_DURATION"]')).toBeVisible();
  }
  await tool.getByRole('button',{name:es?'Restablecer':'Reset',exact:true}).click();await expect(tool.locator('[data-analysis-complete]')).toHaveCount(0);await expect(picker).toHaveValue('');
 }else if(c.kind==='filenames'){
  await tool.getByRole('textbox',{name:'Relative paths, one per line',exact:true}).fill('PRIVATE-PATH/CON.txt\nPhoto.JPG\nphoto.jpg\ncaf\u00e9.jpg\ncafe\u0301.jpg\ndraft.');
  await tool.getByRole('button',{name:'Check paths',exact:true}).click();await expect(value(tool,'paths')).toHaveText('6');await expect(value(tool,'collidingPaths')).toHaveText('2');await expect(tool.locator('[data-diagnostic="PATH_RESERVED"]')).toBeVisible();
  await mobile(page,tool);await capturePopulated(page,tool,c.slug);await defaultReport(page,tool,c);
  await tool.getByRole('textbox',{name:'Total path budget (UTF-16 units)',exact:true}).fill('0');await tool.getByRole('button',{name:'Check paths',exact:true}).click();await expect(tool.getByRole('alert')).toBeVisible();
 }else if(c.kind==='photo'){
  const run=tool.getByRole('button',{name:'Calculate print plan',exact:true});await run.click();await expect(value(tool,'ppi')).toHaveText('500');await expect(value(tool,'cropWidth')).toHaveText('5,000');
  await tool.getByRole('combobox',{name:'Print fit mode',exact:true}).selectOption('border');await run.click();await expect(value(tool,'ppi')).toHaveText('600');await expect(value(tool,'lostPercent')).toHaveText('0');
  await mobile(page,tool);await capturePopulated(page,tool,c.slug);await defaultReport(page,tool,c);
  await tool.getByLabel('Load image dimensions and preview',{exact:true}).setInputFiles({name:'PRIVATE-NAME.jpg',mimeType:'image/jpeg',buffer:bytes('gps-orientation.jpg')});await expect(tool.getByRole('textbox',{name:'Image width (pixels)',exact:true})).toHaveValue('200');await expect(tool.getByRole('textbox',{name:'Image height (pixels)',exact:true})).toHaveValue('300');await expect(tool.locator('img')).toBeVisible();await expect(tool.getByRole('alert')).toHaveCount(0);
  await tool.getByRole('textbox',{name:'Image width (pixels)',exact:true}).fill('0');await run.click();await expect(tool.getByRole('alert')).toBeVisible();
 }else if(c.kind==='shipping'){
  await tool.getByRole('textbox',{name:'Box 1 name',exact:true}).fill('PRIVATE-BOX');const run=tool.getByRole('button',{name:'Compare boxes',exact:true});await run.click();await expect(value(tool,'bestBoxNumber')).toHaveText('1');await expect(value(tool,'bestBillablePounds')).toHaveText('8');
  await mobile(page,tool);await capturePopulated(page,tool,c.slug);await defaultReport(page,tool,c);
  await tool.getByRole('textbox',{name:'Box 1 interior length (in)',exact:true}).fill('10');await run.click();await expect(value(tool,'bestBoxNumber')).toHaveText('2');await expect(value(tool,'feasible')).toHaveText('1');
  await tool.getByRole('textbox',{name:'DIM divisor (cubic inches per pound)',exact:true}).fill('0');await run.click();await expect(tool.getByRole('alert')).toBeVisible();
 }else if(c.kind==='filament'){
  await tool.getByRole('textbox',{name:'Spool 1 name',exact:true}).fill('PRIVATE-SPOOL');const run=tool.getByRole('button',{name:'Plan jobs',exact:true});await run.click();await expect(value(tool,'remainingGrams')).toHaveText('500');await expect(value(tool,'plannedGrams')).toHaveText('264');await expect(value(tool,'estimatedMaterialCost')).toHaveText('6.6');
  await mobile(page,tool);await capturePopulated(page,tool,c.slug);await defaultReport(page,tool,c);
  await tool.getByRole('textbox',{name:'Spool 1 gross weight (g)',exact:true}).fill('500');await run.click();await expect(value(tool,'allJobsFit')).toHaveText('No');await expect(tool.locator('[data-diagnostic="FILAMENT_SHORT"]')).toBeVisible();
  await tool.getByRole('textbox',{name:'Spool 1 gross weight (g)',exact:true}).fill('10');await run.click();await expect(tool.getByRole('alert')).toBeVisible();
 }
 await privacy(page,c,requests,errors);
});

test('content8: real worker cancellation, recovery and no result event after cancel',async({page})=>{
 const c=cases.find(c=>c.kind==='text');const {tool,requests,errors}=await setup(page,c);
 await tool.getByLabel('Choose a local file',{exact:true}).setInputFiles({name:'PRIVATE-CANCEL.txt',mimeType:'text/plain',buffer:Buffer.alloc(32*1024*1024,0x61)});
 await tool.getByRole('button',{name:'Analyze file',exact:true}).click();await tool.getByRole('button',{name:'Cancel',exact:true}).click();await expect(tool.getByRole('status').filter({hasText:'Cancelled'})).toContainText('Cancelled');await expect(tool.locator('[data-analysis-complete]')).toHaveCount(0);
 expect(await page.evaluate(()=>window.__nmEvents.filter(e=>e[1]==='tool_result'))).toEqual([]);
 await tool.getByLabel('Choose a local file',{exact:true}).setInputFiles({name:'recovery.txt',mimeType:'text/plain',buffer:Buffer.from('ok\n')});await tool.getByRole('button',{name:'Analyze file',exact:true}).click();await expect(value(tool,'lf')).toHaveText('1');
 await expect.poll(()=>page.evaluate(()=>window.__nmEvents.filter(e=>e[1]==='tool_result').length)).toBe(1);await privacy(page,c,requests,errors);
});

test('content8: CSV worker oversized field is incomplete and export retains that status',async({page})=>{
 const c=cases.find(c=>c.kind==='csv'&&c.locale==='en');const {tool}=await setup(page,c);
 await tool.getByLabel('Choose a local file',{exact:true}).setInputFiles({name:'too-long.csv',mimeType:'text/csv',buffer:Buffer.from('header\n'+'x'.repeat(262145))});await tool.getByRole('button',{name:'Analyze file',exact:true}).click();await expect(tool.locator('[data-analysis-complete="false"]')).toBeVisible();await expect(tool.locator('[data-diagnostic="CSV_FIELD_LIMIT"]')).toBeVisible();
 const report=await defaultReport(page,tool,c);expect(report.complete).toBe(false);expect(await page.evaluate(()=>window.__nmEvents.filter(e=>e[1]==='tool_result'))).toEqual([]);
});

test('content8: reports escape spreadsheet formulas and retain JSON evidence only by opt-in',async({page})=>{
 const c=cases.find(c=>c.kind==='filenames');const {tool}=await setup(page,c);
 await tool.getByRole('textbox',{name:'Relative paths, one per line',exact:true}).fill('=PRIVATE-FORMULA?\n+PRIVATE-NAME?\n@PRIVATE-NAME?');await tool.getByRole('button',{name:'Check paths',exact:true}).click();await expect(tool.locator('[data-analysis-complete="true"]')).toBeVisible();
 await defaultReport(page,tool,c);await tool.getByRole('checkbox',{name:/Include private evidence/}).check();
 const json=JSON.parse(await download(page,tool,'Download JSON'));expect(json.sensitiveDetailsIncluded).toBe(true);expect(JSON.stringify(json)).toContain('=PRIVATE-FORMULA?');
 const csv=await download(page,tool,'Download CSV');const rows=[];const scanner=new CsvScanner(',',r=>rows.push(r),()=>{throw Error('Malformed report CSV');});scanner.push(csv);scanner.finish();expect(rows.every(row=>row.length===9)).toBe(true);
 const fields=rows.flat().filter(v=>v.includes('PRIVATE-'));expect(fields.length).toBeGreaterThan(0);for(const field of fields)if(/^['=+@-]/.test(field))expect(field.startsWith("'")).toBe(true);
});

test('content8: hostile CSV preview remains inert text at 390px',async({page})=>{
 const c=cases.find(c=>c.kind==='csv'&&c.locale==='en');const {tool,requests,errors}=await setup(page,c);
 const text='value\n"<img src=x onerror=window.__content8Executed=true>"\n';await tool.getByLabel('Choose a local file',{exact:true}).setInputFiles({name:'PRIVATE-XSS.csv',mimeType:'text/csv',buffer:Buffer.from(text)});await tool.getByRole('button',{name:'Analyze file',exact:true}).click();await expect(tool.locator('[data-analysis-complete="true"]')).toBeVisible();await tool.getByText('View local data preview (truncated; never exported by default)',{exact:true}).click();await expect(tool.locator('img')).toHaveCount(0);expect(await page.evaluate(()=>window.__content8Executed)).toBe(false);await mobile(page,tool);await privacy(page,c,requests,errors);
});

test('content8: metadata malformed header and pixel ceiling never start an image preview',async({page})=>{
 const c=cases.find(c=>c.kind==='photo');const {tool}=await setup(page,c);const source=Buffer.from(bytes('clean.png'));source.writeUInt32BE(20000,16);
 await tool.getByLabel('Load image dimensions and preview',{exact:true}).setInputFiles({name:'oversized.png',mimeType:'image/png',buffer:source});await expect(tool.getByRole('alert')).toContainText('PIXEL_LIMIT');await expect(tool.locator('img')).toHaveCount(0);
});

test('content8: filament opt-in persistence, backup import and explicit consumption',async({page})=>{
 const c=cases.find(c=>c.kind==='filament');const {tool}=await setup(page,c);await tool.getByText('Inventory backups and optional browser storage',{exact:true}).click();const save=tool.getByRole('button',{name:'Save inventory on this browser',exact:true});await expect(save).toBeDisabled();
 await tool.getByRole('textbox',{name:'Spool 1 gross weight (g)',exact:true}).fill('700');await tool.getByRole('textbox',{name:'Spool 1 name',exact:true}).fill('PRIVATE-STORED');await tool.getByRole('checkbox',{name:'Allow saving this inventory on this browser',exact:true}).check();await save.click();await expect(tool.getByRole('status').filter({hasText:'Inventory saved only'})).toContainText('Inventory saved only');
 const backup=await download(page,tool,'Export inventory backup');expect(JSON.parse(backup).spools[0].gross).toBe(700);expect(backup).toContain('PRIVATE-STORED');
 await page.reload();await expect(tool.getByRole('textbox',{name:'Spool 1 gross weight (g)',exact:true})).toHaveValue('750');await tool.getByText('Inventory backups and optional browser storage',{exact:true}).click();await tool.getByRole('button',{name:'Load saved inventory',exact:true}).click();await expect(tool.getByRole('textbox',{name:'Spool 1 gross weight (g)',exact:true})).toHaveValue('700');
 await tool.getByRole('button',{name:'Reset example',exact:true}).click();await tool.getByLabel('Import inventory backup (replaces current tab)',{exact:true}).setInputFiles({name:'PRIVATE-backup.json',mimeType:'application/json',buffer:Buffer.from(backup)});await expect(tool.getByRole('textbox',{name:'Spool 1 name',exact:true})).toHaveValue('PRIVATE-STORED');
 await tool.getByRole('button',{name:'Plan jobs',exact:true}).click();await expect(value(tool,'remainingGrams')).toHaveText('450');await tool.getByText('Record completed consumption',{exact:true}).click();await tool.getByRole('button',{name:'Deduct planned use and clear jobs',exact:true}).click();await expect(value(tool,'jobs')).toHaveText('0');await expect(tool.getByRole('textbox',{name:'Spool 1 gross weight (g)',exact:true})).toHaveValue('436');
 await tool.getByRole('button',{name:'Delete saved inventory',exact:true}).click();await expect(tool.getByRole('status').filter({hasText:'Saved inventory removed'})).toContainText('Saved inventory removed');
});

test('content8: empty input, diagnostic cap pagination and localized error recovery',async({page})=>{
 const c=cases.find(c=>c.kind==='csv'&&c.locale==='es');const {tool}=await setup(page,c);
 await tool.getByLabel('Seleccione un archivo local',{exact:true}).setInputFiles({name:'empty.csv',mimeType:'text/csv',buffer:Buffer.alloc(0)});await tool.getByRole('button',{name:'Analizar archivo',exact:true}).click();await expect(tool.locator('[data-analysis-complete="false"]')).toBeVisible();await expect(tool.locator('[data-diagnostic="EMPTY_FILE"]')).toContainText('vac\u00edo');
 const bad='a,b\n'+Array.from({length:250},(_,i)=>`${i}\n`).join('');await tool.getByLabel('Seleccione un archivo local',{exact:true}).setInputFiles({name:'many.csv',mimeType:'text/csv',buffer:Buffer.from(bad)});await tool.getByRole('button',{name:'Analizar archivo',exact:true}).click();await expect(tool.locator('[data-analysis-complete="true"]')).toBeVisible();await expect(tool.locator('[data-diagnostic]')).toHaveCount(25);await tool.getByRole('button',{name:'Diagn\u00f3sticos siguientes',exact:true}).click();await expect(tool).toContainText('P\u00e1gina 2 de 8');const report=await defaultReport(page,tool,c);expect(report.diagnostics).toHaveLength(200);expect(report.omittedDiagnostics).toBeGreaterThan(0);await mobile(page,tool);
});
