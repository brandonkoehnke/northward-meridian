import { test, expect } from '@playwright/test';
import { mkdir, mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guides } from '../../lib/guides.ts';
import { capturePopulated } from '../support/populated.mjs';

async function openTool(page, slug) {
  const guide = guides.find(g => g.slug === slug && g.published && g.tool);
  expect(guide, slug).toBeTruthy();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(guide.href);
  const tool = page.locator(`[id="${guide.tool.anchor}"]`);
  await expect(tool).toBeVisible();
  return { tool, errors };
}
const amount = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
const select = (t,label,v) => t.getByRole('combobox',{name:label,exact:true}).selectOption(v);
const fill = (t,label,v) => t.getByRole('spinbutton',{name:label,exact:true}).fill(String(v));
const heading = (t,name) => expect(t.getByRole('heading',{name,exact:true})).toBeVisible();
async function metric(t,label,value) {
  const card = t.locator(`[data-metric=${JSON.stringify(label)}]`);
  await expect(card).toHaveCount(1);
  await expect(card.locator('p').last()).toHaveText(String(value));
}
async function mobileCheck(page,tool) {
  const original=page.viewportSize();
  try {
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(() => document.fonts.ready);
    const layout=await page.evaluate(() => ({client:document.documentElement.clientWidth,actual:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)}));
    expect(layout.actual,'populated page overflow').toBeLessThanOrEqual(layout.client+1);
    expect(await tool.evaluate(el=>el.scrollWidth>el.clientWidth+1),'populated tool overflow').toBe(false);
  } finally { if(original) await page.setViewportSize(original); }
}
function monitor(context) {
  const unexpected=[];
  context.on('request',r=>{
    const u=new URL(r.url());
    if(['blob:','data:'].includes(u.protocol)) return;
    const local=u.origin==='http://127.0.0.1:3100';
    const readOnly=r.method()==='GET' && r.postData()===null;
    const staticAsset=u.pathname.startsWith('/_next/static/') && !u.search;
    const prefetch=/^\/(?:about|tools|guides(?:\/[a-z0-9-]+)?)?$/.test(u.pathname) && [...u.searchParams.keys()].length===1 && /^[A-Za-z0-9_-]{1,64}$/.test(u.searchParams.get('_rsc')??'') && r.headers()['rsc']==='1';
    if(!(local && readOnly && (staticAsset||prefetch))) unexpected.push(`${r.method()} ${r.url()}`);
  });
  return unexpected;
}
const media = name => ({name,mimeType:'application/octet-stream',buffer:Buffer.from('synthetic media name only')});
const sidecar = (name,title) => ({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify({title,photoTakenTime:{timestamp:'1546300800'}}))});

// Synthetic bytes are sufficient because this audit intentionally never reads media contents.
test('functional google-takeout-json-files-not-matching-photos', async ({page,context})=>{
  const slug='google-takeout-json-files-not-matching-photos';
  const {tool:t,errors}=await openTool(page,slug);
  const requests=monitor(context);
  const choose=t.getByLabel('Add files',{exact:true}),run=t.getByRole('button',{name:'Run match audit',exact:true});
  await expect(run).toBeDisabled();
  await choose.setInputFiles([
    ...['a.jpg','b(2).jpg','long.jpg','conflict.jpg','orphan.jpg','multi.jpg','cross.jpg'].map(media),
    sidecar('a.jpg.json','a.jpg'),sidecar('b.jpg.supplemental-metadata(2).json','b.jpg'),sidecar('long.suppl.json','long.jpg'),
    sidecar('conflict.jpg.json','other.jpg'),sidecar('missing.jpg.json','missing.jpg'),
    sidecar('multi.jpg.json','multi.jpg'),sidecar('multi.jpg.supplemental-metadata.json','multi.jpg'),
    {name:'album.json',mimeType:'application/json',buffer:Buffer.from('{"title":"Holiday album"}')},
    {name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')},
    {name:'large.json',mimeType:'application/json',buffer:Buffer.alloc(256*1024+1,32)},
  ]);
  await expect(t.getByText(/17 selected files across 1 selection/)).toBeVisible();
  await choose.setInputFiles(sidecar('cross.jpg.json','cross.jpg'));
  await expect(t.getByText(/18 selected files across 2 selection/)).toBeVisible();
  await run.click();
  await heading(t,'Audit results');
  for(const [label,n] of [['Media files',7],['Filename and title candidates',2],['Title-only candidates',1],['Cross-folder or selection candidates',1],['Ambiguous sidecars',2],['Filename/title conflicts',1],['Unmatched sidecars',1],['Skipped or unrecognized JSON',3],['Media without a unique candidate',3],['Other files ignored',0]]) await metric(t,label,n);
  await t.getByLabel('Show results').selectOption('cross');
  await expect(t.getByText('Selection 2: cross.jpg.json',{exact:true})).toBeVisible();
  await expect(t.getByText('Selection 1: cross.jpg',{exact:true})).toBeVisible();
  await t.getByLabel('Show results').selectOption('conflict');
  await expect(t.getByText('Selection 1: conflict.jpg.json',{exact:true})).toBeVisible();
  await t.getByLabel('Show results').selectOption('skipped');
  await expect(t.getByText('JSON exceeds the 256 KiB per-file limit',{exact:true})).toBeVisible();
  await t.getByLabel('Show results').selectOption('all');
  // Capture a short filtered list plus the complete result summary for readability.
  await t.getByLabel('Show results').selectOption('cross');
  await mobileCheck(page,t);
  await capturePopulated(page,t,slug);
  const pending=page.waitForEvent('download');
  await t.getByRole('button',{name:'Download JSON audit',exact:true}).click();
  const report=JSON.parse(await readFile(await (await pending).path(),'utf8'));
  expect(report.counts).toEqual({filename:2,title:1,cross:1,ambiguous:2,conflict:1,unmatched:1,skipped:3});
  expect(report.rows.find(r=>r.sidecar.path==='cross.jpg.json').candidates[0].batch).toBe(1);
  await t.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(run).toBeDisabled();
  await expect(t.getByRole('heading',{name:'Audit results'})).toHaveCount(0);
  // Real folder upload proves that directory context is preserved.
  const root=await mkdtemp(join(tmpdir(),'nm-sidecar-'));
  try {
    await mkdir(join(root,'a')); await mkdir(join(root,'b'));
    await writeFile(join(root,'a','photo.jpg'),'name only');
    await writeFile(join(root,'b','photo.jpg'),'different name-only fixture');
    await writeFile(join(root,'a','photo.jpg.json'),sidecar('photo.jpg.json','photo.jpg').buffer);
    await t.getByLabel('Add extracted folder',{exact:true}).setInputFiles(root);
    await expect(t.getByText(/3 selected files across 1 selection/)).toBeVisible();
    await run.click(); await heading(t,'Audit results');
    await metric(t,'Filename and title candidates',1);
    await metric(t,'Media without a unique candidate',1);
    await t.getByRole('button',{name:'Reset',exact:true}).click();
    await expect(run).toBeDisabled();
  } finally { await rm(root,{recursive:true,force:true}); }
  expect(errors).toEqual([]); expect(requests).toEqual([]);
});

test('functional leave-job-before-rsus-vest',async({page})=>{
  const slug='leave-job-before-rsus-vest';
  const {tool:t,errors}=await openTool(page,slug);
  const calculate=t.getByRole('button',{name:'Calculate comparison',exact:true});
  const units='Additional RSUs that would vest by waiting',price='Assumed value per share ($)',days='Days until the later departure',annual='Annual cash compensation difference ($)',early='Other one-time gross compensation if leaving now ($)',late='Other one-time gross compensation if waiting ($)';
  await expect(t.getByRole('heading',{name:'Gross compensation comparison'})).toHaveCount(0);
  await calculate.click(); await heading(t,'Gross compensation comparison');
  await metric(t,'Additional vest value',amount(10000));
  await metric(t,'Cash compensation forgone while waiting',amount(4931.51));
  await metric(t,'Net advantage of waiting',amount(5068.49));
  await metric(t,'Break-even annual cash compensation difference',amount(40555.56));
  await metric(t,'Break-even share price',amount(24.66));
  await expect(t.getByText('Wait advantage: $3,068.49',{exact:true})).toBeVisible();
  await expect(t.getByText('Wait advantage: $7,068.49',{exact:true})).toBeVisible();
  await fill(t,early,6000); await metric(t,'Net advantage of waiting',amount(-931.51));
  await fill(t,late,6000); await metric(t,'Net advantage of waiting',amount(5068.49));
  await fill(t,early,0); await fill(t,late,0);
  await fill(t,days,365); await fill(t,annual,10000); await metric(t,'Net advantage of waiting',amount(0));
  await fill(t,annual,-10000); await metric(t,'Net advantage of waiting',amount(20000));
  await fill(t,units,0); await metric(t,'Break-even share price','Not applicable');
  await fill(t,days,0); await expect(t.getByRole('alert')).toContainText('1–730 whole waiting days');
  await fill(t,days,''); await expect(t.getByRole('alert')).toBeVisible();
  await fill(t,days,90); await fill(t,annual,20000); await fill(t,units,200); await fill(t,price,50);
  await metric(t,'Net advantage of waiting',amount(5068.49));
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await t.getByRole('button',{name:'Reset',exact:true}).click();
  await expect(t.getByRole('spinbutton',{name:units,exact:true})).toHaveValue('200');
  await expect(t.getByRole('heading',{name:'Gross compensation comparison'})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('functional usb-c-dock-only-one-monitor',async({page})=>{
  const slug='usb-c-dock-only-one-monitor';
  const {tool:t,errors}=await openTool(page,slug);
  const os='Operating system',symptom='What happens with both external monitors?',architecture='Technology used by this output pair',individual='Do both monitors and cables work individually?',host='Verified native external-display limit in this setup',pair='Does the dock manual support this exact output pair?',software='Required DisplayLink software and permissions ready?',resolution='Do both work at a lower supported display mode?';
  await heading(t,'Test each monitor alone first');
  await select(t,symptom,'neither'); await heading(t,'Resolve the first display connection first');
  await expect(t.getByRole('link',{name:'Single-monitor connection checker'})).toHaveAttribute('href','/guides/usb-c-monitor-not-working');
  await select(t,symptom,'missing'); await select(t,individual,'yes'); await heading(t,"Identify the dock's actual display architecture");
  await select(t,architecture,'splitter'); await heading(t,'A simple splitter cannot create two independent desktops');
  await select(t,os,'mac'); await select(t,architecture,'mst'); await heading(t,'Check the macOS MST limitation');
  await select(t,architecture,'thunderbolt'); await select(t,host,'one'); await heading(t,'The confirmed native display limit is one');
  await select(t,host,'two'); await select(t,pair,'no'); await heading(t,'Use a supported pair of dock outputs');
  await select(t,pair,'yes'); await select(t,architecture,'displaylink'); await select(t,software,'no'); await heading(t,'Verify the required USB graphics software');
  await select(t,software,'yes'); await select(t,symptom,'mirrored'); await heading(t,"Check the operating system's extend setting");
  await select(t,os,'windows'); await select(t,architecture,'mst'); await select(t,symptom,'missing');
  await select(t,resolution,'no'); await heading(t,'Escalate with the isolated test results');
  await select(t,resolution,'yes'); await heading(t,'Bandwidth or display-mode limits are plausible');
  const summary=await t.locator('#dock-summary').inputValue();
  expect(summary).toContain('Native DisplayPort MST'); expect(summary).toContain('Bandwidth or display-mode limits are plausible');
  await mobileCheck(page,t); await capturePopulated(page,t,slug);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__nmCopiedText=text;}}}));
  await t.getByRole('button',{name:'Copy next steps',exact:true}).click();
  await expect(t.getByText('Copied to clipboard.',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>window.__nmCopiedText)).toBe(summary);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Clipboard unavailable');}}}));
  await t.getByRole('button',{name:'Copy next steps',exact:true}).click();
  await expect(t.getByText('Copy failed. Select and copy the summary manually.',{exact:true})).toBeVisible();
  await t.getByRole('button',{name:'Reset',exact:true}).click();
  await heading(t,'Test each monitor alone first');
  expect(errors).toEqual([]);
});
