import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync(new URL('../fixtures/foundations2/b-oracles.json',import.meta.url),'utf8'));
const plan=JSON.parse(readFileSync(new URL('../fixtures/foundations2/plan.json',import.meta.url),'utf8'));
const products=plan.products.filter(p=>p.checkpoint==='FOUNDATIONS-2B');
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
   // SciPy t tail inversion at large df has cancellation limits; use 2e-8 relative for critical values and interval outputs.
   const tolerance=slug==='confidence-interval-calculator'?2e-8:2e-10;
   assert.ok(Math.abs(actual-want)<=Math.max(1e-12,Math.abs(want)*tolerance),`${label}: ${actual} vs ${want}`);
  }else assert.equal(actual,want,label);
 }
 assert.ok(result.result.metrics.every(m=>typeof m.value!=='number'||Number.isFinite(m.value)));
 return result.result;
}
for(const c of fixture.cases)test(`${c.slug}: ${c.name}`,()=>run(c.slug,c.overrides,c.expected));
test('fixture covers every B product with defaults and invalid cases',()=>{assert.equal(models.size,14);for(const p of products){const cases=fixture.cases.filter(c=>c.slug===p.slug);assert.ok(cases.length>=8,p.slug);assert.ok(cases.some(c=>c.expected===null),p.slug);assert.ok(models.get(p.slug).calculate(models.get(p.slug).defaults).result,p.slug);}});
test('triangle diagrams preserve angle sum, side/area consistency and valid coordinates',()=>{for(const c of fixture.cases.filter(c=>c.slug==='triangle-geometry-calculator'&&c.expected)){const r=run(c.slug,c.overrides,c.expected),t=r.triangle;assert.ok(t);assert.ok(Math.abs(t.angleA+t.angleB+t.angleC-Math.PI)<1e-12);assert.ok(Math.abs(Math.hypot(t.c-t.b*Math.cos(t.angleA),t.b*Math.sin(t.angleA))-t.a)<1e-8);}});
test('weighted and allocation tables maintain normalized shares and entered total',()=>{const a=run('ratio-proportion-calculator',{mode:'allocate',weights:'1,2,3',total:'60'}, {'Allocated total':60});assert.deepEqual(a.table.rows.map(row=>row[3]),['10','20','30']);const w=run('weighted-average-calculator',{}, {'Weighted average':85});assert.deepEqual(w.table.rows.map(row=>row[3]),['17.5','67.5']);});
test('regression scatter and residual rows reconcile paired data',()=>{const r=run('linear-regression-correlation-calculator',{}, {'Slope':2});assert.deepEqual(r.plot.series[0].points,[[1,2],[2,4],[3,6]]);assert.deepEqual(r.table.rows.map(row=>row[3]),['0','0','0']);});
test('uncertainty preserves sign in terms but not in squared contributions',()=>{const r=run('measurement-uncertainty-propagation-calculator',{sensitivity:'-1,1'},{'Combined standard uncertainty':5});assert.deepEqual(r.table.rows.map(row=>row[3]),['-3','4']);assert.deepEqual(r.table.rows.map(row=>row[4]),['36','64']);});
test('numeric bounds, hidden fields and unrecognized enum fail closed',()=>{assert.equal(models.get('ratio-proportion-calculator').calculate({...models.get('ratio-proportion-calculator').defaults,mode:'bogus'}).result,null);assert.ok(models.get('linear-bilinear-interpolation-calculator').calculate({...models.get('linear-bilinear-interpolation-calculator').defaults,y0:''}).result);assert.equal(models.get('percentage-change-difference-calculator').calculate({...models.get('percentage-change-difference-calculator').defaults,old:'1e999'}).result,null);});
