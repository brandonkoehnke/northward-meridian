import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { calculateRate, rateDefaults, ratePresets, rateSummary, rateCsv } from '../../app/guides/apy-apr-effective-rate-converter/model.ts';
import { calculateReal, realDefaults, realPresets, realSummary, realCsv } from '../../app/guides/real-return-purchasing-power-calculator/model.ts';
import { installmentPresentValue, installmentYield } from '../../lib/finance/installment-yield.ts';
import { realAnnualReturn, nominalForRealReturn, inflateAmount, purchasingPower } from '../../lib/finance/inflation.ts';
import { effectiveAnnual, nominalFromEffective } from '../../lib/finance/rates.ts';
import { guides, getRelatedGuides } from '../../lib/guides.ts';
import { matchesToolSearch } from '../../lib/tool-library.ts';
import { taskFilters } from '../../lib/tool-discovery.ts';
import { publicPresets, publicPresetId, publicPresetLink, publicPresetOrigin } from '../../lib/public-presets.ts';
import { safePageContext } from '../../lib/analytics-transport.ts';
const A='apy-apr-effective-rate-converter', R='real-return-purchasing-power-calculator';
const fixture=JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/finance-c1-oracles.json',import.meta.url),'utf8'));
function close(actual,expected,label=''){
 if(expected===null){assert.equal(actual,null,label);return;}
 const e=Number(expected);assert.ok(typeof actual==='number'&&Number.isFinite(actual),label);
 const tolerance=Math.max(1e-11,64*Number.EPSILON*Math.max(Math.abs(e),Math.abs(actual)));
 assert.ok(Math.abs(actual-e)<=tolerance,`${label}: ${actual} vs ${e}, tol ${tolerance}`);
}
for(const c of fixture.deposits)test(`Decimal conversion ${c.draft.mode} ${c.draft[c.draft.mode]}% / ${c.draft.frequency}`,()=>{
 const r=calculateRate({...rateDefaults,...c.draft}).result;assert.ok(r&&r.kind==='deposit');
 for(const k of ['nominal','effective','periodic','ending','interest'])close(r[k],c.expected[k],k);
 for(const [i,row] of r.comparison.entries()){assert.equal(row.frequency,c.expected.comparison[i].frequency);close(row.effective,c.expected.comparison[i].effective);close(row.ending,c.expected.comparison[i].ending);}
 close(nominalFromEffective(effectiveAnnual(r.nominal,r.frequency),r.frequency),r.nominal);
});
for(const c of fixture.loans)test(`Decimal loan yield ${c.draft.proceeds}/${c.draft.fee} ${c.draft.placement} ${c.draft.months} x ${c.draft.payment}`,()=>{
 const r=calculateRate({...rateDefaults,...c.draft}).result;assert.ok(r&&r.kind==='loan');
 for(const k of ['net','balance','monthly','nominal','effective','total','cost'])close(r[k],c.expected[k],k);
 close(installmentPresentValue(r.payment,r.months,r.monthly),r.net,'forward PV');
 assert.ok(r.monthly>=0&&r.monthly<=1);
});
for(const c of fixture.real)test(`Decimal real projection ${c.draft.mode} ${c.draft.nominal}% inf ${c.draft.inflation}% ${c.draft.years}y`,()=>{
 const r=calculateReal({...realDefaults,...c.draft}).result;assert.ok(r);
 for(const k of ['nominal','real','ending','power','targetFuture'])close(r[k],c.expected[k],k);
 assert.equal(r.rows.length,Number(c.draft.years)*12+1);
 for(const p of c.expected.points){close(r.rows[p.month].nominal,p.nominal);close(r.rows[p.month].real,p.real);}
 for(const [i,s] of r.scenarios.entries()){close(s.inflation,c.expected.scenarios[i].inflation);close(s.real,c.expected.scenarios[i].real);close(s.power,c.expected.scenarios[i].power);}
 close(nominalForRealReturn(realAnnualReturn(r.nominal,r.inflation),r.inflation),r.nominal);
});
test('Rate draft invalid/hidden fields and zero-frequency constraints',()=>{
 for(const d of [{nominal:''},{nominal:'-1'},{frequency:'3'},{frequency:'0'},{deposit:'-1'},{mode:'effective',effective:'201'},{mode:'loan',proceeds:'0'},{mode:'loan',fee:'1200'},{mode:'loan',months:'0'},{mode:'loan',months:'2.5'},{mode:'loan',payment:'99'},{mode:'loan',placement:'financed',fee:'60'},{mode:'loan',proceeds:'1',payment:'100',months:'1'},{mode:'loan',placement:'bad'}])assert.equal(calculateRate({...rateDefaults,...d}).result,null,JSON.stringify(d));
 assert.ok(calculateRate({...rateDefaults,payment:'invalid',effective:'invalid',fee:'invalid'}).result);
 assert.ok(calculateRate({...rateDefaults,mode:'loan',nominal:'invalid',deposit:'invalid',frequency:'invalid'}).result);
});
test('Zero and near-zero yield; positive fee; financed vs cash; upper yield boundary',()=>{
 const z=installmentYield(1200,100,12);assert.equal(z.monthly,0);assert.equal(z.cost,0);
 const tiny=installmentYield(100,100.00000001,1);assert.ok(tiny.monthly>0);close(tiny.monthly,1e-10);
 const a=calculateRate({...rateDefaults,mode:'loan',fee:'60',payment:'105'}).result,b=calculateRate({...rateDefaults,mode:'loan',fee:'60',placement:'financed',payment:'105'}).result;
 assert.equal(a.net,1140);assert.equal(a.balance,1200);assert.equal(b.net,1200);assert.equal(b.balance,1260);assert.ok(a.effective>b.effective);
 close(installmentYield(1,2,1).monthly,1);
 for(const args of [[100,0,12],[100,1,12],[0,100,12],[1,100,1],[1,1,0]])assert.throws(()=>installmentYield(...args),RangeError);
});
test('Real projection zero, deflation, clipping, inverse and invalid overflow',()=>{
 for(const d of [{amount:''},{years:'51'},{years:'1.2'},{nominal:'-100'},{inflation:'-100'},{spread:'51'},{amount:'100000000',years:'50',nominal:'100',inflation:'0'}])assert.equal(calculateReal({...realDefaults,...d}).result,null,JSON.stringify(d));
 const z=calculateReal({...realDefaults,years:'0'}).result;assert.equal(z.power,10000);assert.equal(z.rows.length,1);assert.equal(z.targetFuture,10000);
 const zero=calculateReal({...realDefaults,amount:'0',years:'50',nominal:'100',inflation:'-99'}).result;assert.equal(zero.power,0);
 const d=calculateReal({...realDefaults,mode:'purchasing',inflation:'-10'}).result;close(d.power,10000/0.9);close(d.targetFuture,9000);close(d.real,1/9);
 const c=calculateReal({...realDefaults,amount:'1',mode:'purchasing',inflation:'-98',spread:'50',years:'5'}).result;assert.ok(c);assert.equal(c.scenarios[0].inflation,-.99);assert.ok(c.scenarios[0].power!==null);
 const o=calculateReal({...realDefaults,amount:'10',mode:'purchasing',inflation:'-50',spread:'49',years:'10'}).result;assert.ok(o);assert.equal(o.scenarios[0].power,null);
 const n=calculateReal({...realDefaults,mode:'required',targetReal:'100',inflation:'100',years:'0'}).result;close(n.nominal,3);
 assert.ok(calculateReal({...realDefaults,mode:'purchasing',nominal:'invalid',targetReal:'invalid'}).result);
 assert.throws(()=>realAnnualReturn(0,-1),RangeError);assert.throws(()=>nominalForRealReturn(-1,0),RangeError);
 close(purchasingPower(inflateAmount(1234.56,.025,120),.025,120),1234.56);
});
test('Canonical route, aliases, additive discovery and six immutable public examples',()=>{
 const entries=[[A,ratePresets,rateDefaults,calculateRate,['APY calculator','APR vs APY','effective annual rate','nominal interest']],[R,realPresets,realDefaults,calculateReal,['inflation calculator','real return','future purchasing power','inflation adjusted']]];
 for(const [slug,presets,defaults,calculate,aliases] of entries){
  const g=guides.find(g=>g.slug===slug);assert.ok(g?.published);assert.equal(g.href,'/guides/'+slug);assert.equal(g.locale,'en');assert.equal(g.tool.anchor,'nm-'+slug);assert.ok(getRelatedGuides(slug).length>=4);
  assert.ok(taskFilters.find(t=>t.id==='saving-investing').slugs.includes(slug));
  for(const query of aliases)assert.ok(matchesToolSearch(query,[g.title,g.description,...g.tags].join(' ')),query);
  const path=g.href;assert.deepEqual(publicPresets[path].ids,presets.map(p=>p.id));assert.ok(calculate(defaults).result);
  for(const p of presets){assert.ok(calculate(p.draft).result);const url=new URL(publicPresetLink(path,p.id));assert.equal(url.search,'?preset='+p.id);assert.equal(url.hash,'#nm-'+slug);assert.equal(publicPresetId(path,url.search),p.id);assert.equal(safePageContext(url.href,'',guides).page_location,publicPresetOrigin+path);}
  for(const search of ['?preset=unknown',`?preset=${presets[0].id}&amount=918273.61`,`?preset=${presets[0].id}&preset=${presets[0].id}`]){assert.equal(publicPresetId(path,search),null);assert.equal(safePageContext(publicPresetOrigin+path+search,'',guides),null);}
 }
 assert.ok(getRelatedGuides('savings-goal-calculator',6).some(g=>g.slug===A));assert.ok(getRelatedGuides('savings-goal-calculator',6).some(g=>g.slug===R));assert.ok(taskFilters.find(t=>t.id==='loan-debt').slugs.includes(A));
 assert.ok(guides.filter(g=>g.published).length>=147);assert.ok(guides.filter(g=>g.published&&g.tool).length>=146);
});
test('Exports retain cash-flow meaning, date basis and raw numerical values',()=>{
 const a=calculateRate(ratePresets[0].draft).result,b=calculateRate(ratePresets[2].draft).result,r=calculateReal(realDefaults).result;
 assert.match(rateSummary(a),/12\.682503%/);assert.match(rateCsv(a),/12,"yes",12,12\.682503/);
 assert.match(rateSummary(b),/\$1,140\.00/);assert.match(rateCsv(b),/"net_proceeds",1140,"USD"/);assert.match(rateSummary(b),/not a|statutory APR/);
 assert.match(realSummary(r),/\$10,291\.26/);assert.match(realCsv(r),/12,10600,10291\.262/);
 for(const text of [rateCsv(a),rateCsv(b),realCsv(r)])assert.doesNotMatch(text,/NaN|Infinity/);
});
