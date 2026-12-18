// Owner-invoked bulk release check; default is read-only. No deploy/merge.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { guides } from '../lib/guides.ts';
import { SITE_PATHS } from '../lib/locales.ts';
import { ORIGIN,sitemapCheck,pageCheck,directoryInventory,localePageCheck } from './production-check-core.mjs';
import { gitSnapshot } from './dev2-git.mjs';
import { publicationDelta,catalogErrors } from './dev2-core.mjs';

export function parseReleaseArgs(args) {
  const out={base:null,explicit:[],plan:false,submit:false,ackShared:false};
  for(let i=0;i<args.length;i++){
    const a=args[i];
    if(a==='--base'){if(out.base||!args[i+1]||args[i+1].startsWith('-'))throw Error('Specify --base once with the prior production commit');out.base=args[++i];}
    else if(a==='--guide'){const slug=args[++i];if(!slug||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('--guide needs a public slug');out.explicit.push(slug);}
    else if(['--plan','--submit','--ack-shared'].includes(a)){const key={'--plan':'plan','--submit':'submit','--ack-shared':'ackShared'}[a];if(out[key])throw Error(`Duplicate ${a}`);out[key]=true;}
    else throw Error(`Unknown option ${a}`);
  }
  if(!out.base)throw Error('Pass --base <prior production commit>');
  if(out.plan&&out.submit)throw Error('--plan cannot submit');
  return out;
}
export function chunks(items,size=100) {
  if(!Number.isInteger(size)||size<1||size>100)throw Error('Invalid batch size');
  const output=[];
  for(let i=0;i<items.length;i+=size)output.push(items.slice(i,i+size));
  return output;
}
const directories=new Set(['/guides','/tools','/es','/es/guias','/es/herramientas']);
/** Injected transport for deterministic tests. Checks complete sitemap and
 * directories, then each selected guide. All checks finish before submission. */
export async function verifyBatch({guides,targets,added=[],fetcher=fetch,log=console.log}) {
  const rows=[],errors=[];
  async function run(route,check){
    const row={path:route,ok:false,http:null,issues:[]};
    try{
      const response=await fetcher(ORIGIN+route,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{'cache-control':'no-cache','user-agent':'NorthwardMeridianProductionCheck/1.0 (manual batch verification)'}});
      row.http=response.status;
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      if(response.url&&response.url!==ORIGIN+route)throw Error('Unexpected final URL');
      if(/\b(noindex|none)\b/i.test(response.headers.get('x-robots-tag')??''))row.issues.push('X-Robots-Tag prevents indexing');
      row.issues.push(...check(await response.text()));
      row.ok=!row.issues.length;
    }catch(error){row.issues.push(error.message);}
    rows.push(row);for(const error of row.issues)errors.push(`${route}: ${error}`);
    log(`${row.ok?'OK':'FAIL'} ${route}${row.issues.length?': '+row.issues.join('; '):''}`);
  }
  await run('/sitemap.xml',xml=>{
    const s=sitemapCheck(xml,guides),count=SITE_PATHS.length+guides.filter(g=>g.published).length;
    if(s.count!==count)s.errors.push(`Expected ${count} unique sitemap URLs, saw ${s.count}`);
    return s.errors;
  });
  await run('/robots.txt',text=>/^\s*Sitemap:\s*https:\/\/www\.northwardmeridian\.com\/sitemap\.xml\s*$/im.test(text)&&!/^\s*Disallow:\s*\/\s*$/im.test(text)?[]:['Missing sitemap reference or blanket disallow']);
  // Stop before a large page crawl if the deployment inventory is stale.
  if(errors.length)return {passed:false,rows,errors};
  for(const route of SITE_PATHS)await run(route,html=>[...pageCheck(html,route),...localePageCheck(html,route),...(directories.has(route)?directoryInventory(html,route,guides).errors:[])]);
  const addedSlugs=new Set(added);
  for(const batch of chunks(targets,4))await Promise.all(batch.map(g=>run(g.href,html=>[...pageCheck(html,g.href,{guide:g,strictDescription:addedSlugs.has(g.slug)}),...localePageCheck(html,g.href)])));
  return {passed:errors.length===0,rows,errors};
}
export async function verifyThenSubmit({guides,delta,submit,fetcher,post,log,afterVerify=()=>{},onAccepted=()=>{}}) {
  const verification=await verifyBatch({guides,targets:delta.targets,added:delta.added,fetcher,log});
  await afterVerify(verification);
  const accepted=[];
  if(!verification.passed||!submit)return {verification,accepted};
  if(typeof post!=='function')throw Error('Submission transport not supplied');
  // Use the existing single-POST IndexNow script, at most 100 URLs per call.
  // Complete HTTP/canonical/sitemap checks for every target before first POST.
  for(const batch of chunks(delta.targets,100)){
    const urls=batch.map(g=>g.href);
    await post(urls);
    accepted.push(...urls);
    await onAccepted([...accepted]);
  }
  return {verification,accepted};
}
async function main(){
  if(process.argv.slice(2).includes('--help')){console.log('npm run release:batch -- --base <prior-production-commit> [--guide <extra-slug>]... [--plan | --submit] [--ack-shared]\nRun on clean synchronized main after confirming Vercel Ready for HEAD and production smoke checks. Default verifies only. --submit explicitly sends verified targets to IndexNow. --plan makes no network requests.');return;}
  const args=parseReleaseArgs(process.argv.slice(2));
  const snapshot=gitSnapshot(args.base,{release:true});
  if(!isDeepStrictEqual(snapshot.newGuides,guides))throw Error('Parsed and executed registry disagree');
  const errors=catalogErrors(guides);if(errors.length)throw Error(errors.join('\n'));
  const delta=publicationDelta({...snapshot,explicit:args.explicit});
  console.log(`Base ${snapshot.baseCommit}\nProduction HEAD ${snapshot.head}\nTree ${snapshot.tree}\n${delta.added.length} new / ${delta.revised.length} revised guides\n${delta.targets.map(g=>ORIGIN+g.href).join('\n')}`);
  if(delta.shared.length)console.log('Shared changes require human review of affected publication targets; add extra --guide slugs as needed:\n'+delta.shared.join('\n'));
  if(args.submit&&delta.shared.length&&!args.ackShared)throw Error('Review shared impact and explicitly pass --ack-shared before submission');
  const dir=path.resolve('qa-reports/dev2','production');fs.mkdirSync(dir,{recursive:true});
  const file=path.join(dir,`${snapshot.head}.json`);
  // A plan does not overwrite a previous verification or submission receipt.
  const receipt={schemaVersion:1,baseCommit:snapshot.baseCommit,head:snapshot.head,tree:snapshot.tree,generatedAt:new Date().toISOString(),added:delta.added,revised:delta.revised,shared:delta.shared,targets:delta.targets.map(g=>g.href),verification:null,indexNowAccepted:[],indexingGuaranteed:false};
  const save=()=>fs.writeFileSync(file,JSON.stringify(receipt,null,2)+'\n');
  if(args.plan){console.log('PLAN ONLY: no verification or indexing request made.');return;}
  if(args.submit&&!delta.targets.length)throw Error('No guide URLs to submit. Shared-only releases may need explicit --guide selection.');
  save();
  const result=await verifyThenSubmit({guides,delta,submit:args.submit,
    afterVerify:verification=>{receipt.verification=verification;save();snapshot.recheck();},
    post:urls=>{
      snapshot.recheck();
      if(urls.some(u=>u.length>2000)||urls.reduce((n,u)=>n+u.length+10,0)>28000)throw Error('IndexNow arguments exceed the safe direct process budget; use a smaller explicit publication batch');
      const run=spawnSync(process.execPath,['scripts/submit-indexnow.mjs',...urls.flatMap(u=>['--url',u])],{stdio:'inherit',windowsHide:true});
      if(run.error)throw run.error;if(run.status!==0)throw Error('IndexNow submission failed; inspect partial receipt before retrying');
    },onAccepted:urls=>{receipt.indexNowAccepted=urls;save();}});
  snapshot.recheck();
  if(!result.verification.passed)throw Error(`Production verification failed; no IndexNow submission. See ${file}`);
  console.log(`PASS: production inventory and ${delta.targets.length} selected routes verified. ${args.submit?`${result.accepted.length} IndexNow URLs accepted (not indexed).`:'Read-only; nothing submitted.'}\nReceipt: ${file}`);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error('Batch release:',error.message);process.exitCode=1;});
