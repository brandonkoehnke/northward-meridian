import { readFile, writeFile, mkdir, readdir, rename, rm, realpath } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { guides } from '../lib/guides.ts';
import { GscError, parseClient, readRecord, exchangeToken, saveRecord } from './gsc-auth.mjs';
import { PROPERTY, credentialDirectory } from './gsc-connect.mjs';
import { SCHEMA, inventoryFrom, verifyProperty, fetchPerformance, inspectGuide, analyze, reportFiles, thresholdsFrom, inspectionTargets, inspectionScope, validInspectionRow, validateInspectionEvidence } from './gsc-report-core.mjs';

import { buildIntelligence, intelligenceFiles, selectCohort } from './gsc-intelligence-core.mjs';
import { buildLifecycle, lifecycleFiles } from './gsc-lifecycle-core.mjs';
import { buildFindings, findingsFiles } from './gsc-findings-core.mjs';
import { dashboardData, dashboardHtml } from './gsc-dashboard-core.mjs';

const REPO = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ROOT = path.join(REPO,'analytics','gsc');
const ID = /^\d{8}T\d{9}Z-[a-f0-9]{8}$/;
const error = message => { throw new GscError(message); };
export function parseArgs(args) {
  const [command,...options]=args;
  if (!['fetch','inspect','report','weekly','intelligence','lifecycle','findings','dashboard','review'].includes(command)) error('Usage: gsc-report.mjs fetch|inspect|report|weekly|intelligence|lifecycle|findings|dashboard|review [--run ID] [--limit N] [--full | --cohort ID (weekly only)]');
  let run=null, limit=200, full=false, cohort=null;
  const seen=new Set();
  for(let i=0;i<options.length;) {
    const key=options[i++];
    if(seen.has(key)) error('Duplicate option.'); seen.add(key);
    if(key==='--full'&&command==='weekly') {full=true;continue;}
    const value=options[i++];
    if(key==='--run' && ['inspect','report','intelligence','lifecycle','findings','dashboard','review'].includes(command) && ID.test(value??'')) run=value;
    else if(key==='--limit' && ['inspect','weekly'].includes(command) && /^\d+$/.test(value??'') && +value>=1 && +value<=200) limit=+value;
    else if(key==='--cohort' && command==='weekly' && /^[A-Z0-9][A-Z0-9-]{0,127}$/.test(value??'')) cohort=value;
    else error('Invalid command option.');
  }
  if(full&&cohort) error('Full and cohort inspection modes are mutually exclusive.');
  return {command,run,limit,full,...(cohort?{cohort}:{})};
}
export function runId(now=new Date()) { return now.toISOString().replaceAll('-','').replaceAll(':','').replace('.','')+'-'+randomBytes(4).toString('hex'); }
async function atomic(file, text) {
  const temp=`${file}.${randomBytes(8).toString('hex')}.tmp`;
  try { await writeFile(temp,text,{flag:'wx',mode:0o600}); await rename(temp,file); }
  finally { await rm(temp,{force:true}).catch(()=>{}); }
}
const json=(file,value)=>atomic(file,JSON.stringify(value,null,2)+'\n');
async function readJson(file,optional=false) {
  let raw;
  try { raw=await readFile(file,'utf8'); } catch(e) { if(optional&&e.code==='ENOENT') return null; error('Snapshot file is missing or unreadable.'); }
  try { return JSON.parse(raw); } catch { error('Invalid snapshot JSON.'); }
}
async function checkedRoot() {
  // Reject redirected output paths (e.g. a junction into a shared/committed directory).
  await mkdir(ROOT,{recursive:true});
  const expected=path.join(await realpath(REPO),'analytics','gsc');
  if(path.relative(expected,await realpath(ROOT))!=='') error('Output directory must not be redirected.');
}
async function resolveRun(id) {
  if(!id) {
    const dirs=(await readdir(ROOT,{withFileTypes:true})).filter(d=>d.isDirectory()&&ID.test(d.name)).map(d=>d.name).sort().reverse();
    for(const candidate of dirs) { if(await readJson(path.join(ROOT,candidate,'performance.json'),true)) {id=candidate;break;} }
  }
  if(!id||!ID.test(id)) error('No performance snapshot found. Run gsc:fetch first.');
  const dir=path.join(ROOT,id);
  if(path.relative(dir,await realpath(dir))!=='') error('Snapshot directory must not be redirected.');
  const snapshot=await readJson(path.join(dir,'performance.json'));
  if(snapshot.id!==id) error('Snapshot ID mismatch.');
  analyze(snapshot); // reject mismatched schema/property before using any URLs
  return {dir,snapshot};
}
async function historyFor(snapshot,{all=false}={}) {
  const dirs=(await readdir(ROOT,{withFileTypes:true})).filter(d=>d.isDirectory()&&ID.test(d.name)&&d.name<snapshot.id).map(d=>d.name).sort().reverse();
  const history=[];
  for(const id of dirs) {
    const dir=path.join(ROOT,id);
    if(path.relative(dir,await realpath(dir))!=='') error('Historical snapshot directory must not be redirected.');
    const performance=await readJson(path.join(dir,'performance.json'),true);
    const index=await readJson(path.join(dir,'index.json'),true);
    if(!performance||(!index&&!all)) continue;
    if(performance.id!==id) error('Historical snapshot ID mismatch.');
    analyze(performance,index);
    history.push({snapshot:performance,index});
    if(!all&&index.complete&&index.rows.length===performance.inventory.length&&(index.mode??'full')==='full') break;
  }
  return history;
}
const DAY=86400000;
// Only a complete full scan starts the 30-day cycle. Reuse the newest available
// prior observation per URL, and never reuse an exception, changed or stale guide.
export function planInspection(snapshot,history=[],forceFull=false,now=new Date()) {
  analyze(snapshot);
  const prior=history[0];
  if(snapshot.inspectionSelection) {
    if(forceFull) error('Cannot expand a frozen targeted run. Create a new full snapshot.');
    return {schema:SCHEMA,property:PROPERTY,performanceId:snapshot.id,rows:[],complete:false,mode:'targeted',carriedUrls:[],baselineId:prior?.snapshot.id??null};
  }
  const fullScan=history.find(h=>h.index.complete&&h.index.rows.length===h.snapshot.inventory.length&&(h.index.mode??'full')==='full');
  const fullAge=fullScan?(now-Date.parse(fullScan.snapshot.capturedAt))/DAY:Infinity;
  const full=forceFull||!fullScan||fullAge<0||fullAge>=30;
  const rows=[];
  if(!full) for(const guide of snapshot.inventory) {
    const source=history.find(h=>h.index.rows.some(r=>r.url===guide.url));
    if(!source) continue;
    const row=source.index.rows.find(r=>r.url===guide.url);
    const old=source.snapshot.inventory.find(g=>g.url===guide.url);
    const age=(now-Date.parse(row.observedAt))/DAY;
    if(old&&old.published===guide.published&&old.revised===guide.revised&&old.title===guide.title&&!guide.dateConflict&&row.status==='pass'&&age>=0&&age<30) rows.push({...row});
  }
  return {schema:SCHEMA,property:PROPERTY,performanceId:snapshot.id,rows,complete:rows.length===snapshot.inventory.length,mode:full?'full':'incremental',carriedUrls:rows.map(r=>r.url),baselineId:prior?.snapshot.id??null};
}
async function localAccess() {
  const dir=await credentialDirectory();
  const client=parseClient(await readFile(path.join(dir,'oauth-client.json'),'utf8').catch(()=>error('Desktop OAuth client missing or unreadable.')));
  const file=path.join(dir,'refresh-token.dpapi');
  const record=await readRecord(file,client.id);
  const tokens=await exchangeToken(client,{grant_type:'refresh_token',refresh_token:record.refresh},record);
  await verifyProperty(tokens.access);
  await saveRecord(file,client.id,tokens.record);
  return tokens.access;
}
function currentInventory() {return inventoryFrom(guides,href=>readFileSync(path.join(REPO,'app',href.slice(1),'page.tsx'),'utf8'));}
async function collect(token, inventory=currentInventory(), selection=null) {
  if(!inventory.length) error('No published guides found.');
  const now=new Date(), id=runId(now);
  const snapshot={id,...await fetchPerformance(token,inventory,{now,log:console.log}),...(selection?{inspectionSelection:selection}:{})};
  analyze(snapshot);
  const dir=path.join(ROOT,id);
  await mkdir(dir,{mode:0o700});
  await json(path.join(dir,'performance.json'),snapshot);
  console.log(`PASS performance snapshot ${id}; ${inventory.length} published guides.`);
  return {dir,snapshot};
}
// Inspection is serial, bounded and resumable. Stop on non-retryable or repeated failure; the
// completed observations survive, while unchecked URLs remain explicitly unknown.
export async function inspectRemaining(snapshot, prior, limit, token, {inspect=inspectGuide, persist=async()=>{}, pause=()=>delay(250), retryPause=()=>delay(1500), log=()=>{}, clock=()=>Date.now()}={}) {
  analyze(snapshot,prior);
  if(!Number.isInteger(limit)||limit<1||limit>200) error('Inspection limit must be 1–200.');
  const result=prior??(snapshot.inspectionSelection?planInspection(snapshot):{schema:SCHEMA,property:PROPERTY,performanceId:snapshot.id,rows:[],complete:false});
  const targets=new Set(inspectionTargets(snapshot));
  const pending=snapshot.inventory.filter(g=>targets.has(g.url)&&!result.rows.some(r=>r.url===g.url));
  const batch=pending.slice(0,limit), started=clock();
  let done=0;
  log(`Inspection ${result.mode??'full'}: ${result.rows.length}/${targets.size} selected have observations; ${snapshot.inventory.length-targets.size} outside selection; ${result.carriedUrls?.length??0} carried; ${batch.length} fresh URLs planned (${pending.length} pending).`);
  await persist(result);
  for(const guide of batch) {
    log(`Inspecting ${done+1}/${batch.length} (portfolio ${result.rows.length}/${snapshot.inventory.length}): ${guide.slug}; request timeout 30s.`);
    let observation;
    try { observation=await inspect(token,guide); }
    catch(e) {
      // Retry only bounded transient failures; 429/403/401 stop immediately.
      if(!(e instanceof GscError)||!/^URL Inspection: (network request failed\.|HTTP 5\d\d\.)/.test(e.message)) throw e;
      log('Transient inspection failure; retrying once after backoff.');
      await retryPause(); observation=await inspect(token,guide);
    }
    if(!validInspectionRow(observation)||observation.url!==guide.url) error('Invalid or mismatched inspection response.');
    validateInspectionEvidence(observation);
    result.rows.push(observation);
    result.complete=result.rows.length===snapshot.inventory.length;
    await persist(result);
    done++;
    const elapsed=Math.max(0,(clock()-started)/1000);
    log(`Saved ${done}/${batch.length}; portfolio ${result.rows.length}/${snapshot.inventory.length}; elapsed ${Math.round(elapsed)}s; batch ETA ~${Math.round(elapsed/done*(batch.length-done))}s.`);
    if(done<batch.length) await pause();
  }
  result.complete=result.rows.length===snapshot.inventory.length;
  await persist(result);
  return result;
}
async function inspectRun(token, run, limit, full=false) {
  const {dir,snapshot}=run, file=path.join(dir,'index.json');
  const prior=await readJson(file,true)??planInspection(snapshot,await historyFor(snapshot),full);
  const result=await inspectRemaining(snapshot,prior,limit,token,{persist:value=>json(file,value),log:console.log});
  const scope=inspectionScope(snapshot,result);
  console.log(`${scope.selectedComplete?'PASS':'PARTIAL'} ${scope.mode} inspection: ${scope.observed}/${scope.selected} selected with observations (${result.carriedUrls?.length??0} carried); ${scope.pending} pending, ${scope.outsideSelection} outside selection. Remaining URLs are not inspected, not unindexed.`);
  return result;
}
async function report(run) {
  const {dir,snapshot}=run, inspection=await readJson(path.join(dir,'index.json'),true);
  const history=await historyFor(snapshot);
  const comparisonHistory=inspection?.baselineId ? history.filter(h=>h.snapshot.id<=inspection.baselineId) : history;
  const priorRows=new Map();
  for(const h of comparisonHistory) for(const row of h.index.rows) if(!priorRows.has(row.url)) priorRows.set(row.url,row);
  const previous={rows:[...priorRows.values()]};
  const thresholds=thresholdsFrom(await readJson(path.join(ROOT,'thresholds.json'),true)??{});
  const result=analyze(snapshot,inspection,{thresholds,previousInspection:previous});
  const files=reportFiles(snapshot,result,inspection);
  for(const [name,content] of Object.entries(files)) await atomic(path.join(dir,name),content);
  await json(path.join(dir,'analysis.json'),result);
  // A compact review receipt intentionally omits raw queries, non-guide URLs and credentials.
  await json(path.join(dir,'summary.json'),{id:snapshot.id,capturedAt:snapshot.capturedAt,property:snapshot.property,periods:Object.values(snapshot.periods).map(p=>({range:p.range,total:p.total.rows[0]??null,observedDays:result.observedDays.filter(d=>d>=p.range.startDate&&d<=p.range.endDate).length,pageRows:p.pages.rows.length,queryRows:p.queries.rows.length,capReached:[p.total,p.pages,p.queries].some(d=>d.capReached)})),guideCount:result.guides.length,guidesWithPageRows:result.guides.filter(g=>g.current).length,index:result.index,inspectionFresh:result.inspectionFresh,inspectionCarried:result.inspectionCarried,indexChanges:result.indexChanges.map(g=>({slug:g.slug,previousStatus:g.indexChange.previousStatus,currentStatus:g.inspection.status})),thresholds:result.thresholds,watchGuideCount:result.guides.filter(g=>g.watch).length,watchQueryCount:result.queries.filter(q=>q.watch&&!q.emerging).length,watchOverlapCount:result.watchOverlap.length,sitemap:{lastDownloaded:snapshot.sitemap.lastDownloaded,isPending:snapshot.sitemap.isPending,errors:snapshot.sitemap.errors},opportunities:result.opportunities.slice(0,15).map(g=>({slug:g.slug,ageDays:g.ageDays,clicks:g.current.clicks,impressions:g.current.impressions,ctr:g.current.ctr,position:g.current.position})),dateConflicts:result.guides.filter(g=>g.dateConflict).map(g=>({slug:g.slug,published:g.published,revised:g.revised})),emergingQueryCount:result.queries.filter(q=>q.emerging).length,potentialOverlapCount:result.overlap.length});
  console.log(`PASS reports generated: ${path.relative(REPO,dir)} (${Object.keys(files).length+2} report files).`);
  console.log('Owner-local data; do not commit or publish raw search queries.');
}
async function intelligence(run) {
  const {dir,snapshot}=run;
  const inspection=await readJson(path.join(dir,'index.json'),true);
  const manifest=await readJson(path.join(REPO,'analytics','gsc-release-cohorts.json'));
  const result=buildIntelligence(snapshot,inspection,await historyFor(snapshot,{all:true}),manifest);
  for(const [name,content] of Object.entries(intelligenceFiles(result))) await atomic(path.join(dir,name),content);
  const release=result.current.groups.find(g=>g.dimension==='release'&&g.key==='CONTENT-9');
  if(release) console.log(`CONTENT-9: ${release.guides} guides; ${release.fresh} fresh, ${release.carried} carried, ${release.uninspected} uninspected; ${release.freshPassNoMismatch} fresh PASS without reported mismatch; ${release.freshCrawlReported} fresh reported crawl timestamps.`);
  console.log(`PASS cohort intelligence generated: ${path.relative(REPO,dir)}; ${result.history.length} earlier snapshots. Offline; no API or indexing request.`);
}
async function lifecycle(run) {
  const {dir,snapshot}=run;
  const inspection=await readJson(path.join(dir,'index.json'),true);
  const manifest=await readJson(path.join(REPO,'analytics','gsc-release-cohorts.json'));
  const result=buildLifecycle(snapshot,inspection,await historyFor(snapshot,{all:true}),manifest);
  for(const [name,content] of Object.entries(lifecycleFiles(result))) await atomic(path.join(dir,name),content);
  const all=result.groups.find(g=>g.dimension==='portfolio');
  const release=result.groups.find(g=>g.dimension==='release'&&g.key==='CONTENT-9');
  for(const g of [all,release].filter(Boolean)) console.log(`${g.key}: ${g.observed}/${g.guides} latest known; ${g.selectedFresh} fresh in selected run; ${g.knownPass} latest PASS without reported mismatch; ${g.unobserved} unobserved (mixed dates).`);
  console.log(`PASS lifecycle generated: ${path.relative(REPO,dir)}; ${result.runsIncluded.length} saved runs. Offline; no API or indexing request.`);
}
async function findings(run) {
  const {dir,snapshot}=run;
  const inspection=await readJson(path.join(dir,'index.json'),true);
  const manifest=await readJson(path.join(REPO,'analytics','gsc-release-cohorts.json'));
  const config=await readJson(path.join(ROOT,'findings-thresholds.json'),true)??{};
  const result=buildFindings(snapshot,inspection,await historyFor(snapshot,{all:true}),manifest,config);
  for(const [name,content] of Object.entries(findingsFiles(result))) await atomic(path.join(dir,name),content);
  console.log(`PASS findings generated: ${path.relative(REPO,dir)}; ${result.guideCount} guides, ${result.counts.findings} findings, ${result.counts.affectedGuides} affected guides. Offline; no API or indexing request.`);
}
async function dashboard(run) {
  const {dir,snapshot}=run;
  const inspection=await readJson(path.join(dir,'index.json'),true);
  const manifest=await readJson(path.join(REPO,'analytics','gsc-release-cohorts.json'));
  const config=await readJson(path.join(ROOT,'findings-thresholds.json'),true)??{};
  const result=dashboardData(snapshot,inspection,await historyFor(snapshot,{all:true}),manifest,config);
  await atomic(path.join(dir,'dashboard.html'),dashboardHtml(result));
  console.log(`PASS dashboard generated: ${path.relative(REPO,path.join(dir,'dashboard.html'))}; ${result.guides.length} guides, ${result.findings.length} findings, ${result.runs.length} saved runs. Offline; no API or indexing request.`);
}
async function main() {
  const {command,run,limit,full,cohort}=parseArgs(process.argv.slice(2));
  await checkedRoot();
  if(command==='report') { await report(await resolveRun(run)); return; }
  if(command==='intelligence') { await intelligence(await resolveRun(run)); return; }
  if(command==='lifecycle') { await lifecycle(await resolveRun(run)); return; }
  if(command==='findings') { await findings(await resolveRun(run)); return; }
  if(command==='dashboard') { await dashboard(await resolveRun(run)); return; }
  if(command==='review') { const selected=await resolveRun(run); await intelligence(selected); await lifecycle(selected); await findings(selected); await dashboard(selected); console.log('PASS review generated: four offline report families; no API or indexing request.'); return; }
  // Resolve and validate a cohort before acquiring credentials or querying Google.
  const inventory=cohort?currentInventory():undefined;
  const selection=cohort?selectCohort(inventory,await readJson(path.join(REPO,'analytics','gsc-release-cohorts.json')),cohort):null;
  const resume=command==='inspect'?await resolveRun(run):null;
  const access=await localAccess();
  if(resume) { await inspectRun(access,resume,limit); return; }
  const snapshot=await collect(access,inventory,selection);
  if(command==='weekly') {
    // Even when inspection fails, retain the performance data and completed inspections.
    try { await inspectRun(access,snapshot,limit,full); }
    catch(e) { await report(snapshot); throw e; }
    await report(snapshot);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(e=>{console.error(`GSC-1 FAILED: ${e instanceof GscError?e.message:'Unexpected local failure; inspect configuration without sharing credentials.'}`);process.exitCode=1;});
}
