import {test,expect} from '@playwright/test';
import {guides} from '../../lib/guides.ts';
import {directoryInventory} from '../../scripts/production-check-core.mjs';
import {capturePopulated} from '../support/populated.mjs';
import {LIBRARY_KEY} from '../../lib/tool-library.ts';
const tools=guides.filter(g=>g.published&&g.tool),en=tools.filter(g=>g.locale==='en'),es=tools.filter(g=>g.locale==='es');
const csv=tools.find(g=>g.slug==='csv-import-preflight-checker'),photo=tools.find(g=>g.slug==='photo-date-checker'),exif=tools.find(g=>g.slug==='revisar-metadatos-exif-gps-fotos');
const dir=(p,l='en')=>p.locator(`[data-nm-tool-directory="${l}"]`);
const links=(p,l='en')=>p.locator(`a[data-nm-directory-entry="tools-${l}"]`);
const link=(p,g)=>p.locator(`a[data-nm-directory-entry="tools-${g.locale}"][href="${g.href}#${g.tool.anchor}"]`);
const card=(p,g)=>p.locator('article').filter({has:link(p,g)});
const favorite=(p,g)=>p.getByRole('button',{name:`${g.locale==='es'?'Guardar herramienta':'Save tool'}: ${g.tool.name}`,exact:true});
const library=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),LIBRARY_KEY);
const settings=p=>p.locator('[data-nm-library-settings]');
const view=(p,l='en')=>p.getByLabel(l==='es'?'Sus herramientas':'Your tools',{exact:true});
const record=(p,expected)=>expect.poll(()=>library(p)).toEqual(expected);
const screenshot=(p,l,slug)=>capturePopulated(p,dir(p,l),slug);
const empty={version:1,favorites:[],recentEnabled:false,recent:[]};
const overflow=async p=>{const w=await p.evaluate(()=>({scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),client:document.documentElement.clientWidth}));expect(w.scroll).toBeLessThanOrEqual(w.client+1);};

test('toolux1 library: English search, topic, type and task filters compose without storing searches',async({page})=>{
 await page.goto('/tools');await expect(links(page)).toHaveCount(en.length);
 await page.getByLabel('Filter by tool type').selectOption('file-photo');await expect(links(page)).toHaveCount(en.filter(g=>g.tool.type==='utility').length);
 await page.getByLabel('Filter by topic').selectOption('Technology');await page.getByLabel('Filter by task').selectOption('file-preflight');await page.getByLabel('Search tools').fill('CSV');await expect(links(page)).toHaveCount(1);await expect(link(page,csv)).toBeVisible();await screenshot(page,'en','toolux1-f2-search');
 await page.setViewportSize({width:320,height:800});await overflow(page);await page.getByLabel('Search tools').fill('PRIVATE-SEARCH-EXAMPLE');await expect(links(page)).toHaveCount(0);await expect(page.getByText(/No matching tools/)).toBeVisible();expect(await library(page)).toBeNull();expect(new URL(page.url()).search).toBe('');await page.getByRole('button',{name:'Clear filters',exact:true}).click();await expect(links(page)).toHaveCount(en.length);
});
test('toolux1 library: save from cards and guide pages, reload, remove and keyboard focus',async({page})=>{
 await page.goto('/tools');await expect(favorite(page,csv)).toBeEnabled();await favorite(page,csv).click();await expect(favorite(page,csv)).toHaveAttribute('aria-pressed','true');await record(page,{...empty,favorites:[csv.slug]});
 await page.reload();await view(page).selectOption('favorites');await expect(links(page)).toHaveCount(1);await screenshot(page,'en','toolux1-f2-saved');await link(page,csv).click();await expect(page.locator('[data-nm-tool-library-guide]')).toBeVisible();await expect(favorite(page,csv)).toHaveAttribute('aria-pressed','true');await record(page,{...empty,favorites:[csv.slug]});
 await page.locator('[data-nm-tool-library-guide]').getByRole('link',{name:'Find more tools'}).click();await view(page).selectOption('favorites');await favorite(page,csv).click();await expect(view(page)).toBeFocused();await expect(links(page)).toHaveCount(0);await expect(page.getByText(/No saved tools match/)).toBeVisible();await record(page,empty);
 await page.goto(photo.href);await favorite(page,photo).click();await record(page,{...empty,favorites:[photo.slug]});
});
test('toolux1 library: recent history off by default, opt-in, ordering, clear and disable',async({page})=>{
 await page.goto(csv.href+'?private=NOT-STORED#'+csv.tool.anchor);await expect(favorite(page,csv)).toBeEnabled();expect(await library(page)).toBeNull();
 await page.goto('/tools');await settings(page).locator('summary').click();await expect(page.getByLabel('Remember recently visited tools')).not.toBeChecked();await page.getByLabel('Remember recently visited tools').check();await record(page,{...empty,recentEnabled:true});
 await page.goto(csv.href);await record(page,{...empty,recentEnabled:true,recent:[csv.slug]});await page.goto(photo.href);await record(page,{...empty,recentEnabled:true,recent:[photo.slug,csv.slug]});await page.goto(csv.href+'?private=NOT-STORED#'+csv.tool.anchor);await record(page,{...empty,recentEnabled:true,recent:[csv.slug,photo.slug]});
 await page.goto('/tools');await view(page).selectOption('recent');await expect(links(page)).toHaveCount(2);expect(await links(page).evaluateAll(as=>as.map(a=>a.getAttribute('href')))).toEqual([csv,photo].map(g=>g.href+'#'+g.tool.anchor));await screenshot(page,'en','toolux1-f2-recent');
 await favorite(page,csv).click();await settings(page).locator('summary').click();await page.getByRole('button',{name:'Clear recent tools',exact:true}).click();await record(page,{...empty,favorites:[csv.slug],recentEnabled:true});await expect(links(page)).toHaveCount(0);
 await page.getByLabel('Remember recently visited tools').uncheck();await record(page,{...empty,favorites:[csv.slug]});await page.goto(photo.href);await expect(favorite(page,photo)).toBeEnabled();await record(page,{...empty,favorites:[csv.slug]});
});
test('toolux1 library: Spanish accent-insensitive search, localized types and shared preferences',async({page})=>{
 await page.goto('/es/herramientas');await expect(links(page,'es')).toHaveCount(es.length);await page.getByLabel('Filtrar por tipo').selectOption('file-photo');await page.getByLabel('Buscar herramientas').fill('tecnologia exif');await expect(links(page,'es')).toHaveCount(1);await expect(link(page,exif)).toBeVisible();await favorite(page,exif).click();await record(page,{...empty,favorites:[exif.slug]});await screenshot(page,'es','toolux1-f2-spanish');
 await page.setViewportSize({width:320,height:800});await overflow(page);await page.goto('/tools');await view(page).selectOption('favorites');await expect(links(page)).toHaveCount(0);await page.goto('/es/herramientas');await view(page,'es').selectOption('favorites');await expect(links(page,'es')).toHaveCount(1);await expect(favorite(page,exif)).toHaveAttribute('aria-pressed','true');
 await settings(page).locator('summary').click();await page.getByRole('button',{name:'Borrar todas las herramientas guardadas',exact:true}).click();await record(page,empty);await expect(links(page,'es')).toHaveCount(0);
});
test('toolux1 library: cross-tab changes update existing directory without reload',async({page,context})=>{
 await page.goto('/tools');await expect(favorite(page,csv)).toBeEnabled();const other=await context.newPage();try {await other.goto(csv.href);await favorite(other,csv).click();await expect(favorite(page,csv)).toHaveAttribute('aria-pressed','true');await favorite(page,csv).click();await expect(favorite(other,csv)).toHaveAttribute('aria-pressed','false');} finally {await other.close();}
});
test('toolux1 library: blocked reads leave ordinary filtering available',async({page})=>{
 await page.addInitScript(k=>{const original=Storage.prototype.getItem;Storage.prototype.getItem=function(key){if(key===k)throw new Error('blocked');return original.call(this,key);};},LIBRARY_KEY);
 await page.goto('/tools');await expect(page.getByText('Browser storage is unavailable. Search and tools still work.',{exact:true})).toBeVisible();await expect(favorite(page,csv)).toBeDisabled();await expect(view(page)).toBeDisabled();await page.getByLabel('Search tools').fill('CSV');await expect(link(page,csv)).toBeVisible();await page.getByLabel('Search tools').fill('CSV Import Preflight');await expect(link(page,csv)).toBeVisible();await expect(links(page)).toHaveCount(1);await page.getByLabel('Search tools').fill('PRIVATE-SEARCH-NO-MATCH-SENTINEL');await expect(links(page)).toHaveCount(0);
});
test('toolux1 library: rejected writes do not show saved state or record history',async({page})=>{
 await page.addInitScript(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new Error('quota');return original.call(this,key,value);};},LIBRARY_KEY);
 await page.goto('/tools');await expect(favorite(page,csv)).toBeEnabled();await favorite(page,csv).click();await expect(favorite(page,csv)).toHaveAttribute('aria-pressed','false');await expect(card(page,csv).getByText('Could not save your choice in this browser.',{exact:true})).toBeVisible();await settings(page).locator('summary').click();await page.getByLabel('Remember recently visited tools').click();await expect(page.getByLabel('Remember recently visited tools')).not.toBeChecked();expect(await library(page)).toBeNull();
});
test('toolux1 library: server-rendered EN and ES links remain complete without JavaScript',async({browser,baseURL,request})=>{
 const ctx=await browser.newContext({javaScriptEnabled:false,baseURL});try {const p=await ctx.newPage();for(const [path,language,entries] of [['/tools','en',en],['/es/herramientas','es',es]]){const response=await request.get(path);expect(response.ok()).toBe(true);expect(directoryInventory(await response.text(),path,guides).errors).toEqual([]);await p.goto(path);await expect(links(p,language)).toHaveCount(entries.length);expect((await links(p,language).evaluateAll(as=>as.map(a=>a.getAttribute('href')))).sort()).toEqual(entries.map(g=>g.href+'#'+g.tool.anchor).sort());await expect(links(p,language).first()).toBeVisible();}}finally{await ctx.close();}
});
test('toolux1 library: discovery interactions send no custom analytics or private search data',async({page})=>{
 const requests=[];page.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()??''}));await page.addInitScript(()=>{window.__nmLibraryEvents=[];window.gtag=(...args)=>window.__nmLibraryEvents.push(args);});
 await page.goto('/tools');await expect(favorite(page,csv)).toBeEnabled();await page.getByLabel('Search tools').fill('PRIVATE-SEARCH-SENTINEL');await expect(links(page)).toHaveCount(0);await page.getByRole('button',{name:'Clear filters',exact:true}).click();await favorite(page,csv).click();await settings(page).locator('summary').click();await page.getByLabel('Remember recently visited tools').check();await record(page,{...empty,favorites:[csv.slug],recentEnabled:true});expect(await page.evaluate(()=>window.__nmLibraryEvents)).toEqual([]);
 await page.goto(csv.href);await expect(page.locator('html')).toHaveAttribute('data-nm-analytics-guide',csv.slug);await favorite(page,csv).click();await record(page,{...empty,recentEnabled:true,recent:[csv.slug]});expect(await page.evaluate(()=>window.__nmLibraryEvents)).toEqual([]);
 for(const r of requests){expect(JSON.stringify(r)).not.toContain('PRIVATE-SEARCH-SENTINEL');if(!/^(data:|blob:)/.test(r.url)){expect(new URL(r.url).origin).toBe(new URL(page.url()).origin);expect(['GET','HEAD']).toContain(r.method);expect(r.body).toBe('');}}
});
