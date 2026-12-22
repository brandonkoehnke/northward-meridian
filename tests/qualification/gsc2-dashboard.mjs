// Reproducible owner-local browser qualification. Uses only synthetic snapshots and installed Playwright.
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,firefox,webkit} from '@playwright/test';
import {dashboardData,dashboardHtml} from '../../scripts/gsc-dashboard-core.mjs';
import {dashboardFixture} from '../fixtures/gsc2-dashboard.mjs';

const browsers={chromium,firefox,webkit};
const names=process.argv.slice(2);if(!names.length)names.push('chromium','firefox','webkit');
if(new Set(names).size!==names.length||names.some(name=>!Object.hasOwn(browsers,name)))throw Error('Choose chromium, firefox and/or webkit.');
const f=dashboardFixture(),data=dashboardData(f.snapshot,f.index,f.history,f.manifest);
const dir=await mkdtemp(path.join(tmpdir(),'nm-gsc2-dashboard-'));
try {
  const file=path.join(dir,'dashboard.html');await writeFile(file,dashboardHtml(data));
  for(const name of names){
    const browser=await browsers[name].launch();
    try {
      const page=await browser.newPage({viewport:{width:1440,height:1000}});
      const errors=[],requests=[];
      page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>requests.push(r.url()));
      await page.goto(pathToFileURL(file).href);
      await page.locator('#scope-note').waitFor({state:'visible'});
      assert.match(await page.locator('#scope-note').innerText(),/272 of 272/);
      assert.match(await page.locator('#kpis').innerText(),/400/);
      assert.equal(await page.locator('#guide-table tbody tr').count(),272);
      assert.equal(await page.evaluate(()=>Boolean(globalThis.compromised)),false);
      await page.selectOption('#release','CONTENT-9');assert.match(await page.locator('#scope-note').innerText(),/120 of 272/);
      await page.selectOption('#locale','es');assert.match(await page.locator('#scope-note').innerText(),/12 of 272/);assert.equal(await page.locator('#guide-table tbody tr').count(),12);
      assert.match(await page.locator('#kpis').innerText(),/6 \/ 12/);assert.match(await page.locator('#kpis').innerText(),/0 returned guide rows/);
      await page.locator('#guide-table button').first().click();assert.equal(await page.locator('#guide-detail').isVisible(),true);assert.equal(await page.locator('#detail-observations tbody tr').count(),2);
      await page.getByRole('button',{name:'Close guide detail'}).click();assert.equal(await page.locator('#guide-detail').isVisible(),false);
      await page.selectOption('#priority','monitor');assert.match(await page.locator('#queue-count').innerText(),/6 of 6/);
      await page.fill('#guide-search','no such synthetic guide xyz');assert.match(await page.locator('#guide-count').innerText(),/0 matching guides/);
      await page.click('#reset');assert.equal(await page.locator('#guide-table tbody tr').count(),272);
      await page.selectOption('#sort','clicks');assert.match(await page.locator('#guide-table tbody tr').first().innerText(),/\b100\b/);
      await page.selectOption('#compare-dimension','locale');assert.equal(await page.locator('#compare-table tbody tr').count(),2);
      await page.selectOption('#age-group','release / CONTENT-9');assert.equal(await page.locator('#age-table tbody tr').count(),9);
      await page.selectOption('#age-day','7');assert.match(await page.locator('#age-compare-table').innerText(),/future/);
      await page.selectOption('#history-group','portfolio / ALL');assert.equal(await page.locator('#history-table tbody tr').count(),2);
      assert.equal(await page.locator('#history-bars progress').count(),2);
      for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`${name} horizontal overflow at ${width}px`);}
      // Verify actual print media, not only screen widths. Long tables must take their
      // full height in normal flow, repeat headers and preserve guide labels.
      await page.emulateMedia({media:'print'});
      const printLayout=await page.evaluate(()=>{
        const q=document.querySelector('#queue-table'),g=document.querySelector('#guide-table');
        const regions=[q,g];
        return {regions:regions.map(r=>({full:r.clientHeight>=r.scrollHeight-1,uncapped:getComputedStyle(r).maxHeight==='none',header:getComputedStyle(r.querySelector('thead')).display,sticky:getComputedStyle(r.querySelector('th')).position,guideVisible:[...r.querySelectorAll('td button')].every(b=>getComputedStyle(b).display!=='none'&&b.getBoundingClientRect().height>0)})),
          ordered:[...document.querySelectorAll('main section')].every((s,i,a)=>!i||s.getBoundingClientRect().top>=a[i-1].getBoundingClientRect().bottom-1),
          context:[...document.querySelectorAll('.print-context')].every(x=>x.textContent.length>0&&getComputedStyle(x).display!=='none')};
      });
      assert.ok(printLayout.ordered&&printLayout.context,`${name} print section order or context`);
      for(const r of printLayout.regions)assert.ok(r.full&&r.uncapped&&r.header==='table-header-group'&&r.sticky==='static'&&r.guideVisible,`${name} print table layout ${JSON.stringify(r)}`);
      if(name==='chromium'){const pdf=await page.pdf({preferCSSPageSize:true,printBackground:true});assert.ok(pdf.subarray(0,5).toString()==='%PDF-'&&pdf.length>10000,'Print PDF failed');}
      await page.emulateMedia({media:'screen'});
      assert.deepEqual(errors,[]);assert.ok(requests.every(url=>url===pathToFileURL(file).href),'Unexpected network request');
      console.log(`PASS ${name}: file:// render, CSP, private-data safety, filters, guide drill-down, queue, age and history, 320/390/768/1440 px; print layout; no network requests.`);
    } finally {await browser.close();}
  }
} finally {await rm(dir,{recursive:true,force:true});}
