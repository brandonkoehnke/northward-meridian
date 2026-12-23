import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CANONICAL, SCHEMA, windows} from '../../scripts/gsc-report-core.mjs';
import {PROPERTY} from '../../scripts/gsc-connect.mjs';
import {parseArgs,runId} from '../../scripts/gsc-report.mjs';
import {buildLifecycle,lifecycleFiles,AGE_CHECKPOINTS} from '../../scripts/gsc-lifecycle-core.mjs';

const manifest=JSON.parse(readFileSync(new URL('../../analytics/gsc-release-cohorts.json',import.meta.url),'utf8'));
const routes=id=>manifest.groups.find(g=>g.id===id).routes;
const [a,b,c]=routes('CONTENT-9B'), [d,e]=routes('CONTENT-9G-ES'), [old]=routes('PRE-FOUNDATIONS-1'), [foundation]=routes('FOUNDATIONS-1-W1'), [unknownDate]=routes('FOUNDATIONS-1-W2');
const url=r=>CANONICAL+r;
const dt=(day,hour=12)=>`2026-12-${String(day).padStart(2,'0')}T${String(hour).padStart(2,'0')}:00:00Z`;
const guide=r=>({url:url(r),slug:r.split('/').at(-1),title:`Test ${r}`,locale:r.startsWith('/es/')?'es':'en',clusters:['test'],published:'2026-12-01',revised:'2026-12-21',dateConflict:false,toolType:'calculator'});
const data=(dimensions,rows=[])=>({dimensions,aggregation:dimensions.includes('page')?'byPage':'byProperty',rows,capReached:false});
const metric=(r,clicks,impressions)=>({keys:[url(r)],clicks,impressions,ctr:impressions?clicks/impressions:null,position:impressions?3:null});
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
const by=(r,path)=>r.guides.find(g=>g.url===url(path));
const grp=(r,dimension,key)=>r.groups.find(g=>g.dimension===dimension&&g.key===key);
const day=(r,key,checkpoint)=>r.ageRows.find(g=>g.key===key&&g.checkpoint===checkpoint);
const build=(s,i,h=[])=>buildLifecycle(s,i,h,manifest);

test('full plus targeted: exact consolidated denominators, selected run remains partial, no input mutation',()=>{
  const all=snap('all',dt(22),[a,b,c,d,e,old]);
  const idx=ix(all,[row(a,dt(22,13)),no(b,dt(22,13)),unknown(c,dt(22,13)),no(d,dt(22,13)),mismatch(e,dt(22,13)),row(old,dt(22,13))]);
  const selected=snap('target',dt(22,14),[a,b,c,d,e,old],[],[d,e]), target=ix(selected,[row(d,dt(22,15)),no(e,dt(22,15))]);
  const input=[selected,target,[hist(all,idx)]];const before=JSON.stringify(input);
  const r=build(...input),p=grp(r,'portfolio','ALL');
  assert.deepEqual([p.guides,p.observed,p.selectedFresh,p.latestSelectedFresh,p.latestHistoricalFresh,p.latestCarriedOnly,p.knownPass,p.knownMismatch,p.knownNotConfirmed,p.knownUnknownVerdict,p.unobserved],[6,6,2,2,4,0,3,0,2,1,0]);
  assert.equal(p.knownPassRate,0.5);assert.equal(r.inspectionScope.outsideSelection,4);assert.equal(by(r,a).latest.run,'all');assert.equal(by(r,d).latest.run,'target');assert.equal(JSON.stringify(input),before);
  assert.equal(grp(r,'release','CONTENT-9').observed,5);
});
test('carried copies deduplicate by response instant; orphan carried remains historical not first event',()=>{
  const s0=snap('first',dt(22),[a,b,c]); const original=row(a,dt(22,13));
  const s1=snap('second',dt(25),[a,b,c]); const orphan=row(b,dt(23));
  const r=build(s1,ix(s1,[{...original,observedAt:'2026-12-22T08:00:00-05:00'},orphan],[url(a),url(b)]),[hist(s0,ix(s0,[original]))]);
  assert.equal(by(r,a).observations.length,1);assert.equal(by(r,a).latest.run,'first');assert.equal(by(r,a).freshObservationCount,1);
  assert.equal(by(r,b).latest.source,'carried-only');assert.equal(by(r,b).firstPass,null);assert.equal(by(r,b).firstDiscovery,null);assert.equal(by(r,b).freshObservationCount,0);
  assert.equal(by(r,c).latest,null);assert.equal(by(r,c).stale,null);assert.equal(grp(r,'portfolio','ALL').observed,2);assert.equal(grp(r,'portfolio','ALL').knownPassRate,1);assert.equal(day(r,'CONTENT-9B',3).everFreshPassByDay,1);assert.equal(day(r,'CONTENT-9B',3).observedOnDay,0);
});
test('out-of-order resumed observations use response timestamps and selected evidence cutoff',()=>{
  const earlier=snap('older',dt(22),[a,b,c]), later=snap('newer',dt(23),[a,b,c]);
  const older=ix(earlier,[row(a,dt(25)),row(b,dt(24)),row(c,dt(23,13))]);
  const newest=ix(later,[no(a,dt(23,14)),no(c,dt(23,14))]);
  const r=build(later,newest,[hist(earlier,older)]);
  assert.equal(r.asOf,'2026-12-23T14:00:00.000Z');assert.equal(r.excludedAfterCutoff,2);assert.equal(by(r,a).latest.state,'not-confirmed');assert.equal(by(r,b).latest,null);assert.equal(by(r,c).changes[0].kind,'pass-to-not-confirmed');
  const anchor=snap('anchor',dt(26),[a,b,c]);const r2=build(anchor,null,[hist(later,newest),hist(earlier,older)]);
  assert.equal(by(r2,a).latest.run,'older');assert.equal(by(r2,a).latest.state,'pass-self-canonical');assert.equal(by(r2,a).changes[0].kind,'observed-pass-gain');assert.equal(by(r2,b).latest.run,'older');
});
test('first positive evidence and transitions: mismatch, discovery, crawl, regression, unknown and recovery',()=>{
  const s0=snap('r0',dt(22),[a,b]),s1=snap('r1',dt(23),[a,b]),s2=snap('r2',dt(25),[a,b]),s3=snap('r3',dt(29),[a,b]);
  const r=build(s3,ix(s3,[row(a,dt(29,13)),unknown(b,dt(29,13))]),[
    hist(s2,ix(s2,[no(a,dt(25,13)),row(b,dt(25,13))])),hist(s0,ix(s0,[mismatch(a,dt(22,13)),no(b,dt(22,13),'URL is unknown to Google')])),hist(s1,ix(s1,[row(a,dt(23,13),{lastCrawl:dt(22,11)}),no(b,dt(23,13))]))]);
  const x=by(r,a),y=by(r,b);
  assert.equal(x.firstAnyPass.releaseAgeDays,0);assert.equal(x.firstPass.releaseAgeDays,1);assert.equal(x.firstDiscovery.releaseAgeDays,0);assert.equal(x.firstCrawlEvidence.releaseAgeDays,1);assert.equal(x.earliestReportedCrawl,'2026-12-22T11:00:00.000Z');
  assert.deepEqual(x.changes.map(c=>c.kind),['observed-pass-gain','pass-to-not-confirmed','observed-pass-gain']);assert.equal(x.passLosses,1);
  assert.equal(y.firstDiscovery.releaseAgeDays,1);assert.equal(y.firstPass.releaseAgeDays,3);assert.equal(y.changes.at(-1).kind,'pass-to-unknown-verdict');assert.equal(y.passLosses,0);
  assert.equal(grp(r,'portfolio','ALL').guidesWithObservedPassLoss,1);
});
test('publication-age exact-day latest fresh, cumulative positive evidence, open day and future blanks',()=>{
  const s0=snap('release',dt(22),[a,b,d]),s0b=snap('release2',dt(22,14),[a,b,d]),s3=snap('day3',dt(25),[a,b,d]);
  const r=build(s3,ix(s3,[no(a,dt(25,13)),row(d,dt(25,13))]),[hist(s0,ix(s0,[row(a,dt(22,13)),no(b,dt(22,13))])),hist(s0b,ix(s0b,[no(a,dt(22,15))]))]);
  const zero=day(r,'CONTENT-9',0),one=day(r,'CONTENT-9',1),three=day(r,'CONTENT-9',3),seven=day(r,'CONTENT-9',7);
  assert.deepEqual([zero.dayState,zero.guides,zero.observedOnDay,zero.passOnDay,zero.everFreshPassByDay,zero.passRateOnDay],['elapsed',3,2,0,1,0]);
  assert.deepEqual([one.observedOnDay,one.passRateOnDay,one.everFreshObservedByDay,one.everFreshPassByDay],[0,null,2,1]);
  assert.deepEqual([three.dayState,three.observedOnDay,three.passOnDay,three.everFreshPassByDay,three.coverageOnDay],['open',2,1,2,2/3]);
  assert.deepEqual([seven.dayState,seven.observedOnDay,seven.everFreshPassByDay],['future',null,null]);assert.deepEqual(AGE_CHECKPOINTS,[0,1,3,7,14,19,28,60,90]);
});
test('matched age excludes pre-release evidence, unknown and mixed dates; inventory membership is fixed to anchor',()=>{
  const early=snap('early',dt(21),[a,b,old,foundation,unknownDate]);const current=snap('current',dt(25),[a,old,foundation,unknownDate]);
  const r=build(current,null,[hist(early,ix(early,[row(a,dt(21,13)),row(b,dt(21,13)),row(old,dt(21,13))]))]);
  assert.equal(by(r,a).firstPass.releaseAgeDays,-1);assert.equal(by(r,b),undefined);assert.equal(day(r,'CONTENT-9',3).guides,1);assert.equal(day(r,'CONTENT-9',3).everFreshPassByDay,0);
  assert.ok(r.ageExcluded.some(g=>g.dimension==='release'&&g.key==='FOUNDATIONS-1'));assert.ok(r.ageExcluded.some(g=>g.key==='PRE-FOUNDATIONS-1'));assert.ok(r.ageRows.some(g=>g.key==='FOUNDATIONS-1-W1'));
});
test('metadata changes and exact elapsed stale threshold are flags, no inferred loss',()=>{
  const start=snap('old','2026-11-22T12:00:00Z',[a,b]);const end=snap('now',dt(22),[{...guide(a),revised:'2026-12-22'},b,c]);
  const r=build(end,null,[hist(start,ix(start,[row(a,'2026-11-22T12:00:00Z'),row(b,'2026-11-22T12:01:00Z')]))]);
  assert.equal(by(r,a).observationAgeDays,30);assert.equal(by(r,a).stale,true);assert.equal(by(r,a).metadataChanged,true);assert.equal(by(r,b).stale,false);assert.equal(by(r,b).metadataChanged,false);assert.equal(by(r,c).metadataChanged,null);assert.equal(by(r,a).passLosses,0);
});
test('earliest returned performance is positive window evidence, not dates or summed overlapping totals',()=>{
  const s0=snap('prior',dt(22),[a,b,old],[metric(a,0,3),metric(old,0,0)]),s1=snap('later',dt(29),[a,b,old],[metric(a,2,10),metric(b,1,2)]),s2=snap('now','2027-01-25T12:00:00Z',[a,b,old],[metric(a,4,30)]);
  const r=build(s2,null,[hist(s1,null),hist(s0,null)]),x=by(r,a),y=by(r,b);
  assert.equal(x.firstReturnedImpression.run,'prior');assert.equal(x.firstReturnedImpression.windowRelation,'before-release-date');assert.equal(x.firstReturnedImpression.impressions,3);assert.equal(x.firstReturnedClick.run,'later');assert.equal(x.firstReturnedClick.windowRelation,'straddles-release-date');assert.equal(x.firstReturnedClick.clicks,2);assert.equal(y.firstReturnedClick.run,'later');assert.equal(by(r,old).firstReturnedImpression,null);assert.equal(x.latest,null);
});
test('reject duplicate/future runs and conflicting observations at one timestamp, even if carried',()=>{
  const s0=snap('old',dt(22),[a]),s1=snap('new',dt(23),[a]);
  assert.throws(()=>build(s1,null,[hist(s1,null)]),/Duplicate or future/);assert.throws(()=>build(s0,null,[hist(s1,null)]),/Duplicate or future/);
  assert.throws(()=>build(s1,ix(s1,[no(a,dt(22,13))]),[hist(s0,ix(s0,[row(a,dt(22,13))]))]),/Conflicting saved/);
  assert.throws(()=>build(s1,ix(s1,[row(a,dt(22,13),{coverage:'Different'})],[url(a)]),[hist(s0,ix(s0,[row(a,dt(22,13))]))]),/Conflicting saved/);
});
test('output is formula-safe, excludes private referrers, non-guide canonical URLs and queries',()=>{
  const s=snap('selected',dt(22),[a]);s.periods['28d-current'].queries.rows=[{keys:['private search query'],clicks:0,impressions:1,ctr:0,position:1}];
  const r=build(s,ix(s,[mismatch(a,dt(22,13))].map(o=>({...o,coverage:'=formula|<x>',referrers:{urls:['https://example.invalid/private-path'],omitted:0}}))));
  const files=lifecycleFiles(r);assert.equal(Object.keys(files).length,7);assert.equal(JSON.parse(files['lifecycle.json']).guides[0].latest.canonical,'different');
  for(const content of Object.values(files)){assert.ok(!content.includes('private search query'));assert.ok(!content.includes('example.invalid'));}
  assert.ok(files['guide-lifecycle.csv'].includes("'=formula|<x>"));assert.ok(files['guide-observations.csv'].includes("'=formula|<x>"));assert.ok(files['publication-age.csv'].includes('"future"'));assert.ok(files['lifecycle.md'].includes('mixed observation dates'));
});
test('real manifest portfolio: 272 full plus 12 targeted retains all 272 observed, 120 release denominator',()=>{
  const allRoutes=manifest.groups.filter(g=>g.release!=='FOUNDATIONS-2').flatMap(g=>g.routes),esRoutes=routes('CONTENT-9G-ES');
  const full=snap('full',dt(22),allRoutes),target=snap('target',dt(22,14),allRoutes,[],esRoutes);
  const prior=ix(full,allRoutes.map((r,i)=>i%2?row(r,dt(22,13)):no(r,dt(22,13))));
  const current=ix(target,esRoutes.map(r=>row(r,dt(22,15))));
  const report=build(target,current,[hist(full,prior)]),p=grp(report,'portfolio','ALL'),c9=grp(report,'release','CONTENT-9');
  assert.deepEqual([p.guides,p.observed,p.selectedFresh,p.latestHistoricalFresh,p.unobserved],[272,272,12,260,0]);assert.equal(c9.guides,120);assert.equal(c9.observed,120);assert.equal(c9.selectedFresh,12);assert.equal(day(report,'CONTENT-9',0).observedOnDay,120);
  for(const g of report.groups){assert.equal(g.knownPass+g.knownMismatch+g.knownNotConfirmed+g.knownUnknownVerdict,g.observed);assert.equal(g.latestSelectedFresh+g.latestHistoricalFresh+g.latestCarriedOnly,g.observed);}
});
test('lifecycle CLI permits only offline default or explicit saved run',()=>{
  const id=runId(new Date(dt(22)));assert.deepEqual(parseArgs(['lifecycle','--run',id]),{command:'lifecycle',run:id,limit:200,full:false});
  for(const args of [['--run','../secret'],['--limit','5'],['--cohort','CONTENT-9'],['--full'],['--run',id,'--run',id]]) assert.throws(()=>parseArgs(['lifecycle',...args]));
});
