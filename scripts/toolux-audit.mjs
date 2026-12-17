/** Source evidence inventory only. No runtime, UX-quality or analytics-delivery claims. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { guides } from '../lib/guides.ts';
import { GUIDE_PAIRS } from '../lib/locales.ts';
const root = fileURLToPath(new URL('../', import.meta.url));
const dest = 'analytics/tool-ux-capabilities.csv';
const rel = p => path.relative(root, p).split(path.sep).join('/');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const ordered = values => [...values].sort((a,b)=>a<b?-1:a>b?1:0);
const patterns = {
  method_note: /<GuideMethodNote\b|how (?:this (?:tool|calculator) works|(?:this|it) is calculated)|(?:calculation|detection) methodology|metodolog[ií]a|c[oó]mo (?:se calcula|funciona)/i,
  formula_text: /\b(?:equation|formula|f[oó]rmula|ecuaci[oó]n)\b/i,
  example_text: /\b(?:worked examples?|example calculation|sample scenario|ejemplo(?:s)? (?:de c[aá]lculo|resuelto[s]?))\b/i,
  assumptions_text: /\b(?:assumptions?|exclusions?|not included|supuestos?|exclusiones?|no (?:incluye|incluido))\b/i,
  preset_candidate: /\b(?:presets?|load(?: a| an| the)? (?:example|demo|sample)|use (?:a |the )?(?:sample|example)|cargar (?:un |el )?ejemplo|exifDemoFile)\b/i,
  reset_candidate: /data-nm-action=["']reset["']|\b(?:reset|resetExample|resetInputs|restablecer|reiniciar)\b/i,
  clipboard_candidate: /navigator\.clipboard\.writeText|\bcopy(?:Summary|Result|Hash|Report|Formula)\b/,
  download_candidate: /\b(?:downloadReport|downloadText|exportReport|downloadBlob)\b|\bdownload\s*=/,
  validation_candidate: /aria-invalid|aria-errormessage|role=["']alert["']/,
  live_status_candidate: /aria-live|role=["']status["']/,
  disclosure_candidate: /<details\b/,
  compare_candidate: /\b(?:compare|comparison|comparar|comparaci[oó]n)\b/i,
  local_processing_text: /\b(?:not uploaded|no uploads?|read locally|process(?:ed|ing)? locally|runs? locally|in your browser|en (?:su|el) navegador|sin subir|no se suben)\b/i,
  progress_candidate: /<progress\b|\b(?:JobStatus|aria-busy)\b/,
  cancel_candidate: /data-nm-action=["']cancel["']|\b(?:cancelScan|cancelJob|scan\.cancel|job\.cancel)\b|>Cancel(?: scan)?</,
  result_marker: /data-nm-result\s*=/,
  result_scope_marker: /data-nm-result-scope\b/,
  legacy_event_call: /\btrackEvent\s*\(/,
};
const pageKeys = new Set(['method_note','formula_text','example_text','assumptions_text','local_processing_text']);
const headers = ['slug','locale','registry_type','href','anchor','title','cluster_ids','translation_href','cohort_family','checkpoint','proposed_focus','source_scope','page_source','tool_anchor_source','tool_ui_sources',...Object.keys(patterns),'evidence_status'];
function sourceFiles(dir) {
  return ordered(fs.readdirSync(path.join(root,dir),{withFileTypes:true}).filter(d=>d.isFile()&&d.name.endsWith('.tsx')).map(d=>`${dir}/${d.name}`));
}
function referencedUI(start) {
  const visited = new Set();
  const walk = file => {
    if(visited.has(file))return;
    visited.add(file);
    // Static imports only; intentionally do not follow article chrome or engine/helper modules.
    for(const match of read(file).matchAll(/\bfrom\s*["']([^"']+)["']/g)){
      const spec=match[1];
      if(!spec.startsWith('.')&&!spec.startsWith('@/app/components/utilities/'))continue;
      const base=spec.startsWith('@/')?path.join(root,spec.slice(2)):path.resolve(root,path.dirname(file),spec);
      const candidate=base.endsWith('.tsx')?base:base+'.tsx';
      const name=rel(candidate);
      if(!name.startsWith('app/')||name.includes('/components/article/')||!fs.existsSync(candidate))continue;
      walk(name);
    }
  };
  start.forEach(walk);
  return ordered(visited);
}
function evidence(files,re){
  const hits=[];
  for(const file of files){
    const lines=read(file).split(/\r?\n/);
    const i=lines.findIndex(l=>re.test(l));
    if(i>=0)hits.push(`${file}:${i+1}`);
  }
  return hits.length?hits.join('; '):'not-detected';
}
function cohortMap(cohort){
  assert.equal(cohort.schemaVersion,1);
  const map=new Map();
  for(const group of cohort.groups)for(const tool of group.tools){
    assert(!map.has(tool.slug),`Duplicate cohort slug: ${tool.slug}`);
    map.set(tool.slug,{family:group.family,checkpoint:group.checkpoint,focus:tool.focus});
  }
  return map;
}
export function collectAudit(){
  const cohort=JSON.parse(read('maintenance/toolux1-cohort.json'));
  const selected=cohortMap(cohort);
  const published=guides.filter(g=>g.published);
  const tools=published.filter(g=>g.tool).sort((a,b)=>a.slug<b.slug?-1:a.slug>b.slug?1:0);
  const rows=tools.map(g=>{
    const dir='app'+g.href;
    const files=sourceFiles(dir);
    const page=`${dir}/page.tsx`;
    assert(files.includes(page),`Missing page: ${g.slug}`);
    const anchorFiles=files.filter(f=>read(f).includes(`id="${g.tool.anchor}"`)||read(f).includes(`id='${g.tool.anchor}'`));
    assert(anchorFiles.length,`Missing literal tool anchor: ${g.slug}`);
    // A literal anchor in the page requires including the whole page; this is disclosed.
    const ui=referencedUI(anchorFiles);
    const translated=GUIDE_PAIRS.find(pair=>pair.includes(g.href))?.find(h=>h!==g.href)??'';
    const plan=selected.get(g.slug);
    const row={slug:g.slug,locale:g.locale,registry_type:g.tool.type,href:g.href,anchor:g.tool.anchor,title:g.title,
      cluster_ids:g.clusters.join('; '),translation_href:translated,cohort_family:plan?.family??'',checkpoint:plan?.checkpoint??'',proposed_focus:plan?.focus??'',
      source_scope:anchorFiles.includes(page)?'page-anchor: whole page plus reachable UI':'tool-anchor: reachable UI',page_source:page,tool_anchor_source:anchorFiles.join('; '),tool_ui_sources:ui.join('; '),
      evidence_status:'source-screened; runtime and editorial verification pending'};
    for(const [key,re] of Object.entries(patterns))row[key]=evidence(pageKeys.has(key)?ordered(new Set([page,...ui])):ui,re);
    return row;
  });
  assert.equal(new Set(rows.map(r=>r.slug)).size,rows.length,'Duplicate registry slug');
  assert.equal(new Set(rows.map(r=>r.href)).size,rows.length,'Duplicate registry href');
  for(const [slug] of selected)assert(rows.some(r=>r.slug===slug),`Unknown cohort tool: ${slug}`);
  const counts = Object.fromEntries(Object.keys(patterns).map(key=>[key,rows.filter(r=>r[key]!=='not-detected').length]));
  return {rows, summary:{baseline:cohort.baselineCommit,publishedGuides:published.length,tools:rows.length,cohort:selected.size,localeCounts:Object.fromEntries(['en','es'].map(l=>[l,rows.filter(r=>r.locale===l).length])),registryTypes:Object.fromEntries(['calculator','decision-check','utility'].map(t=>[t,rows.filter(r=>r.registry_type===t).length])),pageAnchorScope:rows.filter(r=>r.source_scope.startsWith('page-anchor')).length,markerCounts:counts}};
}
export function csvCell(value){
  let text=String(value??'');
  if(/^[\s]*[=+\-@\t\r\n]/.test(text))text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}
export function renderCsv(rows){return [headers.join(','),...rows.map(row=>headers.map(key=>csvCell(row[key])).join(','))].join('\n')+'\n';}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);
  assert(args.length<=1&&(!args.length||['--write','--check'].includes(args[0])),'Usage: node --experimental-strip-types scripts/toolux-audit.mjs [--write|--check]');
  const {rows,summary}=collectAudit();
  const csv=renderCsv(rows);
  if(args[0]==='--write')fs.writeFileSync(path.join(root,dest),csv,'utf8');
  if(args[0]==='--check')assert.equal(read(dest).replaceAll('\r\n','\n'),csv,'Inventory is stale. Review and regenerate with --write.');
  console.log(JSON.stringify(summary,null,2));
}
