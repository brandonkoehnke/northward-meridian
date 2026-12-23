import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync(new URL('../fixtures/foundations2/d-oracles.json',import.meta.url),'utf8'));
const plan=JSON.parse(readFileSync(new URL('../fixtures/foundations2/plan.json',import.meta.url),'utf8'));
const products=plan.products.filter(p=>p.checkpoint==='FOUNDATIONS-2D');
const models=new Map(await Promise.all(products.map(async p=>[p.slug,await import('../../app'+p.href+'/model.ts')])));
function run(slug,overrides,expected){
 const model=models.get(slug);assert.ok(model,slug);const result=model.calculate({...model.defaults,...overrides});
 if(expected===null){assert.equal(result.result,null);assert.ok(result.error);return;}
 assert.equal(result.error,null);assert.ok(result.result);
 const metrics=new Map(result.result.metrics.map(m=>[m.label,m.value]));assert.equal(metrics.size,result.result.metrics.length);
 for(const [label,want] of Object.entries(expected)){
  const actual=metrics.get(label);
  if(typeof want==='number'){
   assert.equal(typeof actual,'number',label);
   const tolerance=2e-10;
   assert.ok(Math.abs(actual-want)<=Math.max(1e-12,Math.abs(want)*tolerance),`${label}: ${actual} vs ${want}`);
  }else assert.equal(actual,want,label);
 }
 assert.ok(result.result.metrics.every(m=>typeof m.value!=='number'||Number.isFinite(m.value)));
 return result.result;
}
for(const c of fixture.cases)test(`${c.slug}: ${c.name}`,()=>{const r=run(c.slug,c.overrides,c.expected);if(c.plotPoints){assert.ok(r.plot);const points=r.plot.series[0].points;assert.equal(points.length,c.plotPoints.length);for(const [i,point] of points.entries())for(let j=0;j<2;j++)assert.ok(Math.abs(point[j]-c.plotPoints[i][j])<=Math.max(1e-12,Math.abs(c.plotPoints[i][j])*2e-10));assert.equal(r.table.rows.length,17);}});
test('D fixture covers all ten planned routes, default and rejected cases',()=>{assert.equal(models.size,10);for(const p of products){const cases=fixture.cases.filter(c=>c.slug===p.slug);assert.ok(cases.length>=12,p.slug);assert.ok(cases.some(c=>c.expected===null),p.slug);assert.ok(models.get(p.slug).calculate(models.get(p.slug).defaults).result,p.slug);}});
test('resistor table reconciles current/voltage and power conservation',()=>{for(const topology of ['series','parallel']){const r=run('series-parallel-resistance-calculator',{topology},{}),rows=r.table.rows.map(row=>row.map(v=>Number(v.replaceAll(',',''))));assert.equal(rows.length,2);const total=r.metrics.find(m=>m.label==='Total dissipated power').value;assert.ok(Math.abs(rows.reduce((s,row)=>s+row[4],0)-total)<1e-10);if(topology==='series'){assert.equal(rows[0][3],rows[1][3]);assert.equal(rows[0][2]+rows[1][2],12);}else{assert.equal(rows[0][2],12);assert.equal(rows[1][2],12);assert.ok(Math.abs(rows[0][3]+rows[1][3]-.18)<1e-12);}}});
test('capacitor series charge, parallel voltage and energy conservation',()=>{for(const topology of ['series','parallel']){const r=run('series-parallel-capacitance-calculator',{topology},{}),rows=r.table.rows.map(row=>row.map(v=>Number(v.replaceAll(',',''))));assert.equal(rows.length,2);if(topology==='series'){assert.equal(rows[0][3],rows[1][3]);assert.equal(rows[0][2]+rows[1][2],12);}else assert.ok(rows.every(row=>row[2]===12));assert.ok(Math.abs(rows.reduce((s,row)=>s+row[4],0)-r.metrics.find(m=>m.label==='Stored energy').value)<1e-9);}});
test('balanced wye and delta use consistent total var with per-branch voltage',()=>{const w=run('power-factor-correction-calculator',{topology:'wye'},{}),d=run('power-factor-correction-calculator',{topology:'delta'},{});const value=(r,label)=>r.metrics.find(m=>m.label===label).value;assert.ok(Math.abs(value(w,'Ideal capacitance per branch')/value(d,'Ideal capacitance per branch')-3)<1e-12);assert.equal(value(w,'Ideal compensation magnitude'),value(d,'Ideal compensation magnitude'));});
test('RLC sweep has minimum at resonance and log-spaced points',()=>{const r=run('series-rlc-impedance-resonance-calculator',{},{});const pts=r.plot.series[0].points;assert.ok(Math.abs(pts[8][1]-10)<1e-12);assert.equal(pts[8][1],Math.min(...pts.map(p=>p[1])));for(let i=1;i<pts.length;i++)assert.ok(Math.abs(pts[i][0]/pts[i-1][0]-10**.25)<1e-12);});
test('inactive controls do not invalidate active calculations',()=>{run('ohms-law-power-calculator',{i:'',p:''},{Current:2});run('dc-ac-voltage-drop-calculator',{x:'',pf:'',direction:''},{'Estimated signed voltage drop':2});run('power-factor-correction-calculator',{hz:'',v:''},{'Ideal compensation magnitude':7.5});run('battery-series-parallel-calculator',{load:'',a:''},{'Nominal pack energy':72});});
test('voltage drop outside model range and leading rise do not imply approval',()=>{const r=run('dc-ac-voltage-drop-calculator',{r:'2'},{'Estimated receiving voltage':'Outside model range'});assert.match(r.note,/outside its usable range/);const leading=run('dc-ac-voltage-drop-calculator',{circuit:'single',direction:'lead',r:'0',x:'.02'},{});assert.match(leading.note,/voltage rise/);});
