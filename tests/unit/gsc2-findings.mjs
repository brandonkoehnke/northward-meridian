import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CANONICAL, SCHEMA, windows} from '../../scripts/gsc-report-core.mjs';
import {PROPERTY} from '../../scripts/gsc-connect.mjs';
import {parseArgs} from '../../scripts/gsc-report.mjs';
import {buildFindings,findingsFiles,findingsThresholds,DEFAULT_FINDINGS_THRESHOLDS} from '../../scripts/gsc-findings-core.mjs';

const manifest=JSON.parse(readFileSync(new URL('../../analytics/gsc-release-cohorts.json',import.meta.url),'utf8'));
const routes=id=>manifest.groups.find(g=>g.id===id).routes;
const [a,b,c]=routes('CONTENT-9B'), [d,e]=routes('CONTENT-9G-ES'), [old]=routes('PRE-FOUNDATIONS-1'), [foundation]=routes('FOUNDATIONS-1-W1'), [unknownDate]=routes('FOUNDATIONS-1-W2');
const url=r=>CANONICAL+r;
const dt=(day,hour=12)=>`2026-12-${String(day).padStart(2,'0')}T${String(hour).padStart(2,'0')}:00:00Z`;
const guide=r=>({url:url(r),slug:r.split('/').at(-1),title:`Test ${r}`,locale:r.startsWith('/es/')?'es':'en',clusters:['test'],published:'2026-12-01',revised:'2026-12-21',dateConflict:false,toolType:'calculator'});
const data=(dimensions,rows=[])=>({dimensions,aggregation:dimensions.includes('page')?'byPage':'byProperty',rows,capReached:false});
const metric=(r,clicks,impressions,position=8)=>({keys:[url(r)],clicks,impressions,ctr:impressions?clicks/impressions:null,position:impressions?position:null});
function snap(id,capturedAt,routes=[a,b,c,d,e,old],pageRows=[],selection=null) {
  const ranges=windows(new Date(capturedAt));
  return {id,schema:SCHEMA,property:PROPERTY,type:'web',dataState:'final',timezone:'America/Los_Angeles',capturedAt,inventory:routes.map(r=>typeof r==='string'?guide(r):r),periods:Object.fromEntries(ranges.map(range=>[range.id,{range,total:data([]),pages:data(['page'],range.id==='28d-current'?pageRows:[]),queries:data(['query'])}])),daily:{range:{startDate:ranges.at(-1).startDate,endDate:ranges[0].endDate},...data(['date'])},pageQuery:data(['page','query']),sitemap:{path:CANONICAL+'/sitemap.xml'},...(selection?{inspectionSelection:{selector:'CONTENT-9G-ES',urls:selection.map(url)}}:{})};
}
const row=(r,at,extra={})=>({url:url(r),observedAt:at,status:'pass',verdict:'PASS',coverage:'Submitted and indexed',googleCanonical:url(r),lastCrawl:null,...extra});
const no=(r,at,coverage='Discovered - currently not indexed')=>row(r,at,{status:'not-confirmed-indexed',verdict:'NEUTRAL',coverage,googleCanonical:null});
const mismatch=(r,at)=>row(r,at,{status:'pass-canonical-mismatch',googleCanonical:'https://example.invalid/other?private=1'});
const unknown=(r,at)=>row(r,at,{status:'not-confirmed-indexed',verdict:'VERDICT_UNSPECIFIED',coverage:null,googleCanonical:null});
const ix=(s,rows,carriedUrls=[])=>({schema:SCHEMA,property:PROPERTY,performanceId:s.id,mode:s.inspectionSelection?'targeted':carriedUrls.length?'incremental':'full',carriedUrls,rows,complete:rows.length===s.inventory.length});
const hist=(snapshot,index)=>({snapshot,index});
const build=(s,i,h=[],config={})=>buildFindings(s,i,h,manifest,config);
const find=(r,route,code)=>r.findings.find(f=>f.url===url(route)&&f.code===code);
const guideResult=(r,route)=>r.guides.find(g=>g.url===url(route));
const future=(s,rows=[],prior=[])=>{s.periods['28d-current'].pages.rows=rows;s.periods['28d-previous'].pages.rows=prior;return s;};
const jan='2027-02-01T12:00:00Z';
const queried=(s,current,previous,pairs)=>{s.periods['28d-current'].queries.rows=current;s.periods['28d-previous'].queries.rows=previous;s.pageQuery.rows=pairs;return s;};
const qr=(keys,clicks,impressions,position=8)=>({keys,clicks,impressions,ctr:impressions?clicks/impressions:null,position:impressions?position:null});

test('thresholds are finite, bounded, consistent and independently configurable',()=>{
  assert.deepEqual(findingsThresholds(),DEFAULT_FINDINGS_THRESHOLDS);
  assert.equal(findingsThresholds({minImpressions:200}).minImpressions,200);
  for(const x of [null,[],{unexpected:1},{lowCtr:0},{lowCtr:NaN},{technicalFreshDays:31},{crawledDelayDays:29},{watchImpressions:101},{rankingMinPosition:21},{ctrMaxPosition:101},{minImpressions:2.5}]) assert.throws(()=>findingsThresholds(x),/threshold/i);
});
test('release-day negative observations monitor, missing and unknown are refresh not indexing defects',()=>{
  const s=snap('day0',dt(22),[a,b,c,d,e,old]);
  const r=build(s,ix(s,[no(a,dt(22,13)),no(b,dt(22,13),'Crawled - currently not indexed'),no(c,dt(22,13),'URL is unknown to Google'),unknown(d,dt(22,13)),row(old,dt(22,13))]));
  for(const x of [a,b,c]) assert.equal(find(r,x,'indexing-monitor').priority,'monitor');
  assert.equal(find(r,d,'unknown-verdict').priority,'refresh');assert.equal(find(r,e,'no-observation').priority,'refresh');assert.ok(!r.findings.some(f=>['critical','high','investigate'].includes(f.priority)));assert.equal(r.counts.affectedGuides,5);
});
test('explicit robots, noindex, fetch and canonical states produce separate technical findings',()=>{
  const s=snap('tech',dt(22),[a,b,c,d,e,old]);
  const r=build(s,ix(s,[no(a,dt(22,13),'Blocked by robots.txt'),row(b,dt(22,13),{indexingState:'BLOCKED_BY_HTTP_HEADER'}),row(c,dt(22,13),{fetchState:'SERVER_ERROR'}),mismatch(d,dt(22,13)),row(e,dt(22,13),{robots:'DISALLOWED',fetchState:'BLOCKED_ROBOTS_TXT',indexingState:'BLOCKED_BY_META_TAG'}),row(old,dt(22,13),{robots:'ROBOTS_TXT_STATE_UNSPECIFIED',indexingState:'BLOCKED_BY_ROBOTS_TXT',fetchState:'FUTURE_ENUM'})]));
  assert.equal(find(r,b,'noindex-reported').priority,'critical');assert.equal(find(r,c,'fetch-failure').priority,'high');assert.equal(find(r,d,'canonical-different').priority,'high');assert.equal(find(r,e,'robots-blocked').priority,'critical');assert.equal(find(r,e,'noindex-reported').priority,'critical');assert.equal(r.findings.filter(f=>f.url===url(e)&&f.code==='robots-blocked').length,1);assert.ok(!r.findings.some(f=>f.url===url(old)));assert.equal(find(r,a,'indexing-monitor').priority,'monitor');
});
test('old, changed and orphan carried evidence is refresh, not a current high or critical defect',()=>{
  const past=snap('past','2026-11-20T12:00:00Z',[a,b,c]),now=snap('now',dt(22),[a,{...guide(b),revised:'2026-12-22'},c]);
  const prior=ix(past,[row(a,'2026-11-20T13:00:00Z',{robots:'DISALLOWED'}),row(b,'2026-11-20T13:00:00Z',{indexingState:'BLOCKED_BY_META_TAG'})]);
  const current=ix(now,[row(c,dt(21),{fetchState:'SERVER_ERROR'})],[url(c)]);
  const r=build(now,current,[hist(past,prior)]);
  for(const [x,code] of [[a,'robots-blocked'],[b,'noindex-reported'],[c,'fetch-failure']]) {assert.equal(find(r,x,code).priority,'refresh');assert.equal(find(r,x,'refresh-observation').priority,'refresh');}
  assert.ok(!r.findings.some(f=>['critical','high'].includes(f.priority)));
});
test('persistent status needs repeated distinct observations spanning threshold; gaps and changes not continuous proof',()=>{
  const early=snap('early',dt(22),[a,b,c,d]),middle=snap('middle','2027-01-04T12:00:00Z',[a,b,c,d]),late=snap('late','2027-01-20T12:00:00Z',[a,b,c,d]);
  const past=ix(early,[no(a,dt(22,13),'Crawled - currently not indexed'),no(b,dt(22,13)),no(c,dt(22,13),'Crawled - currently not indexed')]);
  const mid=ix(middle,[row(c,'2027-01-04T13:00:00Z')]);
  const latest=ix(late,[no(a,'2027-01-20T13:00:00Z','Crawled - currently not indexed'),no(b,'2027-01-20T13:00:00Z'),no(c,'2027-01-20T13:00:00Z','Crawled - currently not indexed'),no(d,'2027-01-20T13:00:00Z')]);
  const r=build(late,latest,[hist(early,past),hist(middle,mid)]);
  assert.equal(find(r,a,'persistent-crawled').priority,'investigate');assert.equal(find(r,b,'persistent-discovered').evidence.spanDays,29);assert.equal(find(r,c,'unresolved-pass-loss').priority,'high');assert.equal(find(r,d,'indexing-monitor').priority,'monitor');assert.ok(!find(r,d,'persistent-discovered'));
});
test('exact elapsed threshold and known pre-release exclusion',()=>{
  const early=snap('before',dt(21),[a,b]);const late=snap('late','2027-01-05T12:00:00Z',[a,b]);
  const r=build(late,ix(late,[no(a,'2027-01-05T13:00:00Z','Crawled - currently not indexed'),no(b,'2027-01-05T13:00:00Z','Crawled - currently not indexed')]),[hist(early,ix(early,[no(a,dt(21,13),'Crawled - currently not indexed'),no(b,dt(22,13),'Crawled - currently not indexed')]))]);
  assert.equal(find(r,a,'indexing-monitor').priority,'monitor');assert.equal(find(r,b,'persistent-crawled').evidence.spanDays,14);
});
test('unresolved PASS loss and recovered/unknown histories stay separate',()=>{
  const s0=snap('r0',dt(22),[a,b,c]),s1=snap('r1',dt(23),[a,b,c]),s2=snap('r2',dt(25),[a,b,c]);
  const r=build(s2,ix(s2,[no(a,dt(25,13)),row(b,dt(25,13)),unknown(c,dt(25,13))]),[hist(s0,ix(s0,[row(a,dt(22,13)),row(b,dt(22,13)),row(c,dt(22,13))])),hist(s1,ix(s1,[no(a,dt(23,13)),no(b,dt(23,13)),no(c,dt(23,13))]))]);
  assert.equal(find(r,a,'unresolved-pass-loss').evidence.fromAt,'2026-12-22T13:00:00.000Z');assert.equal(find(r,b,'unresolved-pass-loss'),undefined);assert.equal(find(r,c,'unresolved-pass-loss'),undefined);assert.equal(guideResult(r,b).observedPassLosses,1);assert.equal(guideResult(r,c).observedPassLosses,1);
});
test('performance: known before/straddling release excluded, missing null, mature returned rows optimize',()=>{
  const before=future(snap('before',dt(22),[a]),[metric(a,0,200)]);assert.ok(!find(build(before,ix(before,[row(a,dt(22,13))])),a,'low-ctr'));
  const straddle=future(snap('straddle','2027-01-01T12:00:00Z',[a]),[metric(a,0,200)]);assert.ok(!find(build(straddle,ix(straddle,[row(a,'2027-01-01T13:00:00Z')])),a,'low-ctr'));
  const s=future(snap('mature',jan,[a,b,c,d,e]),[metric(a,0,150),metric(b,4,150,10),metric(c,0,60),metric(d,0,500)]);
  const r=build(s,ix(s,[row(a,jan),row(b,jan),row(c,jan),no(d,jan),row(e,jan)]));
  assert.equal(find(r,a,'low-ctr').priority,'optimization');assert.equal(find(r,b,'ranking-opportunity').priority,'optimization');assert.equal(find(r,c,'low-ctr').priority,'watch');assert.equal(find(r,d,'low-ctr').priority,'watch');assert.equal(guideResult(r,e).performance.current,null);assert.ok(!find(r,a,'ranking-opportunity'));
});
test('unknown publication dates require older positive returned evidence, not editorial age or missing rows',()=>{
  const s=future(snap('legacy',jan,[old,unknownDate]),[metric(old,0,150),metric(unknownDate,0,150)],[metric(old,1,30)]);
  const r=build(s,ix(s,[row(old,jan),row(unknownDate,jan)]));
  assert.equal(find(r,old,'low-ctr').priority,'optimization');assert.equal(guideResult(r,old).performance.age.kind,'positive-search-evidence-by-date');assert.equal(guideResult(r,unknownDate).performance.age.days,0);assert.equal(find(r,unknownDate,'low-ctr').priority,'watch');
});
test('query growth compares actual rows; newly returned and potential overlap are separate, raw query never exported',()=>{
  const secret='=PRIVATE query text';const missing='unseen secret';
  const s=queried(future(snap('queries',jan,[a,b]),[metric(a,0,200),metric(b,1,100)]),[qr([secret],1,40),qr([missing],0,30)],[qr([secret],0,10)],[qr([url(a),secret],0,20),qr([url(b),secret],1,10)]);
  s.periods['28d-current'].queries.capReached=true;
  const r=build(s,ix(s,[row(a,jan),row(b,jan)]));const files=findingsFiles(r);
  assert.equal(r.counts.queryGrowth,1);assert.equal(r.counts.newlyReturnedQueries,1);assert.equal(r.counts.overlapQueries,1);assert.equal(r.counts.propertyFindings,2);assert.equal(find(r,a,'possible-query-overlap').priority,'investigate');assert.equal(find(r,b,'possible-query-overlap').evidence.queries,1);
  assert.ok(r.findings.find(f=>f.code==='returned-query-growth').evidence.queryRowsCapped);
  for(const text of Object.values(files)) {assert.ok(!text.includes(secret));assert.ok(!text.includes(missing));}
});
test('targeted run consolidates historical evidence, scoped summary reconciles and input remains unchanged',()=>{
  const s0=snap('full',dt(22),[a,b,d,e,old]);const i0=ix(s0,[row(a,dt(22,13)),no(b,dt(22,13)),no(d,dt(22,13)),row(e,dt(22,13)),row(old,dt(22,13))]);
  const s=snap('target',dt(23),[a,b,d,e,old],[],[d,e]),i=ix(s,[no(d,dt(23,13)),row(e,dt(23,13))]);const input=[s,i,[hist(s0,i0)]];const before=JSON.stringify(input);const r=build(...input);
  assert.equal(JSON.stringify(input),before);assert.equal(r.guideCount,5);assert.equal(r.inspectionScope.outsideSelection,3);assert.equal(r.groups.find(g=>g.dimension==='portfolio').observed,5);assert.equal(r.groups.find(g=>g.key==='CONTENT-9').affectedGuides,2);assert.equal(r.counts.affectedGuides,2);assert.equal(find(r,b,'indexing-monitor').evidence.run,'full');
});
test('safe outputs, stable ordering, exact guide inventory, local-only CLI',()=>{
  const s=snap('safe',dt(22),[a,b]);const r=build(s,ix(s,[mismatch(a,dt(22,13)),row(b,dt(22,13),{fetchState:'NOT_FOUND',coverage:'=PRIVATE coverage'})]));const files=findingsFiles(r);
  assert.deepEqual(Object.keys(files).sort(),['findings-groups.csv','findings.csv','findings.json','findings.md']);assert.ok(r.findings.every(f=>f.url.startsWith(CANONICAL)));assert.ok(!Object.values(files).some(v=>v.includes('example.invalid')||v.includes('PRIVATE coverage')));assert.equal(JSON.parse(files['findings.json']).counts.findings,2);
  assert.equal(parseArgs(['findings']).command,'findings');assert.equal(parseArgs(['findings','--run','20261222T154121553Z-fec0db8f']).run,'20261222T154121553Z-fec0db8f');for(const args of [['findings','--full'],['findings','--limit','1'],['findings','--cohort','CONTENT-9'],['findings','--run','../outside']]) assert.throws(()=>parseArgs(args));
});
test('unassigned cohort and date conflict are maintenance, sitemap problems explicit and separate',()=>{
  const route='/guides/future-unassigned-tool';const s=snap('maintenance',dt(22),[{...guide(route),published:'2026-12-23',revised:'2026-12-21',dateConflict:true},a]);
  s.sitemap.errors='2';s.sitemap.isPending=true;
  const r=build(s,ix(s,[row(route,dt(22,13)),row(a,dt(22,13))]));
  assert.equal(find(r,route,'unassigned-cohort').priority,'maintenance');assert.equal(find(r,route,'editorial-date-conflict').priority,'maintenance');assert.equal(r.counts.affectedGuides,1);assert.equal(r.counts.propertyFindings,2);assert.equal(r.findings.find(f=>f.code==='sitemap-errors-reported').priority,'high');assert.equal(r.findings.find(f=>f.code==='sitemap-pending').priority,'monitor');
  assert.ok(findingsFiles(r)['findings.md'].includes('2 reported sitemap errors'));
  for(const value of [null,'0','-1','1.5','1e3',true,'999999999999999999999999']) {s.sitemap.errors=value;assert.ok(!build(s,null).findings.some(f=>f.code==='sitemap-errors-reported'));}
  s.sitemap.errors=3;assert.equal(build(s,null).findings.find(f=>f.code==='sitemap-errors-reported').evidence.errors,3);
});
test('overlap cannot be promoted using known pre-release counterpart; no fabricated query-growth zeros',()=>{
  const q='shared';const s=queried(snap('before',dt(22),[a,old]),[qr([q],0,20)],[],[qr([url(a),q],0,10),qr([url(old),q],0,10)]);
  const r=build(s,ix(s,[row(a,dt(22,13)),row(old,dt(22,13))]));
  assert.equal(r.counts.overlapQueries,0);assert.equal(r.counts.queryGrowth,0);assert.equal(r.counts.newlyReturnedQueries,1);assert.ok(!r.findings.some(f=>f.code==='possible-query-overlap'));
});
