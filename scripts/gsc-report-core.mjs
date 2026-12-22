import { GscError } from './gsc-auth.mjs';
import { PROPERTY, dateWindow, request } from './gsc-connect.mjs';

export const CANONICAL = 'https://www.northwardmeridian.com';
const SITE = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(PROPERTY)}`;
const INSPECT = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';
export const SCHEMA = 1;
const DAY = 86400000;
const fail = message => { throw new GscError(message); };
export function dateShift(date, days) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date || !Number.isInteger(days)) fail('Invalid calendar date.');
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0,10);
}
export function windows(now = new Date()) {
  const endDate = dateWindow(now).endDate;
  return [7,28,90].flatMap(days => [false,true].map(previous => {
    const end = dateShift(endDate, previous ? -days : 0);
    return {id: `${days}d-${previous ? 'previous' : 'current'}`, startDate: dateShift(end,1-days), endDate:end};
  }));
}
export function inventoryFrom(guides, readPage) {
  const seen = new Set();
  return guides.filter(g => g.published).map(g => {
    if (!['en','es'].includes(g.locale) || !/^[-a-z0-9]+$/.test(g.slug) || g.href !== `${g.locale === 'es' ? '/es' : ''}/guides/${g.slug}` || seen.has(g.href) || !Array.isArray(g.clusters) || typeof g.title !== 'string') fail('Invalid or duplicate published guide identity.');
    seen.add(g.href);
    const source=readPage(g.href);
    const refs=[...source.matchAll(/\bdatePublished\s*:\s*(?:["'](\d{4}-\d{2}-\d{2})["']|(published)\b)/g)];
    if (refs.length !== 1) fail(`Expected one explicit datePublished for ${g.slug}.`);
    const literal=refs[0][1];
    const constants=literal?[]:[...source.matchAll(/\bpublished\s*=\s*["'](\d{4}-\d{2}-\d{2})["']/g)];
    if (!literal && constants.length!==1) fail(`Unresolved publication date for ${g.slug}.`);
    const published = dateShift(literal??constants[0][1],0), revised = dateShift(g.lastModified,0);
    return {slug:g.slug, url:CANONICAL+g.href, title:g.title, locale:g.locale, clusters:[...new Set(g.clusters)], published, revised, dateConflict:revised<published, toolType:g.tool?.type ?? null};
  });
}
export async function verifyProperty(token, fetcher = fetch) {
  const result = await request('Sites list','https://www.googleapis.com/webmasters/v3/sites',token,null,fetcher);
  const entry = result.siteEntry?.find(s => s.siteUrl === PROPERTY);
  if (!entry || !['siteOwner','siteFullUser','siteRestrictedUser'].includes(entry.permissionLevel)) fail('Expected Search Console property is not accessible.');
  return entry.permissionLevel;
}
export function metric(row) {
  if (!row || !Number.isSafeInteger(row.clicks) || !Number.isSafeInteger(row.impressions) || row.clicks < 0 || row.impressions < row.clicks || !Number.isFinite(row.position) || row.position < 0) fail('Invalid Search Analytics metrics.');
  return {clicks:row.clicks, impressions:row.impressions, ctr:row.impressions ? row.clicks/row.impressions : null, position:row.impressions ? row.position : null};
}
// Never average CTR or positions without their denominators. Missing rows stay null.
export function combine(rows) {
  if (!rows.length) return null;
  const clicks = rows.reduce((n,r)=>n+r.clicks,0), impressions = rows.reduce((n,r)=>n+r.impressions,0);
  return {clicks, impressions, ctr:impressions ? clicks/impressions : null, position:impressions ? rows.reduce((n,r)=>n+(r.position ?? 0)*r.impressions,0)/impressions : null};
}
export async function fetchRows(token, range, dimensions, {fetcher=fetch, rowLimit=25000, maxPages=4} = {}) {
  if (!Number.isInteger(rowLimit) || rowLimit < 1 || rowLimit > 25000 || !Number.isInteger(maxPages) || maxPages < 1 || maxPages > 4) fail('Invalid pagination bounds.');
  const {startDate,endDate} = range;
  dateShift(startDate,0); dateShift(endDate,0);
  if (startDate > endDate || !['','date','page','query','page,query'].includes(dimensions.join(','))) fail('Unsupported reporting query.');
  const aggregation = dimensions.includes('page') ? 'auto' : 'byProperty';
  const rows = [], seen = new Set(); let responseAggregation = null;
  for (let page=0; page<maxPages; page++) {
    const body = {startDate,endDate,dimensions,type:'web',dataState:'final',aggregationType:aggregation,rowLimit,startRow:page*rowLimit};
    const data = await request('Search Analytics',`${SITE}/searchAnalytics/query`,token,body,fetcher);
    if (!data || (data.rows !== undefined && !Array.isArray(data.rows))) fail('Invalid Search Analytics rows.');
    const actual = data.responseAggregationType ?? null;
    if (actual !== null && actual !== (dimensions.includes('page') ? 'byPage' : 'byProperty')) fail('Unexpected Search Analytics aggregation.');
    if (responseAggregation && actual && responseAggregation !== actual) fail('Inconsistent Search Analytics aggregation.');
    responseAggregation ??= actual;
    const batch = data.rows ?? [];
    if (batch.length > rowLimit) fail('Search Analytics response exceeded requested row limit.');
    for (const row of batch) {
      const keys = row.keys ?? [];
      if (!Array.isArray(keys) || keys.length !== dimensions.length || keys.some(k=>typeof k !== 'string' || !k.length)) fail('Invalid Search Analytics row keys.');
      if (dimensions[0] === 'date' && (dateShift(keys[0],0) < startDate || keys[0] > endDate)) fail('Date row outside requested window.');
      const key = JSON.stringify(keys);
      if (seen.has(key)) fail('Duplicate row across API pages; rerun snapshot.');
      seen.add(key); rows.push({keys,...metric(row)});
    }
    if (batch.length < rowLimit) return {dimensions,aggregation:responseAggregation,rows,capReached:false};
  }
  return {dimensions,aggregation:responseAggregation,rows,capReached:true};
}
export async function fetchPerformance(token, inventory, {now=new Date(), fetcher=fetch, log=()=>{}} = {}) {
  const ranges = windows(now), periods = {};
  // Independent period queries keep property-level metrics separate from page/query breakdowns.
  for (const range of ranges) {
    const total = await fetchRows(token,range,[],{fetcher});
    if (total.rows.length > 1) fail('Unexpected multiple property totals.');
    const pages = await fetchRows(token,range,['page'],{fetcher});
    const queries = await fetchRows(token,range,['query'],{fetcher});
    periods[range.id] = {range,total,pages,queries};
    log(`PASS ${range.id}: ${total.rows.length ? `${total.rows[0].clicks} clicks, ${total.rows[0].impressions} impressions` : 'no total returned'}; ${pages.rows.length} page rows; ${queries.rows.length} query rows`);
  }
  const dailyRange = {startDate:ranges.at(-1).startDate,endDate:ranges[0].endDate};
  const daily = await fetchRows(token,dailyRange,['date'],{fetcher});
  const pageQuery = await fetchRows(token,ranges[2],['page','query'],{fetcher}); // current 28 days only
  const maps = await request('Sitemaps',`${SITE}/sitemaps`,token,null,fetcher);
  const map = maps.sitemap?.find(s=>s.path===`${CANONICAL}/sitemap.xml`);
  if (!map) fail('Canonical sitemap not found.');
  return {schema:SCHEMA,property:PROPERTY,type:'web',dataState:'final',timezone:'America/Los_Angeles',capturedAt:now.toISOString(),inventory,periods,daily:{range:dailyRange,...daily},pageQuery,sitemap:{path:map.path,lastDownloaded:map.lastDownloaded??null,isPending:map.isPending??null,errors:map.errors??null,warnings:map.warnings??null,contents:Array.isArray(map.contents)?map.contents.map(c=>({type:c.type,submitted:c.submitted??null,indexed:c.indexed??null})):[]}};
}
// Store reported links locally without query strings, fragments or embedded credentials.
// Missing arrays stay null; a reported empty array stays empty. Omitted and duplicate
// entries are counted separately from retained distinct, redacted URLs.
function redactedLink(value) {
  if(typeof value!=='string'||!value.length||value.length>8192||/[\x00-\x20\x7f]/.test(value)) return null;
  try {
    const url=new URL(value);
    if(!['http:','https:'].includes(url.protocol)||url.username||url.password) return null;
    url.search='';url.hash='';return url.href;
  } catch { return null; }
}
function inspectionLinks(values) {
  if(values==null) return null;
  if(!Array.isArray(values)) fail('URL Inspection: invalid link evidence.');
  const urls=new Set();let omitted=0;
  for(const value of values) {
    const url=redactedLink(value);
    if(!url||urls.has(url)) omitted++;
    else urls.add(url);
  }
  return {urls:[...urls],omitted};
}
function validLinkEvidence(value) {
  return value==null || (typeof value==='object' && Array.isArray(value.urls) &&
    new Set(value.urls).size===value.urls.length && value.urls.every(u=>typeof u==='string'&&redactedLink(u)===u) &&
    Number.isSafeInteger(value.omitted)&&value.omitted>=0);
}
function validCrawler(value) {return value==null || (typeof value==='string'&&/^[A-Z][A-Z0-9_]{0,127}$/.test(value));}
export function validInspectionRow(row) {
  return row&&typeof row.url==='string'&&['pass','pass-canonical-mismatch','not-confirmed-indexed'].includes(row.status)&&typeof row.verdict==='string'&&typeof row.observedAt==='string'&&Number.isFinite(Date.parse(row.observedAt));
}
export function validateInspectionEvidence(row) {
  if(!validLinkEvidence(row.sitemaps)||!validLinkEvidence(row.referrers)||!validCrawler(row.crawledAs)||
     (row.canonicalSitemapReported!=null && (typeof row.canonicalSitemapReported!=='boolean'||!row.sitemaps||
      (row.canonicalSitemapReported&&!row.sitemaps.urls.includes(CANONICAL+'/sitemap.xml'))))) fail('Invalid saved inspection evidence.');
}
// A frozen selection is part of the performance snapshot, so a resumed run cannot
// silently expand to the portfolio after a crash or manifest edit.
export function inspectionTargets(snapshot) {
  const selection=snapshot.inspectionSelection;
  if(selection===undefined) return snapshot.inventory.map(g=>g.url);
  const known=new Set(snapshot.inventory.map(g=>g.url));
  if(!selection||typeof selection.selector!=='string'||!/^[A-Z0-9][A-Z0-9-]{0,127}$/.test(selection.selector)||
     !Array.isArray(selection.urls)||!selection.urls.length||new Set(selection.urls).size!==selection.urls.length||
     selection.urls.some(u=>!known.has(u))) fail('Invalid saved inspection selection.');
  return selection.urls;
}
export function inspectionScope(snapshot,inspection=null) {
  const targets=inspectionTargets(snapshot),observed=inspection?.rows.length??0;
  return {mode:snapshot.inspectionSelection?'targeted':inspection?.mode??'full',selector:snapshot.inspectionSelection?.selector??null,
    selected:targets.length,observed,pending:targets.length-observed,outsideSelection:snapshot.inventory.length-targets.length,
    selectedComplete:observed===targets.length};
}
export async function inspectGuide(token, guide, fetcher=fetch, now) {
  if (!/^https:\/\/www\.northwardmeridian\.com\/(?:es\/)?guides\/[a-z0-9-]+$/.test(guide.url)) fail('Unexpected inspection URL.');
  const result = await request('URL Inspection',INSPECT,token,{inspectionUrl:guide.url,siteUrl:PROPERTY,languageCode:'en-US'},fetcher);
  const index = result.inspectionResult?.indexStatusResult;
  if (!index || typeof index.verdict !== 'string') fail('URL Inspection: no index status returned.');
  const canonical = index.googleCanonical ?? null;
  const row={url:guide.url,observedAt:(now??new Date()).toISOString(),verdict:index.verdict,coverage:index.coverageState??null,googleCanonical:canonical,userCanonical:index.userCanonical??null,lastCrawl:index.lastCrawlTime??null,robots:index.robotsTxtState??null,indexingState:index.indexingState??null,fetchState:index.pageFetchState??null,status:index.verdict==='PASS' ? (canonical && canonical!==guide.url ? 'pass-canonical-mismatch' : 'pass') : 'not-confirmed-indexed',sitemaps:inspectionLinks(index.sitemap),referrers:inspectionLinks(index.referringUrls),crawledAs:index.crawledAs??null,canonicalSitemapReported:index.sitemap==null?null:index.sitemap.includes(CANONICAL+'/sitemap.xml')};
  validateInspectionEvidence(row);
  return row;
}
function validateDataset(dataset, dimensions, range) {
  if (!dataset || JSON.stringify(dataset.dimensions)!==JSON.stringify(dimensions) || !Array.isArray(dataset.rows) || typeof dataset.capReached!=='boolean') fail('Invalid saved dataset.');
  const expected=dimensions.includes('page')?'byPage':'byProperty';
  if (dataset.aggregation!==null && dataset.aggregation!==expected) fail('Invalid saved aggregation.');
  const seen=new Set();
  for(const r of dataset.rows) {
    if(!Array.isArray(r.keys)||r.keys.length!==dimensions.length||r.keys.some(k=>typeof k!=='string'||!k.length)) fail('Invalid saved row keys.');
    if(dimensions[0]==='date' && (dateShift(r.keys[0],0)<range.startDate || r.keys[0]>range.endDate)) fail('Saved date outside window.');
    const key=JSON.stringify(r.keys);if(seen.has(key)) fail('Duplicate saved row.');seen.add(key);
    const calculated=metric({...r,position:r.position??0});
    if(r.ctr!==calculated.ctr || r.position!==calculated.position || (r.impressions>0&&r.position===null)) fail('Invalid saved metric.');
  }
}
function validateSnapshot(snapshot) {
  if (!snapshot || snapshot.schema!==SCHEMA || snapshot.property!==PROPERTY || snapshot.type!=='web' || snapshot.dataState!=='final' || snapshot.timezone!=='America/Los_Angeles' || !Array.isArray(snapshot.inventory) || !snapshot.periods || !Number.isFinite(Date.parse(snapshot.capturedAt))) fail('Unsupported performance snapshot.');
  const ranges=windows(new Date(snapshot.capturedAt));
  if(Object.keys(snapshot.periods).length!==ranges.length) fail('Missing or unexpected performance window.');
  for(const range of ranges) {
    const p=snapshot.periods[range.id];
    if(!p || JSON.stringify(p.range)!==JSON.stringify(range)) fail('Invalid saved performance window.');
    validateDataset(p.total,[],range);validateDataset(p.pages,['page'],range);validateDataset(p.queries,['query'],range);
    if(p.total.rows.length>1) fail('Unexpected multiple property totals.');
  }
  const dailyRange={startDate:ranges.at(-1).startDate,endDate:ranges[0].endDate};
  if(JSON.stringify(snapshot.daily?.range)!==JSON.stringify(dailyRange)) fail('Invalid saved daily window.');
  validateDataset(snapshot.daily,['date'],dailyRange);validateDataset(snapshot.pageQuery,['page','query'],ranges[2]);
  if(snapshot.sitemap?.path!==`${CANONICAL}/sitemap.xml`) fail('Invalid saved sitemap.');
  for(const g of snapshot.inventory) {
    if(!g || !['en','es'].includes(g.locale) || typeof g.slug!=='string' || !/^[-a-z0-9]+$/.test(g.slug) || g.url!==`${CANONICAL}${g.locale==='es'?'/es':''}/guides/${g.slug}` || !Array.isArray(g.clusters) || g.clusters.some(c=>typeof c!=='string') || new Set(g.clusters).size!==g.clusters.length || typeof g.title!=='string') fail('Invalid saved guide.');
    dateShift(g.published,0);dateShift(g.revised,0);if(g.dateConflict!==(g.revised<g.published)) fail('Invalid saved publication conflict.');
  }
}
const byKey = dataset => new Map(dataset.rows.map(r=>[r.keys[0],r]));
const delta = (current,previous) => current && previous ? {clicks:current.clicks-previous.clicks,impressions:current.impressions-previous.impressions} : null;
export const DEFAULT_THRESHOLDS = Object.freeze({minAge:28,minImpressions:100,maxPosition:15,maxCtr:0.01,queryMin:10,overlapMin:5,watchImpressions:50,watchQueryMin:3,watchOverlapMin:2});
export function thresholdsFrom(input={}) {
  if (!input || typeof input!=='object' || Array.isArray(input) || Object.keys(input).some(k=>!Object.hasOwn(DEFAULT_THRESHOLDS,k))) fail('Invalid reporting thresholds.');
  const t={...DEFAULT_THRESHOLDS,...input};
  for(const [key,value] of Object.entries(t)) {
    if(!Number.isFinite(value) || (key==='maxCtr' ? value<=0||value>1 : !Number.isSafeInteger(value)||value<(key==='minAge'?0:1)||value>1000000)) fail('Invalid reporting threshold value.');
  }
  if(t.watchImpressions>t.minImpressions||t.watchQueryMin>t.queryMin||t.watchOverlapMin>t.overlapMin||t.maxPosition>100) fail('Invalid watchlist or position thresholds.');
  return t;
}
export function analyze(snapshot, inspection=null, {thresholds={},previousInspection=null}={}) {
  const t=thresholdsFrom(thresholds);
  validateSnapshot(snapshot);
  const {inventory,periods} = snapshot;
  const current=periods['28d-current'], previous=periods['28d-previous'];
  const currentPages=byKey(current.pages), previousPages=byKey(previous.pages), previousQueries=byKey(previous.queries);
  const known = new Set(inventory.map(g=>g.url));
  if (known.size!==inventory.length) fail('Duplicate snapshot inventory.');
  if (inspection && (inspection.schema!==SCHEMA || inspection.property!==PROPERTY || inspection.performanceId!==snapshot.id || !Array.isArray(inspection.rows) || new Set(inspection.rows.map(r=>r.url)).size!==inspection.rows.length || inspection.rows.some(r=>!validInspectionRow(r)||!known.has(r.url)))) fail('Inspection snapshot does not match performance inventory.');
  if(inspection?.carriedUrls!==undefined&&!Array.isArray(inspection.carriedUrls)) fail('Invalid carried inspection rows.');
  const carried=new Set(inspection?.carriedUrls??[]);
  if(inspection?.carriedUrls!==undefined && (!Array.isArray(inspection.carriedUrls)||carried.size!==inspection.carriedUrls.length||[...carried].some(url=>!inspection.rows.some(r=>r.url===url&&r.status==='pass')))) fail('Invalid carried inspection rows.');
  const targets=new Set(inspectionTargets(snapshot));
  if(inspection) {
    if((snapshot.inspectionSelection&&inspection.mode!=='targeted')||(!snapshot.inspectionSelection&&inspection.mode==='targeted')||inspection.rows.some(r=>!targets.has(r.url))) fail('Inspection rows do not match saved selection.');
    for(const row of inspection.rows) validateInspectionEvidence(row);
  }
  if(inspection?.mode!==undefined && (!['full','incremental','targeted'].includes(inspection.mode)||(inspection.mode!=='incremental'&&carried.size)||inspection.complete!==(inspection.rows.length===inventory.length)||!Array.isArray(inspection.carriedUrls))) fail('Invalid inspection mode or completeness.');
  const previousIndex=new Map((previousInspection?.rows??[]).map(r=>[r.url,r]));
  const guides = inventory.map(g=>{
    const m = currentPages.get(g.url)??null, p=previousPages.get(g.url)??null;
    const ageDays = Math.floor((Date.parse(current.range.endDate)-Date.parse(g.published))/DAY);
    return {...g,ageDays, current:m,previous:p,delta:delta(m,p),inspection:inspection?.rows.find(r=>r.url===g.url)??null,
      opportunity: m && !g.dateConflict && ageDays>=t.minAge && m.impressions>=t.minImpressions && m.position>=1 && m.position<=t.maxPosition && m.ctr!==null && m.ctr<t.maxCtr ? 'Review search intent / title and snippet' : null};
  });
  for(const g of guides) {
    g.inspectionSource=g.inspection?(carried.has(g.url)?'carried':'fresh'):'not-inspected';
    const old=previousIndex.get(g.url);
    g.indexChange=g.inspectionSource==='fresh'&&old&&Date.parse(g.inspection.observedAt)>Date.parse(old.observedAt)&&(g.inspection.status!==old.status||g.inspection.coverage!==old.coverage||g.inspection.googleCanonical!==old.googleCanonical)?{previousStatus:old.status,previousCoverage:old.coverage,previousCanonical:old.googleCanonical,previousObservedAt:old.observedAt}:null;
    g.watch=Boolean(g.current&&!g.dateConflict&&g.ageDays>=0&&!g.opportunity&&g.current.impressions>=t.watchImpressions&&g.current.position>=1&&g.current.position<=t.maxPosition&&g.current.ctr!==null&&g.current.ctr<t.maxCtr);
  }
  const groups = (label, pick) => [...new Set(guides.flatMap(pick))].sort().map(key=>{
    const members=guides.filter(g=>pick(g).includes(key));
    return {group:label,key,guides:members.length,observed:members.filter(g=>g.current).length,previousObserved:members.filter(g=>g.previous).length,current:combine(members.flatMap(g=>g.current?[g.current]:[])),previous:combine(members.flatMap(g=>g.previous?[g.previous]:[]))};
  });
  const queries = current.queries.rows.map(q=>{
    const p=previousQueries.get(q.keys[0])??null;
    return {query:q.keys[0],current:q,previous:p,delta:delta(q,p),emerging:q.impressions>=t.queryMin && (!p || q.impressions>=2*p.impressions && q.impressions-p.impressions>=t.queryMin), watch:q.impressions>=t.watchQueryMin && (!p || q.impressions>=2*p.impressions && q.impressions-p.impressions>=t.watchQueryMin)};
  });
  const perQuery=new Map(), perPage=new Map();
  for (const r of snapshot.pageQuery.rows) if (known.has(r.keys[0]) && r.impressions>=t.watchOverlapMin) {
    const list=perQuery.get(r.keys[1])??[]; list.push(r); perQuery.set(r.keys[1],list);
    const pageRows=perPage.get(r.keys[0])??[]; pageRows.push(r); perPage.set(r.keys[0],pageRows);
  }
  const overlapFor=min=>[...perQuery].map(([q,r])=>[q,r.filter(x=>x.impressions>=min)]).filter(([,r])=>r.length>=2).map(([query,r])=>({query,pages:r.map(x=>({url:x.keys[0],impressions:x.impressions,clicks:x.clicks})),impressions:r.reduce((n,x)=>n+x.impressions,0)})).sort((a,b)=>b.impressions-a.impressions);
  const overlap=overlapFor(t.overlapMin), watchOverlap=overlapFor(t.watchOverlapMin).filter(r=>!overlap.some(o=>o.query===r.query));
  for(const g of guides) g.topQueries=(perPage.get(g.url)??[]).sort((x,y)=>y.impressions-x.impressions).slice(0,3).map(r=>({query:r.keys[1],impressions:r.impressions,clicks:r.clicks}));
  const observedDays=snapshot.daily.rows.map(r=>r.keys[0]).sort();
  return {thresholds:t,watchOverlap,inspectionFresh:guides.filter(g=>g.inspectionSource==='fresh').length,inspectionCarried:carried.size,indexChanges:guides.filter(g=>g.indexChange),guides,groups:[...groups('locale',g=>[g.locale]),...groups('cluster',g=>g.clusters.length?g.clusters:['(unclustered)'])],queries,overlap,opportunities:guides.filter(g=>g.opportunity).sort((a,b)=>b.current.impressions-a.current.impressions),otherPages:current.pages.rows.filter(r=>!known.has(r.keys[0])),observedDays,index:{pass:guides.filter(g=>g.inspection?.status==='pass').length,mismatch:guides.filter(g=>g.inspection?.status==='pass-canonical-mismatch').length,notConfirmed:guides.filter(g=>g.inspection?.status==='not-confirmed-indexed').length,uninspected:guides.filter(g=>!g.inspection).length}};
}
// Protect spreadsheet users against formula injection from search queries or URLs.
export function csvCell(value) {
  if (value===null || value===undefined) return '';
  let text=String(value);
  if (typeof value==='string' && (/^[\s\uFEFF]*[=+\-@]/u.test(text) || /^[\t\r\n]/.test(text))) text="'"+text;
  return `"${text.replaceAll('"','""')}"`;
}
export function csv(headers, rows) { return [headers,...rows].map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n'; }
const md = v => String(v??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\\|`*_[\]~]/g,'\\$&').replace(/[\r\n]/g,' ');
const count = v => v??'—';
const pct = v => v==null?'—':`${(100*v).toFixed(2)}%`;
const pos = v => v==null?'—':v.toFixed(2);
const vals = m => [count(m?.clicks),count(m?.impressions),pct(m?.ctr),pos(m?.position)];
const guideLink = g => ({guide:g});
const cell = v => v?.guide ? `[${md(v.guide.title)}](${v.guide.url})` : md(v);
const table = (head,rows) => [head.map(md),head.map(()=> '---'),...rows.map(r=>r.map(cell))].map(r=>`| ${r.join(' | ')} |`).join('\n');
export function markdown(snapshot, analysis, inspection=null) {
  const a=analysis, current=snapshot.periods['28d-current'], m=current.total.rows[0];
  const capped=Object.values(snapshot.periods).flatMap(p=>[p.total,p.pages,p.queries]).some(d=>d.capReached)||snapshot.pageQuery.capReached||snapshot.daily.capReached;
  return `# Northward Meridian — Search performance\n\nSnapshot ${md(snapshot.id)} | ${md(snapshot.capturedAt)} | Web search, Pacific calendar, final data requested. Latest date with a returned daily row: ${md(a.observedDays.at(-1)??'none')}.\n\n## 1. Site performance\n\n${table(['Window','Start','End','Days returned','Clicks','Impressions','CTR','Avg position'],Object.values(snapshot.periods).map(p=>[p.range.id,p.range.startDate,p.range.endDate,a.observedDays.filter(d=>d>=p.range.startDate&&d<=p.range.endDate).length,...vals(p.total.rows[0])]))}\n\n${table(['Comparison','Click change','Impression change'],[7,28,90].map(n=>{const d=delta(snapshot.periods[`${n}d-current`].total.rows[0],snapshot.periods[`${n}d-previous`].total.rows[0]);return [`${n} days vs preceding`,count(d?.clicks),count(d?.impressions)];}))}\n\n28-day progress: ${m?`${m.clicks}/100 initial clicks; ${m.clicks}/1,000 longer-term clicks (rolling window, not calendar month).`:'No property total returned.'} Other milestones (consenting tool sessions, referring domains, daily visitors, retention, revenue) require other sources; not measured here.\n\n## 2. Product performance (current 28 days)\n\n${table(['Guide','Age days','Clicks','Impressions','CTR','Position','Previous clicks'],[...a.guides].filter(g=>g.current).sort((x,y)=>y.current.impressions-x.current.impressions).slice(0,15).map(g=>[guideLink(g),g.ageDays,...vals(g.current),count(g.previous?.clicks)]))}\n\n${a.guides.filter(g=>g.current).length}/${a.guides.length} published guides have returned page rows. ${a.otherPages.length} other page rows (${vals(combine(a.otherPages))[0]} clicks, ${vals(combine(a.otherPages))[1]} impressions at page aggregation) are excluded from guide aggregates and retained in the raw data. See guides.csv for all guides. Negative age means published after the performance cutoff. ${a.guides.filter(g=>g.dateConflict).length} guide(s) have a revision date before the declared publication date; these are excluded from opportunity flags, not silently corrected.\n\n${table(['Group','Name','Guides','Observed','Clicks','Impressions','CTR','Position'],a.groups.map(g=>[g.group,g.key,g.guides,g.observed,...vals(g.current)]))}\n\nCluster membership may overlap; do not sum clusters or compare page-level sums directly with property totals. Positions are impression-weighted, not simple means.\n\n## 3. Review candidates, not verified defects\n\n${table(['Guide','Age days','Impressions','CTR','Position','Top returned queries (watch threshold)','Suggested review'],a.opportunities.slice(0,15).map(g=>[guideLink(g),g.ageDays,g.current.impressions,pct(g.current.ctr),pos(g.current.position),g.topQueries.map(q=>`${q.query} (${q.impressions})`).join('; '),g.opportunity]))}\n\nHeuristic: at least ${a.thresholds.minAge} days old, ${a.thresholds.minImpressions} impressions, average position 1–${a.thresholds.maxPosition} and CTR below ${pct(a.thresholds.maxCtr)}. Inspect actual queries, search results and intent before edits; no automatic changes.\n\n### Emerging observed queries\n\n${table(['Query','Impressions','Previous impressions','Clicks'],a.queries.filter(q=>q.emerging).sort((x,y)=>y.current.impressions-x.current.impressions).slice(0,15).map(q=>[q.query,q.current.impressions,count(q.previous?.impressions),q.current.clicks]))}\n\nAt least ${a.thresholds.queryMin} impressions and either absent from returned previous rows or at least doubled with a gain of ${a.thresholds.queryMin}. Absence does not prove a new query.\n\n### Potential query overlap\n\n${table(['Query','Reported page impressions','Guide URLs'],a.overlap.slice(0,15).map(r=>[r.query,r.impressions,r.pages.map(p=>p.url).join('; ')]))}\n\nAt least two registered URLs with ${a.thresholds.overlapMin} impressions each in returned page-query data. Not proof of harmful cannibalization.\n\n### Early-signal watchlist (monitor only)\n\nAt least ${a.thresholds.watchImpressions} impressions, position 1–${a.thresholds.maxPosition}, CTR below ${pct(a.thresholds.maxCtr)}, no maturity requirement other than published by cutoff. Established review candidates excluded.\n\n${table(['Guide','Age days','Impressions','CTR','Position'],a.guides.filter(g=>g.watch).sort((x,y)=>y.current.impressions-x.current.impressions).slice(0,15).map(g=>[guideLink(g),g.ageDays,g.current.impressions,pct(g.current.ctr),pos(g.current.position)]))}\n\n${table(['Early query','Impressions','Previous impressions'],a.queries.filter(q=>q.watch&&!q.emerging).sort((x,y)=>y.current.impressions-x.current.impressions).slice(0,15).map(q=>[q.query,q.current.impressions,count(q.previous?.impressions)]))}\n\n${table(['Early overlap query','Reported page impressions','Guide URLs'],a.watchOverlap.slice(0,15).map(r=>[r.query,r.impressions,r.pages.map(p=>p.url).join('; ')]))}\n\nEarly query/overlap thresholds: ${a.thresholds.watchQueryMin} and ${a.thresholds.watchOverlapMin} impressions respectively; query growth uses the same doubling and absolute-gain rule. Preliminary signals only.\n\n## 4. Indexed URL observations\n\nInspection: ${inspection?`${inspection.rows.length} of ${a.guides.length} have observations (${a.inspectionFresh} fresh, ${a.inspectionCarried} carried with original timestamps; mode ${inspection.mode??'full'}); ${a.index.pass} PASS, ${a.index.mismatch} PASS with differing Google canonical, ${a.index.notConfirmed} other verdict, ${a.index.uninspected} not inspected.`:'Not collected for this snapshot.'} ${snapshot.inspectionSelection?`Target ${md(snapshot.inspectionSelection.selector)}: ${inspectionScope(snapshot,inspection).observed}/${inspectionScope(snapshot,inspection).selected} selected observations; ${inspectionScope(snapshot,inspection).outsideSelection} outside selection (not a negative verdict). `:''}PASS is Google's stored index verdict, not a live page test. Carried results are historical and do not confirm present status. See indexing.csv for exact verdict, coverage, canonical and observation time.\n\nSitemap ${md(snapshot.sitemap.path)}: last read ${md(snapshot.sitemap.lastDownloaded)}, pending ${md(snapshot.sitemap.isPending)}, errors ${md(snapshot.sitemap.errors)}. Sitemap inclusion is not indexing.\n\n${table(['Guide','Verdict','Coverage','Google canonical','Source','Observed at'],a.guides.filter(g=>g.inspection&&g.inspection.status!=='pass').slice(0,20).map(g=>[guideLink(g),g.inspection.verdict,g.inspection.coverage,g.inspection.googleCanonical,g.inspectionSource,g.inspection.observedAt]))}\n\n### Indexing changes (fresh observations vs previous available snapshot)\n\n${a.indexChanges.length?table(['Guide','Previous status','Current status','Previous coverage','Current coverage','Previous canonical','Current canonical','Previous observation'],a.indexChanges.map(g=>[guideLink(g),g.indexChange.previousStatus,g.inspection.status,g.indexChange.previousCoverage,g.inspection.coverage,g.indexChange.previousCanonical,g.inspection.googleCanonical,g.indexChange.previousObservedAt])):'No changes observed, or no comparable earlier observation. Carried rows are not evidence of unchanged indexing.'}\n\n## 5. Interpretation and actions\n\n- ${capped?'At least one retrieval reached the local pagination cap; treat breakdowns as incomplete.':'No local pagination cap reached; Google may still omit rows.'}\n- Missing rows are shown as blank/—, not zero. Daily gaps may mean no data or unavailable data. Requested periods may extend before site history; use observed dates and guide ages when comparing.\n- Query/page-query details may omit anonymized or lower-ranked rows. Property, page and query totals are not interchangeable.\n- Prioritize search-intent review for listed candidates, inspect indexing/canonical exceptions, and use observed demand to choose distribution and product improvements.\n- Compare successive snapshots cautiously; rolling windows overlap. No causality, forecasts or full-portfolio indexing claim is made.\n- Owner-local report; query strings can contain sensitive text. Do not publish or commit raw exports.\n`;
}
export function reportFiles(snapshot, analysis, inspection=null) {
  const m=r=>[r?.clicks,r?.impressions,r?.ctr,r?.position];
  return {
    'weekly.md':markdown(snapshot,analysis,inspection),
    'guides.csv':csv(['slug','url','locale','clusters','published','revised','date_conflict','age_days','clicks_28d','impressions_28d','ctr_28d_fraction','position_28d','previous_clicks','previous_impressions','previous_ctr_fraction','previous_position','opportunity','title','watch'],analysis.guides.map(g=>[g.slug,g.url,g.locale,g.clusters.join(';'),g.published,g.revised,g.dateConflict,g.ageDays,...m(g.current),...m(g.previous),g.opportunity,g.title,g.watch])),
    'groups.csv':csv(['group','key','guides','observed','previous_observed','clicks','impressions','ctr_fraction','position','previous_clicks','previous_impressions','previous_ctr_fraction','previous_position'],analysis.groups.map(g=>[g.group,g.key,g.guides,g.observed,g.previousObserved,...m(g.current),...m(g.previous)])),
    'queries.csv':csv(['query','clicks','impressions','ctr_fraction','position','previous_clicks','previous_impressions','previous_ctr_fraction','previous_position','emerging_observed'],analysis.queries.map(q=>[q.query,...m(q.current),...m(q.previous),q.emerging])),
    'daily.csv':csv(['date','clicks','impressions','ctr_fraction','position'],[...snapshot.daily.rows].sort((a,b)=>a.keys[0].localeCompare(b.keys[0])).map(r=>[r.keys[0],...m(r)])),
    'page-query.csv':csv(['page','query','clicks','impressions','ctr_fraction','position'],snapshot.pageQuery.rows.map(r=>[...r.keys,...m(r)])),
    'indexing.csv':csv(['url','status','verdict','coverage','google_canonical','user_canonical','last_crawl','observed_at','robots','indexing_state','fetch_state','observation_source','previous_status','previous_observed_at'],analysis.guides.map(g=>{const r=g.inspection;return [g.url,r?.status??'not-inspected',r?.verdict,r?.coverage,r?.googleCanonical,r?.userCanonical,r?.lastCrawl,r?.observedAt,r?.robots,r?.indexingState,r?.fetchState,g.inspectionSource,g.indexChange?.previousStatus,g.indexChange?.previousObservedAt];})),
    'pages-all-periods.csv':csv(['window','page','clicks','impressions','ctr_fraction','position'],Object.values(snapshot.periods).flatMap(p=>p.pages.rows.map(r=>[p.range.id,r.keys[0],...m(r)]))),
    'queries-all-periods.csv':csv(['window','query','clicks','impressions','ctr_fraction','position'],Object.values(snapshot.periods).flatMap(p=>p.queries.rows.map(r=>[p.range.id,r.keys[0],...m(r)]))),
    'periods.csv':csv(['window','start','end','clicks','impressions','ctr_fraction','position'],Object.values(snapshot.periods).map(p=>[p.range.id,p.range.startDate,p.range.endDate,...m(p.total.rows[0])])),
  };
}
