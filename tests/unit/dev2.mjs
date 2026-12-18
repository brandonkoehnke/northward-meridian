import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { guides } from '../../lib/guides.ts';
import { taskFilters,homepageToolSlugs } from '../../lib/tool-discovery.ts';
import { curatedRelated } from '../../lib/guide-workflows.ts';
import { publicPresets } from '../../lib/public-presets.ts';
import { SITE_PATHS,translationPair } from '../../lib/locales.ts';
import { ORIGIN } from '../../scripts/production-check-core.mjs';
import { classify,catalogErrors,catalogFromSource,literalBindings,subsequence,flattenReport,selectTests,grepFor,assertExactReport,publicationDelta,metadataCheck } from '../../scripts/dev2-core.mjs';
import { gitSnapshot } from '../../scripts/dev2-git.mjs';
import { parseReleaseArgs,chunks,verifyThenSubmit } from '../../scripts/release-batch.mjs';

const frozen=JSON.parse(fs.readFileSync(new URL('../fixtures/dev2/wave3-contract.json',import.meta.url),'utf8'));
const make=(slug,cluster='test',tool=true)=>({slug,href:'/guides/'+slug,locale:'en',published:true,title:'Title '+slug,description:'Description '+slug,clusters:[cluster],category:'Test',lastModified:'2026-12-18',...(tool?{tool:{type:'calculator',anchor:'nm-'+slug,name:slug}}:{})});
const a=make('alpha'),b=make('beta'),c=make('gamma','other'),fresh=make('fresh'),other=make('other','other',false);
const registry=(rows,priority={})=>`import { curatedRelated } from './guide-workflows.ts';\nexport const guides: unknown[] = ${JSON.stringify(rows)};\nconst priorityRelated = ${JSON.stringify(priority)};\nexport function find(slug: string){return guides.find(x=>x.slug===slug)}\n`;
const data=(name,value,rest='')=>`export const ${name} = ${JSON.stringify(value)} as const;\n${rest}`;
const file=g=>`app${g.href}/page.tsx`;
const unit='tests/unit/regular-batch-one.test.mjs',spec='tests/browser/regular-batch-one.spec.mjs';
function fixture(options={}) {
  const oldGuides=options.oldGuides??[a,b,c],newGuides=options.newGuides??[fresh,a,b,c];
  const old={'lib/guides.ts':registry(oldGuides),...options.old};
  const next={'lib/guides.ts':registry(newGuides),...Object.fromEntries(newGuides.map(g=>[file(g),'export default function Page(){return null}'])),[unit]:"import '../../app/guides/fresh/model.ts';",[spec]:"// fresh tests",...options.next};
  const changes=options.changes??[{file:'lib/guides.ts',status:'M'},{file:file(fresh),status:'A'},{file:unit,status:'A'},{file:spec,status:'A'}];
  return {changes,oldGuides,newGuides,readOld:f=>{if(!(f in old))throw Error('Missing '+f);return old[f];},readNew:f=>{if(!(f in next))throw Error('Missing '+f);return next[f];},files:Object.keys(next),pairs:options.pairs??[]};
}
const change=(file,status='M')=>({file,status});
const full=(opts,pattern)=>{const result=classify(fixture(opts));assert.equal(result.mode,'full');assert.match(result.reasons.join('\n'),pattern);return result;};
const existing={oldGuides:[a,b,c],newGuides:[a,b,c],changes:[change(file(a))]};

test('Frozen Wave 3 identities and ordered discovery contracts all remain registered',()=>{
  assert.equal(frozen.guides.length,152);assert.equal(frozen.guides.filter(g=>g.tool).length,151);assert.equal(new Set(frozen.taskFilters.flatMap(t=>t.slugs)).size,70);
  for(const old of frozen.guides){const g=guides.find(x=>x.slug===old.slug);assert.ok(g?.published,old.slug);assert.equal(g.href,old.href);assert.equal(g.locale,old.locale);assert.deepEqual(g.tool?{type:g.tool.type,anchor:g.tool.anchor}:null,old.tool);}
  assert.ok(subsequence(frozen.taskFilters.map(t=>t.id),taskFilters.map(t=>t.id)));
  for(const old of frozen.taskFilters){const actual=taskFilters.find(t=>t.id===old.id);assert.equal(actual?.label,old.label);assert.ok(subsequence(old.slugs,actual.slugs),old.id);}
  for(const [slug,links] of Object.entries(frozen.curatedRelated))assert.ok(subsequence(links,curatedRelated[slug]),slug);
  assert.deepEqual(homepageToolSlugs,frozen.homepageToolSlugs);
  assert.deepEqual(Object.keys(publicPresets).slice(0,Object.keys(frozen.publicPresets).length),Object.keys(frozen.publicPresets));
  for(const [href,value] of Object.entries(frozen.publicPresets))assert.deepEqual(publicPresets[href],value);
  assert.deepEqual(catalogErrors(guides),[]);
});
test('Registry AST matches live data without evaluating source',()=>{
  const source=fs.readFileSync(new URL('../../lib/guides.ts',import.meta.url),'utf8');assert.deepEqual(catalogFromSource(source),guides);
  assert.throws(()=>catalogFromSource('export const guides = getGuides();'),/Unsupported/);
  assert.throws(()=>literalBindings('x.ts','const x={a:1,a:2}', ['x']),/duplicate/);
  assert.throws(()=>literalBindings('x.ts','const x={...other}', ['x']),/Non-literal/);
  assert.throws(()=>literalBindings('x.ts','const x={__proto__:1}', ['x']),/Unsafe/);
});
test('Duplicate normalized titles, descriptions, slugs and hrefs fail',()=>{
  const dup={...fresh,title:'  TITLE ALPHA ',description:'description  alpha'};
  assert.match(catalogErrors([a,dup]).join('\n'),/Duplicate title/);assert.match(catalogErrors([a,dup]).join('\n'),/Duplicate description/);
  assert.match(catalogErrors([a,{...a}]).join('\n'),/Duplicate slug/);assert.match(catalogErrors([a,{...a}]).join('\n'),/Duplicate href/);
  assert.throws(()=>classify(fixture({newGuides:[a,dup]})),/Duplicate title/);
});
test('Isolated new guide selects its own code and related cluster, not unrelated guides',()=>{
  const result=classify(fixture());assert.equal(result.mode,'affected');assert.deepEqual(result.primary,['fresh']);assert.deepEqual(result.related,['alpha','beta']);assert.deepEqual(result.added,['fresh']);assert.deepEqual(result.changedSpecs,[spec]);
});
test('Missing new regular unit test blocks narrow qualification',()=>{
  assert.throws(()=>classify(fixture({changes:[change('lib/guides.ts'),change(file(fresh),'A'),change(spec,'A')]})),/lacks a new regular unit test/);
});
test('Static new guide needs structural and editorial review, not calculator tests',()=>{
  const result=classify(fixture({newGuides:[a,b,c,other],changes:[change('lib/guides.ts'),change(file(other),'A')]}));assert.equal(result.mode,'affected');assert.deepEqual(result.primary,['other']);assert.deepEqual(result.related,['gamma']);
});
test('Existing route metadata changes select primary and cluster',()=>{
  const changed={...a,title:'New Alpha title',lastModified:'2026-12-19'};
  const result=classify(fixture({newGuides:[changed,b,c],changes:[change('lib/guides.ts')]}));assert.equal(result.mode,'affected');assert.deepEqual(result.metadata,['alpha']);assert.deepEqual(result.publication,['alpha']);
});
test('Existing route removal, unpublish, anchor change, reorder and locale change force full',()=>{
  for(const newGuides of [[b,c],[{...a,published:false},b,c],[{...a,tool:{...a.tool,anchor:'new-anchor'}},b,c],[b,a,c],[{...a,locale:'es',href:'/es/guides/alpha'},b,c]])full({newGuides,changes:[change('lib/guides.ts')]},/identity|reordered/);
});
test('Shared runtime, global CSS, dependencies, CI, unknown files and old test edits force full',()=>{
  for(const name of ['lib/finance/rates.ts','app/components/article/GuideLayout.tsx','app/globals.css','package.json','package-lock.json','next.config.ts','tsconfig.json','.github/workflows/qa.yml','tests/browser/batch1.spec.mjs','tests/unit/foundations1-b1.mjs','tests/support/populated.mjs','public/new.svg','app/guides/alpha/layout.tsx','app/guides/alpha/route.ts','app/guides/alpha/styles.css'])full({...existing,changes:[change(name)]},/Unclassified\/shared/);
});
test('Deletes, renames, type changes and empty scope never report selected success',()=>{
  for(const status of ['D','T','R100'])full({...existing,changes:[change(file(a),status)]},/removal, rename or type/);
  full({...existing,changes:[]},/No isolated/);
});
test('Changes outside literal registry data force full, including priority function changes',()=>{
  full({next:{'lib/guides.ts':registry([fresh,a,b,c])+'export const other=1;'}},/outside approved literal/);
  full({next:{'lib/guides.ts':registry([fresh,a,b,c]).replace('guides.find','guides.filter')}},/outside approved literal/);
});
test('Additive workflow and task data selects linked guides; removals force full',()=>{
  const wf='lib/guide-workflows.ts',task='lib/tool-discovery.ts';
  const old={[wf]:data('curatedRelated',{alpha:['beta']}),[task]:data('taskFilters',[{id:'task',label:'Task',slugs:['alpha']}])};
  const next={[wf]:data('curatedRelated',{alpha:['beta','fresh'],fresh:['alpha','gamma']}),[task]:data('taskFilters',[{id:'task',label:'Task',slugs:['alpha','fresh']}])};
  const changes=[...fixture().changes,change(wf),change(task)];
  const result=classify(fixture({old,next,changes}));assert.equal(result.mode,'affected');assert.deepEqual(result.related,['alpha','beta','gamma']);
  full({old,next:{...next,[wf]:data('curatedRelated',{alpha:['fresh']})},changes},/removed\/reordered/);
  full({old,next:{...next,[task]:data('taskFilters',[{id:'task',label:'Changed',slugs:['alpha','fresh']}])},changes},/non-additively/);
});
test('Only approved additive discovery contract changes are scoped',()=>{
  const f='tests/fixtures/growth2/contract.json',task='lib/tool-discovery.ts',before={taskFilters:[{id:'t',label:'T',slugs:['alpha']}],curatedRelated:{},pilot:['original']},after={...before,taskFilters:[{id:'t',label:'T',slugs:['alpha','fresh']}]};
  const old={[f]:JSON.stringify(before),[task]:data('taskFilters',before.taskFilters)},next={[f]:JSON.stringify(after),[task]:data('taskFilters',after.taskFilters)};
  const changes=[...fixture().changes,change(f),change(task)];assert.equal(classify(fixture({old,next,changes})).mode,'affected');
  full({old,next:{...next,[f]:JSON.stringify({...after,pilot:[]})},changes},/Historical contract changed/);
  full({old,next,changes:[...fixture().changes,change(f)]},/without matching discovery/);
});
test('Immutable preset additions append; changes to existing identifiers force full',()=>{
  const f='lib/public-presets.ts',prev={'/guides/alpha':{anchor:'nm-alpha',ids:['old-v1']}},next={...prev,'/guides/fresh':{anchor:'nm-fresh',ids:['new-v1']}};
  const changes=[...fixture().changes,change(f)],old={[f]:data('publicPresets',prev)};
  assert.equal(classify(fixture({old,next:{[f]:data('publicPresets',next)},changes})).mode,'affected');
  full({old,next:{[f]:data('publicPresets',{...next,'/guides/alpha':{anchor:'nm-alpha',ids:['changed-v1']}})},changes},/immutable/);
});
test('Cross-route static import and re-export expand affected consumers transitively',()=>{
  const result=classify(fixture({...existing,next:{[file(b)]:"import './model'; import '../../guides/alpha/model';",[file(c)]:"export {x} from '@/app/guides/beta/model';"}}));
  assert.equal(result.mode,'affected');assert.deepEqual(result.primary,['alpha','beta','gamma']);
});
test('Shared import, literal worker and computed import trigger conservative expansion',()=>{
  for(const code of ["export {x} from '../app/guides/alpha/model';","new Worker(new URL('../app/guides/alpha/worker.ts',import.meta.url));","const mod=import('../app/guides/alpha/model');"])full({...existing,next:{'lib/consumer.ts':code}},/Shared runtime consumer/);
  full({...existing,next:{'lib/consumer.ts':'const mod=import(name);'}},/Computed module reference/);
});
test('Locale pairs and explicit incoming route links are included structurally',()=>{
  const es={...make('alfa','es-test'),href:'/es/guides/alfa',locale:'es'};
  const result=classify(fixture({oldGuides:[a,c,es],newGuides:[a,c,es],changes:[change(file(a))],pairs:[[a.href,es.href]],next:{[file(c)]:`const link='${a.href}';`}}));
  assert.deepEqual(result.related,['alfa','gamma']);
});
function row(title,file='tests/browser/site.spec.mjs',line=1){return {id:JSON.stringify([file,line,1,title]),file,title,project:'',expectedStatus:'passed',status:'expected',results:[{status:'passed',retry:0}]};}
function inventoryFor(gs){return [...gs.flatMap((g,i)=>[row('structure '+g.slug,'tests/browser/site.spec.mjs',i+1),...(g.tool?[row('functional '+g.slug,spec,i+1)]:[]),row('screenshots '+g.slug,'tests/browser/screenshots.spec.mjs',i+1)]),row('directory inventory and filtering','tests/browser/site.spec.mjs',5000),row(metadataCheck,'tests/browser/00-sitemap-metadata.spec.mjs',2),row('sitemap and unique guide metadata','tests/browser/00-sitemap-metadata.spec.mjs',1),row('growth2: navigation','tests/browser/growth2.spec.mjs',1)];}
function pick(scope,gs,inventory=inventoryFor(gs),source={}){const files=[...new Set(inventory.map(t=>t.file))];return selectTests({scope,inventory,guides:gs,files,read:f=>source[f]??''});}
test('Selection includes all primary scenarios, related structure, discovery and fresh screenshots; full sweep deferred',()=>{
  const scope={...classify(fixture()),changedSpecs:[]},gs=[fresh,a,b,c];
  const inv=inventoryFor(gs).map(t=>t.title==='functional fresh'?{...t,file:'tests/browser/fresh.spec.mjs'}:t);
  inv.push(row('advanced fresh','tests/browser/fresh.spec.mjs',8));
  const selection=pick(scope,gs,inv,{'tests/browser/fresh.spec.mjs':'const slug="fresh";'});
  for(const title of ['structure fresh','functional fresh','structure alpha','structure beta','advanced fresh',metadataCheck,'directory inventory and filtering','growth2: navigation'])assert.ok(selection.chromium.some(t=>t.title===title),title);
  for(const title of ['functional gamma','structure gamma','sitemap and unique guide metadata'])assert.ok(!selection.chromium.some(t=>t.title===title),title);
  assert.deepEqual(selection.screenshots.map(t=>t.title),['screenshots fresh']);assert.ok(selection.cross.some(t=>t.title==='advanced fresh'));assert.ok(!selection.cross.some(t=>t.title===metadataCheck));
});
test('Registration gaps block selection, including an unrelated missing functional test',()=>{
  const gs=[fresh,a,b,c],scope=classify(fixture());const inv=inventoryFor(gs);
  for(const title of ['structure fresh','functional gamma','screenshots fresh',metadataCheck])assert.throws(()=>pick(scope,gs,inv.filter(t=>t.title!==title)),/Missing/);
  assert.throws(()=>pick(scope,gs,[...inv,row('functional unknown',spec,8000)]),/Unknown functional/);
});
test('120-guide synthetic batch: inventory-independent selection and long regex stored as data',()=>{
  const more=Array.from({length:120},(_,i)=>make(`synthetic-acquisition-example-${String(i).padStart(3,'0')}`,'other'));
  const gs=[...more,a,b,c];const next={[unit]:more.map(g=>`// ${g.slug}`).join('\n')};const changes=[change('lib/guides.ts'),change(unit,'A'),change(spec,'A'),...more.map(g=>change(file(g),'A'))];
  const scope=classify(fixture({newGuides:gs,next,changes}));assert.equal(scope.mode,'affected');assert.equal(scope.primary.length,120);assert.deepEqual(scope.related,['gamma']);
  const inv=inventoryFor(gs).map(t=>t.title.startsWith('functional ')&&!t.title.includes('synthetic')?{...t,file:'tests/browser/historical.spec.mjs'}:t);
  const s=pick(scope,gs,inv);assert.equal(s.screenshots.length,120);assert.equal(s.cross.filter(t=>t.title.startsWith('functional ')).length,120);assert.equal(s.chromium.filter(t=>t.title.startsWith('structure ')).length,121);
  const re=new RegExp(grepFor(s.cross.map(t=>t.title)));for(const t of s.cross)assert.ok(re.test('dev2-firefox '+t.file+' '+t.title));assert.ok(!re.test('dev2-firefox site.spec.mjs structure alpha'));
});
test('Literal grep escapes metacharacters and does not match neighboring slugs',()=>{
  const re=new RegExp(grepFor(['functional alpha','advanced (x) [a]+?']));assert.ok(re.test('dev2-firefox file.spec.mjs functional alpha'));assert.ok(re.test('project file.spec.mjs advanced (x) [a]+? @tag'));assert.ok(!re.test('project file functional alpha-plus'));assert.ok(!re.test('project file advanced x a'));
});
function pw(titles,{project='dev2-chromium',status='passed',retry=0,expectedStatus='passed',testStatus='expected',duplicates=false}={}){
  const specs=titles.map((title,i)=>({title,file:'example.spec.mjs',line:i+1,column:1,tests:[{projectName:project,expectedStatus,status:testStatus,results:[{status,retry}]}]}));
  return {suites:[{file:'example.spec.mjs',suites:[{title:'nested',specs:duplicates?[...specs,specs[0]]:specs}]}],errors:[],stats:{expected:specs.length,unexpected:0,flaky:0,skipped:0}};
}
test('Actual JSON collection reconciles file, title, location and project',()=>{
  const report=pw(['functional alpha','advanced alpha']);const rows=flattenReport(report);assert.equal(assertExactReport(report,rows,['dev2-chromium'],{executed:true}).length,2);
  assert.throws(()=>assertExactReport(pw(['functional alpha']),rows,['dev2-chromium']),/collection mismatch/);
  assert.throws(()=>assertExactReport(pw(['functional alpha','different']),rows,['dev2-chromium']),/collection mismatch/);
  assert.throws(()=>assertExactReport(report,rows,['dev2-firefox']),/collection mismatch/);
  assert.throws(()=>flattenReport(pw(['functional alpha'],{duplicates:true})),/duplicate/);
});
test('Skipped, failed, retried, expected-failure and incomplete runs cannot pass',()=>{
  const rows=flattenReport(pw(['functional alpha']));
  for(const bad of [{status:'skipped'},{status:'failed'},{status:'passed',retry:1},{expectedStatus:'failed'},{testStatus:'flaky'}])assert.throws(()=>assertExactReport(pw(['functional alpha'],bad),rows,['dev2-chromium'],{executed:true}));
  const incomplete=pw(['functional alpha']);incomplete.suites[0].suites[0].specs[0].tests[0].results=[];assert.throws(()=>assertExactReport(incomplete,rows,['dev2-chromium'],{executed:true}));
});
test('Git snapshot covers staged and committed changes, refuses unstaged/untracked and unrelated bases',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'nm-dev2-test-'));
  const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  const write=(f,s)=>{fs.mkdirSync(path.dirname(path.join(root,f)),{recursive:true});fs.writeFileSync(path.join(root,f),s);};
  try{
    git('init','-q','-b','main');git('config','user.name','DEV-2 test');git('config','user.email','dev2@example.invalid');git('config','core.autocrlf','false');
    write('lib/guides.ts',registry([a]));write(file(a),'first');git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD');
    write(file(a),'staged');assert.throws(()=>gitSnapshot(base,{root}));git('add','.');let s=gitSnapshot(base,{root});assert.equal(s.changes.length,1);assert.equal(s.changes[0].file,file(a));assert.equal(s.readOld(file(a)),'first');assert.equal(s.readNew(file(a)),'staged');s.recheck();
    write('extra.txt','untracked');assert.throws(()=>gitSnapshot(base,{root}),/Stage all/);assert.throws(()=>s.recheck(),/changed/);fs.unlinkSync(path.join(root,'extra.txt'));
    git('commit','-qm','changed');s=gitSnapshot(base,{root});assert.equal(s.changes.length,1);assert.equal(s.tree,s.headTree);
    git('update-index','--assume-unchanged',file(a));assert.throws(()=>gitSnapshot(base,{root}),/assume-unchanged/);git('update-index','--no-assume-unchanged',file(a));
    git('update-ref','refs/remotes/origin/main',git('rev-parse','HEAD'));assert.equal(gitSnapshot(base,{root,release:true}).branch,'main');git('switch','-qc','other');assert.throws(()=>gitSnapshot(base,{root,release:true}),/synchronized main/);
    git('checkout','--detach',base);assert.throws(()=>gitSnapshot(s.head,{root}));
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('Publication delta includes new, materially revised and explicit routes, not every guide',()=>{
  const x=fixture({newGuides:[fresh,{...a,title:'Changed title'},b,c],changes:[change('lib/guides.ts'),change(file(fresh),'A'),change(file(b)),change('lib/finance/rates.ts')]});
  const delta=publicationDelta({...x,explicit:['gamma','gamma']});assert.deepEqual(delta.added,['fresh']);assert.deepEqual(delta.revised,['alpha','beta','gamma']);assert.deepEqual(delta.shared,['lib/finance/rates.ts']);assert.equal(delta.targets.length,4);
  assert.throws(()=>publicationDelta({...fixture({newGuides:[a,b]}),explicit:[]}),/Removed\/moved/);
  assert.throws(()=>publicationDelta({...fixture(),explicit:['unknown']}),/Unknown/);
});
test('Bulk publishing defaults read-only, requires explicit base and explicit submit',()=>{
  assert.deepEqual(parseReleaseArgs(['--base','abc']),{base:'abc',explicit:[],plan:false,submit:false,ackShared:false});
  assert.equal(parseReleaseArgs(['--base','abc','--submit','--ack-shared','--guide','alpha']).submit,true);
  for(const args of [[],['--base','abc','--plan','--submit'],['--base','abc','--base','def'],['--base','--submit'],['--base','abc','--guide','https://evil.test'],['--base','abc','--unknown']])assert.throws(()=>parseReleaseArgs(args));
  assert.deepEqual(chunks(Array.from({length:205},(_,i)=>i)).map(x=>x.length),[100,100,5]);
});
// Synthetic live HTML fixtures derived independently from the public contract.
function mockSite(gs,{broken,stale=false,badCanonical=false,wrongDate=false,blocked=false}={}){
  const published=gs.filter(g=>g.published),xml='<?xml version="1.0"?><urlset>'+[...SITE_PATHS.map(href=>({href})),...published.filter((g,i)=>!stale||i!==published.length-1)].map(g=>`<url><loc>${ORIGIN+g.href}</loc>${g.lastModified?`<lastmod>${wrongDate?'2020-01-01':g.lastModified}</lastmod>`:''}</url>`).join('')+'</urlset>';
  return async url=>{
    const route=new URL(url).pathname;
    if(route==='/sitemap.xml')return new Response(xml,{status:200});
    if(route==='/robots.txt')return new Response('Sitemap: '+ORIGIN+'/sitemap.xml\n',{status:200});
    if(route===broken)return new Response('Not found',{status:404});
    const g=gs.find(x=>x.href===route),en=published.filter(g=>g.locale==='en'),es=published.filter(g=>g.locale==='es');
    const mk=(items,marker,tools=false)=>items.filter(x=>!tools||x.tool).map(x=>`<a data-nm-directory-entry="${marker}" href="${x.href}${tools?'#'+x.tool.anchor:''}">Guide</a>`).join('');
    let body='';
    if(route==='/guides')body=`${en.length} decision guides Showing ${en.length} of ${en.length} guides ${mk(en,'guides-en')}`;
    if(route==='/tools'){const n=en.filter(g=>g.tool).length;body=`Showing ${n} of ${n} tools ${mk(en,'tools-en',true)}`;}
    if(route==='/es'||route==='/es/guias')body+=`${es.length} guías de decisión ${mk(es,'guides-es')}`;
    if(route==='/es'||route==='/es/herramientas')body+=`${es.filter(g=>g.tool).length} herramientas ${mk(es,'tools-es',true)}`;
    const pair=translationPair(route),alts=pair?pair.map((href,i)=>`<link rel="alternate" hreflang="${i?'es':'en'}" href="${ORIGIN+href}">`).join(''):'';
    const canon=badCanonical&&g?ORIGIN+'/wrong':url;
    return new Response(`<html lang="${route==='/es'||route.startsWith('/es/')?'es':'en'}"><head><title>${g?.title??'Static page'}</title><meta name="description" content="${g?.description??'Static description'}"><link rel="canonical" href="${canon}">${alts}</head><body>${body}${g?.tool?`<div id="${g.tool.anchor}"></div>`:''}</body></html>`,{status:200,headers:blocked&&g?{'x-robots-tag':'noindex'}:{}});
  };
}
test('Bulk verification blocks every submission when any target is stale, missing, noncanonical or noindex',async()=>{
  const gs=[a,b],delta={targets:gs,added:['alpha','beta']};let calls=0;
  for(const bad of [{stale:true},{wrongDate:true},{broken:b.href},{badCanonical:true},{blocked:true}]){
    const r=await verifyThenSubmit({guides:gs,delta,submit:true,fetcher:mockSite(gs,bad),post:async()=>{calls++;},log:()=>{}});assert.equal(r.verification.passed,false);assert.deepEqual(r.accepted,[]);
  }
  assert.equal(calls,0);
});
test('205 verified synthetic URLs are submitted in three batches only after all checks; read-only makes no POST',async()=>{
  const gs=Array.from({length:205},(_,i)=>make('batch-'+i));const delta={targets:gs,added:gs.map(g=>g.slug)};
  let verified=false;const posts=[],receipts=[];
  const base={guides:gs,delta,fetcher:mockSite(gs),post:async urls=>{assert.ok(verified);posts.push(urls);},log:()=>{},afterVerify:v=>{assert.equal(v.passed,true);verified=true;},onAccepted:urls=>receipts.push(urls.length)};
  const dry=await verifyThenSubmit({...base,submit:false});assert.equal(dry.verification.passed,true);assert.equal(posts.length,0);
  const result=await verifyThenSubmit({...base,submit:true});assert.equal(result.verification.passed,true);assert.deepEqual(posts.map(x=>x.length),[100,100,5]);assert.deepEqual(receipts,[100,200,205]);assert.equal(result.accepted.length,205);
});
test('Partial submission failure retains accepted chunk receipt and stops later chunks',async()=>{
  const gs=Array.from({length:205},(_,i)=>make('partial-'+i));let attempts=0;const receipts=[];
  await assert.rejects(()=>verifyThenSubmit({guides:gs,delta:{targets:gs,added:[]},submit:true,fetcher:mockSite(gs),post:async()=>{if(++attempts===2)throw Error('provider rejected');},log:()=>{},onAccepted:urls=>receipts.push(urls.length)}),/provider rejected/);
  assert.equal(attempts,2);assert.deepEqual(receipts,[100]);
});

test('Regular unit discovery executes every named file and propagates a failure',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'nm-dev2-regular-'));
  const script=path.resolve('scripts/test-regular.mjs');
  const env={...process.env};delete env.NODE_TEST_CONTEXT;
  try{
    const dir=path.join(root,'tests','unit');fs.mkdirSync(dir,{recursive:true});
    assert.match(execFileSync(process.execPath,[script],{cwd:root,env,encoding:'utf8'}),/No regular/);
    fs.writeFileSync(path.join(dir,'regular-one.test.mjs'),"import {test} from 'node:test'; test('one passes',()=>{});\n");
    fs.writeFileSync(path.join(dir,'regular-two.test.mjs'),"import {test} from 'node:test'; test('two passes',()=>{});\n");
    const output=execFileSync(process.execPath,[script],{cwd:root,env,encoding:'utf8'});assert.match(output,/one passes/);assert.match(output,/two passes/);assert.match(output,/PASS: 2 regular/);
    fs.writeFileSync(path.join(dir,'regular-two.test.mjs'),"import {test} from 'node:test'; test('two fails',()=>{throw Error('intentional')});\n");
    assert.throws(()=>execFileSync(process.execPath,[script],{cwd:root,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}));
    fs.writeFileSync(path.join(dir,'regular-unregistered.mjs'),'');assert.throws(()=>execFileSync(process.execPath,[script],{cwd:root,env,encoding:'utf8',stdio:['ignore','pipe','pipe']}));
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('File-based bulk source selection deduplicates slugs and rejects empty or unknown lists',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'nm-dev2-links-'));
  const file=path.join(root,'guides.json'),script=path.resolve('scripts/check-guide-links.mjs');
  try{
    fs.writeFileSync(file,JSON.stringify(['opportunity-cost-calculator','time-value-of-money-calculator','opportunity-cost-calculator']));
    const output=execFileSync(process.execPath,[script,'--guide-file',file,'--dry-run'],{encoding:'utf8'});
    assert.match(output,/DRY RUN: no network/);assert.match(output,/opportunity-cost-calculator/);assert.match(output,/time-value-of-money-calculator/);assert.doesNotMatch(output,/retirement-contribution-gap-calculator/);
    for(const value of [[],['unregistered-dev2-guide'],['../private']]){fs.writeFileSync(file,JSON.stringify(value));assert.throws(()=>execFileSync(process.execPath,[script,'--guide-file',file,'--dry-run'],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));}
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
