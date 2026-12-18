import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {calculateOpportunity,opportunityDefaults,opportunityPresets,opportunitySummary,opportunityCsv} from '../../app/guides/opportunity-cost-calculator/model.ts';
import {calculateTVM,tvmDefaults,tvmPresets,tvmSummary,tvmCsv} from '../../app/guides/time-value-of-money-calculator/model.ts';
import {guides,getRelatedGuides} from '../../lib/guides.ts';
import {taskFilters} from '../../lib/tool-discovery.ts';
import {matchesToolSearch} from '../../lib/tool-library.ts';
import {publicPresets,publicPresetId,publicPresetLink,publicPresetOrigin} from '../../lib/public-presets.ts';
import {safePageContext} from '../../lib/analytics-transport.ts';
import {money} from '../../lib/finance/forms.ts';
const fixture=JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/finance-d1-oracles.json',import.meta.url),'utf8'));
const O='opportunity-cost-calculator',T='time-value-of-money-calculator';
function close(a,e,label=''){
 if(e===null){assert.equal(a,null,label);return;}
 const expected=Number(e);assert.ok(Number.isFinite(a),label);
 const tol=Math.max(1e-5,256*Number.EPSILON*Math.max(Math.abs(a),Math.abs(expected)));
 assert.ok(Math.abs(a-expected)<=tol,`${label}: ${a} vs ${expected}, tol ${tol}`);
}
function values(a,e,label){for(const [k,v] of Object.entries(e))if(k!=='kind'&&!Array.isArray(v))close(a[k],v,label+'.'+k);}
for(const [i,c] of fixture.opportunity.entries())test(`Independent opportunity ledger ${i+1}`,()=>{
 const z=calculateOpportunity(c.draft);assert.ok(z.result,z.issue??JSON.stringify(z.errors));const r=z.result,e=c.expected;
 values(r,e,'summary');assert.equal(r.branches.length,e.branches.length);
 for(const [j,b] of r.branches.entries()){
  const x=e.branches[j];assert.equal(b.kind,x.kind);values(b,x,b.kind);assert.equal(b.rows.length,r.input.months+1);
  for(const sample of x.rows)values(b.rows[sample.month],sample,`${b.kind} independent month ${sample.month}`);
  for(const [k,row] of b.rows.entries()){
   close(row.budget,row.spent+row.debtPaid+row.cashContribution+row.investmentContribution,'cash budget');
   const previous=b.rows[k-1];close(row.debt,(previous?.debt??(r.input.debt?.balance??0))+row.interest-row.debtPaid,'debt conservation');
   close(row.assets,(previous?.assets??0)+row.cashContribution+row.investmentContribution+row.cashGrowth+row.investmentGrowth,'asset conservation');
  }
  close(b.spent+b.debtPaid+b.contributed,r.budget,'total cash conservation');
 }
});
for(const [i,c] of fixture.tvm.entries())test(`Independent TVM ${i+1}: ${c.draft.mode}`,()=>{
 const z=calculateTVM(c.draft);assert.ok(z.result,z.issue??JSON.stringify(z.errors));const r=z.result,e=c.expected;
 values(r,e,'solution');assert.equal(r.rows.length,e.rows.length);
 for(const [k,row] of r.rows.entries()){values(row,e.rows[k],`period ${k+1}`);close(row.closing,row.opening+row.payment+row.growth,'balance conservation');}
 close(r.fv,r.pv+r.pmt*r.periods+r.growth,'total cash and growth');
});
test('Opportunity zero, negative growth, time-zero debt, invalid and hidden fields',()=>{
 const r=calculateOpportunity(opportunityDefaults).result;assert.equal(money(r.foregone),'$1,276.28');assert.equal(money(r.foregoneGrowth),'$276.28');
 const z=calculateOpportunity(opportunityPresets[2].draft).result;assert.equal(z.branches[3].payoffMonth,3);assert.equal(money(z.branches[3].net),'$1,800.00');close(z.branches[2].net,z.branches[3].net);
 const a=calculateOpportunity({...opportunityPresets[2].draft,initial:'2000',months:'0'}).result;assert.equal(a.branches[3].payoffMonth,0);assert.equal(a.branches[3].investment,800);assert.equal(a.branches[3].debt,0);
 assert.ok(calculateOpportunity({...opportunityDefaults,debtRate:'bad',debtTerm:'bad'}).result);assert.ok(calculateOpportunity({...opportunityDefaults,investmentReturn:'-5'}).result.foregoneGrowth<0);
 for(const d of [{initial:''},{monthly:'-1'},{months:'601'},{inflation:'-100'},{investmentReturn:'101'},{includeDebt:true,debtBalance:'0'},{includeDebt:true,debtRate:'-1'},{includeDebt:true,debtTerm:'0'},{initial:'100000000',investmentReturn:'100',months:'600'}])assert.equal(calculateOpportunity({...opportunityDefaults,...d}).result,null,JSON.stringify(d));
});
test('TVM no-solution, ambiguity, signed withdrawals, zero period and caps',()=>{
 const check=(d,status)=>assert.equal(calculateTVM({...tvmDefaults,...d}).status,status,JSON.stringify(d));
 check({mode:'rate',pv:'0',pmt:'0',fv:'0'},'ambiguous');check({mode:'rate',pv:'0',pmt:'0',fv:'1'},'no-solution');check({mode:'rate',pmt:'-1'},'ambiguous');check({mode:'rate',periods:'1',fv:'100000000'},'no-solution');
 check({mode:'pmt',periods:'0',fv:'1000'},'ambiguous');check({mode:'pmt',periods:'0',fv:'2000'},'no-solution');check({mode:'pv',fv:'0',pmt:'100'},'no-solution');check({pmt:'-2000',timing:'beginning'},'invalid');check({mode:'term',pv:'1000',fv:'2000',annual:'0',pmt:'0'},'no-solution');
 const p=calculateTVM({...tvmDefaults,mode:'pmt',pv:'1000',fv:'0',annual:'0',periods:'10'}).result;assert.ok(p);assert.equal(p.pmt,-100);assert.equal(p.fv,0);
 const t=calculateTVM({...tvmDefaults,mode:'term',pv:'1000',fv:'1000'}).result;assert.equal(t.periods,0);
 for(const d of [{pv:'-1'},{periods:'51'},{periods:'1.2'},{annual:'-100'},{cadence:'weekly'},{timing:'bad'},{mode:'bad'},{pv:'100000000',annual:'100',periods:'50'}])assert.equal(calculateTVM({...tvmDefaults,...d}).result,null,JSON.stringify(d));
 assert.ok(calculateTVM({...tvmDefaults,fv:'bad'}).result);assert.ok(calculateTVM({...tvmDefaults,mode:'pv',pv:'bad'}).result);
});
test('TVM ordinary and due, tiny rate, endpoint and exact financial display',()=>{
 const fv=calculateTVM(tvmDefaults).result,pv=calculateTVM(tvmPresets[1].draft).result;assert.equal(money(fv.fv),'$1,276.28');assert.equal(money(pv.pv),'$7,835.26');
 const z=calculateTVM(tvmPresets[2].draft).result;assert.equal(money(z.pmt),'$100.00');assert.equal(money(z.fv),'$2,200.00');
 for(const annual of ['-99','100','0.00000001']){
  const f=calculateTVM({...tvmDefaults,pv:'1000',periods:'1',annual}).result;assert.ok(f);
  const inv=calculateTVM({...tvmDefaults,mode:'rate',pv:'1000',periods:'1',fv:String(f.fv)});assert.ok(inv.result,inv.issue);close(inv.result.annual,Number(annual)/100);
 }
});
test('Exports, fixed public examples and additive discovery',()=>{
 for(const [slug,presets,calculate,aliases] of [[O,opportunityPresets,calculateOpportunity,['opportunity cost calculator','cost of spending','spend vs save','foregone future value','debt vs invest']],[T,tvmPresets,calculateTVM,['present value calculator','future value calculator','payment calculator','TVM']]]){
  const g=guides.find(g=>g.slug===slug);assert.ok(g?.published);assert.equal(g.tool.anchor,'nm-'+slug);assert.equal(g.href,'/guides/'+slug);assert.ok(getRelatedGuides(slug).length>=5);assert.ok(taskFilters.find(t=>t.id==='saving-investing').slugs.includes(slug));
  for(const q of aliases)assert.ok(matchesToolSearch(q,[g.title,g.description,...g.tags].join(' ')),q);
  assert.deepEqual(publicPresets[g.href].ids,presets.map(p=>p.id));for(const p of presets){assert.ok(calculate(p.draft).result);const url=new URL(publicPresetLink(g.href,p.id));assert.equal(url.search,'?preset='+p.id);assert.equal(url.hash,'#nm-'+slug);assert.equal(publicPresetId(g.href,url.search),p.id);assert.equal(safePageContext(url.href,'',guides).page_location,publicPresetOrigin+g.href);}
  assert.equal(publicPresetId(g.href,`?preset=${presets[0].id}&amount=918273.61`),null);
 }
 const o=calculateOpportunity(opportunityDefaults).result,t=calculateTVM(tvmPresets[1].draft).result;assert.match(opportunitySummary(o),/\$1,276\.28/);assert.match(tvmSummary(t),/\$7,835\.26/);assert.match(opportunityCsv(o),/"alternative","month","budget_USD"/);assert.match(tvmCsv(t),/"period","opening_USD","signed_payment_USD"/);for(const s of [opportunityCsv(o),tvmCsv(t)])assert.doesNotMatch(s,/NaN|Infinity/);
 assert.ok(guides.filter(g=>g.published).length>=151);assert.ok(guides.filter(g=>g.published&&g.tool).length>=150);
});
