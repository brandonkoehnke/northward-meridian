import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {guides,getRelatedGuides,getUspsStatusGuides} from '../../lib/guides.ts';
import {safePageContext,safeReferrer,createAnalyticsTransport,OPT_OUT_KEY,STATIC_ROUTES} from '../../lib/analytics-transport.ts';
import {guideEventParams,sendGuideAction,trackEvent,trackToolAction,PRODUCTION_ORIGIN as origin,TOOL_ACTION_CHANNEL} from '../../lib/analytics.ts';
import {homepageToolSlugs,taskFilters,tasksForSlug} from '../../lib/tool-discovery.ts';
import {curatedRelated} from '../../lib/guide-workflows.ts';
import {exifDemoFile} from '../../lib/utilities/exif-demo.ts';
import {inspectImage,analyzeMetadata} from '../../lib/utilities/images.ts';
import {createReport,serializeReport} from '../../lib/utilities/reports.ts';
import {REVIEW_INTERVALS,validDate,validateLedger,maintenanceReport} from '../../scripts/maintenance-core.mjs';
import {directoryInventory} from '../../scripts/production-check-core.mjs';
import {CONSENT_KEY,readAnalyticsPreference,saveAnalyticsPreference,DENIED_CONSENT,ANALYTICS_ONLY_CONSENT} from "../../lib/analytics-consent.ts";
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const contract=json('../fixtures/growth2/contract.json');
const ledger=json('../../maintenance/guide-reviews.json');
const published=guides.filter(g=>g.published),bySlug=new Map(published.map(g=>[g.slug,g]));
const routes=published.map(({href,title,category,locale})=>({href,title,category,locale}));
const sample=bySlug.get('photo-date-checker');
let passed=0;
async function check(name,fn){await fn();passed++;console.log('PASS',name);}
const copy=structuredClone;
const expectInvalid=(l,r=published,date='2026-12-09')=>assert.ok(validateLedger(l,r,date).length);
const ctx=(path,ref='')=>safePageContext(origin+path,ref,routes);
function fake(path='/guides',ref='https://example.test/private?x=SECRET#PRIVATE') {
  let failStorage=false, failWrite=false;
  const values=new Map([[CONSENT_KEY,'accepted']]);
  const storage={getItem:k=>{if(failStorage)throw Error('storage');return values.get(k)??null;},setItem:(k,v)=>{if(failWrite)throw Error('write');values.set(k,v);},removeItem:k=>{if(failWrite)throw Error('write');values.delete(k);}};
  const tags=[],handlers={};
  const browser={location:new URL(origin+path),localStorage:storage};
  const doc={referrer:ref,getElementById:id=>tags.find(t=>t.id===id),createElement:type=>({type,addEventListener:(n,f)=>handlers[n]=f}),head:{appendChild:t=>tags.push(t)}};
  return {browser,doc,tags,handlers,go:path=>{browser.location=new URL(path,origin);},opt:()=>{values.set(OPT_OUT_KEY,'1');},fail:()=>{failStorage=true;},failWrite:()=>{failWrite=true;},values,storage,queue:()=>browser.dataLayer?.map(a=>Array.from(a))??[]};
}
const init=(f,id='G-TESTONLY',approved=true)=>createAnalyticsTransport(f.browser,f.doc,id,routes,approved);
await check('known public route metadata, exact query allowlist and stripped fragments',()=>{
  assert.deepEqual(ctx('/guides?category=Technology#PRIVATE','https://example.test/private?q=SECRET#GPS'),{page_location:origin+'/guides',page_title:'Decision guides',page_referrer:'https://example.test'});
  assert.deepEqual(ctx(sample.href+'#SECRET'),{page_location:origin+sample.href,page_title:sample.title,page_referrer:''});
  for(const r of [...STATIC_ROUTES,...routes])assert.equal(ctx(r.href).page_title,r.title);
  for(const p of ['/unknown-SECRET','/guides?category=SECRET','/guides?category=Technology&category=Technology','/guides?category=Technology&x=1','/guides?utm_source=SECRET','/tools?category=Technology',sample.href+'?filename=SECRET','/guides?CATEGORY=Technology','/guides?category=Autom%C3%B3viles','/guides?category=%ZZ'])assert.equal(ctx(p),null,p);
  for(const p of ['http://www.northwardmeridian.com/guides','https://northwardmeridian.com/guides','https://user:pw@www.northwardmeridian.com/guides','not a URL','https://www.northwardmeridian.com.evil.test/guides'])assert.equal(safePageContext(p,'',routes),null,p);
});
await check('referrer sanitization rejects nonpublic local paths, credentials and malformed URLs',()=>{
  assert.equal(safeReferrer(origin+sample.href+'?GPS=12#PRIVATE',routes),origin+sample.href);
  for(const s of [origin+'/PRIVATE','javascript:SECRET','file:///PRIVATE','data:text/plain,SECRET','https://user:pw@example.test/path','invalid',''])assert.equal(safeReferrer(s,routes),'',s);
  assert.equal(safeReferrer('http://example.test:8000/PRIVATE?a=1',routes),'http://example.test:8000');
});
await check('one owned tag, sanitized setup ordering, explicit pageviews and route deduplication',()=>{
  const f=fake('/guides?category=Technology#PRIVATE'),c=init(f);assert.equal(c.sync(),true);assert.equal(c.sync(),true);
  assert.equal(f.tags.length,1);assert.equal(f.tags[0].referrerPolicy,'no-referrer');assert.equal(f.tags[0].src,'https://www.googletagmanager.com/gtag/js?id=G-TESTONLY');
  const q=f.queue();assert.deepEqual(q.map(x=>x[0]),['consent','consent','js','set','config','event']);assert.deepEqual(q[0],['consent','default',DENIED_CONSENT]);assert.deepEqual(q[1],['consent','update',ANALYTICS_ONLY_CONSENT]);assert.equal(q[4][2].send_page_view,false);assert.equal(q[4][2].allow_google_signals,false);assert.equal(q[4][2].allow_ad_personalization_signals,false);
  assert.deepEqual(q[5],['event','page_view',ctx('/guides','https://example.test')]);
  f.go('/guides?category=Technology#SECOND');c.sync();assert.equal(f.queue().length,6);
  f.go(sample.href+'#PRIVATE');assert.equal(c.sync(),true);assert.deepEqual(f.queue().at(-1),['event','page_view',ctx(sample.href,origin+'/guides')]);
  f.go('/guides');c.sync();assert.equal(f.queue().filter(x=>x[1]==='page_view').length,3);assert.equal(f.tags.length,1);
  assert.doesNotMatch(JSON.stringify(f.queue()),/SECRET|PRIVATE|SECOND|category=/);
});
await check('unknown navigation permanently blocks this document; no unsafe replay',()=>{
  const f=fake();const c=init(f);c.sync();const q=f.queue();f.go('/guides?file=PRIVATE');assert.equal(c.sync(),false);assert.equal(f.browser['ga-disable-G-TESTONLY'],true);f.go('/tools');assert.equal(c.sync(),false);assert.deepEqual(f.queue(),q);
  const bad=fake('/missing-PRIVATE');assert.equal(init(bad).sync(),false);assert.equal(bad.tags.length,0);
});
await check('opt-out, no approval, wrong origin, bad ID and storage failure prevent initialization',()=>{
  for(const prep of [f=>f.opt(),f=>f.fail(),f=>f.go('http://localhost:3100/guides'),f=>f.go('https://preview.vercel.app/guides')]){const f=fake();prep(f);assert.equal(init(f).sync(),false);assert.equal(f.tags.length,0);assert.equal(f.queue().length,0);}
  for(const [id,approved] of [['G-TESTONLY',false],['',true],['evil?x=SECRET',true]]){const f=fake();assert.equal(init(f,id,approved).sync(),false);assert.equal(f.tags.length,0);}
  const f=fake(),c=init(f);c.sync();f.opt();assert.equal(c.sync(),false);assert.equal(f.browser['ga-disable-G-TESTONLY'],true);
});
await check('affirmative versioned preference, legacy opt-out and invalid states fail closed',()=>{
  for(const value of [undefined,'declined','garbage','1']){const f=fake();if(value===undefined)f.values.delete(CONSENT_KEY);else f.values.set(CONSENT_KEY,value);const c=init(f);assert.equal(c.sync(),false);assert.equal(f.tags.length,0);assert.deepEqual(f.queue(),[]);assert.equal(saveAnalyticsPreference(f.storage,'accepted'),true);assert.equal(c.sync(),true);assert.equal(f.tags.length,1);}
  const f=fake();f.opt();assert.equal(readAnalyticsPreference(f.storage),'declined');assert.equal(init(f).sync(),false);assert.equal(saveAnalyticsPreference(f.storage,'accepted'),true);assert.equal(f.values.has(OPT_OUT_KEY),false);assert.equal(readAnalyticsPreference(f.storage),'accepted');
});
await check('withdrawal disables active document and failed preference writes fail closed',()=>{
  const f=fake(),c=init(f);assert.equal(c.sync(),true);const q=f.queue();assert.equal(saveAnalyticsPreference(f.storage,'declined'),true);assert.equal(c.sync(),false);assert.equal(f.browser['ga-disable-G-TESTONLY'],true);assert.equal(saveAnalyticsPreference(f.storage,'accepted'),true);assert.equal(c.sync(),false);assert.deepEqual(f.queue(),q);
  const bad=fake(),d=init(bad);assert.equal(d.sync(),true);bad.failWrite();assert.equal(saveAnalyticsPreference(bad.storage,'declined'),false);assert.equal(readAnalyticsPreference(bad.storage),'unavailable');assert.equal(d.sync(),false);assert.equal(bad.browser['ga-disable-G-TESTONLY'],true);
  const empty=fake();empty.values.clear();empty.failWrite();assert.equal(saveAnalyticsPreference(empty.storage,'accepted'),false);assert.equal(init(empty).sync(),false);assert.equal(empty.tags.length,0);
});
await check('unknown existing tag/queue rejected; provider load failure or disappearance isolated',()=>{
  for(const prep of [f=>{f.browser.gtag=()=>{};},f=>{f.browser.dataLayer=[['event','PRIVATE']];},f=>{f.tags.push({id:'nm-ga-tag'});}]){const f=fake();prep(f);const before=f.tags.length;assert.equal(init(f).sync(),false);assert.equal(f.tags.length,before);}
  for(const prep of [f=>f.handlers.error(),f=>{delete f.browser.gtag;},f=>{f.browser.gtag=()=>{throw Error('blocked')};f.go('/tools');}]){const f=fake(),c=init(f);c.sync();prep(f);assert.equal(c.sync(),false);assert.equal(f.browser['ga-disable-G-TESTONLY'],true);}
});
await check('exact seven event names, fixed payload fields, no untrusted legacy details',()=>{
  const next=bySlug.get('verify-sha256-checksum'), expected={guide_slug:sample.slug,guide_language:'en',tool_type:sample.tool.type};
  for(const action of ['tool_start','tool_result','tool_export','tool_reset'])assert.deepEqual(guideEventParams(action,sample),expected);
  for(const action of ['guided_entry_selected','guided_entry_destination_clicked'])assert.deepEqual(guideEventParams(action,sample),{guide_slug:sample.slug,guide_language:'en'});
  assert.deepEqual(guideEventParams('related_tool_click',sample,next),{guide_slug:sample.slug,guide_language:'en',related_guide_slug:next.slug,related_guide_language:'en'});
  assert.equal(guideEventParams('related_tool_click',sample,sample),null);assert.equal(guideEventParams('PRIVATE',sample),null);assert.equal(guideEventParams('tool_start',{...sample,tool:undefined}),null);
  const events=[];globalThis.window={dispatchEvent:e=>events.push([e.type,e.detail])};try{trackEvent('legacy_private',{result:123,filename:'SECRET'});trackEvent('guided_entry_selected',{value:'SECRET'});trackToolAction('tool_export',sample.tool.anchor);trackToolAction('PRIVATE',sample.tool.anchor);assert.deepEqual(events,[[TOOL_ACTION_CHANNEL,'guided_entry_selected'],[TOOL_ACTION_CHANNEL,{action:'tool_export',anchor:sample.tool.anchor}]]);}finally{delete globalThis.window;}
});
await check('custom events require live production gate and current path; local QA injection retained',()=>{
  const calls=[];const w={location:new URL(origin+sample.href),gtag:(...args)=>calls.push(args)};globalThis.window=w;
  try{assert.equal(sendGuideAction('tool_start',sample),false);w.__nmAnalyticsGate=()=>false;assert.equal(sendGuideAction('tool_start',sample),false);w.__nmAnalyticsGate=()=>true;assert.equal(sendGuideAction('tool_start',sample),false);w.__nmAnalyticsPageContext=ctx(sample.href);assert.equal(sendGuideAction('tool_start',sample),true);assert.deepEqual(calls.at(-1)[2],{...guideEventParams('tool_start',sample),...ctx(sample.href)});w.location=new URL(origin+'/tools');assert.equal(sendGuideAction('tool_result',sample),false);w.location=new URL('http://localhost:3100'+sample.href);assert.equal(sendGuideAction('tool_result',sample),true);assert.deepEqual(calls.map(a=>a[1]),['tool_start','tool_result']);w.gtag=()=>{throw Error('test');};assert.equal(sendGuideAction('tool_export',sample),false);}finally{delete globalThis.window;}
});
await check('approved pilot and discovery identities resolve to unchanged registered anchors',()=>{
  for(const item of [...contract.homepage,...contract.pilot,...contract.distributionPilot]){const g=bySlug.get(item.slug);assert.ok(g?.tool,item.slug);assert.equal(g.href,item.href);assert.equal(g.locale,item.locale);assert.equal(g.tool.anchor,item.anchor);assert.equal(g.tool.type,item.toolType);}
  const capability=json('../../analytics/tool-capabilities.json');
  const allTools=published.filter(g=>g.tool);
  assert.equal(capability.schemaVersion,1);assert.equal(capability.tools.length,allTools.length);
  assert.equal(new Set(capability.tools.map(t=>t.slug)).size,allTools.length);
  for(const t of capability.tools){const g=bySlug.get(t.slug);assert.ok(g?.tool);assert.equal(t.href,g.href);assert.equal(t.locale,g.locale);assert.equal(t.toolType,g.tool.type);assert.ok(['source-candidate','no-source-marker-identified'].includes(t.resultEvidence));assert.ok(typeof t.runtimeVerification==='string'&&t.runtimeVerification.length>0);}
  for(const p of contract.pilot){const row=capability.tools.find(t=>t.slug===p.slug);assert.equal(row.pilot,true);assert.equal(row.resultEvidence,'source-candidate');}
  assert.deepEqual(homepageToolSlugs,contract.homepage.map(x=>x.slug));
  assert.deepEqual(taskFilters,contract.taskFilters.map(({id,label,slugs})=>({id,label,slugs})));
  for(const t of taskFilters){assert.equal(new Set(t.slugs).size,t.slugs.length);for(const slug of t.slugs){assert.equal(bySlug.get(slug)?.locale,'en');assert.ok(bySlug.get(slug)?.tool);assert.ok(tasksForSlug(slug).includes(t.id));}}
  // DEV-2 freezes all 70 historical members and their lens order separately.
  // Current membership must still exactly match the approved evolving contract.
  assert.ok(new Set(taskFilters.flatMap(t=>t.slugs)).size>=70);assert.deepEqual(tasksForSlug('unregistered'),[]);
});
await check('curated related order, locale and limits; no duplicate or self links',()=>{
  assert.deepEqual(curatedRelated,contract.curatedRelated);
  for(const [slug,expected] of Object.entries(contract.curatedRelated)){assert.deepEqual(getRelatedGuides(slug,6).map(g=>g.slug),expected);assert.deepEqual(getRelatedGuides(slug,2).map(g=>g.slug),expected.slice(0,2));assert.equal(new Set(expected).size,expected.length);for(const s of expected){assert.notEqual(s,slug);assert.equal(bySlug.get(s).locale,bySlug.get(slug).locale);}}
  assert.deepEqual(getRelatedGuides('missing'),[]);assert.deepEqual(getRelatedGuides(sample.slug,0),[]);
  for(const g of published.filter(g=>g.slug.startsWith('usps-')))assert.ok(getUspsStatusGuides(g.slug).every(x=>x.locale===g.locale&&x.slug!==g.slug));
});
await check('independent EXIF JPEG oracle, exact bytes and default privacy redaction in both languages',async()=>{
  const o=json('../fixtures/growth2/demo-oracle.json'),f=exifDemoFile(),bytes=new Uint8Array(await f.arrayBuffer());assert.equal(bytes.length,o.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),o.sha256);
  const info=inspectImage(bytes);assert.equal(info.width,o.width);assert.equal(info.height,o.height);assert.equal(info.gpsFound,true);
  const values=info.fields.map(x=>x.value).join('\n');for(const value of [o.make,o.artist,o.serial,o.capture,String(o.latitude),String(o.longitude)])assert.ok(values.includes(value),value);
  const a=await analyzeMetadata(f);assert.equal(a.complete,true);assert.equal(a.summary.gpsObserved,true);
  for(const locale of ['en','es']){const safe=createReport(a,locale,false,new Date('2026-12-09T00:00:00Z'));assert.equal(safe.locale,locale);assert.equal(safe.sensitiveDetailsIncluded,false);assert.equal(safe.details,undefined);assert.ok(safe.diagnostics.every(d=>!d.evidence));for(const format of ['json','csv','txt']){const serialized=serializeReport(safe,format);for(const v of [o.make,o.artist,o.serial,o.capture,'12.5','-34.5',f.name])assert.ok(!serialized.includes(v),v);}assert.ok(JSON.stringify(createReport(a,locale,true)).includes(o.serial));}
});
await check('maintenance exact dynamic registry membership and report accounting',()=>{
  const today=new Date().toISOString().slice(0,10);assert.deepEqual(REVIEW_INTERVALS,contract.maintenanceIntervalsDays);assert.deepEqual(validateLedger(ledger,published,today),[]);const report=maintenanceReport(ledger,published,today);assert.equal(report.total,published.length);assert.equal(Object.values(report.byStatus).reduce((a,b)=>a+b,0),report.total);assert.equal(Object.values(report.byTier).reduce((a,b)=>a+b,0),report.total);
  for(const mutate of [l=>l.guides.pop(),l=>l.guides.push(l.guides[0]),l=>l.guides[0].href='/wrong',l=>l.guides[0].tier='fake',l=>l.guides[0].locale='xx',l=>l.intervalsDays.high=1]){const l=copy(ledger);mutate(l);expectInvalid(l,published,today);}
});
const tinyGuide={slug:'example',published:true,href:'/guides/example',locale:'en'};
const tiny={schemaVersion:1,intervalsDays:{...REVIEW_INTERVALS},guides:[{slug:'example',href:'/guides/example',locale:'en',tier:'critical',riskReason:'test',reviews:[]}]};
const claim=(finding='confirmed',topic='fees')=>({topic,finding,note:'Synthetic unit review',sourceUrls:['https://example.test/authority'],...(finding==='corrected'?{correctionRef:'test-ref'}:{})});
const review=(reviewedOn,scope='full',claims=[claim()])=>({reviewedOn,scope,reviewer:'Test reviewer',claims});
const state=(reviews,asOf)=>maintenanceReport({...tiny,guides:[{...tiny.guides[0],reviews}]},[tinyGuide],asOf).rows[0];
await check('maintenance strict UTC calendar and due boundaries including leap day',()=>{
  assert.equal(validDate('2028-02-29'),true);for(const d of ['2026-02-29','2026-02-30','2026-2-01','0000-01-01','2026-12-09T00:00:00Z'])assert.equal(validDate(d),false);
  const r=[review('2028-01-01')];assert.equal(state(r,'2028-02-15').status,'current');assert.equal(state(r,'2028-02-16').status,'due soon');assert.equal(state(r,'2028-03-01').nextDue,'2028-03-01');assert.equal(state(r,'2028-03-01').status,'overdue');assert.equal(state(r,'2028-03-02').daysUntilDue,-1);
});
await check('partial reviews never reset full-review clock; follow-ups resolve explicitly',()=>{
  const empty=state([],'2026-01-02');assert.equal(empty.status,'unreviewed');assert.equal(empty.nextDue,null);assert.equal(empty.completedReviewDate,null);assert.equal(state([review('2026-01-01','partial')],'2026-01-02').status,'unreviewed');
  const first=review('2026-01-01'),open=review('2026-01-10','partial',[claim('needs-follow-up')]);
  assert.equal(state([first,open],'2026-01-11').status,'follow-up due');assert.equal(state([first,open,review('2026-01-12','partial',[claim('confirmed','other')])],'2026-01-13').status,'follow-up due');
  const resolved=state([first,open,review('2026-01-12','partial',[claim('corrected')])],'2026-01-13');assert.equal(resolved.completedReviewDate,'2026-01-01');assert.equal(resolved.followUps.length,0);
  assert.equal(state([first,open,review('2026-01-20')],'2026-01-21').completedReviewDate,'2026-01-20');
  assert.equal(state([review('2026-01-01','full',[claim('needs-follow-up')])],'2026-01-02').completedReviewDate,null);
});
await check('maintenance invalid histories, sources and correction references fail closed',()=>{
  for(const mutate of [r=>r.reviewedOn='2027-01-01',r=>r.scope='wrong',r=>r.reviewer='',r=>r.claims=[],r=>r.claims[0].sourceUrls=[],r=>r.claims[0].sourceUrls=['javascript:secret'],r=>r.claims[0].sourceUrls=['https://u:p@example.test'],r=>r.claims[0].finding='corrected',r=>r.claims.push(r.claims[0])]){const l=copy(tiny),r=review('2026-12-01');mutate(r);l.guides[0].reviews=[r];expectInvalid(l,[tinyGuide]);}
  const l=copy(tiny);l.guides[0].reviews=[review('2026-12-02'),review('2026-12-01')];expectInvalid(l,[tinyGuide]);assert.throws(()=>maintenanceReport(l,[tinyGuide],'2026-12-09'));expectInvalid(tiny,[tinyGuide],'2026-99-99');
});
const anchor=(marker,href)=>`<a data-nm-directory-entry="${marker}" href="${href}">Open</a>`;
function markup(path){const rows=path==='/guides'?['guides-en']:path==='/tools'?['tools-en']:['guides-es','tools-es'];const en=published.filter(g=>g.locale==='en'),es=published.filter(g=>g.locale==='es');const labels=path==='/guides'?`${en.length} decision guides. Showing ${en.length} of ${en.length} guides`:path==='/tools'?`Showing ${en.filter(g=>g.tool).length} of ${en.filter(g=>g.tool).length} tools`:`${es.length} guías de decisión ${es.filter(g=>g.tool).length} herramientas`;return labels+rows.flatMap(marker=>{const [kind,locale]=marker.split('-');return published.filter(g=>g.locale===locale&&(kind==='guides'||g.tool)).map(g=>anchor(marker,g.href+(kind==='tools'?'#'+g.tool.anchor:'')));}).join('');}
await check('all four exact directory memberships, entity/absolute/React text handling',()=>{
  for(const p of ['/guides','/tools','/es']){const h=markup(p);assert.deepEqual(directoryInventory(h,p,published).errors,[]);assert.deepEqual(directoryInventory(h.replace(/href="\//g,`href="${origin}/`),p,published).errors,[]);}
  const n=published.filter(g=>g.locale==='en'&&g.tool).length;const h=markup('/tools').replace(`Showing ${n} of ${n}`,`Showing <!-- -->${n}<!-- --> of <!-- -->${n}`).replace('/guides/3d-printing','&#47;guides/3d-printing');assert.deepEqual(directoryInventory(h,'/tools',published).errors,[]);
});
await check('directory verification rejects count-only, duplicates, hidden and fake serialized anchors, wrong anchors/locales',()=>{
  const h=markup('/tools'),g=published.find(g=>g.locale==='en'&&g.tool),first=anchor('tools-en',g.href+'#'+g.tool.anchor),n=published.filter(g=>g.locale==='en'&&g.tool).length;
  for(const v of [h.replace(/<a[^>]*>Open<\/a>/g,''),h+first,h.replace(first,''),h.replace(first,first.replace('#nm-','#WRONG-')),h.replace(first,first.replace('href="/','href="https://evil.test/')),h.replace(first,first.replace('href="/guides/','href="/es/guides/')),h.replace(first,first.replace('#','?x=1#')),h.replace(first,first.replace('<a ','<a hidden ')),h.replace(first,`<script>"${first}"</script>`),h.replace(first,`<!--${first}-->`),h.replace(first,`<template>${first}</template>`),h.replace(first,`<div title='${first}'></div>`),h.replace(`Showing ${n} of ${n}`,`Showing ${n-1} of ${n}`),h.replace(first,first.replace('tools-en','guides-en'))])assert.ok(directoryInventory(v,'/tools',published).errors.length,v.slice(0,120));
});
console.log(`GROWTH-2: ${passed} unit/contract groups passed. Mock transport and static contracts do not certify live GA or browser behavior.`);
