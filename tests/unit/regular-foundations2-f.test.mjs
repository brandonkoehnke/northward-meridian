import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const fixture=JSON.parse(readFileSync(new URL('../fixtures/foundations2/f-oracles.json',import.meta.url),'utf8'));
const plan=JSON.parse(readFileSync(new URL('../fixtures/foundations2/plan.json',import.meta.url),'utf8'));
const products=plan.products.filter(p=>p.checkpoint==='FOUNDATIONS-2F');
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
test('F fixtures cover all ten planned routes, default and rejected cases',()=>{assert.equal(models.size,10);for(const p of products){const cases=fixture.cases.filter(c=>c.slug===p.slug);assert.ok(cases.length>=10,p.slug);assert.ok(cases.some(c=>c.expected===null),p.slug);assert.ok(models.get(p.slug).calculate(models.get(p.slug).defaults).result,p.slug);}});
const metric=(r,label)=>r.metrics.find(m=>m.label===label).value;
test('largest remainder targets and net changes conserve exact cents',()=>{const model=models.get('portfolio-allocation-rebalance-calculator');for(let j=1;j<=80;j++){const a=[j*.01,j*.03,j*.07].map(v=>v.toFixed(2));const r=model.calculate({...model.defaults,amounts:a.join(','),weights:'33.33,33.33,33.34',cash:'.01'}).result;assert.ok(r);const read=s=>Math.round(Number(s.replaceAll(',',''))*100);const targets=r.table.rows.map(row=>read(row[4]));const changes=r.table.rows.map(row=>read(row[5]));assert.equal(targets.reduce((s,x)=>s+x,0),j*11+1);assert.equal(changes.reduce((s,x)=>s+x,0),1);}});
test('bond price decreases with yield; inverse round-trips on both coupon frequencies',()=>{const model=models.get('fixed-rate-bond-price-yield-calculator');for(const freq of ['1','2','4']){let prev=Infinity;for(const yield_ of ['-10','0','5','10','25']){const r=model.calculate({...model.defaults,freq,yield:yield_,periods:'10'}).result;const p=metric(r,'Bond price');assert.ok(p<prev);prev=p;const inverse=model.calculate({...model.defaults,freq,mode:'yield',price:String(p),periods:'10'}).result;assert.ok(Math.abs(metric(inverse,'Nominal annual yield')-Number(yield_))<1e-8);}}});
test('date add/subtract round trips across Gregorian century boundaries',()=>{const model=models.get('date-elapsed-time-calculator');for(const start of ['1899-12-31','1900-02-28','1999-12-31','2000-02-28','2026-03-08'])for(const days of [-400,-1,0,1,400]){const out=model.calculate({...model.defaults,mode:'add',start,days:String(days)}).result;const inverse=model.calculate({...model.defaults,mode:'add',start:metric(out,'End date'),days:String(-days)}).result;assert.equal(metric(inverse,'End date'),start);}});
test('fuel economy reciprocal and trip fuel conservation across units',()=>{const model=models.get('fuel-economy-consumption-converter');for(const unit of ['usmpg','impmpg','kml','l100']){const r=model.calculate({...model.defaults,unit,economy:'20',distance:'150'}).result;assert.ok(Math.abs(metric(r,'Fuel economy')*metric(r,'Fuel consumption')-100)<1e-10);assert.ok(Math.abs(metric(r,'Trip fuel in US gallons')*3.785411784-metric(r,'Trip fuel'))<1e-10);}});
test('identical fees produce identical balances and negative returns can reduce foregone growth',()=>{const model=models.get('investment-fee-impact-calculator');const r=model.calculate({...model.defaults,feeA:'1',feeB:'1',growth:'-10',years:'3'}).result;assert.equal(metric(r,'Ending balance difference (A minus B)'),0);assert.ok(metric(r,'Foregone growth A')<0);});
test('hidden fields and invalid modes fail closed where relevant',()=>{const model=models.get('engineering-unit-conversion-workbench');assert.ok(model.calculate({...model.defaults,absoluteFrom:'bad'}).result);assert.equal(model.calculate({...model.defaults,group:'bad'}).result,null);});
