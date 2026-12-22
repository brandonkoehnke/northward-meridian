// Owner-local decision support. All rules operate on validated saved evidence, not live state.
import {analyze,csv} from './gsc-report-core.mjs';
import {buildLifecycle} from './gsc-lifecycle-core.mjs';
import {GscError} from './gsc-auth.mjs';

const DAY=86400000;
const fail=message=>{throw new GscError(message);};
export const DEFAULT_FINDINGS_THRESHOLDS=Object.freeze({
  technicalFreshDays:14, staleDays:30, crawledDelayDays:14, discoveredDelayDays:28,
  minPerformanceAgeDays:28, minImpressions:100, watchImpressions:50, lowCtr:0.01,
  ctrMaxPosition:15, rankingMinPosition:5, rankingMaxPosition:20,
  queryMinImpressions:10, overlapMinImpressions:5
});
export function findingsThresholds(input={}) {
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!Object.hasOwn(DEFAULT_FINDINGS_THRESHOLDS,k))) fail('Invalid findings thresholds.');
  const t={...DEFAULT_FINDINGS_THRESHOLDS,...input};
  for(const [k,v] of Object.entries(t)) {
    if(k==='lowCtr') {if(!Number.isFinite(v)||v<=0||v>1) fail('Invalid findings CTR threshold.');}
    else if(!Number.isSafeInteger(v)||v<1||v>1000000) fail('Invalid findings threshold value.');
  }
  if(t.technicalFreshDays>t.staleDays||t.crawledDelayDays>t.discoveredDelayDays||t.watchImpressions>t.minImpressions||t.rankingMinPosition>t.rankingMaxPosition||[t.ctrMaxPosition,t.rankingMaxPosition].some(v=>v>100)) fail('Inconsistent findings thresholds.');
  return t;
}
export const PRIORITIES=Object.freeze(['critical','high','investigate','refresh','optimization','watch','monitor','maintenance']);
const pass=o=>['pass-self-canonical','pass-canonical-unreported'].includes(o?.state);
const norm=v=>typeof v==='string'?v.trim().toLowerCase().replace(/[\u2013\u2014]/g,'-'):'';
const reason=o=>{
  if(o?.state!=='not-confirmed') return null;
  const c=norm(o.coverage);
  return c==='crawled - currently not indexed'?'crawled':c==='discovered - currently not indexed'?'discovered':c==='url is unknown to google'?'unknown-url':'other';
};
const fetchFailures=new Set(['SOFT_404','NOT_FOUND','ACCESS_DENIED','SERVER_ERROR','REDIRECT_ERROR','ACCESS_FORBIDDEN','BLOCKED_4XX','INTERNAL_CRAWL_ERROR','INVALID_URL']);
const noindex=new Set(['BLOCKED_BY_META_TAG','BLOCKED_BY_HTTP_HEADER']);
const knownLoss=new Set(['pass-to-not-confirmed','pass-to-canonical-mismatch']);
const elapsed=(a,b)=>(Date.parse(a)-Date.parse(b))/DAY;
const day=v=>new Date(v).toISOString().slice(0,10);
const metricOnly=m=>m?{clicks:m.clicks,impressions:m.impressions,ctr:m.ctr,position:m.position}:null;
const evidenceAge=(g,range,p)=>{
  if(g.releaseDate) return {kind:'verified-release-date',date:g.releaseDate,days:elapsed(range.endDate,g.releaseDate),relation:range.endDate<g.releaseDate?'before-release':range.startDate<g.releaseDate?'straddles-release':'on-or-after-release'};
  // A positive past search row is evidence of visibility by the window end, not a publication date.
  const evidence=[g.firstReturnedImpression?.endDate,p.previous?.impressions>0?p.previousEnd:null].filter(Boolean).sort()[0];
  return evidence?{kind:'positive-search-evidence-by-date',date:evidence,days:elapsed(range.endDate,evidence),relation:'release-unknown'}:{kind:'unknown',date:null,days:null,relation:'release-unknown'};
};
function repeatedDelay(g,kind,days) {
  if(!['crawled','discovered'].includes(kind)||g.latest?.source!=='fresh') return null;
  const series=g.observations.filter(o=>o.source==='fresh');
  const end=series.at(-1);let first=end,count=0;
  for(let i=series.length-1;i>=0;i--) {
    const o=series[i];
    if(reason(o)!==kind||o.discovery==='conflicting'||(g.releaseDate&&day(o.observedAt)<g.releaseDate)) break;
    first=o;count++;
  }
  const span=elapsed(end.observedAt,first.observedAt);
  return count>=2&&span>=days?{firstAt:first.observedAt,lastAt:end.observedAt,observations:count,spanDays:span}:null;
}
export function buildFindings(snapshot,inspection,history,manifest,config={}) {
  const t=findingsThresholds(config), life=buildLifecycle(snapshot,inspection,history,manifest);
  const analysis=analyze(snapshot,inspection), range=snapshot.periods['28d-current'].range, previousRange=snapshot.periods['28d-previous'].range;
  const perGuide=new Map(analysis.guides.map(g=>[g.url,g]));
  const findings=[], guides=[];
  const base=(g,priority,category,code,action,evidence)=>({url:g?.url??null,slug:g?.slug??null,locale:g?.locale??null,release:g?.release??null,cohort:g?.cohort??null,priority,category,code,action,evidence});
  const add=(g,priority,category,code,action,evidence={})=>findings.push(base(g,priority,category,code,action,evidence));
  const byUrl=new Map();
  for(const g of life.guides) {
    const p=perGuide.get(g.url),o=g.latest,age=evidenceAge(g,range,{...p,previousEnd:previousRange.endDate});
    const latestFresh=o?.source==='fresh',recent=latestFresh&&g.observationAgeDays<t.technicalFreshDays&&!g.metadataChanged;
    const releaseAge=g.releaseDate?elapsed(life.asOfDate,g.releaseDate):null;
    const observation={run:o?.run??null,observedAt:o?.observedAt??null,source:o?.source??null,observationAgeDays:g.observationAgeDays,state:o?.state??null,releaseAgeDays:releaseAge};
    const emit=(priority,category,code,action,evidence={})=>add(g,priority,category,code,action,{...observation,...evidence});
    if(g.cohort==='UNASSIGNED') emit('maintenance','inventory','unassigned-cohort','Assign a verified release cohort; do not substitute editorial dates.');
    if(p.dateConflict) emit('maintenance','inventory','editorial-date-conflict','Review source publication and revision metadata.');
    if(!o) emit('refresh','measurement','no-observation','Collect an initial URL Inspection observation.');
    if(o&&(!latestFresh||g.metadataChanged||g.observationAgeDays>=t.staleDays)) emit('refresh','measurement','refresh-observation','Refresh the stored observation before acting on it.',{metadataChanged:g.metadataChanged,stale:g.observationAgeDays>=t.staleDays});
    const technical=(priority,code,action,evidence)=>emit(recent?priority:'refresh','technical',code,recent?action:'Refresh inspection and verify live configuration before diagnosing: '+action,evidence);
    let hasTechnical=false;
    if(o) {
      if(o.robots==='DISALLOWED'||o.fetchState==='BLOCKED_ROBOTS_TXT') {hasTechnical=true;technical('critical','robots-blocked','Check the published route against live robots.txt and URL Inspection.',{robotsBlocked:true});}
      if(noindex.has(o.indexingState)) {hasTechnical=true;technical('critical','noindex-reported','Verify live metadata and X-Robots-Tag; remove unintended noindex only after confirmation.',{indexingState:o.indexingState});}
      if(o.canonical==='different') {hasTechnical=true;technical('high','canonical-different','Compare declared and selected canonicals and inspect duplicate or redirect behavior.',{canonical:'different'});}
      if(fetchFailures.has(o.fetchState)) {hasTechnical=true;technical('high','fetch-failure','Verify live HTTP status, redirects, rendering and crawler access before changing production.',{fetchState:o.fetchState});}
      if(o.discovery==='conflicting'||o.crawl==='invalid-timestamp') {hasTechnical=true;emit('refresh','measurement','conflicting-evidence','Review inconsistent stored provider evidence and refresh the observation.',{discovery:o.discovery,crawl:o.crawl});}
      const lastLoss=g.changes.filter(c=>knownLoss.has(c.kind)).at(-1),lastPass=g.observations.filter(x=>x.source==='fresh'&&pass(x)).at(-1);
      if(lastLoss&&!pass(o)&&['not-confirmed','pass-canonical-mismatch'].includes(o.state)&&(!lastPass||Date.parse(lastLoss.toAt)>Date.parse(lastPass.observedAt))) {
        hasTechnical=true;technical('high','unresolved-pass-loss','Review the observed PASS loss and current coverage; verify with URL Inspection before taking action.',{fromAt:lastLoss.fromAt,toAt:lastLoss.toAt,fromRun:lastLoss.fromRun,toRun:lastLoss.toRun,lossKind:lastLoss.kind});
      }
      if(o.state==='unknown-verdict') emit('refresh','measurement','unknown-verdict','Refresh or manually review the unspecified provider verdict; do not infer deindexing.');
      if(!hasTechnical&&o.state==='not-confirmed') {
        const kind=reason(o),span=repeatedDelay(g,kind,kind==='crawled'?t.crawledDelayDays:t.discoveredDelayDays);
        if(span&&recent) emit('investigate','indexing','persistent-'+kind,'Review discovery paths, content differentiation and technical eligibility; repeated stored status is not proof of continuous exclusion.',span);
        else if(!recent) emit('refresh','indexing','unconfirmed-needs-refresh','Refresh stored non-PASS evidence before classifying the indexing delay.',{coverageClass:kind});
        else emit('monitor','indexing','indexing-monitor','Monitor the next cohort checkpoint; do not request mass indexing or infer a defect.',{coverageClass:kind});
      }
    }
    const performance={current:metricOnly(p.current),previous:metricOnly(p.previous),age,windowStart:range.startDate,windowEnd:range.endDate,pageRowsCapped:snapshot.periods['28d-current'].pages.capReached};
    // Exclude known pre-release and straddling windows. Unknown release age can only be established
    // by a positive earlier window, never by editorial timestamps or assumed zero rows.
    const eligibleWindow=!['before-release','straddles-release'].includes(age.relation);
    const established=eligibleWindow&&age.days!==null&&age.days>=t.minPerformanceAgeDays&&age.date<=range.startDate&&!p.dateConflict&&recent&&pass(o)&&!hasTechnical;
    const m=p.current,signal=m&&eligibleWindow&&m.impressions>=t.watchImpressions&&m.position>=1;
    if(signal) {
      const low=m.position<=t.ctrMaxPosition&&m.ctr!==null&&m.ctr<t.lowCtr;
      const ranking=m.position>=t.rankingMinPosition&&m.position<=t.rankingMaxPosition;
      if(low||ranking) {
        const priority=established&&m.impressions>=t.minImpressions?'optimization':'watch';
        if(low) add(g,priority,'growth','low-ctr','Review search intent, title and snippet using returned query context; do not infer a ranking cause.',performance);
        // Avoid two nearly identical rows for a low-CTR guide in the same position range.
        else if(ranking) add(g,priority,'growth','ranking-opportunity','Review relevant queries and competing result quality before proposing content improvements.',performance);
      }
    }
    const summary={url:g.url,slug:g.slug,locale:g.locale,release:g.release,cohort:g.cohort,latestState:o?.state??null,observedAt:o?.observedAt??null,source:o?.source??null,observationAgeDays:g.observationAgeDays,releaseAgeDays:releaseAge,performance,establishedPerformance:established,observedPassLosses:g.passLosses};
    guides.push(summary);byUrl.set(g.url,{g,summary});
  }
  // Explicit reported sitemap problems are property-level; omission is not an error.
  const rawErrors=snapshot.sitemap.errors;
  const sitemapErrors=typeof rawErrors==='string'&&/^\d+$/.test(rawErrors)?Number(rawErrors):rawErrors;
  if(Number.isSafeInteger(sitemapErrors)&&sitemapErrors>0) add(null,'high','technical','sitemap-errors-reported','Check Search Console sitemap details and verify the deployed sitemap before modifying production.',{errors:sitemapErrors,capturedAt:snapshot.capturedAt});
  if(snapshot.sitemap.isPending===true) add(null,'monitor','indexing','sitemap-pending','Monitor sitemap processing; pending does not establish a technical defect.',{capturedAt:snapshot.capturedAt});
  // Query signals are returned-row observations, not complete search demand. Do not export raw queries,
  // hashes of queries, canonical targets or referrers. Use the existing owner-local GSC-1 query report.
  const queryNow=snapshot.periods['28d-current'].queries,queryBefore=snapshot.periods['28d-previous'].queries;
  const prior=new Map(queryBefore.rows.map(r=>[r.keys[0],r]));
  const growing=new Set(),newlyReturned=new Set();
  for(const q of queryNow.rows) {
    if(q.impressions<t.queryMinImpressions) continue;
    const old=prior.get(q.keys[0]);
    if(!old) newlyReturned.add(q.keys[0]);
    else if(q.impressions>=2*old.impressions&&q.impressions-old.impressions>=t.queryMinImpressions) growing.add(q.keys[0]);
  }
  if(growing.size) add(null,'optimization','growth','returned-query-growth','Review the existing local query report for demand hypotheses. Compare returned rows only.',{queries:growing.size,queryRowsCapped:queryNow.capReached||queryBefore.capReached,windowStart:range.startDate,windowEnd:range.endDate});
  if(newlyReturned.size) add(null,'watch','growth','newly-returned-queries','Review newly returned queries; absence in the preceding window is not zero demand.',{queries:newlyReturned.size,queryRowsCapped:queryNow.capReached||queryBefore.capReached,windowStart:range.startDate,windowEnd:range.endDate});
  const overlap=new Map();
  for(const r of snapshot.pageQuery.rows) if(byUrl.has(r.keys[0])&&!['before-release','straddles-release'].includes(byUrl.get(r.keys[0]).summary.performance.age.relation)&&r.impressions>=t.overlapMinImpressions) {
    const x=overlap.get(r.keys[1])??[];x.push(r);overlap.set(r.keys[1],x);
  }
  const counts=new Map();let overlapQueries=0;
  for(const rows of overlap.values()) if(rows.length>=2) {
    overlapQueries++;
    for(const r of rows) {const x=counts.get(r.keys[0])??{queries:0,impressions:0};x.queries++;x.impressions+=r.impressions;counts.set(r.keys[0],x);}
  }
  for(const [url,e] of counts) {
    const {g,summary}=byUrl.get(url);
    if(['before-release','straddles-release'].includes(summary.performance.age.relation)) continue;
    add(g,summary.establishedPerformance?'investigate':'watch','growth','possible-query-overlap','Review shared queries in the local page-query report. Multiple pages can serve a query legitimately; do not merge or redirect based solely on overlap.',{...e,pageQueryRowsCapped:snapshot.pageQuery.capReached,windowStart:range.startDate,windowEnd:range.endDate});
  }
  findings.sort((a,b)=>PRIORITIES.indexOf(a.priority)-PRIORITIES.indexOf(b.priority)||(a.url??'').localeCompare(b.url??'')||a.code.localeCompare(b.code));
  const countBy=(items,key)=>Object.fromEntries([...new Set(items.map(x=>x[key]))].sort().map(k=>[k,items.filter(x=>x[key]===k).length]));
  const groups=life.groups.filter(x=>x.dimension!=='cluster').map(group=>{
    const members=guides.filter(g=>group.dimension==='portfolio'||g[group.dimension]===group.key);
    const urls=new Set(members.map(g=>g.url)),items=findings.filter(f=>urls.has(f.url));
    return {dimension:group.dimension,key:group.key,guides:members.length,observed:group.observed,knownPass:group.knownPass,affectedGuides:new Set(items.map(f=>f.url)).size,findings:items.length,byPriority:Object.fromEntries(PRIORITIES.map(k=>[k,items.filter(f=>f.priority===k).length])),historicalPassLossGuides:members.filter(g=>g.observedPassLosses>0).length};
  });
  return {schema:1,selectedRun:life.selectedRun,asOf:life.asOf,inspectionScope:life.inspectionScope,range,previousRange,thresholds:t,guideCount:guides.length,groups,guides,findings,
    counts:{findings:findings.length,affectedGuides:new Set(findings.filter(f=>f.url).map(f=>f.url)).size,propertyFindings:findings.filter(f=>!f.url).length,byPriority:countBy(findings,'priority'),byCode:countBy(findings,'code'),queryGrowth:growing.size,newlyReturnedQueries:newlyReturned.size,overlapQueries},
    notes:['Priorities are owner-review heuristics, not live diagnostics. Evidence cutoff is selected saved run, not wall clock. Recent means fresh-origin stored observation within the configured age, with unchanged guide metadata. Critical/high mean verify first; no production changes or indexing requests.',
      'Persistent delay requires consecutive available fresh observations of the same explicit reason spanning the threshold; omitted days do not establish continuous status. Known pre-release observations are excluded. Unknown release dates are not assigned editorial dates.',
      'Unresolved PASS loss requires a recorded loss, no later fresh PASS without reported mismatch and a latest explicit non-PASS or mismatch; recovered losses remain in lifecycle history. Unknown verdicts do not prove a loss.',
      'Performance signals use returned page rows only in the selected final-data-requested Pacific 28-day window. Known pre-release/straddling windows are excluded. Stronger recommendations require age evidence, recent PASS without reported mismatch, no technical flag, and configured minimum impressions; other candidates are watch signals. Positive earlier search evidence is not a release date.',
      'Query growth uses two returned rows; newly returned queries are separate, never zero-filled. Overlap is potential shared intent, not proven cannibalization. Query and page-row caps or provider omissions may limit results; totals are not interchangeable. No raw queries or external URLs exported. Review existing GSC-1 reports locally.',
      'Sitemap errors and pending state are separate explicit property-level reports at capture time; missing sitemap fields do not prove a problem.',
      'A guide may have several findings; finding counts are not unique guide counts. Property-level query signals have no attributed guide. Thresholds are configurable heuristics, not Google standards.']};
}
const md=v=>String(v??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\\|`*_\[\]~]/g,'\\$&').replace(/[\r\n]/g,' ');
function evidenceSummary(e) {
  if(e.current) return `${e.current.impressions} impressions; ${e.current.clicks} clicks; CTR ${e.current.ctr===null?'unknown':(e.current.ctr*100).toFixed(2)+'%'}; position ${e.current.position??'unknown'}; window end ${e.windowEnd}; age evidence ${e.age.kind}`;
  if(e.fromAt&&e.toAt) return `${e.lossKind}: ${e.fromAt} → ${e.toAt}; latest ${e.state}`;
  if(e.spanDays!==undefined) return `${e.observations} observations over ${e.spanDays.toFixed(1)} days; last ${e.lastAt}`;
  if(e.queries!==undefined) return `${e.queries} returned queries${e.impressions===undefined?'':'; '+e.impressions+' page-query impressions'}; window end ${e.windowEnd}`;
  if(e.errors!==undefined) return `${e.errors} reported sitemap errors; captured ${e.capturedAt}`;
  return [e.fetchState,e.indexingState,e.robotsBlocked?'robots blocked':null,e.canonical,e.coverageClass,e.state,e.metadataChanged?'metadata changed':null,e.stale?'stale':null,e.observedAt,e.capturedAt].filter(Boolean).join('; ')||'No observation';
}
export function findingsFiles(report) {
  const rows=report.findings, keys=['priority','category','code','url','slug','locale','release','cohort','action'];
  const groupKeys=['dimension','key','guides','observed','knownPass','affectedGuides','findings','historicalPassLossGuides'];
  const lines=['# GSC-2 — Prioritized search findings','',`Selected run: ${md(report.selectedRun)} | Evidence cutoff: ${md(report.asOf)} (UTC)`,`Performance: ${report.range.startDate} through ${report.range.endDate} (Pacific; returned rows only).`,`${report.guideCount} guides; ${report.counts.findings} findings; ${report.counts.affectedGuides} affected guides; ${report.counts.propertyFindings} property-level findings. Multiple findings may apply to one guide.`, '', '## Priority counts','','| Priority | Findings |','|---|---:|',...PRIORITIES.map(p=>`| ${p} | ${report.counts.byPriority[p]??0} |`),'','## Finding types','','| Code | Count |','|---|---:|',...Object.entries(report.counts.byCode).map(([k,v])=>`| ${md(k)} | ${v} |`),'','## Release summary','','| Release | Guides | Observed | PASS without reported mismatch | Affected guides | Findings |','|---|---:|---:|---:|---:|---:|',...report.groups.filter(g=>g.dimension==='release').map(g=>`| ${md(g.key)} | ${g.guides} | ${g.observed} | ${g.knownPass} | ${g.affectedGuides} | ${g.findings} |`),'','## Review queue (first 40 non-monitor findings; full queue in CSV/JSON)','','| Priority | Guide or property | Finding | Evidence | Suggested action |','|---|---|---|---|---|',...rows.filter(f=>f.priority!=='monitor').slice(0,40).map(f=>`| ${md(f.priority)} | ${md(f.url??'Property')} | ${md(f.code)} | ${md(evidenceSummary(f.evidence))} | ${md(f.action)} |`),'','## Interpretation','',...report.notes.map(n=>'- '+n),'','## Active thresholds','',...Object.entries(report.thresholds).map(([k,v])=>`- ${k}: ${v}`),''];
  return {'findings.json':JSON.stringify(report,null,2)+'\n','findings.csv':csv([...keys,'evidence_json'],rows.map(f=>[...keys.map(k=>f[k]),JSON.stringify(f.evidence)])),'findings-groups.csv':csv([...groupKeys,...PRIORITIES],report.groups.map(g=>[...groupKeys.map(k=>g[k]),...PRIORITIES.map(k=>g.byPriority[k])])),'findings.md':lines.join('\n')};
}
