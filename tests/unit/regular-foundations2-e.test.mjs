import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync(new URL('../fixtures/foundations2/e-oracles.json',import.meta.url),'utf8'));
const plan=JSON.parse(readFileSync(new URL('../fixtures/foundations2/plan.json',import.meta.url),'utf8'));
const products=plan.products.filter(p=>p.checkpoint==='FOUNDATIONS-2E');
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
for(const c of fixture.cases)test(`${c.slug}: ${c.name}`,()=>{run(c.slug,c.overrides,c.expected);});
test('E fixture covers all six planned routes, default and rejected cases',()=>{assert.equal(models.size,6);for(const p of products){const cases=fixture.cases.filter(c=>c.slug===p.slug);assert.ok(cases.length>=12,p.slug);assert.ok(cases.some(c=>c.expected===null),p.slug);assert.ok(models.get(p.slug).calculate(models.get(p.slug).defaults).result,p.slug);}});
const value=(r,label)=>r.metrics.find(m=>m.label===label).value;
const near=(a,b)=>assert.ok(Math.abs(a-b)<=Math.max(1e-10,Math.abs(b)*1e-9),`${a} vs ${b}`);
test('thermal layer interfaces and signed drops reconcile boundary temperatures',()=>{for(const [t1,t2] of [['30','10'],['10','30'],['20','20']]){const r=run('thermal-resistance-conduction-calculator',{thickness:'0.1,0.2,0.3',conductivity:'0.05,0.2,0.1',t1,t2},{});const rows=r.table.rows.map(row=>row.map(v=>Number(v.replaceAll(',',''))));assert.equal(rows.length,3);assert.equal(rows[0][3],+t1);assert.equal(rows[2][4],+t2);for(let j=1;j<rows.length;j++)assert.equal(rows[j-1][4],rows[j][3]);near(rows.reduce((a,row)=>a+row[5],0),+t1-+t2);}});
test('doubling thermal area changes total rate but not area-normalized resistance or flux',()=>{const a=run('thermal-resistance-conduction-calculator',{},{}),b=run('thermal-resistance-conduction-calculator',{area:'4'},{});near(value(a,'Total thermal resistance')/2,value(b,'Total thermal resistance'));near(value(a,'Signed heat transfer rate')*2,value(b,'Signed heat transfer rate'));assert.equal(value(a,'Signed heat flux'),value(b,'Signed heat flux'));assert.equal(value(a,'Area-normalized resistance'),value(b,'Area-normalized resistance'));});
test('Reynolds and pressure-loss models agree on matched flow and property bases',()=>{for(const v of ['0','0.01','0.2','2']){const a=run('reynolds-number-flow-regime-calculator',{velocity:v},{}),b=run('pipe-pressure-loss-calculator',{velocity:v},{});near(value(a,'Reynolds number'),value(b,'Reynolds number'));near(value(a,'Volumetric flow rate'),value(b,'Volumetric flow rate'));assert.equal(value(a,'Indicative flow regime'),value(b,'Indicative flow regime'));}});
test('Bernoulli inverse modes round trip, energy head conserved and continuity holds',()=>{const s='bernoulli-pressure-velocity-head-calculator';const r=run(s,{p1:'123',v1:'2',v2:'5',z1:'4',z2:'7'},{});const p2=String(value(r,'Point 2 pressure'));const v=run(s,{mode:'velocity',p1:'123',v1:'2',p2,z1:'4',z2:'7'},{});near(value(v,'Point 2 speed'),5);const h=run(s,{mode:'elevation',p1:'123',v1:'2',v2:'5',p2,z1:'4'},{});near(value(h,'Point 2 elevation'),7);for(const a of [r,v,h])near(value(a,'Point 1 total head'),value(a,'Point 2 total head'));const c=run(s,{mode:'continuity'},{});near(value(c,'Point 2 speed'),4);near(value(c,'Conserved volumetric flow'),Math.PI*.03**2/4*4*60000);});
test('pipe losses and pump energy balance reconcile, and laminar loss doubles with velocity when K is zero',()=>{const s='pipe-pressure-loss-calculator';const a=run(s,{factor:'laminar',velocity:'0.01',k:'0'},{}),b=run(s,{factor:'laminar',velocity:'0.02',k:'0'},{});near(value(b,'Major friction loss'),2*value(a,'Major friction loss'));const p=run(s,{},{});near(value(p,'Total pressure-equivalent loss'),value(p,'Major friction loss')+value(p,'Minor fitting loss'));const pump=run('pump-hydraulic-power-calculator',{flow:String(value(p,'Volumetric flow rate')/60000),pressure:String(value(p,'Total pressure-equivalent loss (kPa)'))},{});near(value(pump,'Hydraulic power'),value(p,'Hydraulic power dissipated'));near(value(pump,'Estimated motor electrical input'),value(pump,'Hydraulic power')+value(pump,'Modeled pump losses')+value(pump,'Modeled motor losses'));});
test('inactive fields are ignored; optional outputs are not inferred from inactive values',()=>{const a=run('sensible-latent-heat-calculator',{duration:'no',power:'',latent:'',direction:''},{'Signed heat transfer':83600});assert.ok(!a.metrics.some(m=>m.label==='Ideal duration'));run('reynolds-number-flow-regime-calculator',{viscosity:'kinematic',density:'',mu:'',flow:''},{'Reynolds number':10000});run('bernoulli-pressure-velocity-head-calculator',{p2:'',d1:'',d2:''},{'Point 2 pressure':96});run('pipe-pressure-loss-calculator',{factor:'laminar',f:'',velocity:'0'},{'Total pressure-equivalent loss':0,'Darcy friction factor':'Undefined at rest'});const p=run('pump-hydraulic-power-calculator',{motorMode:'no',motor:'',head:''},{'Pump shaft input power':1250});assert.ok(!p.metrics.some(m=>m.label==='Estimated motor electrical input'));});
