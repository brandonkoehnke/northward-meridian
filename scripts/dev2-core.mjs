// DEV-2: a deliberately bounded local-development scope policy, not a compiler.
// Unknown or shared runtime changes require the existing full release gate.
import { isDeepStrictEqual as equal } from 'node:util';
import path from 'node:path';
import ts from 'typescript';

const p = path.posix;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const guidePath = /^app\/(?:es\/)?guides\/([a-z0-9-]+)\//;
const localGuideFile = /^app\/(?:es\/)?guides\/[a-z0-9-]+\/[A-Za-z0-9_-]+\.(?:ts|tsx|json)$/;
export const regularUnit = /^tests\/unit\/regular-[a-z0-9-]+\.test\.mjs$/;
export const regularBrowser = /^tests\/browser\/regular-[a-z0-9-]+\.spec\.mjs$/;
const regularFixture = /^tests\/fixtures\/regular-[a-z0-9-]+\/[A-Za-z0-9_./-]+$/;
const dataFiles = {
  'lib/guides.ts': ['guides', 'priorityRelated'],
  'lib/guide-workflows.ts': ['curatedRelated'],
  'lib/tool-discovery.ts': ['taskFilters'],
  'lib/public-presets.ts': ['publicPresets'],
};
const operational = new Set(['analytics/tool-capabilities.json','analytics/tool-ux-capabilities.csv','maintenance/guide-reviews.json']);
const globalSpecs = new Set(['growth1.spec.mjs','growth2.spec.mjs','locale1.spec.mjs','toolux1-library.spec.mjs','toolux1-sharing.spec.mjs','toolux1-interface.spec.mjs']);
export const metadataCheck = 'sitemap registry parity and unique declared metadata';
const metadataFull = 'sitemap and unique guide metadata';
const own = (o,k) => Object.hasOwn(o,k);
const uniq = a => [...new Set(a)];
const ordered = a => [...a].sort();
export const slugForFile = file => file.match(guidePath)?.[1] ?? null;
const routeFor = g => `app${g.href}/`;
const fail = message => { throw new Error(message); };

// The literals are parsed, never evaluated. A code expression, spread, computed
// key or duplicate key makes the file ineligible for scoped qualification.
function literal(node) {
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node)) return literal(node.expression);
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isObjectLiteralExpression(node)) {
    const result = {};
    for (const prop of node.properties) {
      if (!ts.isPropertyAssignment(prop) || !(ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) || ts.isNumericLiteral(prop.name))) fail('Non-literal property');
      const key = prop.name.text;
      if (['__proto__','constructor','prototype'].includes(key) || own(result,key)) fail(`Unsafe/duplicate property ${key}`);
      result[key] = literal(prop.initializer);
    }
    return result;
  }
  fail(`Unsupported literal syntax: ${ts.SyntaxKind[node.kind]}`);
}
export function literalBindings(file, source, names) {
  const normalized = source.replace(/\r\n/g,'\n');
  const ast = ts.createSourceFile(file, normalized, ts.ScriptTarget.Latest, true);
  if (ast.parseDiagnostics.length) fail(`Cannot parse ${file}`);
  const data = {}, spans = [];
  for (const statement of ast.statements) if (ts.isVariableStatement(statement)) {
    for (const decl of statement.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || !names.includes(decl.name.text)) continue;
      const key = decl.name.text;
      if (own(data,key) || !decl.initializer || !(statement.declarationList.flags & ts.NodeFlags.Const)) fail(`Invalid data declaration ${key}`);
      data[key] = literal(decl.initializer);
      spans.push([decl.initializer.getStart(ast),decl.initializer.end,key]);
    }
  }
  if (names.some(k=>!own(data,k))) fail(`Missing data declaration in ${file}`);
  let skeleton = normalized;
  for (const [start,end,key] of spans.sort((a,b)=>b[0]-a[0])) skeleton = skeleton.slice(0,start)+`<DEV2:${key}>`+skeleton.slice(end);
  return {data,skeleton};
}
export function catalogFromSource(source) {
  return literalBindings('lib/guides.ts',source,['guides']).data.guides;
}
export function catalogErrors(guides) {
  const errors=[];
  if (!Array.isArray(guides)) return ['Registry must be an array'];
  for (const key of ['slug','href','title','description']) {
    const seen=new Map();
    for (const g of guides) {
      if (!g || typeof g!=='object') {errors.push('Invalid registry row');continue;}
      if (!g.published && ['title','description'].includes(key)) continue;
      const value=g[key];
      if (typeof value!=='string'||!value.trim()) {errors.push(`Empty ${key}: ${g.slug??'unknown'}`);continue;}
      const normalized=value.trim().replace(/\s+/g,' ').toLowerCase();
      if(seen.has(normalized)) errors.push(`Duplicate ${key}: ${seen.get(normalized)} / ${g.slug}`);
      else seen.set(normalized,g.slug);
    }
  }
  for(const g of guides) if(g && typeof g==='object') {
    if(!slugPattern.test(g.slug) || !['en','es'].includes(g.locale) || g.href!==`${g.locale==='es'?'/es':''}/guides/${g.slug}` || typeof g.published!=='boolean') errors.push(`Invalid identity: ${g.slug}`);
    if(!Array.isArray(g.clusters)||g.clusters.some(c=>typeof c!=='string'||!c.trim())) errors.push(`Invalid clusters: ${g.slug}`);
    if(g.tool && (!/^[a-z0-9-]+$/.test(g.tool.anchor)||!['calculator','utility','decision-check'].includes(g.tool.type))) errors.push(`Invalid tool identity: ${g.slug}`);
  }
  return uniq(errors);
}
export function subsequence(old, next) {
  if(!Array.isArray(old)||!Array.isArray(next)) return false;
  let at=0;
  for(const v of next) if(at<old.length&&equal(v,old[at])) at++;
  return at===old.length;
}
const identity = g=>({slug:g.slug,href:g.href,locale:g.locale,published:g.published,anchor:g.tool?.anchor??null,type:g.tool?.type??null});
function additiveLists(before,after,label,changed) {
  if(!before||!after||Array.isArray(before)||Array.isArray(after)) fail(`Invalid ${label}`);
  for(const [key,values] of Object.entries(before)) if(!own(after,key)||!subsequence(values,after[key])) fail(`${label}: removed/reordered ${key}`);
  for(const [key,values] of Object.entries(after)) {
    if(!Array.isArray(values)||values.some(x=>typeof x!=='string')||uniq(values).length!==values.length) fail(`Invalid ${label} membership: ${key}`);
    if(!equal(before[key],values)) changed(key,values,before[key]??[]);
  }
}
function additiveTasks(before,after,changed) {
  if(!Array.isArray(before)||!Array.isArray(after)||!subsequence(before.map(t=>t.id),after.map(t=>t.id))||uniq(after.map(t=>t.id)).length!==after.length) fail('Removed/reordered task filters');
  for(const task of after) {
    if(typeof task.id!=='string'||typeof task.label!=='string'||!Array.isArray(task.slugs)||uniq(task.slugs).length!==task.slugs.length) fail('Invalid task filter');
    const old=before.find(t=>t.id===task.id);
    if(old&&(!equal({...old,slugs:[]},{...task,slugs:[]})||!subsequence(old.slugs,task.slugs))) fail(`Task changed non-additively: ${task.id}`);
    if(!equal(old,task)) changed(task.slugs,old?.slugs??[]);
  }
}
function additivePresets(before,after,changed) {
  // Historical clients/tests enumerate the first entries; append only.
  if(!equal(Object.keys(before),Object.keys(after).slice(0,Object.keys(before).length))) fail('Preset keys removed/reordered');
  for(const [key,value] of Object.entries(before)) if(!equal(value,after[key])) fail(`Existing immutable preset changed: ${key}`);
  for(const [key,value] of Object.entries(after)) if(!own(before,key)) changed(key,value);
}
function compareData(file,before,after) {
  const a=literalBindings(file,before,dataFiles[file]),b=literalBindings(file,after,dataFiles[file]);
  if(a.skeleton!==b.skeleton) fail(`${file}: change outside approved literal data`);
  return [a.data,b.data];
}
function localReferences(file,source) {
  const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true);
  if(ast.parseDiagnostics.length) fail(`Cannot analyze runtime module ${file}`);
  const imports=ts.preProcessFile(source,true,true).importedFiles.map(x=>x.fileName);
  function visit(node) {
    if(ts.isCallExpression(node)&&(node.expression.kind===ts.SyntaxKind.ImportKeyword||(ts.isIdentifier(node.expression)&&node.expression.text==='require'))) {
      if(!node.arguments[0]||!ts.isStringLiteralLike(node.arguments[0])) fail(`Computed module reference in ${file}`);
      imports.push(node.arguments[0].text);
    }
    if(ts.isNewExpression(node)&&ts.isIdentifier(node.expression)&&node.expression.text==='URL'&&node.arguments?.[1]?.getText(ast)==='import.meta.url') {
      if(!ts.isStringLiteralLike(node.arguments[0])) fail(`Computed worker/asset module in ${file}`);
      imports.push(node.arguments[0].text);
    }
    ts.forEachChild(node,visit);
  }
  visit(ast);
  return uniq(imports.map(s=>s.startsWith('@/')?s.slice(2):s.startsWith('.')?p.normalize(p.join(p.dirname(file),s)):null).filter(Boolean));
}

/** Changes are exact Git-tree differences; sources come from the staged tree's
 * verified working copy. This is a development accelerator, never release proof. */
export function classify({changes,oldGuides,newGuides,readOld,readNew,files,pairs=[]}) {
  const errors=catalogErrors(newGuides);
  if(errors.length) fail(errors.join('\n'));
  const prior=new Map(oldGuides.map(g=>[g.slug,g])),current=new Map(newGuides.map(g=>[g.slug,g]));
  const primary=new Set(),related=new Set(),metadata=new Set(),publication=new Set(),added=new Set(),changedSpecs=new Set(),newUnits=new Set(),reasons=[];
  const reason=x=>reasons.push(x);
  const addKnown=(set,slug)=>{if(!current.get(slug)?.published)fail(`Unknown/unpublished affected guide ${slug}`);set.add(slug);};
  // Compare registry values even if a future caller supplies an incomplete diff.
  for(const old of oldGuides) {
    const g=current.get(old.slug);
    if(!g||!equal(identity(old),identity(g))) reason(`Existing guide identity/publication changed: ${old.slug}`);
    else if(!equal(old,g)) { if(g.published){primary.add(g.slug);metadata.add(g.slug);publication.add(g.slug);}else reason(`Draft guide changed: ${g.slug}`); }
  }
  if(!subsequence(oldGuides.map(g=>g.slug),newGuides.map(g=>g.slug))) reason('Registry removed/reordered existing entries');
  for(const g of newGuides) if(!prior.has(g.slug)) {
    if(!g.published) reason(`New unpublished guide ${g.slug}`);
    else {primary.add(g.slug);metadata.add(g.slug);publication.add(g.slug);added.add(g.slug);}
  }
  const dataTouched=new Set();
  let contractTouched=false;
  function workflow(key,values,oldValues){addKnown(related,key);for(const s of [...values,...oldValues])addKnown(related,s);}
  function task(values,oldValues){for(const s of [...values,...oldValues])addKnown(related,s);}
  for(const {file,status} of changes) {
    try {
      if(!['A','M'].includes(status)) {reason(`${status}: ${file} (removal, rename or type change)`);continue;}
      if(own(dataFiles,file)) {
        if(status!=='M') fail('Missing historical data file');
        const [a,b]=compareData(file,readOld(file),readNew(file));dataTouched.add(file);
        if(file==='lib/guides.ts') additiveLists(a.priorityRelated,b.priorityRelated,'priority related',workflow);
        if(file==='lib/guide-workflows.ts') additiveLists(a.curatedRelated,b.curatedRelated,'curated related',workflow);
        if(file==='lib/tool-discovery.ts') additiveTasks(a.taskFilters,b.taskFilters,task);
        if(file==='lib/public-presets.ts') additivePresets(a.publicPresets,b.publicPresets,(href,value)=>{
          const g=newGuides.find(g=>g.href===href&&g.published&&g.tool?.anchor===value.anchor);
          if(!g||!Array.isArray(value.ids)||!value.ids.length||uniq(value.ids).length!==value.ids.length||value.ids.some(id=>!slugPattern.test(id)))fail(`Invalid preset addition ${href}`);
          primary.add(g.slug);
        });
        continue;
      }
      if(file==='tests/fixtures/growth2/contract.json'&&status==='M') {
        const a=JSON.parse(readOld(file)),b=JSON.parse(readNew(file));
        if(!equal({...a,taskFilters:[],curatedRelated:{}},{...b,taskFilters:[],curatedRelated:{}}))fail('Historical contract changed outside additive discovery data');
        additiveTasks(a.taskFilters,b.taskFilters,task);additiveLists(a.curatedRelated,b.curatedRelated,'contract workflows',workflow);contractTouched=true;continue;
      }
      if(operational.has(file)&&status==='M') continue;
      if(localGuideFile.test(file)&&!/(?:^|\/)(?:layout|template|error|global-error|loading|not-found|route|default|middleware|proxy|instrumentation)\.(?:ts|tsx)$/.test(file)) {
        const slug=slugForFile(file),g=current.get(slug);
        if(!g?.published||!file.startsWith(routeFor(g)))fail('Guide-local file has no matching published route');
        primary.add(slug);publication.add(slug);continue;
      }
      if(regularBrowser.test(file)&&status==='A') {changedSpecs.add(file);continue;}
      if(regularUnit.test(file)&&status==='A') {newUnits.add(file);continue;}
      if(regularFixture.test(file)&&status==='A'&&!file.split('/').includes('..'))continue;
      if(/^[A-Za-z0-9_-]+\.md$/.test(file))continue;
      reason(`Unclassified/shared change: ${file}`);
    } catch(error) {reason(`${file}: ${error.message}`);}
  }
  if(contractTouched&&!dataTouched.has('lib/guide-workflows.ts')&&!dataTouched.has('lib/tool-discovery.ts'))reason('Discovery expectation changed without matching discovery data');
  if(!primary.size&&!changedSpecs.size)reason('No isolated published guide or new browser spec identified');
  // Inspect static imports, re-exports, dynamic literal imports and worker URLs
  // throughout app/lib. Shared consumers force full QA; cross-route consumers
  // expand the primary set transitively. Unknown computed loading fails closed.
  if(!reasons.length) {
    try {
      const edges=[];
      for(const file of files.filter(f=>/^(?:app|lib)\/.+\.(?:ts|tsx|js|jsx|mjs|mts)$/.test(f)&&!own(dataFiles,f))) {
        const source=readNew(file),owner=slugForFile(file);
        for(const ref of localReferences(file,source)) {
          const target=slugForFile(ref);
          if(target&&target!==owner)edges.push({file,owner,target});
        }
      }
      let expanded=true;
      while(expanded){expanded=false;for(const {file,owner,target} of edges)if(primary.has(target)){
        if(!owner){reason(`Shared runtime consumer of ${target}: ${file}`);continue;}
        if(!primary.has(owner)){addKnown(primary,owner);expanded=true;}
      }}
      // Cluster navigation, translation pairs and explicit incoming links are
      // conservatively checked structurally, not treated as model changes.
      const touched=[...primary].map(s=>current.get(s));
      const clusters=new Set(touched.flatMap(g=>[...g.clusters,...(prior.get(g.slug)?.clusters??[])].map(c=>`${g.locale}:${c}`)));
      for(const g of newGuides.filter(g=>g.published))if(g.clusters.some(c=>clusters.has(`${g.locale}:${c}`)))related.add(g.slug);
      for(const pair of pairs)if(pair.some(h=>touched.some(g=>g.href===h)))for(const href of pair){const g=newGuides.find(x=>x.href===href);if(g?.published)related.add(g.slug);}
      for(const file of files.filter(f=>slugForFile(f)&&/\.(?:ts|tsx|js|jsx|mdx)$/.test(f))) {
        const owner=slugForFile(file),text=readNew(file);if(!primary.has(owner)&&touched.some(g=>text.includes(g.href)))addKnown(related,owner);
      }
    }catch(error){reason(error.message);}
  }
  // Missing tests are a blocker, not a reason to silently pass a larger suite.
  // Shared/major changes may use their established non-regular test cohorts.
  if(!reasons.length)for(const slug of added)if(current.get(slug).tool&&![...newUnits].some(f=>readNew(f).includes(slug)))fail(`New tool ${slug} lacks a new regular unit test referencing its slug/model`);
  for(const s of primary)related.delete(s);
  return {mode:reasons.length?'full':'affected',reasons:uniq(reasons),primary:ordered(primary),related:ordered(related),metadata:ordered(metadata),added:ordered(added),publication:ordered(publication),changedSpecs:ordered(changedSpecs),newUnits:ordered(newUnits)};
}

// JSON reporter identities use a stable file/line/column/title tuple, not
// browser-project-dependent test IDs. A fresh actual collection is mandatory.
export function flattenReport(report) {
  if(!Array.isArray(report.suites)||report.errors?.length)fail('Playwright collection/report contains errors');
  const out=[];
  function visit(suite){
    for(const spec of suite.specs??[])for(const test of spec.tests??[]){
      const raw=String(spec.file??suite.file??'').replaceAll('\\','/');
      const file=raw.startsWith('tests/browser/')?raw:`tests/browser/${raw}`;
      if(!/^tests\/browser\/[A-Za-z0-9_./-]+\.spec\.mjs$/.test(file)||file.split('/').includes('..')||typeof spec.title!=='string'||!Number.isInteger(spec.line)||!Number.isInteger(spec.column))fail('Unrecognized Playwright test identity');
      const id=JSON.stringify([file,spec.line,spec.column,spec.title]);
      out.push({id,file,title:spec.title,project:test.projectName??'',expectedStatus:test.expectedStatus,status:test.status,results:test.results??[],tags:spec.tags??[]});
    }
    for(const child of suite.suites??[])visit(child);
  }
  for(const suite of report.suites)visit(suite);
  const ids=out.map(t=>JSON.stringify([t.id,t.project]));
  if(!out.length||uniq(ids).length!==ids.length)fail('Empty or duplicate Playwright inventory');
  return out;
}
function testReferences(file,read,files,slugs,seen=new Set()) {
  if(seen.has(file))return false;seen.add(file);
  const text=read(file);
  if(slugs.some(s=>text.includes(s)))return true;
  // Follow fixture/support imports; do not pull the global registry into
  // every individual test's scope. All unit tests still execute.
  let references;
  try{references=localReferences(file,text);}catch{return true;} // opaque test helper: include its callers
  for(const ref of references)if(ref.startsWith('tests/')){
    const target=[ref,`${ref}.mjs`,`${ref}.js`,`${ref}.ts`].find(x=>files.includes(x));
    if(target&&testReferences(target,read,files,slugs,seen))return true;
  }
  return false;
}
export function selectTests({scope,inventory,guides,read,files}) {
  if(scope.mode!=='affected')fail('Cannot select a reduced suite for full scope');
  const primary=new Set(scope.primary),related=new Set(scope.related),changed=new Set(scope.changedSpecs);
  const published=guides.filter(g=>g.published),tools=published.filter(g=>g.tool);
  for(const g of published)if(!inventory.some(t=>t.title===`structure ${g.slug}`))fail(`Missing structure test: ${g.slug}`);
  for(const g of tools)if(!inventory.some(t=>t.title===`functional ${g.slug}`))fail(`Missing functional test: ${g.slug}`);
  for(const t of inventory)if(t.title.startsWith('functional ')&&!tools.some(g=>t.title===`functional ${g.slug}`))fail(`Unknown functional test: ${t.title}`);
  for(const title of [metadataCheck,metadataFull,'directory inventory and filtering'])if(inventory.filter(t=>t.title===title).length!==1)fail(`Missing/duplicate site check ${title}`);
  const refs=new Set();
  for(const file of uniq(inventory.map(t=>t.file)))if(!['site.spec.mjs','00-sitemap-metadata.spec.mjs','screenshots.spec.mjs'].includes(p.basename(file))&&!globalSpecs.has(p.basename(file))) {
    if(testReferences(file,read,files,[...primary]))refs.add(file);
  }
  const chrome=[],cross=[],visual=[];
  for(const t of inventory){
    const base=p.basename(t.file),title=t.title;
    if(title.startsWith('screenshots ')){if(primary.has(title.slice(12)))visual.push(t);continue;}
    if(title===metadataFull)continue; // unchanged, comprehensive release-only test
    if(title.startsWith('structure ')){
      const slug=title.slice(10);if(primary.has(slug)){chrome.push(t);cross.push(t);}else if(related.has(slug))chrome.push(t);continue;
    }
    if(changed.has(t.file)||refs.has(t.file)||title.startsWith('functional ')&&primary.has(title.slice(11))) {chrome.push(t);cross.push(t);continue;}
    if(title===metadataCheck||title==='directory inventory and filtering'||globalSpecs.has(base))chrome.push(t);
  }
  // Title filters intentionally include every duplicate title to avoid relying
  // on file order; exact actual collection is reconciled before execution.
  const expand=rows=>{const titles=new Set(rows.map(t=>t.title));return inventory.filter(t=>titles.has(t.title));};
  const result={chromium:expand(chrome),cross:expand(cross),screenshots:expand(visual)};
  for(const slug of primary)if(!result.screenshots.some(t=>t.title===`screenshots ${slug}`))fail(`Missing initial screenshot registration ${slug}`);
  if(!result.chromium.length||!result.cross.length&&scope.primary.length)fail('Empty affected browser selection');
  for(const file of changed)if(!result.chromium.some(t=>t.file===file))fail(`New browser spec not collected: ${file}`);
  return result;
}
export const grepFor = titles => titles.length ? `(?:^|\\s)(?:${uniq(titles).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')})(?: @[^ ]+)*$` : '(?!)';
export function assertExactReport(report,rows,projects,{executed=false}={}) {
  const actual=flattenReport(report);
  const expected=new Set(projects.flatMap(project=>rows.map(t=>JSON.stringify([t.id,project]))));
  const keys=new Set(actual.map(t=>JSON.stringify([t.id,t.project])));
  if(keys.size!==expected.size||[...expected].some(k=>!keys.has(k)))fail(`Selected collection mismatch: expected ${expected.size}, collected ${keys.size}`);
  if(actual.some(t=>t.expectedStatus!=='passed'))fail('Selected tests have non-passing expected status');
  if(executed&&(actual.some(t=>t.status!=='expected'||t.results.length!==1||t.results[0].status!=='passed'||t.results[0].retry!==0)||report.stats?.unexpected||report.stats?.flaky||report.stats?.skipped))fail('Selected run contains failures, skips, retries or incomplete tests');
  return actual;
}

// Publication selection is independent of whether local development was scoped.
export function publicationDelta({changes,oldGuides,newGuides,readOld,readNew,explicit=[]}) {
  const before=new Map(oldGuides.filter(g=>g.published).map(g=>[g.slug,g]));
  const after=new Map(newGuides.filter(g=>g.published).map(g=>[g.slug,g]));
  const removed=[...before.values()].filter(g=>!after.has(g.slug)||after.get(g.slug).href!==g.href);
  if(removed.length)fail(`Removed/moved published URLs require manual release review: ${removed.map(g=>g.href).join(', ')}`);
  const added=[],revised=new Set();
  for(const g of after.values())if(!before.has(g.slug))added.push(g.slug);else if(!equal(before.get(g.slug),g))revised.add(g.slug);
  for(const {file} of changes){const slug=slugForFile(file);if(slug&&after.has(slug)&&!added.includes(slug))revised.add(slug);}
  for(const s of explicit){if(!after.has(s))fail(`Unknown/unpublished requested guide ${s}`);if(!added.includes(s))revised.add(s);}
  const shared=changes.filter(({file,status})=>{
    if(own(dataFiles,file)){try{if(status!=='M')return true;compareData(file,readOld(file),readNew(file));return false;}catch{return true;}}
    return (/^(?:app|lib|public)\//.test(file)&&!slugForFile(file))||/^(?:package(?:-lock)?\.json|next\.config\.|tsconfig\.json)/.test(file);
  }).map(x=>x.file);
  return {added:ordered(added),revised:ordered(revised),shared:ordered(shared),targets:[...ordered(added),...ordered(revised)].map(s=>after.get(s))};
}
