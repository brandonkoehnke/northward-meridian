import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {guides} from '../../lib/guides.ts';
import {GscError} from '../../scripts/gsc-auth.mjs';
import {PROPERTY} from '../../scripts/gsc-connect.mjs';
import {CANONICAL,SCHEMA,inventoryFrom,windows,inspectGuide,analyze,inspectionScope,reportFiles} from '../../scripts/gsc-report-core.mjs';
import {selectCohort,buildIntelligence,intelligenceFiles} from '../../scripts/gsc-intelligence-core.mjs';
import {parseArgs,inspectRemaining,planInspection} from '../../scripts/gsc-report.mjs';

const manifest=JSON.parse(readFileSync(new URL('../../analytics/gsc-release-cohorts.json',import.meta.url),'utf8'));
const inventory=inventoryFrom(guides,href=>readFileSync(new URL('../../app'+href+'/page.tsx',import.meta.url),'utf8'));
const now=new Date('2026-12-23T15:00:00Z');
const observedAt=now.toISOString();
const data=dimensions=>({dimensions,aggregation:dimensions.includes('page')?'byPage':'byProperty',rows:[],capReached:false});
function snapshot(id='new',capturedAt=observedAt,selector=null) {
  const ranges=windows(new Date(capturedAt));
  const periods=Object.fromEntries(ranges.map(range=>[range.id,{range,total:data([]),pages:data(['page']),queries:data(['query'])}]));
  return {id,schema:SCHEMA,property:PROPERTY,type:'web',dataState:'final',timezone:'America/Los_Angeles',capturedAt,inventory,periods,daily:{range:{startDate:ranges.at(-1).startDate,endDate:ranges[0].endDate},...data(['date'])},pageQuery:data(['page','query']),sitemap:{path:CANONICAL+'/sitemap.xml'},...(selector?{inspectionSelection:selectCohort(inventory,manifest,selector)}:{})};
}
const row=(url,extra={})=>({url,observedAt,verdict:'PASS',status:'pass',googleCanonical:url,...extra});
const options={inspect:async(_token,g)=>row(g.url),pause:async()=>{},retryPause:async()=>{}};
const response=indexStatusResult=>new Response(JSON.stringify({inspectionResult:{indexStatusResult}}),{status:200});

test('cohort CLI is exact, new weekly only, bounded and mutually exclusive with full mode',()=>{
  assert.deepEqual(parseArgs(['weekly','--cohort','CONTENT-9','--limit','120']),{command:'weekly',run:null,limit:120,full:false,cohort:'CONTENT-9'});
  for(const args of [['weekly','--cohort','CONTENT-9','--full'],['weekly','--cohort','../x'],['weekly','--cohort','CONTENT-9*'],['weekly','--cohort','content-9'],['weekly','--cohort','CONTENT-9','--cohort','CONTENT-9B'],['inspect','--cohort','CONTENT-9'],['report','--cohort','CONTENT-9'],['intelligence','--cohort','CONTENT-9'],['fetch','--cohort','CONTENT-9'],['weekly','--cohort','CONTENT-9','--limit','201']]) assert.throws(()=>parseArgs(args));
});
test('manifest selector reconciles real release and subcohort inventory without selecting older revisions',()=>{
  const all=selectCohort(inventory,manifest,'CONTENT-9'),es=selectCohort(inventory,manifest,'CONTENT-9G-ES');
  assert.equal(all.urls.length,120);assert.equal(es.urls.length,12);assert.equal(all.urls.filter(u=>u.includes('/es/guides/')).length,12);
  assert.ok(es.urls.every(u=>all.urls.includes(u)&&u.includes('/es/guides/')));
  assert.ok(!all.urls.includes(CANONICAL+'/guides/mortgage-escrow-shortage-payment-increase'));
  assert.equal(selectCohort(inventory,manifest,'FOUNDATIONS-1').urls.length,11);
  assert.throws(()=>selectCohort(inventory,manifest,'CONTENT-9G'),/no unique published targets/);
  assert.throws(()=>selectCohort(inventory,manifest,'UNASSIGNED'));
  assert.throws(()=>selectCohort([],manifest,'CONTENT-9'));
});
test('targeted plan never carries observations or starts a new full scan',()=>{
  const s=snapshot('new',observedAt,'CONTENT-9');const priorSnapshot=snapshot('old','2026-12-22T15:00:00Z');
  const old={schema:SCHEMA,property:PROPERTY,performanceId:priorSnapshot.id,mode:'full',carriedUrls:[],complete:true,rows:inventory.map(g=>row(g.url,{observedAt:priorSnapshot.capturedAt}))};
  const plan=planInspection(s,[{snapshot:priorSnapshot,index:old}]);
  assert.equal(plan.mode,'targeted');assert.deepEqual(plan.rows,[]);assert.deepEqual(plan.carriedUrls,[]);assert.equal(plan.baselineId,'old');
  assert.throws(()=>planInspection(s,[],true),/Cannot expand/);
  assert.equal(inspectionScope(s,plan).selected,120);assert.equal(inspectionScope(s,plan).outsideSelection,inventory.length-120);
});
test('120-target collection resumes frozen selection, never overwrites prior baseline or expands to other URLs',async()=>{
  const s=snapshot('new',observedAt,'CONTENT-9'),calls=[],saved=[];
  const opts={...options,inspect:async(_t,g)=>{calls.push(g.url);return row(g.url);},persist:async value=>saved.push(structuredClone(value))};
  const partial=await inspectRemaining(s,null,2,'synthetic',opts);
  assert.equal(partial.rows.length,2);assert.equal(partial.complete,false);assert.equal(inspectionScope(s,partial).pending,118);
  // Simulate a process restart from saved files, without re-evaluating the manifest.
  const restored=JSON.parse(JSON.stringify(s)),resume=JSON.parse(JSON.stringify(saved.at(-1)));
  const complete=await inspectRemaining(restored,resume,200,'synthetic',opts);
  assert.equal(complete.rows.length,120);assert.equal(complete.complete,false);assert.equal(inspectionScope(restored,complete).selectedComplete,true);
  assert.deepEqual(new Set(calls),new Set(s.inspectionSelection.urls));assert.equal(calls.length,120);
  await inspectRemaining(restored,complete,200,'synthetic',opts);assert.equal(calls.length,120);
  assert.equal(analyze(restored,complete).index.uninspected,inventory.length-120);
  assert.deepEqual(partial.rows.length,2);
});
test('quota and malformed responses stop targeted collection while preserving saved observations',async()=>{
  const s=snapshot('new',observedAt,'CONTENT-9G-ES'),saved=[];
  let calls=0;
  const partial=await inspectRemaining(s,null,2,'synthetic',{...options,persist:async value=>saved.push(structuredClone(value))});
  await assert.rejects(inspectRemaining(s,partial,10,'synthetic',{...options,inspect:async()=>{calls++;throw new GscError('URL Inspection: HTTP 429. Quota or rate limit; retry later.');},retryPause:async()=>assert.fail('quota retry'),persist:async value=>saved.push(structuredClone(value))}),/429/);
  assert.equal(calls,1);assert.equal(saved.at(-1).rows.length,2);
  await assert.rejects(inspectRemaining(s,partial,10,'synthetic',{...options,inspect:async(_t,g)=>row(g.url,{crawledAs:17}),persist:async value=>saved.push(structuredClone(value))}),/Invalid saved inspection evidence/);
  assert.equal(saved.at(-1).rows.length,2);
});
test('saved target scope rejects duplicate, empty, outside-inventory, altered-mode and carried selections',()=>{
  const s=snapshot('new',observedAt,'CONTENT-9G-ES'),plan=planInspection(s),outside=inventory.find(g=>!s.inspectionSelection.urls.includes(g.url)).url;
  for(const urls of [[],[outside,'https://example.com/'],[s.inspectionSelection.urls[0],s.inspectionSelection.urls[0]]]) assert.throws(()=>analyze({...s,inspectionSelection:{selector:'CONTENT-9G-ES',urls}}),/Invalid saved inspection selection/);
  assert.throws(()=>analyze(s,{...plan,rows:[row(outside)]}),/saved selection/);
  assert.throws(()=>analyze(s,{...plan,mode:'full'}),/saved selection/);
  const url=s.inspectionSelection.urls[0];assert.throws(()=>analyze(s,{...plan,rows:[row(url)],carriedUrls:[url]}),/mode or completeness/);
  assert.throws(()=>analyze(s,{...plan,complete:true}),/mode or completeness/);
  const {inspectionSelection:unused,...unselected}=s;void unused;
  assert.throws(()=>analyze(unselected,plan),/saved selection/);
});
test('targeted completion cannot satisfy a future full-scan requirement',()=>{
  const targeted=snapshot('targeted',observedAt,'CONTENT-9G-ES');
  const i={...planInspection(targeted),rows:targeted.inspectionSelection.urls.map(u=>row(u))};
  assert.equal(inspectionScope(targeted,i).selectedComplete,true);
  const next=snapshot('future','2026-12-24T15:00:00Z');
  assert.equal(planInspection(next,[{snapshot:targeted,index:i}],false,new Date(next.capturedAt)).mode,'full');
  const full=snapshot('old','2026-12-22T15:00:00Z');const fullIndex={schema:SCHEMA,property:PROPERTY,performanceId:full.id,mode:'full',complete:true,carriedUrls:[],rows:inventory.map(g=>row(g.url,{observedAt:full.capturedAt}))};
  const incremental=planInspection(next,[{snapshot:targeted,index:i},{snapshot:full,index:fullIndex}],false,new Date(next.capturedAt));
  assert.equal(incremental.mode,'incremental');assert.equal(incremental.rows.find(r=>r.url===i.rows[0].url).observedAt,observedAt);
});
test('inspection accepts optional Google fields, redacts query and fragments, deduplicates and omits unsafe links',async()=>{
  const g=inventory[0];const received=[];
  const idx={verdict:'PASS',googleCanonical:g.url,sitemap:[CANONICAL+'/sitemap.xml',CANONICAL+'/sitemap.xml?private=secret'],referringUrls:['https://example.org/a?token=synthetic-secret#fragment','https://example.org/a?other=x','https://name:secret@example.org/b','javascript:alert(1)',42,'not a URL'],crawledAs:'MOBILE'};
  const result=await inspectGuide('synthetic',g,(url,req)=>{received.push(JSON.parse(req.body));assert.equal(url,'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect');return response(idx);},now);
  assert.deepEqual(received,[{inspectionUrl:g.url,siteUrl:PROPERTY,languageCode:'en-US'}]);
  assert.deepEqual(result.sitemaps,{urls:[CANONICAL+'/sitemap.xml'],omitted:1});
  assert.deepEqual(result.referrers,{urls:['https://example.org/a'],omitted:5});assert.equal(result.crawledAs,'MOBILE');assert.equal(result.canonicalSitemapReported,true);assert.ok(!JSON.stringify(result).includes('secret'));
  const variant=await inspectGuide('synthetic',g,()=>response({...idx,sitemap:[CANONICAL+'/sitemap.xml?variant=1']}),now);assert.equal(variant.canonicalSitemapReported,false);
});
test('missing fields remain unknown; explicit empty arrays and unknown future crawler enum remain distinct',async()=>{
  const g=inventory[0],unknown=await inspectGuide('synthetic',g,()=>response({verdict:'NEUTRAL'}),now);
  assert.equal(unknown.sitemaps,null);assert.equal(unknown.referrers,null);assert.equal(unknown.crawledAs,null);assert.equal(unknown.canonicalSitemapReported,null);
  const empty=await inspectGuide('synthetic',g,()=>response({verdict:'NEUTRAL',sitemap:[],referringUrls:[],crawledAs:'FUTURE_CRAWLER'}),now);
  assert.deepEqual(empty.referrers,{urls:[],omitted:0});assert.equal(empty.canonicalSitemapReported,false);assert.equal(empty.crawledAs,'FUTURE_CRAWLER');
  await assert.rejects(inspectGuide('synthetic',g,()=>response({verdict:'PASS',sitemap:'invalid'}),now),/invalid link evidence/);
  await assert.rejects(inspectGuide('synthetic',g,()=>response({verdict:'PASS',crawledAs:['MOBILE']}),now),/Invalid saved inspection evidence/);
});
test('old snapshots and targeted reports distinguish outside selection, missing evidence, stored redacted links and coverage reasons',()=>{
  const s=snapshot('new',observedAt,'CONTENT-9G-ES'),[a,b]=s.inspectionSelection.urls;
  const plan=planInspection(s),i={...plan,rows:[row(a,{sitemaps:{urls:[CANONICAL+'/sitemap.xml'],omitted:0},canonicalSitemapReported:true,referrers:{urls:['https://example.org/private'],omitted:0},crawledAs:'MOBILE'}),row(b,{verdict:'NEUTRAL',status:'not-confirmed-indexed',googleCanonical:null,coverage:'Discovered - currently not indexed',crawledAs:'DESKTOP'})]};
  const old=snapshot('old','2026-12-22T15:00:00Z');const oldIndex={schema:SCHEMA,property:PROPERTY,performanceId:old.id,complete:false,rows:[row(a,{observedAt:old.capturedAt})]};
  const report=buildIntelligence(s,i,[{snapshot:old,index:oldIndex}],manifest),group=report.current.groups.find(g=>g.key==='CONTENT-9G-ES');
  assert.equal(group.selected,12);assert.equal(group.fresh,2);assert.equal(group.freshCanonicalSitemapReported,1);assert.equal(group.freshSitemapEvidenceAvailable,1);assert.equal(group.freshReferrerEvidenceAvailable,1);assert.equal(group.freshMobileCrawler,1);assert.equal(group.freshDesktopCrawler,1);
  assert.equal(report.current.inspectionScope.pending,10);assert.equal(report.current.inspectionScope.outsideSelection,inventory.length-12);
  const files=intelligenceFiles(report);assert.ok(files['intelligence.md'].includes('2/12 selected observations'));assert.ok(files['intelligence.md'].includes('Discovered - currently not indexed'));assert.ok(!Object.values(files).some(text=>text.includes('example.org/private')));
  assert.ok(reportFiles(s,analyze(s,i),i)['weekly.md'].includes('2/12 selected observations'));
  assert.equal(report.history[0].groups.find(g=>g.key==='CONTENT-9G-ES').freshSitemapEvidenceAvailable,0);
  for(const extra of [{referrers:{urls:['https://example.org/a?token=secret'],omitted:0}},{sitemaps:{urls:[],omitted:-1}},{canonicalSitemapReported:true},{crawledAs:{}}]) assert.throws(()=>analyze(s,{...plan,rows:[row(a,extra)]}),/Invalid saved inspection evidence/);
});
