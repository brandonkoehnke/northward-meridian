import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { guides } from '../../lib/guides.ts';
const cases=JSON.parse(readFileSync(new URL('./toolux1-h1-cases.json',import.meta.url),'utf8'));
const cohort=JSON.parse(readFileSync(new URL('../../maintenance/toolux1-cohort.json',import.meta.url),'utf8'));
const button=(t,name)=>t.getByRole('button',{name,exact:true});
const ready=t=>t.locator('[data-nm-result="ready"]');
const sizes=[{width:320,height:800},{width:390,height:844},{width:1440,height:900}];
const registry=new Map(guides.filter(g=>g.published&&g.tool).map(g=>[g.slug,g]));
const visual=process.env.NM_H1_VISUAL==='1';
const screenshot=async(page,t,slug,state)=>{
 if(!visual)return;
 const project=test.info().project.name;if(project!=='h1-chromium')return;
 await t.screenshot({path:`qa-reports/toolux1-h1/visual/${project}/${slug}-${state}-${page.viewportSize().width}.png`,animations:'disabled',style:'body > div > nav.sticky {visibility:hidden!important;}'});
};
async function fit(page,slug,state){
 await page.evaluate(()=>document.fonts.ready);
 const width=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));
 expect(width.scroll,`${slug}: ${state}, viewport ${width.client}px`).toBeLessThanOrEqual(width.client+1);
}
async function controls(t){
 // Limited DOM-based name audit, not a full accessible-name or WCAG engine.
 return t.locator('input:not([type=hidden]),select,textarea').evaluateAll(nodes=>nodes.filter(e=>!e.disabled&&e.getClientRects().length>0).filter(e=>{
  const label=e.getAttribute('aria-label')?.trim()||Array.from(e.labels??[]).map(l=>l.textContent.trim()).join(' ').trim()||e.getAttribute('title')?.trim()||e.getAttribute('aria-labelledby')?.split(/\s+/).map(id=>document.getElementById(id)?.textContent?.trim()??'').join(' ').trim();
  return !label;
 }).map(e=>({tag:e.tagName,type:e.getAttribute('type'),id:e.id})));
}
test('h1 inventory: exact approved cohort and registered identities',async({page,request})=>{
 const expected=cohort.groups.flatMap(g=>g.tools.map(t=>t.slug)).sort();
 expect(cases.map(c=>c.slug).sort()).toEqual(expected);expect(new Set(expected).size).toBe(38);
 const published=guides.filter(g=>g.published), currentTools=published.filter(g=>g.tool);
 expect(new Set(published.map(g=>g.slug)).size).toBe(published.length);
 expect(new Set(published.map(g=>g.href)).size).toBe(published.length);
 expect(registry.size).toBe(currentTools.length);
 expect(new Set(currentTools.map(g=>g.tool.anchor)).size).toBe(currentTools.length);
 for(const c of cases)expect(registry.get(c.slug)?.tool?.anchor,c.slug).toBeTruthy();
 // Growing inventory must match independently rendered directories and sitemap,
 // not just a self-derived registry count. The historical 38-route cohort is fixed.
 for(const [locale,path] of [['en','/tools'],['es','/es/herramientas']]){
  expect((await page.goto(path)).status()).toBe(200);
  const actual=await page.locator(`a[data-nm-directory-entry="tools-${locale}"]`).evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')).sort());
  expect(actual).toEqual(currentTools.filter(g=>g.locale===locale).map(g=>g.href+'#'+g.tool.anchor).sort());
 }
 const response=await request.get('/sitemap.xml');expect(response.ok()).toBe(true);
 const xml=await response.text();const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 for(const g of published)expect(urls.filter(u=>u==='https://www.northwardmeridian.com'+g.href),g.slug).toHaveLength(1);
});
for(const c of cases)test(`h1 route ${c.slug}`,async({page})=>{
 const g=registry.get(c.slug);const t=page.locator(`[id="${g.tool.anchor}"]`);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize(sizes[0]);expect((await page.goto(g.href)).status()).toBe(200);await expect(t).toBeVisible();
 // Dismiss consent explicitly in a fresh synthetic context. Consent itself has dedicated tests.
 const notice=page.locator('[data-nm-consent="notice"]');if(await notice.isVisible())await button(notice,g.locale==='es'?'Rechazar analítica':'Decline analytics').click();
 for(const size of sizes){await page.setViewportSize(size);await fit(page,c.slug,'initial');}
 expect(await controls(t),`${c.slug}: visible fields without a label (initial)`).toEqual([]);
 if(visual&&test.info().project.name==='h1-chromium'){await page.setViewportSize(sizes[2]);await screenshot(page,t,c.slug,'initial');}
 await page.setViewportSize(sizes[0]);await screenshot(page,t,c.slug,'initial');
 // Execute the already-qualified example actions with the actual production engine.
 // Keyboard activation on the first action additionally exercises focus and Enter.
 const first=button(t,c.actions[0]);await expect(first).toBeEnabled();await first.focus();await expect(first).toBeFocused();await page.keyboard.press('Enter');
 for(const action of c.actions.slice(1))await button(t,action).click();
 await expect(ready(t).first()).toBeVisible({timeout:15000});
 if(c.slug==='compare-two-folders-backup-checker')await expect(t.getByText(/Content pass finished/)).toBeVisible();
 for(const size of sizes){await page.setViewportSize(size);await fit(page,c.slug,'result');}
 // Expand visible disclosures using their normal interaction. Do not force-open hidden content.
 await page.setViewportSize(sizes[0]);
 for(const summary of await t.locator('details > summary').all())if(await summary.isVisible()&&!await summary.evaluate(e=>e.parentElement.open))await summary.click();
 expect(await controls(t),`${c.slug}: visible fields without a label (expanded)`).toEqual([]);
 for(const size of sizes){await page.setViewportSize(size);await fit(page,c.slug,'expanded result');if(size.width!==390)await screenshot(page,t,c.slug,'expanded');}
 expect(errors,c.slug).toEqual([]);
});
async function monitor(page){
 const requests=[],websockets=[];const origin='http://127.0.0.1:3100';
 await page.context().route('**/*',async r=>{
  const q=r.request();const u=new URL(q.url());if(['blob:','data:'].includes(u.protocol)){await r.continue();return;}requests.push({url:q.url(),method:q.method(),body:q.postData()??'',headers:await q.allHeaders()});
  if(u.origin===origin&&['GET','HEAD'].includes(q.method()))await r.continue();else await r.abort('blockedbyclient');
 });
 await page.context().routeWebSocket('**/*',ws=>{websockets.push(ws.url());ws.close();});
 return async(canary,digest='')=>{
  expect(websockets).toEqual([]);
  expect(requests.every(r=>new URL(r.url).origin===origin&&['GET','HEAD'].includes(r.method)&&!r.body)).toBe(true);
  const serialized=JSON.stringify(requests);expect(serialized).not.toContain(canary);if(digest)expect(serialized).not.toContain(digest);
  const stored=await page.evaluate(()=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]));expect(stored).not.toContain(canary);if(digest)expect(stored).not.toContain(digest);
 };
}
test('h1 privacy: private CSV filename and contents remain local and default export is redacted',async({page})=>{
 const check=await monitor(page);const canary='NM_H1_PRIVATE_83Q7';await page.goto('/guides/csv-import-preflight-checker');
 const t=page.locator('#nm-csv-import-preflight-checker');await t.getByLabel('Choose a local file',{exact:true}).setInputFiles({name:canary+'.csv',mimeType:'text/csv',buffer:Buffer.from(`id,amount\n${canary},42\n`)});
 await button(t,'Analyze file').click();await expect(ready(t)).toHaveCount(1);const pending=page.waitForEvent('download');await button(t,'Download JSON').click();const report=await readFile(await (await pending).path(),'utf8');expect(report).not.toContain(canary);expect(JSON.parse(report).sensitiveDetailsIncluded).toBe(false);await check(canary);
});
test('h1 performance: 8 MiB synthetic checksum matches independent digest without private network or storage',async({page})=>{
 const check=await monitor(page);const canary='NM_H1_PRIVATE_HASH_83Q7';const bytes=Buffer.alloc(8*1024*1024,0x61);bytes.write(canary);const digest=createHash('sha256').update(bytes).digest('hex');
 await page.goto('/guides/verify-sha256-checksum');const t=page.locator('#checksum-checker');await t.getByLabel('Choose file to hash').setInputFiles({name:canary+'.txt',mimeType:'text/plain',buffer:bytes});await t.getByLabel('Expected SHA-256 (optional)').fill(digest);
 const started=performance.now();await button(t,'Calculate SHA-256').click();await expect(t.getByText('Matches the supplied SHA-256',{exact:true})).toBeVisible({timeout:30000});const elapsed=performance.now()-started;
 await test.info().attach('synthetic-checksum-timing',{body:JSON.stringify({bytes:bytes.length,elapsedMs:elapsed,scope:'click to visible verified result; not a benchmark or responsiveness guarantee'}),contentType:'application/json'});
 await check(canary,digest);await button(t,'Reset').click();await expect(ready(t)).toHaveCount(0);
});
