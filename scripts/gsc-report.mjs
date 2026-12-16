import { readFile, writeFile, mkdir, readdir, rename, rm, realpath } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { guides } from '../lib/guides.ts';
import { GscError, parseClient, readRecord, exchangeToken, saveRecord } from './gsc-auth.mjs';
import { PROPERTY, credentialDirectory } from './gsc-connect.mjs';
import { SCHEMA, inventoryFrom, verifyProperty, fetchPerformance, inspectGuide, analyze, reportFiles } from './gsc-report-core.mjs';

const REPO = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ROOT = path.join(REPO,'analytics','gsc');
const ID = /^\d{8}T\d{9}Z-[a-f0-9]{8}$/;
const error = message => { throw new GscError(message); };
export function parseArgs(args) {
  const [command,...options]=args;
  if (!['fetch','inspect','report','weekly'].includes(command)) error('Usage: gsc-report.mjs fetch|inspect|report|weekly [--run ID] [--limit N]');
  let run=null, limit=200;
  const seen=new Set();
  for(let i=0;i<options.length;i+=2) {
    const key=options[i],value=options[i+1];
    if(seen.has(key)) error('Duplicate option.'); seen.add(key);
    if(key==='--run' && ['inspect','report'].includes(command) && ID.test(value??'')) run=value;
    else if(key==='--limit' && ['inspect','weekly'].includes(command) && /^\d+$/.test(value??'') && +value>=1 && +value<=200) limit=+value;
    else error('Invalid command option.');
  }
  return {command,run,limit};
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
async function collect(token) {
  const inventory=inventoryFrom(guides,href=>readFileSync(path.join(REPO,'app',href.slice(1),'page.tsx'),'utf8'));
  if(!inventory.length) error('No published guides found.');
  const now=new Date(), id=runId(now);
  const snapshot={id,...await fetchPerformance(token,inventory,{now,log:console.log})};
  const dir=path.join(ROOT,id);
  await mkdir(dir,{mode:0o700});
  await json(path.join(dir,'performance.json'),snapshot);
  console.log(`PASS performance snapshot ${id}; ${inventory.length} published guides.`);
  return {dir,snapshot};
}
// Inspection is serial, bounded and resumable. Stop on the first failure; the
// completed observations survive, while unchecked URLs remain explicitly unknown.
export async function inspectRemaining(snapshot, prior, limit, token, {inspect=inspectGuide, persist=async()=>{}, pause=()=>delay(250), log=()=>{}}={}) {
  analyze(snapshot,prior);
  if(!Number.isInteger(limit)||limit<1||limit>200) error('Inspection limit must be 1–200.');
  const result=prior??{schema:SCHEMA,property:PROPERTY,performanceId:snapshot.id,rows:[],complete:false};
  const pending=snapshot.inventory.filter(g=>!result.rows.some(r=>r.url===g.url));
  for(const guide of pending.slice(0,limit)) {
    const observation=await inspect(token,guide);
    if(observation.url!==guide.url) error('Inspection response URL mismatch.');
    result.rows.push(observation);
    result.complete=result.rows.length===snapshot.inventory.length;
    await persist(result);
    if(result.rows.length%20===0) log(`Inspection progress: ${result.rows.length}/${snapshot.inventory.length}`);
    if(!result.complete) await pause();
  }
  result.complete=result.rows.length===snapshot.inventory.length;
  await persist(result);
  return result;
}
async function inspectRun(token, run, limit) {
  const {dir,snapshot}=run, file=path.join(dir,'index.json');
  const prior=await readJson(file,true);
  const result=await inspectRemaining(snapshot,prior,limit,token,{persist:value=>json(file,value),log:console.log});
  console.log(`${result.complete?'PASS':'PARTIAL'} inspection: ${result.rows.length}/${snapshot.inventory.length}; remaining URLs are not inspected, not unindexed.`);
  return result;
}
async function report(run) {
  const {dir,snapshot}=run, inspection=await readJson(path.join(dir,'index.json'),true);
  const result=analyze(snapshot,inspection);
  const files=reportFiles(snapshot,result,inspection);
  for(const [name,content] of Object.entries(files)) await atomic(path.join(dir,name),content);
  await json(path.join(dir,'analysis.json'),result);
  // A compact review receipt intentionally omits raw queries, non-guide URLs and credentials.
  await json(path.join(dir,'summary.json'),{id:snapshot.id,capturedAt:snapshot.capturedAt,property:snapshot.property,periods:Object.values(snapshot.periods).map(p=>({range:p.range,total:p.total.rows[0]??null,observedDays:result.observedDays.filter(d=>d>=p.range.startDate&&d<=p.range.endDate).length,pageRows:p.pages.rows.length,queryRows:p.queries.rows.length,capReached:[p.total,p.pages,p.queries].some(d=>d.capReached)})),guideCount:result.guides.length,guidesWithPageRows:result.guides.filter(g=>g.current).length,index:result.index,sitemap:{lastDownloaded:snapshot.sitemap.lastDownloaded,isPending:snapshot.sitemap.isPending,errors:snapshot.sitemap.errors},opportunities:result.opportunities.slice(0,15).map(g=>({slug:g.slug,ageDays:g.ageDays,clicks:g.current.clicks,impressions:g.current.impressions,ctr:g.current.ctr,position:g.current.position})),dateConflicts:result.guides.filter(g=>g.dateConflict).map(g=>({slug:g.slug,published:g.published,revised:g.revised})),emergingQueryCount:result.queries.filter(q=>q.emerging).length,potentialOverlapCount:result.overlap.length});
  console.log(`PASS reports generated: ${path.relative(REPO,dir)} (${Object.keys(files).length+2} report files).`);
  console.log('Owner-local data; do not commit or publish raw search queries.');
}
async function main() {
  const {command,run,limit}=parseArgs(process.argv.slice(2));
  await checkedRoot();
  if(command==='report') { await report(await resolveRun(run)); return; }
  const access=await localAccess();
  if(command==='inspect') { await inspectRun(access,await resolveRun(run),limit); return; }
  const snapshot=await collect(access);
  if(command==='weekly') {
    // Even when inspection fails, retain the performance data and completed inspections.
    try { await inspectRun(access,snapshot,limit); }
    catch(e) { await report(snapshot); throw e; }
    await report(snapshot);
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(e=>{console.error(`GSC-1 FAILED: ${e instanceof GscError?e.message:'Unexpected local failure; inspect configuration without sharing credentials.'}`);process.exitCode=1;});
}
