import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guides } from '../../lib/guides.ts';
import { PROPERTY } from '../../scripts/gsc-connect.mjs';
import { CANONICAL, SCHEMA, dateShift, windows, inventoryFrom, metric, combine, verifyProperty, fetchRows, fetchPerformance, inspectGuide, analyze, csvCell, reportFiles } from '../../scripts/gsc-report-core.mjs';
import { parseArgs, runId, inspectRemaining } from '../../scripts/gsc-report.mjs';
const NOW=new Date('2026-12-16T15:00:00Z');
const response=(data,status=200)=>new Response(JSON.stringify(data),{status});
const row=(keys,clicks,impressions,position)=>({keys,clicks,impressions,position});
const rawGuides=[{slug:'a',href:'/guides/a',published:true,title:'A',locale:'en',clusters:['one','two'],lastModified:'2026-09-01'}, {slug:'b',href:'/es/guides/b',published:true,title:'B',locale:'es',clusters:['one'],lastModified:'2026-09-01'}, {slug:'c',href:'/guides/c',published:true,title:'C',locale:'en',clusters:[],lastModified:'2026-12-09'}];
const inventory=inventoryFrom(rawGuides,href=>`datePublished: "${href.endsWith('/c')?'2026-12-09':'2026-09-01'}"`);
const [a,b,c]=inventory.map(g=>g.url);
function mock(url,options) {
  assert.equal(options.headers.Authorization,'Bearer synthetic');assert.equal(options.redirect,'error');
  if(url.endsWith('/sitemaps')) return response({sitemap:[{path:CANONICAL+'/sitemap.xml',lastDownloaded:'2026-12-16',errors:0,isPending:false}]});
  assert.ok(url.endsWith('/searchAnalytics/query'));
  const body=JSON.parse(options.body);assert.equal(body.type,'web');assert.equal(body.dataState,'final');assert.equal(body.aggregationType,body.dimensions.includes('page')?'auto':'byProperty');
  const curr=body.endDate==='2026-12-13';
  let rows;
  switch(body.dimensions.join(',')) {
    case '': rows=[row([],curr?28:10,curr?3936:1000,10)];break;
    case 'page':rows=curr?[row([a],0,100,8),row([b],2,50,20),row([CANONICAL+'/'],1,20,4)]:[row([a],1,50,9)];break;
    case 'query':rows=curr?[row(['=sample'],0,30,9),row(['shared'],2,20,10)]:[row(['shared'],1,5,9)];break;
    case 'date':rows=[row(['2026-12-12'],1,12,9),row(['2026-12-13'],2,20,8)];break;
    case 'page,query':rows=[row([a,'shared'],1,10,5),row([b,'shared'],1,10,6),row([c,'other'],0,2,9)];break;
    default:assert.fail('unexpected dimensions');
  }
  return response({rows,responseAggregationType:body.dimensions.includes('page')?'byPage':'byProperty'});
}
const snapshot=()=>fetchPerformance('synthetic',inventory,{now:NOW,fetcher:mock}).then(s=>({...s,id:'synthetic'}));
const indexRow=(url,status='pass')=>({url,status,verdict:status==='not-confirmed-indexed'?'NEUTRAL':'PASS',observedAt:NOW.toISOString()});

test('date windows: inclusive, adjacent, Pacific lag, leap day',()=>{
  const w=windows(NOW);assert.deepEqual(w[2],{id:'28d-current',startDate:'2026-11-16',endDate:'2026-12-13'});assert.equal(w[3].endDate,'2026-11-15');assert.equal(w[5].startDate,'2026-06-17');assert.equal(windows(new Date('2026-12-16T02:00:00Z'))[0].endDate,'2026-12-12');assert.equal(dateShift('2024-03-01',-1),'2024-02-29');assert.throws(()=>dateShift('2026-02-30',0));
});
test('real registry: every guide has source publication date, revision conflict preserved',()=>{
  const entries=inventoryFrom(guides,href=>readFileSync(new URL(`../../app${href}/page.tsx`,import.meta.url),'utf8'));
  assert.equal(entries.length,guides.filter(g=>g.published).length);assert.equal(new Set(entries.map(g=>g.url)).size,entries.length);assert.equal(entries.find(g=>g.slug==='verify-sha256-checksum').published,'2026-12-01');
  const t=entries.find(g=>g.slug==='does-turning-the-thermostat-down-at-night-save-money');assert.equal(t.dateConflict,t.revised<t.published);
  const conflicting=inventoryFrom([{...rawGuides[0],lastModified:'2026-08-31'}],()=> 'datePublished:"2026-09-01"');assert.equal(conflicting[0].dateConflict,true);
  assert.throws(()=>inventoryFrom(rawGuides,()=>''));assert.throws(()=>inventoryFrom([...rawGuides,rawGuides[0]],()=> 'datePublished:"2026-09-01"'));
});
test('metrics: weighted position and CTR, missing differs from zero',()=>{
  assert.equal(combine([]),null);assert.deepEqual(combine([metric(row([],1,10,2)),metric(row([],2,90,8))]),{clicks:3,impressions:100,ctr:.03,position:7.4});assert.equal(metric(row([],0,0,0)).ctr,null);assert.throws(()=>metric(row([],2,1,4)));assert.throws(()=>metric(row([],0,5,NaN)));
});
test('pagination retrieves next page and reports local cap',async()=>{
  const range=windows(NOW)[0], calls=[];
  const fetcher=(_u,o)=>{const body=JSON.parse(o.body);calls.push(body.startRow);return response({rows:body.startRow===0?[row(['a'],1,2,1),row(['b'],0,2,4)]:[row(['c'],0,1,6)],responseAggregationType:'byProperty'});};
  const full=await fetchRows('synthetic',range,['query'],{fetcher,rowLimit:2});assert.deepEqual(calls,[0,2]);assert.equal(full.rows.length,3);assert.equal(full.capReached,false);
  const partial=await fetchRows('synthetic',range,['query'],{fetcher,rowLimit:2,maxPages:1});assert.equal(partial.capReached,true);
});
test('pagination rejects duplicate keys, bad aggregation and malformed date rows',async()=>{
  const r=windows(NOW)[0];await assert.rejects(fetchRows('synthetic',r,['query'],{rowLimit:1,fetcher:()=>response({rows:[row(['a'],0,2,4)]})}),/Duplicate row/);await assert.rejects(fetchRows('synthetic',r,['page'],{fetcher:()=>response({rows:[],responseAggregationType:'byProperty'})}),/aggregation/);await assert.rejects(fetchRows('synthetic',r,['date'],{fetcher:()=>response({rows:[row(['2020-01-01'],0,2,1)]})}),/outside/);
});
test('property gate rejects unrelated sites before reporting',async()=>{
  await assert.rejects(verifyProperty('synthetic',()=>response({siteEntry:[{siteUrl:'sc-domain:example.com',permissionLevel:'siteOwner'}]})),/not accessible/);assert.equal(await verifyProperty('synthetic',()=>response({siteEntry:[{siteUrl:PROPERTY,permissionLevel:'siteOwner'}]})),'siteOwner');
});
test('performance: six independent windows, daily and page-query detail, sitemap',async()=>{
  const s=await snapshot();assert.equal(Object.keys(s.periods).length,6);assert.equal(s.periods['28d-current'].total.rows[0].clicks,28);assert.equal(s.daily.rows.length,2);assert.equal(s.pageQuery.rows.length,3);assert.equal(s.sitemap.errors,0);
});
test('report: exact guide membership, overlapping clusters, missing data, emerging and overlap',async()=>{
  const s=await snapshot(),r=analyze(s);assert.equal(r.guides.length,3);assert.equal(r.guides[2].current,null);assert.equal(r.guides[2].ageDays,4);assert.equal(r.guides[0].current.clicks,0);assert.equal(r.otherPages.length,1);assert.equal(r.opportunities.length,1);assert.equal(r.opportunities[0].url,a);assert.equal(r.groups.find(g=>g.key==='one').current.impressions,150);assert.equal(r.groups.find(g=>g.key==='two').current.impressions,100);assert.equal(r.queries.filter(q=>q.emerging).length,2);assert.equal(r.overlap[0].query,'shared');assert.equal(r.overlap[0].pages.length,2);
});
test('URL inspection verdict and canonical mismatch are separate; wrong URL rejected',async()=>{
  const f=(_url,opt)=>{assert.equal(JSON.parse(opt.body).siteUrl,PROPERTY);return response({inspectionResult:{indexStatusResult:{verdict:'PASS',googleCanonical:b,coverageState:'Submitted and indexed'}}});};
  assert.equal((await inspectGuide('synthetic',inventory[0],f,NOW)).status,'pass-canonical-mismatch');await assert.rejects(inspectGuide('synthetic',{url:'https://example.com/a'},f),/Unexpected inspection URL/);
});
test('resumable inspection, partial coverage, stop on failure and mismatched snapshot',async()=>{
  const s=await snapshot(),stored=[];
  const config={inspect:async(_t,g)=>indexRow(g.url),pause:async()=>{},persist:async r=>stored.push(structuredClone(r))};
  const partial=await inspectRemaining(s,null,1,'synthetic',config);assert.equal(partial.complete,false);assert.equal(analyze(s,partial).index.uninspected,2);
  await assert.rejects(inspectRemaining(s,partial,2,'synthetic',{...config,inspect:async()=>{throw Error('synthetic failure');}}),/synthetic failure/);assert.equal(stored.at(-1).rows.length,1);
  const done=await inspectRemaining(s,partial,2,'synthetic',config);assert.equal(done.complete,true);assert.equal(done.rows.length,3);assert.throws(()=>analyze(s,{...done,performanceId:'wrong'}),/does not match/);
});
test('CSV is formula-safe, Markdown escapes query text and missing rows are explicit',async()=>{
  assert.equal(csvCell('=1+1'),'"\'=1+1"');assert.equal(csvCell('  @x'),'"\'  @x"');assert.equal(csvCell('a"b'),'"a""b"');assert.equal(csvCell(null),'');assert.equal(csvCell(-3),'"-3"');
  const s=await snapshot(),r=analyze(s),files=reportFiles(s,r);assert.ok(files['weekly.md'].includes('28/100'));assert.ok(files['weekly.md'].includes('Not collected'));assert.ok(files['queries.csv'].includes("'=sample"));assert.ok(files['indexing.csv'].includes('not-inspected'));assert.equal(Object.keys(files).length,10);
});
test('CLI accepts bounded flags and rejects traversal, duplicate or out-of-scope options',()=>{
  const id=runId(NOW);assert.deepEqual(parseArgs(['inspect','--run',id,'--limit','5']),{command:'inspect',run:id,limit:5});assert.throws(()=>parseArgs(['report','--run','../secret']));assert.throws(()=>parseArgs(['weekly','--limit','201']));assert.throws(()=>parseArgs(['fetch','--limit','1']));assert.throws(()=>parseArgs(['inspect','--limit','1','--limit','2']));
});

test('saved snapshots reject duplicate, mismatched and corrupt metrics',async()=>{
  const s=await snapshot();const wrong=structuredClone(s);wrong.periods['28d-current'].pages.rows.push(wrong.periods['28d-current'].pages.rows[0]);assert.throws(()=>analyze(wrong),/Duplicate saved row/);const corrupt=structuredClone(s);corrupt.periods['28d-current'].total.rows[0].ctr=.99;assert.throws(()=>analyze(corrupt),/Invalid saved metric/);const range=structuredClone(s);range.periods['28d-current'].range.startDate='2026-01-01';assert.throws(()=>analyze(range),/Invalid saved performance window/);
});
