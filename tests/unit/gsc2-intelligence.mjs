import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CANONICAL, SCHEMA, windows } from '../../scripts/gsc-report-core.mjs';
import { PROPERTY } from '../../scripts/gsc-connect.mjs';
import { parseArgs, runId } from '../../scripts/gsc-report.mjs';
import { cohortMap, indexEvidence, buildIntelligence, intelligenceFiles } from '../../scripts/gsc-intelligence-core.mjs';
import { guides } from '../../lib/guides.ts';

const manifest=JSON.parse(readFileSync(new URL('../../analytics/gsc-release-cohorts.json',import.meta.url),'utf8'));
const byDimension=(report,dimension,key)=>report.current.groups.find(g=>g.dimension===dimension&&g.key===key);
const now='2026-12-22T16:00:00Z';
const base=CANONICAL+'/guides/';
const known=manifest.groups.find(g=>g.id==='CONTENT-9B').routes[0];
const known2=manifest.groups.find(g=>g.id==='CONTENT-9B').routes[1];
const known3=manifest.groups.find(g=>g.id==='CONTENT-9B').routes[2];
const spanish=manifest.groups.find(g=>g.id==='CONTENT-9G-ES').routes[0];
const legacy=manifest.groups[0].routes[0];
const g=(route,clusters=['one'])=>({url:CANONICAL+route,slug:route.split('/').at(-1),title:'Synthetic '+route,locale:route.startsWith('/es/')?'es':'en',clusters,published:'2026-12-01',revised:'2026-12-21',dateConflict:false,toolType:'calculator'});
const metric=(url,clicks,impressions,position)=>({keys:[url],clicks,impressions,ctr:clicks/impressions,position});
const data=(dimensions,rows=[])=>({dimensions,aggregation:dimensions.includes('page')?'byPage':'byProperty',rows,capReached:false});
function snapshot(id='current',capturedAt=now,inventory=[g(known),g(known2,['one','two']),g(known3),g(spanish),g(legacy),g('/guides/future-test')],pageRows=[]) {
  const ranges=windows(new Date(capturedAt));
  const periods=Object.fromEntries(ranges.map(range=>[range.id,{range,total:data([]),pages:data(['page'],range.id==='28d-current'?pageRows:[]),queries:data(['query'])}]));
  return {id,schema:SCHEMA,property:PROPERTY,type:'web',dataState:'final',timezone:'America/Los_Angeles',capturedAt,inventory,periods,daily:{range:{startDate:ranges.at(-1).startDate,endDate:ranges[0].endDate},...data(['date'])},pageQuery:data(['page','query']),sitemap:{path:CANONICAL+'/sitemap.xml'}};
}
const row=(route,extra={})=>({url:CANONICAL+route,observedAt:now,verdict:'PASS',status:'pass',googleCanonical:CANONICAL+route,lastCrawl:'2026-12-22T15:00:00Z',...extra});
const index=(s,rows,carriedUrls=[])=>({schema:SCHEMA,property:PROPERTY,performanceId:s.id,mode:carriedUrls.length?'incremental':'full',carriedUrls,rows,complete:rows.length===s.inventory.length});

test('release manifest: frozen baseline totals, explicit unique assignments and provenance',()=>{
  const frozenIds=['PRE-FOUNDATIONS-1','FOUNDATIONS-1-W1','FOUNDATIONS-1-W2','FOUNDATIONS-1-W3','CONTENT-9B','CONTENT-9C','CONTENT-9D','CONTENT-9E','CONTENT-9F','CONTENT-9G-EN','CONTENT-9G-ES'];
  const map=cohortMap(manifest), frozen=cohortMap({...manifest,groups:frozenIds.map(id=>manifest.groups.find(g=>g.id===id))});
  assert.equal(frozen.size,272);
  assert.deepEqual(frozenIds.map(id=>manifest.groups.find(g=>g.id===id).routes.length),[141,4,4,3,20,20,20,20,20,8,12]);
  assert.equal([...frozen.values()].filter(g=>g.release==='CONTENT-9').length,120);
  assert.equal([...frozen.values()].filter(g=>g.release==='FOUNDATIONS-1').length,11);
  assert.equal([...frozen.keys()].filter(u=>u.includes('/es/guides/')).length,22);
  assert.equal(map.get(base+'ipv6-prefix-subnet-planner').id,'CONTENT-9B');
  assert.equal(map.get(base+'mortgage-escrow-shortage-payment-increase').id,'PRE-FOUNDATIONS-1');
  assert.equal(map.get(base+'savings-goal-calculator').id,'FOUNDATIONS-1-W1');
  assert.equal(map.get(base+'apy-apr-effective-rate-converter').releaseDate,null);
  assert.ok([...map.values()].filter(g=>g.release==='CONTENT-9').every(g=>g.releaseDate==='2026-12-22'));
  const paths=new Set(guides.filter(g=>g.published).map(g=>CANONICAL+g.href));
  // All baseline members map independently of current inventory order; new members are allowed.
  const baselinePresent=[...frozen.keys()].filter(u=>paths.has(u));
  assert.ok(baselinePresent.every(u=>map.has(u)));
  assert.equal(new Set(guides.filter(g=>g.published).map(g=>g.href)).size,paths.size);
});
test('FOUNDATIONS-2 exact current inventory and frozen historical membership',()=>{
  const map=cohortMap(manifest);
  const current=guides.filter(g=>g.published).map(g=>CANONICAL+g.href);
  assert.equal(current.length,322);assert.equal(map.size,322);
  assert.deepEqual(new Set(current),new Set(map.keys()));
  const added=manifest.groups.filter(g=>g.release==='FOUNDATIONS-2');
  assert.deepEqual(added.map(g=>g.routes.length),[14,10,10,6,10]);
  assert.equal([...map.values()].filter(g=>g.release==='FOUNDATIONS-2').length,50);
});
test('manifest rejects duplicate identity, malformed route, date and reserved group',()=>{
  for(const mutate of [m=>m.groups[1].routes.push(m.groups[0].routes[0]),m=>m.groups[1].id=m.groups[0].id,m=>m.groups[0].routes[0]='https://example.com/x',m=>m.groups[0].releaseDate='2026-02-30',m=>m.groups[0].id='UNASSIGNED']) {
    const copy=structuredClone(manifest);mutate(copy);assert.throws(()=>cohortMap(copy));
  }
});
test('fresh, carried, unknown and partial rows have separate denominators',()=>{
  const s=snapshot();const i=index(s,[row(known),row(known2,{verdict:'NEUTRAL',status:'not-confirmed-indexed',googleCanonical:null,lastCrawl:null,coverage:'Discovered - currently not indexed'}),row(known3,{observedAt:'2026-12-21T12:00:00Z',lastCrawl:null}),row(spanish,{verdict:'VERDICT_UNSPECIFIED',status:'not-confirmed-indexed',googleCanonical:null,lastCrawl:null})],[CANONICAL+known3]);
  const report=buildIntelligence(s,i,[],manifest), all=byDimension(report,'portfolio','ALL'),c9=byDimension(report,'release','CONTENT-9');
  assert.equal(all.guides,6);assert.equal(all.fresh,3);assert.equal(all.carried,1);assert.equal(all.uninspected,2);assert.equal(all.freshPassRate,1/3);assert.equal(all.freshUnknownVerdict,1);
  assert.equal(c9.guides,4);assert.equal(c9.freshDiscoveryEvidence,2);assert.equal(c9.freshCrawlReported,1);assert.equal(c9.freshCrawlOnOrAfterReleaseDate,1);assert.equal(c9.freshInspectionCoverage,.75);
  assert.equal(byDimension(report,'cohort','CONTENT-9B').freshPassRate,.5);
  assert.equal(byDimension(report,'release','UNASSIGNED').guides,1);
  assert.equal(report.current.guides.find(g=>g.url===CANONICAL+known3).observationAgeFromReleaseDays,-1);
  assert.equal(c9.freshPassNoMismatch+c9.freshCanonicalMismatch+c9.freshNotConfirmed+c9.freshUnknownVerdict,c9.fresh);
});
test('verdict, canonical, crawl and discovery evidence are not interchangeable',()=>{
  const u=CANONICAL+known;
  assert.equal(indexEvidence(row(known),u).state,'pass-self-canonical');
  assert.equal(indexEvidence(row(known,{googleCanonical:null}),u).state,'pass-canonical-unreported');
  assert.equal(indexEvidence(row(known,{googleCanonical:base+'another'}),u).state,'pass-canonical-mismatch');
  assert.deepEqual(indexEvidence(null,u),{state:'unobserved',discovery:'unknown',crawl:'unobserved'});
  assert.deepEqual(indexEvidence(row(known,{verdict:'FAIL',coverage:'URL is unknown to Google',lastCrawl:null}),u),{state:'not-confirmed',discovery:'reported-unknown-url',crawl:'not-reported'});
  assert.equal(indexEvidence(row(known,{verdict:'NEUTRAL',coverage:'Crawled – currently not indexed',lastCrawl:null}),u).discovery,'reported');
  assert.equal(indexEvidence(row(known,{verdict:'PARTIAL',coverage:'Other',lastCrawl:'2027-01-01T00:00:00Z'}),u).state,'unknown-verdict');
  assert.equal(indexEvidence(row(known,{lastCrawl:'2027-01-01T00:00:00Z'}),u).crawl,'invalid-timestamp');
  assert.equal(indexEvidence(row(known,{coverage:'URL is unknown to Google'}),u).discovery,'conflicting');
});
test('returned page rows weighted correctly, missing rows null and pre-release windows flagged',()=>{
  const s=snapshot('current',now,undefined,[metric(CANONICAL+known,1,10,2),metric(CANONICAL+known2,2,90,8)]);
  const report=buildIntelligence(s,null,[],manifest), cohort=byDimension(report,'cohort','CONTENT-9B');
  assert.deepEqual(cohort.returnedPageMetrics,{clicks:3,impressions:100,ctr:.03,position:7.4});
  assert.deepEqual(cohort.performanceWindowRelations,['before-release-date']);assert.equal(cohort.freshPassRate,null);
  assert.equal(byDimension(report,'cohort','CONTENT-9G-ES').returnedPageMetrics,null);
  assert.equal(byDimension(report,'cluster','two').returnedPageMetrics.impressions,90);
  assert.equal(byDimension(report,'portfolio','ALL').returnedPageMetrics.impressions,100);
  const later=buildIntelligence(snapshot('later','2027-01-10T16:00:00Z'),null,[],manifest);
  assert.deepEqual(byDimension(later,'cohort','CONTENT-9B').performanceWindowRelations,['straddles-release-date']);
});
test('historical comparison uses saved inventory, carries no fresh credit, keeps performance-only runs',()=>{
  const old=snapshot('old','2026-12-16T15:00:00Z',[g(legacy)]);
  const middle=snapshot('middle','2026-12-21T15:00:00Z',[g(legacy)]);
  const s=snapshot();const report=buildIntelligence(s,null,[{snapshot:middle,index:null},{snapshot:old,index:index(old,[row(legacy,{observedAt:'2026-12-16T15:00:00Z',lastCrawl:null})])}],manifest);
  assert.deepEqual(report.history.map(r=>r.id),['old','middle']);assert.equal(report.history[0].groups[0].guides,1);assert.equal(report.history[0].groups[0].fresh,1);assert.equal(report.history[1].groups[0].uninspected,1);assert.ok(!report.history[0].groups.some(g=>g.key==='CONTENT-9'));
  assert.throws(()=>buildIntelligence(s,null,[{snapshot:s,index:null}],manifest),/Duplicate or future/);
  assert.throws(()=>buildIntelligence(s,null,[{snapshot:snapshot('future','2027-01-01T00:00:00Z'),index:null}],manifest),/Duplicate or future/);
});
test('report outputs local data with explicit unknowns and formula-safe CSV',()=>{
  const s=snapshot();const report=buildIntelligence(s,index(s,[row(known,{coverage:'=malicious'})]),[],manifest),files=intelligenceFiles(report);
  assert.deepEqual(Object.keys(files).sort(),['cohort-history.csv','cohorts.csv','guide-indexing-intelligence.csv','intelligence.json','intelligence.md']);
  assert.ok(files['intelligence.md'].includes('before-release-date'));assert.ok(files['guide-indexing-intelligence.csv'].includes("'=malicious"));
  assert.equal(JSON.parse(files['intelligence.json']).current.guides.length,6);
  assert.ok(files['cohort-history.csv'].includes('"current"'));
});
test('intelligence CLI is offline-only with validated optional run ID',()=>{
  const id=runId(new Date(now));assert.deepEqual(parseArgs(['intelligence','--run',id]),{command:'intelligence',run:id,limit:200,full:false});
  assert.throws(()=>parseArgs(['intelligence','--run','../secret']));assert.throws(()=>parseArgs(['intelligence','--full']));assert.throws(()=>parseArgs(['intelligence','--limit','100']));
});
