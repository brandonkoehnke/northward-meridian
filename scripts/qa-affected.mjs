import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { guides } from '../lib/guides.ts';
import { GUIDE_PAIRS } from '../lib/locales.ts';
import { buildCoverage } from '../tests/support/coverage-core.mjs';
import { gitSnapshot } from './dev2-git.mjs';
import { classify,flattenReport,selectTests,grepFor,assertExactReport } from './dev2-core.mjs';

const envBase={...process.env,NEXT_PUBLIC_GA_MEASUREMENT_ID:'',NEXT_PUBLIC_NM_ANALYTICS_READY:'0',NM_SCREENSHOTS:'0',NM_POPULATED_SCREENSHOTS:'0',NM_SCREENSHOT_SLUGS:'',NM_REQUIRE_FULL_COVERAGE:'0'};
for(const key of ['PLAYWRIGHT_JSON_OUTPUT_FILE','PLAYWRIGHT_JSON_OUTPUT_NAME','PLAYWRIGHT_JSON_OUTPUT_DIR','NM_DEV2_MODE','NM_DEV2_SELECTION','NM_DEV2_REPORT_DIR'])delete envBase[key];
const cli=path.resolve('node_modules/@playwright/test/cli.js');
const json=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
const cleanIdentity=rows=>rows.map(({id,file,title,project,expectedStatus})=>({id,file,title,project,expectedStatus}));
function runNode(args,env=envBase,collect=false) {
  const result=spawnSync(process.execPath,args,{env,windowsHide:true,...(collect?{encoding:'utf8',maxBuffer:64*1024*1024,timeout:180000}:{stdio:'inherit'})});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error(`${args[0]} failed (${result.status}): ${collect?(result.stderr??'').slice(-4000):'see terminal output'}`);
  return result.stdout;
}
function runNpm(script,args=[]) {
  if(!process.env.npm_execpath)throw Error('Run through npm');
  runNode([process.env.npm_execpath,'run',script,...args]);
}
function collect(args,env=envBase) {
  return JSON.parse(runNode([cli,'test','--list','--reporter=json','--forbid-only',...args],env,true));
}
export function discover() {return flattenReport(collect(['--output','qa-reports/dev2/discovery']));}
function printScope(scope,snapshot){
  console.log(`DEV-2 ${scope.mode.toUpperCase()} | base ${snapshot.baseCommit.slice(0,12)} | tree ${snapshot.tree}`);
  console.log(`Primary guides (${scope.primary.length}): ${scope.primary.join(', ')||'none'}`);
  console.log(`Related structural guides (${scope.related.length}): ${scope.related.join(', ')||'none'}`);
  if(scope.reasons.length)console.log('Full gate required:\n'+scope.reasons.map(r=>`- ${r}`).join('\n'));
}
export function prepare(snapshot,scope,dir) {
  fs.mkdirSync(dir,{recursive:true});
  const inventory=discover();
  const registered=buildCoverage({guides,inventory,selected:[],runStatus:'not-run',requireFull:false});
  if(registered.structuralImplemented!==registered.guides||registered.functionalImplemented!==registered.tools||registered.siteChecks.some(t=>!t.implemented)||registered.unregistered.length)throw Error('Full inventory registration incomplete; correct missing/duplicate site tests or unregistered tools');
  const selection=selectTests({scope,inventory,guides,read:snapshot.readNew,files:snapshot.files});
  const clean=Object.fromEntries(Object.entries(selection).map(([k,v])=>[k,cleanIdentity(v)]));
  for(const k of Object.keys(selection))clean[k+'Grep']=grepFor(selection[k].map(t=>t.title));
  const selectionFile=path.resolve(dir,'selection.json');json(selectionFile,clean);
  json(path.join(dir,'inventory.json'),cleanIdentity(inventory));
  const selected={chromium:selection.chromium.length,firefox:selection.cross.length,webkit:selection.cross.length,screenshots:selection.screenshots.length};
  console.log(`Selected: ${JSON.stringify(selected)}; ordinary inventory ${inventory.length} including optional screenshots.`);
  // Do not assume the regex/title projection behaves the same across configs.
  // Actual discovery must exactly match the predicted identities for each mode.
  const modes=[];
  for(const mode of ['chromium','cross','screenshots'])if(selection[mode].length){
    const env={...envBase,NM_DEV2_MODE:mode,NM_DEV2_SELECTION:selectionFile,NM_DEV2_REPORT_DIR:path.resolve(dir),NM_SCREENSHOTS:mode==='screenshots'?'1':'0',NM_POPULATED_SCREENSHOTS:mode==='chromium'?'1':'0',NM_SCREENSHOT_SLUGS:scope.primary.join(',')};
    const projects=mode==='cross'?['dev2-firefox','dev2-webkit']:['dev2-chromium'];
    const report=collect(['--config=playwright.dev2.config.mjs','--output',path.join(dir,`${mode}-discovery`)],env);
    assertExactReport(report,selection[mode],projects);json(path.join(dir,`${mode}-collection.json`),report);
    modes.push({mode,env,projects,rows:selection[mode]});
  }
  return {inventory,selection,modes,selected};
}
function capturePaths(scope){
  const tools=new Set(guides.filter(g=>g.published&&g.tool).map(g=>g.slug));
  return scope.primary.flatMap(slug=>['desktop','mobile'].flatMap(size=>[
    {kind:'screenshots',size,slug},...(tools.has(slug)?[{kind:'populated',size,slug}]:[])
  ]));
}
export function executeSelected(snapshot,scope,dir,prepared,{diagnostic=false}={}) {
  const start=Date.now();
  snapshot.recheck();
  // Prevent stale release evidence from being interpreted as the current run.
  fs.rmSync('qa-reports/coverage.json',{force:true});
  const captures=capturePaths(scope);
  for(const {kind,size,slug} of captures)fs.rmSync(`qa-reports/${kind}/${size}/${slug}.png`,{force:true});
  let ordinary=[];
  const durations={};
  for(const {mode,env,projects,rows} of prepared.modes){
    snapshot.recheck();
    const file=path.join(dir,`${mode}-results.json`);fs.rmSync(file,{force:true});
    const began=Date.now();
    runNode([cli,'test','--config=playwright.dev2.config.mjs','--forbid-only','--retries=0'],env);
    const report=JSON.parse(fs.readFileSync(file,'utf8'));
    const actual=assertExactReport(report,rows,projects,{executed:true});
    if(mode==='chromium')ordinary=actual.map(t=>({title:t.title,status:'passed'}));
    durations[mode]=(Date.now()-began)/1000;
  }
  const images=[];
  for(const {kind,size,slug} of captures){
    const relative=`${kind}/${size}/${slug}.png`,source=`qa-reports/${relative}`;
    const bytes=fs.readFileSync(source);
    if(bytes.length<24||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error(`Missing/invalid screenshot ${source}`);
    const dest=path.join(dir,'visual',relative);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);
    images.push({path:`visual/${relative}`,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
  }
  snapshot.recheck();
  const coverage=buildCoverage({guides,inventory:prepared.inventory,selected:ordinary,runStatus:'passed',requireFull:false});
  for(const slug of [...scope.primary,...scope.related])if(!coverage.guidesDetail.find(g=>g.slug===slug)?.passed)throw Error(`Selected structural coverage missing: ${slug}`);
  for(const slug of scope.primary)if(guides.some(g=>g.slug===slug&&g.tool)&&!coverage.toolsDetail.find(g=>g.slug===slug)?.passed)throw Error(`Selected functional coverage missing: ${slug}`);
  const result={schemaVersion:1,diagnostic,mode:'affected',baseCommit:snapshot.baseCommit,head:snapshot.head,candidateTree:snapshot.tree,scope,selected:prepared.selected,durations,elapsedSeconds:(Date.now()-start)/1000,images,coverage,releaseQualified:false};
  json(path.join(dir,'selected-coverage.json'),result);
  console.log(`PASS: ${diagnostic?'diagnostic ':''}affected QA, ${images.length} fresh images; report ${path.join(dir,'selected-coverage.json')}. NOT a release gate.`);
  return result;
}
function parse(args){
  let base='HEAD',baseSet=false,plan=false,links=false;
  for(let i=0;i<args.length;i++)switch(args[i]){
    case '--base':if(baseSet||!args[i+1]||args[i+1].startsWith('-'))throw Error('Specify --base once with a Git commit/ref');base=args[++i];baseSet=true;break;
    case '--plan':if(plan)throw Error('Duplicate --plan');plan=true;break;
    case '--links':if(links)throw Error('Duplicate --links');links=true;break;
    default:throw Error(`Unknown argument ${args[i]}`);
  }
  if(plan&&links)throw Error('--plan is read-only and cannot use --links');
  return {base,plan,links};
}
async function main(){
  if(process.argv.slice(2).includes('--help')){console.log('npm run qa:affected -- [--base HEAD|ancestor] [--plan | --links]\nStage all changes. Selected local QA includes quick checks, actual collection, Chromium, targeted Firefox/WebKit and visuals. Unknown/shared changes use full npm run qa. Always run full npm run qa before PR. --links opts into external source reachability checks.');return;}
  if(process.env.CI)throw Error('Selected QA is local only. Run npm run qa in CI.');
  const args=parse(process.argv.slice(2));
  const snapshot=gitSnapshot(args.base);
  if(!isDeepStrictEqual(snapshot.newGuides,guides))throw Error('Parsed and executed guide registry disagree');
  const scope=classify({...snapshot,pairs:GUIDE_PAIRS});
  printScope(scope,snapshot);
  const dir=path.resolve('qa-reports/dev2',snapshot.tree);
  fs.mkdirSync(dir,{recursive:true});
  if(!args.plan){fs.rmSync(path.join(dir,'selected-coverage.json'),{force:true});fs.rmSync(path.join(dir,'full-fallback.json'),{force:true});fs.rmSync('qa-reports/coverage.json',{force:true});}
  json(path.join(dir,'plan.json'),{schemaVersion:1,baseCommit:snapshot.baseCommit,head:snapshot.head,candidateTree:snapshot.tree,scope,changes:snapshot.changes,releaseQualified:false});
  function sourceLinks(slugs){
    if(!args.links||!slugs.length)return;
    const file=path.join(dir,'source-slugs.json');json(file,slugs);
    runNode(['scripts/check-guide-links.mjs','--guide-file',file]);
  }
  if(scope.mode==='full'){
    if(args.plan)return;
    sourceLinks(scope.publication);
    runNpm('qa');snapshot.recheck();json(path.join(dir,'full-fallback.json'),{baseCommit:snapshot.baseCommit,candidateTree:snapshot.tree,reasons:scope.reasons,fullQaPassed:true});
    console.log('Full ordinary gate passed. Run relevant separate cross-browser matrices for shared changes; review sources and visuals before release.');return;
  }
  // A collection mismatch or selection failure is a blocker, not a false
  // reduced pass. Run full QA explicitly after resolving missing tests.
  const prepared=prepare(snapshot,scope,dir);
  if(args.plan){snapshot.recheck();console.log('PLAN ONLY: no tests executed, no external requests, no release acceptance.');return;}
  sourceLinks(scope.primary);
  runNpm('qa:quick');
  executeSelected(snapshot,scope,dir,prepared);
  console.log('Review fresh images, native print where applicable, source support and warnings. Run full npm run qa before PR.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error('DEV-2:',error.message);process.exitCode=1;});
