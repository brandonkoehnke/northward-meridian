// Owner-local, offline reconstruction from saved GSC observations, not live state.
import { analyze, csv, dateShift, inspectionScope } from './gsc-report-core.mjs';
import { cohortMap, indexEvidence } from './gsc-intelligence-core.mjs';
import { GscError } from './gsc-auth.mjs';

const DAY=86400000;
export const AGE_CHECKPOINTS=Object.freeze([0,1,3,7,14,19,28,60,90]);
const STALE_DAYS=30;
const fail=message=>{throw new GscError(message);};
const time=v=>Date.parse(v);
const utcDay=v=>new Date(v).toISOString().slice(0,10);
const age=(date,release)=>release?(time(date)-time(release))/DAY:null;
const fraction=(n,d)=>d?n/d:null;
const pass=o=>['pass-self-canonical','pass-canonical-unreported'].includes(o?.state);
const metadata=g=>({title:g.title,published:g.published,revised:g.revised,dateConflict:g.dateConflict});
const sameMetadata=(a,b)=>a.title===b.title&&a.published===b.published&&a.revised===b.revised&&a.dateConflict===b.dateConflict;
const text=v=>typeof v==='string'?v:null;
const unassigned={id:'UNASSIGNED',release:'UNASSIGNED',releaseDate:null};

function observation(row,guide,snapshot,carried) {
  const evidence=indexEvidence(row,guide.url);
  // Do not export referrer URLs, queries or non-guide canonical URLs.
  const canonical=row.googleCanonical==null||row.googleCanonical===''?'unreported':row.googleCanonical===guide.url?'self':'different';
  return {run:snapshot.id,observedAt:new Date(row.observedAt).toISOString(),source:carried?'carried-only':'fresh',metadata:metadata(guide),
    ...evidence,verdict:row.verdict,coverage:text(row.coverage),canonical,
    robots:text(row.robots),indexingState:text(row.indexingState),fetchState:text(row.fetchState),
    lastCrawl:evidence.crawl==='reported'?new Date(row.lastCrawl).toISOString():null,
    crawledAs:text(row.crawledAs),canonicalSitemapReported:row.canonicalSitemapReported??null};
}
function comparable(o) {
  // Origin and metadata are provenance, not independent provider observations.
  const {run,source,metadata:meta,...evidence}=o;
  void run;void source;void meta;
  return evidence;
}
function addObservation(map,o) {
  const prior=map.get(o.observedAt);
  if(!prior) {map.set(o.observedAt,o);return;}
  if(JSON.stringify(comparable(prior))!==JSON.stringify(comparable(o))) fail('Conflicting saved inspection observations at the same URL and timestamp. Preserve raw snapshots for review.');
  if(prior.source==='carried-only'&&o.source==='fresh') map.set(o.observedAt,o);
}
function event(o,releaseDate) {
  return o?{run:o.run,observedAt:o.observedAt,releaseAgeDays:age(utcDay(o.observedAt),releaseDate)}:null;
}
function returnedEvidence(snapshot,row,releaseDate) {
  const range=snapshot.periods['28d-current'].range;
  return {run:snapshot.id,capturedAt:snapshot.capturedAt,startDate:range.startDate,endDate:range.endDate,
    clicks:row.clicks,impressions:row.impressions,pageRowCapReached:snapshot.periods['28d-current'].pages.capReached,
    windowRelation:!releaseDate?'release-date-unknown':range.endDate<releaseDate?'before-release-date':range.startDate<releaseDate?'straddles-release-date':'on-or-after-release-date'};
}
function transitionsFor(url,fresh) {
  const transitions=[];
  for(let i=1;i<fresh.length;i++) {
    const a=fresh[i-1],b=fresh[i];
    if(a.state===b.state&&a.coverage===b.coverage&&a.canonical===b.canonical&&a.discovery===b.discovery) continue;
    let kind='evidence-change';
    if(pass(a)&&b.state==='not-confirmed') kind='pass-to-not-confirmed';
    else if(pass(a)&&b.state==='pass-canonical-mismatch') kind='pass-to-canonical-mismatch';
    else if(pass(a)&&b.state==='unknown-verdict') kind='pass-to-unknown-verdict';
    else if(!pass(a)&&pass(b)) kind=a.state==='unknown-verdict'?'unknown-to-pass':'observed-pass-gain';
    transitions.push({url,kind,fromRun:a.run,toRun:b.run,fromAt:a.observedAt,toAt:b.observedAt,fromState:a.state,toState:b.state,fromCoverage:a.coverage,toCoverage:b.coverage,fromCanonical:a.canonical,toCanonical:b.canonical});
  }
  return transitions;
}
function groupsFor(guides) {
  const groups=[{dimension:'portfolio',key:'ALL',members:guides}];
  for(const [dimension,pick] of [['release',g=>[g.release]],['cohort',g=>[g.cohort]],['locale',g=>[g.locale]],['cluster',g=>g.clusters.length?g.clusters:['(unclustered)']]]) {
    const map=new Map();
    for(const g of guides) for(const key of pick(g)) {const members=map.get(key)??[];members.push(g);map.set(key,members);}
    for(const [key,members] of [...map].sort(([a],[b])=>a.localeCompare(b))) groups.push({dimension,key,members});
  }
  return groups;
}
function summarize({dimension,key,members}) {
  const count=p=>members.filter(p).length;
  const observed=count(g=>g.latest!==null),knownPass=count(g=>pass(g.latest));
  return {dimension,key,guides:members.length,observed,unobserved:members.length-observed,
    selectedFresh:count(g=>g.selectedFresh),latestSelectedFresh:count(g=>g.latest?.source==='fresh'&&g.latest.run===g.selectedRun),
    latestHistoricalFresh:count(g=>g.latest?.source==='fresh'&&g.latest.run!==g.selectedRun),latestCarriedOnly:count(g=>g.latest?.source==='carried-only'),
    knownPass,knownMismatch:count(g=>g.latest?.state==='pass-canonical-mismatch'),knownNotConfirmed:count(g=>g.latest?.state==='not-confirmed'),knownUnknownVerdict:count(g=>g.latest?.state==='unknown-verdict'),
    knownPassRate:fraction(knownPass,observed),observationCoverage:fraction(observed,members.length),stale:count(g=>g.stale===true),metadataChanged:count(g=>g.metadataChanged===true),
    everFreshDiscovery:count(g=>g.firstDiscovery!==null),everFreshCrawlEvidence:count(g=>g.firstCrawlEvidence!==null),everFreshPass:count(g=>g.firstPass!==null),
    guidesWithObservedPassLoss:count(g=>g.passLosses>0),guidesWithReturnedImpressions:count(g=>g.firstReturnedImpression!==null),guidesWithReturnedClicks:count(g=>g.firstReturnedClick!==null)};
}
function matchedAge({dimension,key,members},asOfDate) {
  // A group must have one verified calendar release date. Never substitute editorial dates.
  const dates=new Set(members.map(g=>g.releaseDate));
  if(dates.size!==1||dates.has(null)) return {rows:[],excluded:{dimension,key,guides:members.length,reason:'unknown-or-mixed-release-dates'}};
  const releaseDate=[...dates][0];
  const rows=AGE_CHECKPOINTS.map(checkpoint=>{
    const targetDate=dateShift(releaseDate,checkpoint),dayState=targetDate>asOfDate?'future':targetDate===asOfDate?'open':'elapsed';
    const base={dimension,key,releaseDate,checkpoint,targetDate,dayState,guides:members.length};
    if(dayState==='future') return {...base,observedOnDay:null,passOnDay:null,mismatchOnDay:null,notConfirmedOnDay:null,unknownVerdictOnDay:null,passRateOnDay:null,coverageOnDay:null,everFreshObservedByDay:null,everFreshPassByDay:null};
    const eligible=g=>g.observations.filter(o=>o.source==='fresh'&&utcDay(o.observedAt)>=releaseDate&&utcDay(o.observedAt)<=targetDate);
    const byDay=members.map(g=>eligible(g));
    const exact=byDay.map(rows=>rows.filter(o=>utcDay(o.observedAt)===targetDate).at(-1)).filter(Boolean);
    const passOnDay=exact.filter(pass).length;
    return {...base,observedOnDay:exact.length,passOnDay,mismatchOnDay:exact.filter(o=>o.state==='pass-canonical-mismatch').length,notConfirmedOnDay:exact.filter(o=>o.state==='not-confirmed').length,unknownVerdictOnDay:exact.filter(o=>o.state==='unknown-verdict').length,
      passRateOnDay:fraction(passOnDay,exact.length),coverageOnDay:fraction(exact.length,members.length),everFreshObservedByDay:byDay.filter(rows=>rows.length>0).length,everFreshPassByDay:byDay.filter(rows=>rows.some(pass)).length};
  });
  return {rows,excluded:null};
}

export function buildLifecycle(snapshot,inspection,history,manifest) {
  const mapping=cohortMap(manifest);
  analyze(snapshot,inspection);
  const selectedTime=time(snapshot.capturedAt), selectedCarried=new Set(inspection?.carriedUrls??[]);
  const selectedFresh=new Set((inspection?.rows??[]).filter(r=>!selectedCarried.has(r.url)).map(r=>r.url));
  // Anchor to the selected capture and actual response times in that run, not wall clock.
  // A resumed older run may contain later observations: exclude those beyond the cutoff.
  const cutoff=(inspection?.rows??[]).filter(r=>!selectedCarried.has(r.url)).reduce((n,r)=>Math.max(n,time(r.observedAt)),selectedTime);
  const asOf=new Date(cutoff).toISOString(),asOfDate=utcDay(asOf);
  const seen=new Set([snapshot.id]);
  for(const h of history) {
    if(!h?.snapshot||seen.has(h.snapshot.id)||time(h.snapshot.capturedAt)>selectedTime) fail('Duplicate or future historical lifecycle run.');
    analyze(h.snapshot,h.index);seen.add(h.snapshot.id);
  }
  const runs=[...history,{snapshot,index:inspection}].sort((a,b)=>time(a.snapshot.capturedAt)-time(b.snapshot.capturedAt)||a.snapshot.id.localeCompare(b.snapshot.id));
  const current=new Map(snapshot.inventory.map(g=>[g.url,{observations:new Map(),firstReturnedImpression:null,firstReturnedClick:null}]));
  let excludedAfterCutoff=0;
  for(const {snapshot:s,index} of runs) {
    const inventory=new Map(s.inventory.map(g=>[g.url,g])),carried=new Set(index?.carriedUrls??[]);
    for(const row of index?.rows??[]) {
      const target=current.get(row.url);if(!target) continue;
      if(time(row.observedAt)>cutoff) {excludedAfterCutoff++;continue;}
      addObservation(target.observations,observation(row,inventory.get(row.url),s,carried.has(row.url)));
    }
    // These are positive returned page rows, not exact dates of first search activity.
    // Do not use query rows, infer zeros, or add overlapping windows.
    for(const row of s.periods['28d-current'].pages.rows) {
      const url=row.keys[0],target=current.get(url);if(!target||!inventory.has(url)) continue;
      if(row.impressions>0&&!target.firstReturnedImpression) target.firstReturnedImpression=returnedEvidence(s,row,mapping.get(url)?.releaseDate??null);
      if(row.clicks>0&&!target.firstReturnedClick) target.firstReturnedClick=returnedEvidence(s,row,mapping.get(url)?.releaseDate??null);
    }
  }
  const guides=snapshot.inventory.map(g=>{
    const group=mapping.get(g.url)??unassigned,stored=current.get(g.url);
    const observations=[...stored.observations.values()].sort((a,b)=>time(a.observedAt)-time(b.observedAt));
    const fresh=observations.filter(o=>o.source==='fresh'),latest=observations.at(-1)??null;
    const changes=transitionsFor(g.url,fresh);
    const elapsed=latest?(cutoff-time(latest.observedAt))/DAY:null;
    const crawlTimes=fresh.filter(o=>o.lastCrawl!==null).map(o=>o.lastCrawl).sort();
    return {url:g.url,slug:g.slug,title:g.title,locale:g.locale,clusters:g.clusters,cohort:group.id,release:group.release,releaseDate:group.releaseDate,
      selectedRun:snapshot.id,selectedFresh:selectedFresh.has(g.url),latest,observationAgeDays:elapsed,stale:elapsed===null?null:elapsed>=STALE_DAYS,
      metadataChanged:latest? !sameMetadata(latest.metadata,metadata(g)):null,
      firstDiscovery:event(fresh.find(o=>o.discovery==='reported'),group.releaseDate),firstCrawlEvidence:event(fresh.find(o=>o.crawl==='reported'),group.releaseDate),
      earliestReportedCrawl:crawlTimes[0]??null,firstAnyPass:event(fresh.find(o=>o.verdict==='PASS'),group.releaseDate),firstPass:event(fresh.find(pass),group.releaseDate),
      firstReturnedImpression:stored.firstReturnedImpression,firstReturnedClick:stored.firstReturnedClick,
      freshObservationCount:fresh.length,carriedOnlyObservationCount:observations.length-fresh.length,observations,changes,
      passLosses:changes.filter(c=>['pass-to-not-confirmed','pass-to-canonical-mismatch'].includes(c.kind)).length};
  });
  const definitions=groupsFor(guides);
  const ageResults=definitions.filter(g=>['release','cohort'].includes(g.dimension)).map(g=>matchedAge(g,asOfDate));
  return {schema:1,property:snapshot.property,selectedRun:snapshot.id,capturedAt:snapshot.capturedAt,asOf,asOfDate,staleDays:STALE_DAYS,manifestBaseline:manifest.baselineCommit,
    inspectionScope:inspectionScope(snapshot,inspection),runsIncluded:runs.map(r=>r.snapshot.id),excludedAfterCutoff,
    groups:definitions.map(summarize),guides,ageCheckpoints:AGE_CHECKPOINTS,ageRows:ageResults.flatMap(r=>r.rows),ageExcluded:ageResults.flatMap(r=>r.excluded?[r.excluded]:[]),
    notes:["Latest known is mixed-date stored evidence, not present indexing or a fresh portfolio scan. Selected-run fresh counts remain separate.",
      'Same URL and response timestamp are deduplicated; original fresh observations take precedence over copies. Orphan carried evidence may inform latest known status but is excluded from first events, transitions and matched-age counts.',
      'The cutoff is the selected performance capture or its latest fresh response, whichever is later. Earlier saved runs may have resumed later; rows beyond the cutoff are excluded. Regeneration reflects the currently saved inputs, not a frozen historical database.',
      'Only the selected saved inventory defines membership. Changes in guide metadata and observations aged 30 elapsed days or more are flagged; they do not establish a current defect.',
      'First events are earliest fresh positive observations in available files, not true first event times. Earliest reported crawl timestamp is the minimum of reported last-crawl timestamps, not proof of the first crawl. Negative calendar ages are retained as pre-release evidence.',
      'PASS without a reported mismatch includes unreported Google canonical. PASS loss transitions compare consecutive distinct fresh observations; unknown verdicts and missing observations are not proven losses.',
      'Publication-age comparisons use fixed current membership and UTC calendar dates, not exact deployment times. Day 0 includes the entire release date; open day is partial. Exact-day rates use only guides observed that day, with explicit coverage. Ever-observed counts are cumulative positive evidence, not inferred current status. Future days are blank. Unknown/mixed release dates are excluded.',
      'First returned impressions/clicks refer to earliest saved positive 28-day page rows with the original Search Analytics Pacific-date window. Windows overlap, can precede/straddle release, and are not dates of first impression/click. No matched-age traffic totals are inferred.',
      'Owner-local exports omit raw search queries, referrer links and non-guide canonical URLs; cluster membership overlaps.']};
}

const md=v=>String(v??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\\|`*_[\]~]/g,'\\$&').replace(/[\r\n]/g,' ');
const pct=v=>v===null?'—':`${(v*100).toFixed(1)}%`;
const vals=(row,keys)=>keys.map(k=>row[k]);
const groupKeys=['dimension','key','guides','observed','unobserved','selectedFresh','latestSelectedFresh','latestHistoricalFresh','latestCarriedOnly','knownPass','knownMismatch','knownNotConfirmed','knownUnknownVerdict','knownPassRate','observationCoverage','stale','metadataChanged','everFreshDiscovery','everFreshCrawlEvidence','everFreshPass','guidesWithObservedPassLoss','guidesWithReturnedImpressions','guidesWithReturnedClicks'];
const ageKeys=['dimension','key','releaseDate','checkpoint','targetDate','dayState','guides','observedOnDay','passOnDay','mismatchOnDay','notConfirmedOnDay','unknownVerdictOnDay','passRateOnDay','coverageOnDay','everFreshObservedByDay','everFreshPassByDay'];
const obsKeys=['run','observedAt','source','state','verdict','coverage','canonical','discovery','crawl','lastCrawl','robots','indexingState','fetchState','crawledAs','canonicalSitemapReported'];
const changeKeys=['url','kind','fromRun','toRun','fromAt','toAt','fromState','toState','fromCoverage','toCoverage','fromCanonical','toCanonical'];
const guideKeys=['url','slug','title','locale','cohort','release','releaseDate','selectedFresh','observationAgeDays','stale','metadataChanged','freshObservationCount','carriedOnlyObservationCount','earliestReportedCrawl','passLosses'];
const eventKeys=['firstDiscovery','firstCrawlEvidence','firstAnyPass','firstPass'];
const returnKeys=['firstReturnedImpression','firstReturnedClick'];
const eventFields=['run','observedAt','releaseAgeDays'];
const returnFields=['run','capturedAt','startDate','endDate','clicks','impressions','pageRowCapReached','windowRelation'];
export function lifecycleFiles(report) {
  const groups=report.groups.filter(g=>g.dimension!=='cluster');
  const ageRows=report.ageRows.filter(r=>r.dayState!=='future');
  const lines=['# GSC-2 — Guide lifecycle intelligence','',`Selected run: ${md(report.selectedRun)} | Evidence cutoff: ${md(report.asOf)} (UTC)`,
    `Saved runs included: ${report.runsIncluded.length}; later observations excluded: ${report.excludedAfterCutoff}.`,
    `Selected scope: ${md(report.inspectionScope.mode)}${report.inspectionScope.selector?' / '+md(report.inspectionScope.selector):''}; ${report.inspectionScope.observed}/${report.inspectionScope.selected} selected with observations, ${report.inspectionScope.outsideSelection} outside selection.`,'',
    '## Latest known portfolio (mixed observation dates)','',
    '| Group | Guides | Observed | Fresh in selected run | Latest selected fresh | Latest prior fresh | Latest carried only | PASS, no mismatch | Mismatch | Not confirmed | Unknown verdict | No observation | PASS / observed | Stale |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...groups.map(g=>`| ${md(g.dimension)} / ${md(g.key)} | ${g.guides} | ${g.observed} | ${g.selectedFresh} | ${g.latestSelectedFresh} | ${g.latestHistoricalFresh} | ${g.latestCarriedOnly} | ${g.knownPass} | ${g.knownMismatch} | ${g.knownNotConfirmed} | ${g.knownUnknownVerdict} | ${g.unobserved} | ${pct(g.knownPassRate)} | ${g.stale} |`),'',
    '## Earliest observed positive evidence','',
    '| Group | Guides | Discovery | Crawl timestamp | PASS without mismatch | Returned impressions | Returned clicks | Observed PASS loss |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
    ...groups.filter(g=>['portfolio','release','cohort'].includes(g.dimension)).map(g=>`| ${md(g.key)} | ${g.guides} | ${g.everFreshDiscovery} | ${g.everFreshCrawlEvidence} | ${g.everFreshPass} | ${g.guidesWithReturnedImpressions} | ${g.guidesWithReturnedClicks} | ${g.guidesWithObservedPassLoss} |`),'',
    '## Publication-age checkpoints (UTC calendar days)','',
    '| Group | Day | Date | Day state | Exact-day observed / guides | PASS / observed | Ever observed by day | Ever PASS by day |',
    '|---|---:|---|---|---|---:|---:|---:|',
    ...ageRows.map(r=>`| ${md(r.dimension)} / ${md(r.key)} | ${r.checkpoint} | ${r.targetDate} | ${r.dayState} | ${r.observedOnDay}/${r.guides} | ${pct(r.passRateOnDay)} | ${r.everFreshObservedByDay} | ${r.everFreshPassByDay} |`),'',
    `Future checkpoints are blank in publication-age.csv. Excluded unknown/mixed-date groups: ${report.ageExcluded.map(g=>md(g.dimension)+' / '+md(g.key)).join('; ')||'none'}.`,'',
    '## Interpretation','',...report.notes.map(note=>`- ${note}`),''];
  const guides=report.guides;
  return {'lifecycle.md':lines.join('\n'),'lifecycle.json':JSON.stringify(report,null,2)+'\n',
    'lifecycle-groups.csv':csv(groupKeys,report.groups.map(g=>vals(g,groupKeys))),
    'guide-lifecycle.csv':csv([...guideKeys,...obsKeys.map(k=>'latest_'+k),...eventKeys.flatMap(p=>eventFields.map(k=>p+'_'+k)),...returnKeys.flatMap(p=>returnFields.map(k=>p+'_'+k))],guides.map(g=>[...vals(g,guideKeys),...vals(g.latest??{},obsKeys),...eventKeys.flatMap(k=>vals(g[k]??{},eventFields)),...returnKeys.flatMap(k=>vals(g[k]??{},returnFields))])),
    'guide-observations.csv':csv(['url',...obsKeys],guides.flatMap(g=>g.observations.map(o=>[g.url,...vals(o,obsKeys)]))),
    'index-transitions.csv':csv(changeKeys,guides.flatMap(g=>g.changes.map(c=>vals(c,changeKeys)))),
    'publication-age.csv':csv(ageKeys,report.ageRows.map(r=>vals(r,ageKeys)))};
}
