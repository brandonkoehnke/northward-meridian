import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {collectAudit,renderCsv,csvCell} from '../../scripts/toolux-audit.mjs';
import {guides} from '../../lib/guides.ts';
import {GUIDE_PAIRS} from '../../lib/locales.ts';
const audit=collectAudit();
const {rows,summary}=audit;
const bySlug=new Map(rows.map(r=>[r.slug,r]));
test('audit reconciles exact registered published tool inventory',()=>{
  assert.deepEqual(rows.map(r=>r.slug).sort(),guides.filter(g=>g.published&&g.tool).map(g=>g.slug).sort());
  assert.equal(summary.tools,rows.length);
  assert(rows.every(r=>r.tool_anchor_source&&r.evidence_status.includes('pending')));
});
test('expanded cohort resolves all 38 routes and four paired locales',()=>{
  assert.equal(summary.cohort,38);
  const chosen=rows.filter(r=>r.cohort_family);
  assert.equal(chosen.filter(r=>r.locale==='es').length,4);
  assert.equal(chosen.filter(r=>r.locale==='en').length,34);
  for(const r of chosen.filter(r=>r.locale==='es')){
    const pair=GUIDE_PAIRS.find(p=>p.includes(r.href));
    assert(pair&&chosen.some(e=>e.href===r.translation_href&&e.locale==='en'&&pair.includes(e.href)),r.slug);
  }
});
test('source evidence follows shared preflight implementation, without claiming runtime behavior',()=>{
  const exif=bySlug.get('exif-gps-privacy-checker');
  assert(exif.tool_ui_sources.includes('FilePreflightTool.tsx'));
  assert(exif.preset_candidate.includes('FilePreflightTool.tsx'));
  assert(exif.result_marker.includes('UtilityUI.tsx'));
  const idle=bySlug.get('idle-or-turn-car-off-fuel-efficiency');
  assert(idle.method_note.includes('/page.tsx'));
  // TOOL-UX-1C2 added these presets; retain an exact source-evidence requirement.
  assert(idle.preset_candidate.includes('app/guides/idle-or-turn-car-off-fuel-efficiency/IdleVsShutdownCalculator.tsx:'), idle.preset_candidate);
});
test('CSV is escaped, spreadsheet formula safe and reproducible',()=>{
  assert.equal(csvCell('=1+1'),'"\'=1+1"');
  assert.equal(csvCell('a"b'),'"a""b"');
  const expected=fs.readFileSync(new URL('../../analytics/tool-ux-capabilities.csv',import.meta.url),'utf8').replaceAll('\r\n','\n');
  assert.equal(renderCsv(rows),expected);
  assert.equal(renderCsv(collectAudit().rows),expected);
});
