import {readFileSync} from 'node:fs';
import {CANONICAL,SCHEMA,windows} from '../../scripts/gsc-report-core.mjs';
import {PROPERTY} from '../../scripts/gsc-connect.mjs';
export const manifest=JSON.parse(readFileSync(new URL('../../analytics/gsc-release-cohorts.json',import.meta.url),'utf8'));
export const privateQuery='PRIVATE dashboard query </script><script>globalThis.compromised=true</script>';
export const maliciousTitle='Title </script><script>globalThis.compromised=true</script>';
export function dashboardFixture() {
  const inventory=manifest.groups.filter(g=>g.release!=='FOUNDATIONS-2').flatMap(g=>g.routes).map((route,i)=>({url:CANONICAL+route,slug:route.split('/').at(-1),title:i===0?maliciousTitle:'Synthetic '+route,locale:route.startsWith('/es/')?'es':'en',clusters:['fixture',...(i%2?['overlap']:[])],published:'2026-12-01',revised:'2026-12-21',dateConflict:false,toolType:'calculator'}));
  const targets=manifest.groups.find(g=>g.id==='CONTENT-9G-ES').routes.map(r=>CANONICAL+r);
  const old=manifest.groups.find(g=>g.id==='PRE-FOUNDATIONS-1').routes.slice(0,3).map(r=>CANONICAL+r);
  const metric=(keys,clicks,impressions,position)=>({keys,clicks,impressions,ctr:impressions?clicks/impressions:null,position:impressions?position:null});
  const dataset=(dimensions,rows=[])=>({dimensions,aggregation:dimensions.includes('page')?'byPage':'byProperty',rows,capReached:false});
  const pages=[metric([old[0]],2,100,5),metric([old[1]],0,300,15),metric([old[2]],0,0,0)];
  function run(id,capturedAt,observedAt,targeted){
    const ranges=windows(new Date(capturedAt)), selected=targeted?inventory.filter(g=>targets.includes(g.url)):inventory;
    const snapshot={id,schema:SCHEMA,property:PROPERTY,type:'web',dataState:'final',timezone:'America/Los_Angeles',capturedAt,inventory,periods:Object.fromEntries(ranges.map(range=>[range.id,{range,total:dataset([],range.id==='28d-current'?[metric([],3,500,9)]:[]),pages:dataset(['page'],range.id==='28d-current'?pages:[]),queries:dataset(['query'],range.id==='28d-current'?[metric([privateQuery],0,100,8)]:[])}])),daily:{range:{startDate:ranges.at(-1).startDate,endDate:ranges[0].endDate},...dataset(['date'])},pageQuery:dataset(['page','query']),sitemap:{path:CANONICAL+'/sitemap.xml'},...(targeted?{inspectionSelection:{selector:'CONTENT-9G-ES',urls:targets}}:{})};
    const rows=selected.map((g,i)=>({url:g.url,observedAt,status:i%2?'pass':'not-confirmed-indexed',verdict:i%2?'PASS':'NEUTRAL',googleCanonical:i%2?g.url:null,coverage:i%2?'Submitted and indexed':'Discovered - currently not indexed',lastCrawl:null}));
    const index={schema:SCHEMA,property:PROPERTY,performanceId:id,mode:targeted?'targeted':'full',carriedUrls:[],rows,complete:!targeted};
    return {snapshot,index};
  }
  const full=run('20261222T154121553Z-aaaaaaaa','2026-12-22T15:41:21.553Z','2026-12-22T16:00:00Z',false);
  const selected=run('20261222T173937308Z-bbbbbbbb','2026-12-22T17:39:37.308Z','2026-12-22T17:40:00Z',true);
  return {snapshot:selected.snapshot,index:selected.index,history:[full],manifest,full,old,targets};
}
