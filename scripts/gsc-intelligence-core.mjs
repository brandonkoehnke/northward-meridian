// Offline cohort reporting over immutable GSC-1 observations. No provider calls.
import { CANONICAL, analyze, combine, csv, dateShift, inspectionScope } from './gsc-report-core.mjs';
import { GscError } from './gsc-auth.mjs';

const DAY = 86400000;
const routePattern = /^\/(?:es\/)?guides\/[a-z0-9-]+$/;
const idPattern = /^[A-Z0-9][A-Z0-9-]*$/;
const fail = message => { throw new Error(message); };
const ratio = (n, d) => d ? n / d : null;
const day = value => new Date(value).toISOString().slice(0, 10);

export function cohortMap(manifest) {
  if (!manifest || manifest.schema !== 1 || !Array.isArray(manifest.groups) ||
      !/^[0-9a-f]{40}$/.test(manifest.baselineCommit ?? '') ||
      !/^[0-9a-f]{40}$/.test(manifest.baselineTree ?? '')) fail('Invalid release cohort manifest.');
  const routes = new Map(), ids = new Set();
  for (const group of manifest.groups) {
    if (!group || typeof group.id !== 'string' || typeof group.release !== 'string' ||
        !idPattern.test(group.id) || !idPattern.test(group.release) ||
        ids.has(group.id) || group.id === 'UNASSIGNED' || group.release === 'UNASSIGNED' ||
        typeof group.label !== 'string' || !group.label.trim() || typeof group.source !== 'string' || !group.source.trim() ||
        !Array.isArray(group.routes) || !group.routes.length) fail('Invalid release cohort group.');
    if (group.releaseDate !== null) {
      if (typeof group.releaseDate !== 'string') fail('Invalid release date.');
      dateShift(group.releaseDate, 0);
    }
    ids.add(group.id);
    for (const route of group.routes) {
      if (typeof route !== 'string' || !routePattern.test(route) || routes.has(CANONICAL + route)) fail('Invalid or duplicate cohort route.');
      routes.set(CANONICAL + route, {id:group.id, release:group.release, label:group.label, releaseDate:group.releaseDate});
    }
  }
  return routes;
}
// A selector matches an exact release ID or cohort ID, never a prefix or regex.
export function selectCohort(inventory,manifest,selector) {
  const mapping=cohortMap(manifest);
  if(typeof selector!=='string'||!idPattern.test(selector)||selector.length>128) throw new GscError('Invalid cohort selector.');
  const urls=inventory.filter(g=>{const group=mapping.get(g.url);return group&&(group.id===selector||group.release===selector);}).map(g=>g.url);
  if(!urls.length||new Set(urls).size!==urls.length) throw new GscError('Cohort has no unique published targets. Check the release manifest.');
  return {selector,urls};
}
const unassigned = Object.freeze({id:'UNASSIGNED',release:'UNASSIGNED',label:'Unassigned release',releaseDate:null});

export function indexEvidence(row, url) {
  if (!row) return {state:'unobserved', discovery:'unknown', crawl:'unobserved'};
  // Do not turn a new or unspecified provider verdict into a negative result.
  const verdict = row.verdict;
  const state = verdict === 'PASS' ? (row.googleCanonical ? (row.googleCanonical === url ? 'pass-self-canonical' : 'pass-canonical-mismatch') : 'pass-canonical-unreported') :
    ['FAIL','NEUTRAL'].includes(verdict) ? 'not-confirmed' : 'unknown-verdict';
  const time = typeof row.lastCrawl === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(row.lastCrawl) ? Date.parse(row.lastCrawl) : NaN;
  const crawl = row.lastCrawl == null ? 'not-reported' : Number.isFinite(time) && time <= Date.parse(row.observedAt) ? 'reported' : 'invalid-timestamp';
  const coverage = typeof row.coverage === 'string' ? row.coverage.trim().toLowerCase().replace(/[\u2013\u2014]/g, '-') : '';
  // Use explicit evidence only, not absence of a timestamp, sitemap or referrer.
  const explicitUnknown = coverage === 'url is unknown to google';
  const positive = verdict === 'PASS' || crawl === 'reported' || ['discovered - currently not indexed','crawled - currently not indexed'].includes(coverage);
  const discovery = explicitUnknown && positive ? 'conflicting' : positive ? 'reported' : explicitUnknown ? 'reported-unknown-url' : 'unknown';
  return {state, discovery, crawl};
}
function windowRelation(releaseDate, range) {
  if (!releaseDate) return 'release-date-unknown';
  if (range.endDate < releaseDate) return 'before-release-date';
  if (range.startDate < releaseDate) return 'straddles-release-date';
  return 'on-or-after-release-date';
}
function toGuide(g, group, snapshot) {
  const evidence = indexEvidence(g.inspection, g.url);
  const observationDate = g.inspection ? day(g.inspection.observedAt) : null;
  return {
    url:g.url, slug:g.slug, locale:g.locale, title:g.title, clusters:g.clusters,
    cohort:group.id, release:group.release, releaseDate:group.releaseDate,
    editorialPublished:g.published, editorialRevised:g.revised, dateConflict:g.dateConflict,
    observationSource:g.inspectionSource, observedAt:g.inspection?.observedAt ?? null,
    observationAgeFromReleaseDays:group.releaseDate && observationDate ? (Date.parse(observationDate)-Date.parse(group.releaseDate))/DAY : null,
    ...evidence, verdict:g.inspection?.verdict ?? null, coverage:g.inspection?.coverage ?? null,
    googleCanonical:g.inspection?.googleCanonical ?? null, userCanonical:g.inspection?.userCanonical ?? null,
    lastCrawl:g.inspection?.lastCrawl ?? null, robots:g.inspection?.robots ?? null,
    indexingState:g.inspection?.indexingState ?? null, fetchState:g.inspection?.fetchState ?? null,
    selectedForInspection:!snapshot.inspectionSelection||snapshot.inspectionSelection.urls.includes(g.url),
    crawledAs:g.inspection?.crawledAs??null,
    sitemapLinkCount:g.inspection?.sitemaps?.urls.length??null,
    sitemapLinksOmitted:g.inspection?.sitemaps?.omitted??null,
    canonicalSitemapReported:g.inspection?.canonicalSitemapReported??null,
    referringLinkCount:g.inspection?.referrers?.urls.length??null,
    referringLinksOmitted:g.inspection?.referrers?.omitted??null,
    crawlOnOrAfterReleaseDate:group.releaseDate && evidence.crawl==='reported' ? day(g.inspection.lastCrawl)>=group.releaseDate : null,
    performanceWindowRelation:windowRelation(group.releaseDate,snapshot.periods['28d-current'].range),
    pageMetrics:g.current, // raw page-aggregated 28-day rows; not matched-age performance
  };
}
const passNoMismatch = g => ['pass-self-canonical','pass-canonical-unreported'].includes(g.state);
function summarize(members, dimension, key) {
  const fresh = members.filter(g=>g.observationSource==='fresh');
  const carried = members.filter(g=>g.observationSource==='carried');
  const freshCount = predicate => fresh.filter(predicate).length;
  const coverageCounts = new Map();
  for (const g of fresh) {
    const reason = g.coverage ?? '(not reported)';
    coverageCounts.set(reason,(coverageCounts.get(reason)??0)+1);
  }
  const timestamps=fresh.map(g=>g.observedAt).sort((a,b)=>Date.parse(a)-Date.parse(b));
  const freshPass = freshCount(passNoMismatch);
  const pageRows = members.flatMap(g=>g.pageMetrics ? [g.pageMetrics] : []);
  return {
    dimension,key,guides:members.length,fresh:fresh.length,carried:carried.length,
    uninspected:members.length-fresh.length-carried.length,
    selected:members.filter(g=>g.selectedForInspection).length,
    outsideSelection:members.filter(g=>!g.selectedForInspection).length,
    freshCanonicalSitemapReported:freshCount(g=>g.canonicalSitemapReported===true),
    freshSitemapEvidenceAvailable:freshCount(g=>g.canonicalSitemapReported!==null),
    freshReferrerEvidenceAvailable:freshCount(g=>g.referringLinkCount!==null),
    freshMobileCrawler:freshCount(g=>g.crawledAs==='MOBILE'),
    freshDesktopCrawler:freshCount(g=>g.crawledAs==='DESKTOP'),
    freshOtherOrUnreportedCrawler:freshCount(g=>!['MOBILE','DESKTOP'].includes(g.crawledAs)),
    freshPassNoMismatch:freshPass,
    freshSelfCanonical:freshCount(g=>g.state==='pass-self-canonical'),
    freshCanonicalUnreported:freshCount(g=>g.state==='pass-canonical-unreported'),
    freshCanonicalMismatch:freshCount(g=>g.state==='pass-canonical-mismatch'),
    freshNotConfirmed:freshCount(g=>g.state==='not-confirmed'),
    freshUnknownVerdict:freshCount(g=>g.state==='unknown-verdict'),
    carriedPassNoMismatch:carried.filter(passNoMismatch).length,
    freshInspectionCoverage:ratio(fresh.length,members.length),
    freshPassRate:ratio(freshPass,fresh.length),
    freshDiscoveryEvidence:freshCount(g=>g.discovery==='reported'),
    freshReportedUnknownUrl:freshCount(g=>g.discovery==='reported-unknown-url'),
    freshDiscoveryUnresolved:freshCount(g=>['unknown','conflicting'].includes(g.discovery)),
    freshCrawlReported:freshCount(g=>g.crawl==='reported'),
    freshCrawlTimestampInvalid:freshCount(g=>g.crawl==='invalid-timestamp'),
    freshCrawlOnOrAfterReleaseDate:freshCount(g=>g.crawlOnOrAfterReleaseDate===true),
    freshReleaseDated:freshCount(g=>g.releaseDate!==null),
    freshObservedFrom:timestamps[0]??null,freshObservedThrough:timestamps.at(-1)??null,
    freshCoverageReasons:[...coverageCounts].map(([reason,count])=>({reason,count})).sort((a,b)=>b.count-a.count||a.reason.localeCompare(b.reason)),
    pageRows:pageRows.length, returnedPageMetrics:combine(pageRows),
    performanceWindowRelations:[...new Set(members.map(g=>g.performanceWindowRelation))].sort(),
  };
}
function analyzeRun(snapshot, inspection, mapping) {
  const analysis=analyze(snapshot,inspection);
  const guides=analysis.guides.map(g=>toGuide(g,mapping.get(g.url)??unassigned,snapshot));
  const groups=[summarize(guides,'portfolio','ALL')];
  for (const [dimension,pick] of [['release',g=>[g.release]],['cohort',g=>[g.cohort]],['locale',g=>[g.locale]],['cluster',g=>g.clusters.length?g.clusters:['(unclustered)']]]) {
    const members=new Map();
    for (const guide of guides) for (const key of pick(guide)) {
      const list=members.get(key)??[]; list.push(guide);members.set(key,list);
    }
    for (const [key,list] of [...members].sort(([a],[b])=>a.localeCompare(b))) groups.push(summarize(list,dimension,key));
  }
  return {id:snapshot.id,capturedAt:snapshot.capturedAt,performanceWindow:snapshot.periods['28d-current'].range,
    pageRowCapReached:snapshot.periods['28d-current'].pages.capReached,
    sitemap:snapshot.sitemap,inspectionScope:inspectionScope(snapshot,inspection),groups,guides};
}
export function buildIntelligence(snapshot, inspection, history, manifest) {
  const mapping=cohortMap(manifest);
  const current=analyzeRun(snapshot,inspection,mapping);
  const seen=new Set([snapshot.id]);
  const previous=history.map(h=>{
    if (seen.has(h.snapshot.id) || Date.parse(h.snapshot.capturedAt)>Date.parse(snapshot.capturedAt)) fail('Duplicate or future historical run.');
    seen.add(h.snapshot.id);
    const run=analyzeRun(h.snapshot,h.index,mapping);
    // Historical summaries include only guides actually in each saved inventory.
    const {guides:unused,...summary}=run;
    void unused;
    return summary;
  }).sort((a,b)=>Date.parse(a.capturedAt)-Date.parse(b.capturedAt)||a.id.localeCompare(b.id));
  return {schema:1,property:snapshot.property,manifestBaseline:manifest.baselineCommit,current,history:previous,
    notes:['Inspection is Google\'s stored index view, not a live fetch. Fresh means collected in the selected run, not current at report generation.',
      'Carried and uninspected observations are excluded from fresh rates; unknown provider verdicts are retained separately.',
      'Discovery counts are conservative positive evidence, not complete discovery counts. No reported successful crawl is not proof of no crawl attempt.',
      'A targeted run selects exact published URLs; outside-selection URLs are not negative verdicts. Reported sitemap/referrer arrays may be incomplete; counts are distinct redacted links. Missing fields remain unknown; omitted entries include duplicates and invalid links. Raw referring links are not exported in intelligence reports.',
      'Release dates are calendar dates, not deployment timestamps. Historical editorial dates are not used as release dates.',
      'Search metrics are returned page-aggregated rows over the same final-data-requested 28-day window, not matched-age or post-release totals. Missing rows are not measured zero. Cluster membership overlaps.',
      'Historical summaries use their own saved inventories and fresh observations; partial or missing runs are not interpolated.']};
}
const pct=value=>value===null?'—':`${(value*100).toFixed(1)}%`;
const n=value=>value??'—';
const md=value=>String(n(value)).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\\|`*_[\]~]/g,'\\$&').replace(/[\r\n]/g,' ');
const groupHeaders=['dimension','group','guides','fresh','carried','uninspected','fresh_pass_no_mismatch','fresh_self_canonical','fresh_canonical_unreported','fresh_canonical_mismatch','fresh_not_confirmed','fresh_unknown_verdict','fresh_inspection_coverage','fresh_pass_rate','fresh_discovery_evidence','fresh_reported_unknown_url','fresh_discovery_unresolved','fresh_crawl_reported','fresh_crawl_timestamp_invalid','fresh_release_dated','fresh_crawl_on_or_after_release_date','fresh_observed_from','fresh_observed_through','returned_page_rows','returned_page_clicks','returned_page_impressions','returned_page_ctr','returned_page_position','performance_window_relations','selected','outside_selection','fresh_canonical_sitemap_reported','fresh_sitemap_evidence_available','fresh_referrer_evidence_available','fresh_mobile_crawler','fresh_desktop_crawler','fresh_other_or_unreported_crawler'];
const groupValues=g=>[g.dimension,g.key,g.guides,g.fresh,g.carried,g.uninspected,g.freshPassNoMismatch,g.freshSelfCanonical,g.freshCanonicalUnreported,g.freshCanonicalMismatch,g.freshNotConfirmed,g.freshUnknownVerdict,g.freshInspectionCoverage,g.freshPassRate,g.freshDiscoveryEvidence,g.freshReportedUnknownUrl,g.freshDiscoveryUnresolved,g.freshCrawlReported,g.freshCrawlTimestampInvalid,g.freshReleaseDated,g.freshCrawlOnOrAfterReleaseDate,g.freshObservedFrom,g.freshObservedThrough,g.pageRows,g.returnedPageMetrics?.clicks,g.returnedPageMetrics?.impressions,g.returnedPageMetrics?.ctr,g.returnedPageMetrics?.position,g.performanceWindowRelations.join(';'),g.selected,g.outsideSelection,g.freshCanonicalSitemapReported,g.freshSitemapEvidenceAvailable,g.freshReferrerEvidenceAvailable,g.freshMobileCrawler,g.freshDesktopCrawler,g.freshOtherOrUnreportedCrawler];
export function intelligenceFiles(report) {
  const {current,history}=report;
  const table=current.groups.filter(g=>g.dimension!=='cluster');
  const lines=['# GSC-2 — Release cohort intelligence','',`Run: ${md(current.id)} | Performance snapshot: ${md(current.capturedAt)}`,
    `28-day Search Analytics window: ${md(current.performanceWindow.startDate)} through ${md(current.performanceWindow.endDate)} (Pacific; final data requested).`,
    `Inspection scope: ${md(current.inspectionScope.mode)}${current.inspectionScope.selector?' / '+md(current.inspectionScope.selector):''}; ${current.inspectionScope.observed}/${current.inspectionScope.selected} selected observations, ${current.inspectionScope.pending} pending, ${current.inspectionScope.outsideSelection} outside selection.`,
    `Page-row cap reached: ${current.pageRowCapReached?'yes':'no (not proof of complete provider data)'}.`,'',
    '| Dimension / group | Guides | Fresh | Carried | Uninspected | Fresh PASS, no mismatch | Fresh mismatch | Fresh not confirmed | Fresh unknown verdict | PASS / fresh | Crawl timestamp reported |',
    '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|',
    ...table.map(g=>`| ${md(g.dimension)} / ${md(g.key)} | ${g.guides} | ${g.fresh} | ${g.carried} | ${g.uninspected} | ${g.freshPassNoMismatch} | ${g.freshCanonicalMismatch} | ${g.freshNotConfirmed} | ${g.freshUnknownVerdict} | ${pct(g.freshPassRate)} | ${g.freshCrawlReported} |`),
    '', '## Fresh inspection coverage reasons', '', '| Group | Provider coverage reason | Count |', '|---|---|---:|',
    ...table.filter(g=>g.dimension==='release').flatMap(g=>g.freshCoverageReasons.map(r=>`| ${md(g.key)} | ${md(r.reason)} | ${r.count} |`)),
    '', '## Fresh crawler and sitemap evidence', '', '| Group | Sitemap listed / evidence available | Mobile | Desktop | Other or unreported | Referrer evidence available |', '|---|---:|---:|---:|---:|---:|',
    ...table.filter(g=>g.dimension==='release').map(g=>`| ${md(g.key)} | ${g.freshCanonicalSitemapReported}/${g.freshSitemapEvidenceAvailable} | ${g.freshMobileCrawler} | ${g.freshDesktopCrawler} | ${g.freshOtherOrUnreportedCrawler} | ${g.freshReferrerEvidenceAvailable} |`),
    '', '## Returned page metrics (not matched publication age)', '',
    '| Group | Returned rows | Clicks | Impressions | Window relative to release |', '|---|---:|---:|---:|---|',
    ...table.filter(g=>['release','cohort'].includes(g.dimension)).map(g=>`| ${md(g.key)} | ${g.pageRows} | ${n(g.returnedPageMetrics?.clicks)} | ${n(g.returnedPageMetrics?.impressions)} | ${md(g.performanceWindowRelations.join('; '))} |`),
    '',`Historical runs included: ${history.length}. See cohort-history.csv for each run; no trend is asserted without comparable fresh coverage.`,'', '## Interpretation', '',...report.notes.map(v=>`- ${v}`),''];
  const guideHeaders=['url','locale','cohort','release','releaseDate','editorialPublished','editorialRevised','dateConflict','observationSource','observedAt','observationAgeFromReleaseDays','state','verdict','coverage','discovery','crawl','lastCrawl','crawlOnOrAfterReleaseDate','googleCanonical','userCanonical','robots','indexingState','fetchState','performanceWindowRelation','selectedForInspection','crawledAs','sitemapLinkCount','sitemapLinksOmitted','canonicalSitemapReported','referringLinkCount','referringLinksOmitted'];
  return {
    'intelligence.md':lines.join('\n'),
    'cohorts.csv':csv(groupHeaders,current.groups.map(groupValues)),
    'cohort-history.csv':csv(['run','captured_at','performance_start','performance_end','page_row_cap_reached',...groupHeaders],[...history,current].flatMap(r=>r.groups.map(g=>[r.id,r.capturedAt,r.performanceWindow.startDate,r.performanceWindow.endDate,r.pageRowCapReached,...groupValues(g)]))),
    'guide-indexing-intelligence.csv':csv([...guideHeaders,'returned_page_clicks','returned_page_impressions','returned_page_ctr','returned_page_position'],current.guides.map(g=>[...guideHeaders.map(k=>g[k]),g.pageMetrics?.clicks,g.pageMetrics?.impressions,g.pageMetrics?.ctr,g.pageMetrics?.position])),
    'intelligence.json':JSON.stringify(report,null,2)+'\n',
  };
}
