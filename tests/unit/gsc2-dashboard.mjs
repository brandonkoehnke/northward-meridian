import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {dashboardData,dashboardHtml,summarizeDashboard,safeJson} from '../../scripts/gsc-dashboard-core.mjs';
import {buildLifecycle} from '../../scripts/gsc-lifecycle-core.mjs';
import {buildFindings} from '../../scripts/gsc-findings-core.mjs';
import {parseArgs} from '../../scripts/gsc-report.mjs';
import {dashboardFixture,privateQuery,maliciousTitle} from '../fixtures/gsc2-dashboard.mjs';
const build=f=>dashboardData(f.snapshot,f.index,f.history,f.manifest);

test('dashboard reconciles the real 272-route inventory, targeted coverage, lifecycle and findings',()=>{
  const f=dashboardFixture(),before=JSON.stringify(f),d=build(f),s=summarizeDashboard(d.guides);
  assert.equal(s.guides,272);assert.equal(s.known,272);assert.equal(s.selectedFresh,12);assert.equal(s.priorFresh,260);assert.equal(s.latestSelectedFresh,12);assert.equal(s.unknown,0);
  const life=buildLifecycle(f.snapshot,f.index,f.history,f.manifest),findings=buildFindings(f.snapshot,f.index,f.history,f.manifest);
  assert.deepEqual(d.groups,life.groups);assert.deepEqual(d.findings,findings.findings);assert.deepEqual(d.ageRows,life.ageRows);assert.equal(JSON.stringify(f),before);
});
test('filtered cohorts and overlapping clusters use exact guide population, not summed aggregates',()=>{
  const d=build(dashboardFixture());const rows=d.guides.filter(g=>g.release==='CONTENT-9'&&g.locale==='es');const s=summarizeDashboard(rows);
  assert.equal(s.guides,12);assert.equal(s.known,12);assert.equal(s.selectedFresh,12);assert.equal(s.pass,6);assert.equal(s.rate,.5);
  assert.equal(summarizeDashboard(d.guides.filter(g=>g.clusters.includes('overlap'))).guides,136);
  assert.equal(summarizeDashboard([]).rate,null);
});
test('performance preserves unknown and zero, uses weighted position and property totals separately',()=>{
  const d=build(dashboardFixture()),s=summarizeDashboard(d.guides);
  assert.deepEqual(s.current,{rows:3,clicks:2,impressions:400,ctr:.005,position:12.5});
  assert.equal(s.previous.impressions,null);assert.equal(d.propertyTotals.current.impressions,500);assert.equal(d.propertyTotals.current.clicks,3);assert.equal(d.propertyTotals.previous,null);
  const zero=summarizeDashboard(d.guides.filter(g=>g.performance.current?.impressions===0));assert.equal(zero.current.impressions,0);assert.equal(zero.current.ctr,null);
  const f=dashboardFixture();f.snapshot.periods['28d-current'].total.rows[0]={keys:[],clicks:0,impressions:0,ctr:null,position:null};assert.deepEqual(build(f).propertyTotals.current,{clicks:0,impressions:0,ctr:null,position:null});
  const absent=summarizeDashboard(d.guides.filter(g=>g.release==='CONTENT-9'));assert.equal(absent.current.impressions,null);assert.equal(absent.current.rows,0);
});
test('historical fresh comparison respects each run scope and excludes post-cutoff resumed rows',()=>{
  const f=dashboardFixture();f.history[0].index.rows[0].observedAt='2026-12-23T00:00:00Z';const d=build(f);
  const all=r=>r.groups.find(g=>g.dimension==='portfolio');assert.equal(all(d.runs[0]).fresh,271);assert.equal(all(d.runs[1]).fresh,12);assert.equal(d.excludedAfterCutoff,1);
  assert.equal(all(d.runs[0]).guides,272);assert.equal(d.runs[1].scope.outsideSelection,260);
});
test('future age checkpoint and unknown date groups are preserved; findings thresholds apply',()=>{
  const f=dashboardFixture(),d=dashboardData(f.snapshot,f.index,f.history,f.manifest,{minImpressions:200});
  assert.equal(d.thresholds.minImpressions,200);assert.ok(d.ageRows.some(r=>r.dayState==='future'&&r.observedOnDay===null));assert.ok(d.ageExcluded.length);
});
test('HTML safely embeds projected data; no raw queries, referrer URLs, or canonical targets',()=>{
  const f=dashboardFixture();f.index.rows[0].googleCanonical='https://example.invalid/secret-canonical';f.index.rows[0].status='pass-canonical-mismatch';f.index.rows[0].verdict='PASS';f.index.rows[0].referrers={urls:['https://example.invalid/private-referrer'],omitted:0};
  const d=build(f),h=dashboardHtml(d);assert.ok(!h.includes(privateQuery));assert.ok(!h.includes('secret-canonical'));assert.ok(!h.includes('private-referrer'));assert.ok(!h.includes(maliciousTitle));assert.ok(h.includes('connect-src \'none\''));
  const payload=h.match(/<script type="application\/json" id="dashboard-data">([\s\S]*?)<\/script>/)[1];assert.deepEqual(JSON.parse(payload),d);assert.ok(!payload.includes('<'));
  const script=h.match(/<script>([\s\S]*?)<\/script><\/body>/)[1];const css=h.match(/<style>([\s\S]*?)<\/style>/)[1];
  for(const content of [script,css])assert.ok(h.includes('sha256-'+createHash('sha256').update(content).digest('base64')));
  assert.equal(JSON.parse(safeJson({x:'<>&\u2028\u2029'})).x,'<>&\u2028\u2029');assert.ok(!/<script[^>]+src=|<link[^>]+href=|<iframe/i.test(h));
});
test('dashboard command is offline, default or selected run only',()=>{
  assert.equal(parseArgs(['dashboard']).command,'dashboard');assert.equal(parseArgs(['dashboard','--run','20261222T173937308Z-bbbbbbbb']).run,'20261222T173937308Z-bbbbbbbb');
  for(const args of [['--full'],['--limit','1'],['--cohort','CONTENT-9'],['--run','../x']])assert.throws(()=>parseArgs(['dashboard',...args]));
});

test('review command is offline-only and accepts exactly one optional saved run',()=>{
  assert.equal(parseArgs(['review']).command,'review');assert.equal(parseArgs(['review','--run','20261222T173937308Z-bbbbbbbb']).run,'20261222T173937308Z-bbbbbbbb');
  for(const args of [['--full'],['--limit','1'],['--cohort','CONTENT-9'],['--run','../x'],['--run','20261222T173937308Z-bbbbbbbb','--run','20261222T173937308Z-bbbbbbbb']])assert.throws(()=>parseArgs(['review',...args]));
});
