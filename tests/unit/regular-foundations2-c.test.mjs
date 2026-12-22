import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync(new URL('../fixtures/foundations2/c-oracles.json',import.meta.url),'utf8'));
const plan=JSON.parse(readFileSync(new URL('../fixtures/foundations2/plan.json',import.meta.url),'utf8'));
const products=plan.products.filter(p=>p.checkpoint==='FOUNDATIONS-2C');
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
for(const c of fixture.cases)test(`${c.slug}: ${c.name}`,()=>{const r=run(c.slug,c.overrides,c.expected);if(c.plotPoints){assert.ok(r.plot);assert.equal(r.plot.series[0].points.length,9);for(const [i,point] of r.plot.series[0].points.entries()){for(let j=0;j<2;j++)assert.ok(Math.abs(point[j]-c.plotPoints[i][j])<=Math.max(1e-10,Math.abs(c.plotPoints[i][j])*2e-10));}assert.equal(r.table.rows.length,9);}});

test('C plan and oracle inventory reconcile',()=>{assert.equal(models.size,10);for(const p of products){const cases=fixture.cases.filter(c=>c.slug===p.slug);assert.ok(cases.length>=12,p.slug);assert.ok(cases.some(c=>c.expected===null),p.slug);assert.ok(models.get(p.slug).calculate(models.get(p.slug).defaults).result,p.slug);}});
test('beam load, reactions and position maxima independently reconcile',()=>{for(const c of fixture.cases.filter(c=>c.plotPoints)){const r=run(c.slug,c.overrides,c.expected);const metrics=new Map(r.metrics.map(m=>[m.label,m.value]));const p=r.plot.series[0].points;assert.equal(p[0][1],0);if(c.overrides.case.startsWith('simple')){assert.equal(p[8][1],0);assert.equal(p[4][1],metrics.get('Maximum deflection'));for(let i=0;i<4;i++)assert.equal(p[i][1],p[8-i][1]);}else assert.equal(p[8][1],metrics.get('Maximum deflection'));}});
test('bolt sensitivity is monotone for separate fixed-variable scenarios',()=>{const r=run('bolt-preload-torque-estimator',{},{});const rows=r.table.rows.map(row=>row.map(v=>Number(v.replaceAll(',',''))));assert.equal(rows.length,5);assert.deepEqual(rows[2],[.2,20,10000]);for(let i=1;i<rows.length;i++){assert.ok(rows[i][1]>rows[i-1][1]);assert.ok(rows[i][2]<rows[i-1][2]);}});
test('no static equilibrium is not a calculated kinetic transition',()=>{const r=run('static-kinetic-friction-calculator',{applied:'50'},{'Rest equilibrium':'Not possible'});assert.ok(!r.metrics.some(m=>m.label==='Net horizontal force'||m.label==='Signed kinetic friction'));});
test('Euler and axial applicability warnings do not claim safe operation',()=>{const a=run('stress-strain-youngs-modulus-calculator',{force:'300000'},{});assert.match(a.note,/1% strain/);const r=run('euler-column-buckling-calculator',{factor:'.5'},{});assert.match(r.note,/unsuitable/);assert.match(r.note,/Not a working load/);});
test('inactive fields do not invalidate the active mode',()=>{const r=run('shaft-torsion-calculator',{inner:''},{'Outer shear stress magnitude':100*16/(Math.PI*.04**3)/1e6});assert.ok(r);run('mechanical-power-torque-rpm-calculator',{power:''},{'Mechanical power':1000*Math.PI});});
