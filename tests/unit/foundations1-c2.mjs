import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { calculateMortgage,mortgageDefaults,mortgagePresets,mortgageSummary,mortgageCsv } from '../../app/guides/mortgage-cash-flow-calculator/model.ts';
import { calculateCompare,compareDefaults,comparePresets,compareSummary,compareCsv } from '../../app/guides/extra-mortgage-payment-vs-invest/model.ts';
import { effectiveAnnual } from '../../lib/finance/rates.ts';
import { guides,getRelatedGuides } from '../../lib/guides.ts';
import { taskFilters } from '../../lib/tool-discovery.ts';
import { matchesToolSearch } from '../../lib/tool-library.ts';
import { publicPresets,publicPresetId,publicPresetLink,publicPresetOrigin } from '../../lib/public-presets.ts';
import { safePageContext } from '../../lib/analytics-transport.ts';
import { money } from '../../lib/finance/forms.ts';
const M='mortgage-cash-flow-calculator',I='extra-mortgage-payment-vs-invest';
const fixtures=JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/finance-c2-oracles.json',import.meta.url),'utf8'));
function close(actual,expected,label=''){
 if(expected===null){assert.equal(actual,null,label);return;}
 const e=Number(expected);assert.ok(typeof actual==='number'&&Number.isFinite(actual),label);
 // Absolute 0.00001 USD tolerance handles accumulated floating-point subtraction across 600 rows; no cent-level waiver.
 const tolerance=Math.max(1e-5,128*Number.EPSILON*Math.max(Math.abs(e),Math.abs(actual)));
 assert.ok(Math.abs(actual-e)<=tolerance,`${label}: ${actual} vs ${e}; tolerance ${tolerance}`);
}
function checkObject(actual,expected,label){for(const [key,value] of Object.entries(expected))if(!Array.isArray(value)&&typeof value!=='object'||value===null)close(actual[key],value,label+'.'+key);}
for(const [i,c] of fixtures.mortgages.entries())test(`Decimal mortgage case ${i+1}: ${c.draft.mode}, ${c.draft.annualRate}%, ${c.draft.horizon} months`,()=>{
 const result=calculateMortgage(c.draft);assert.ok(result.result,result.issue??JSON.stringify(result.errors));const r=result.result,e=c.expected;
 for(const key of ['principal','initialCash','payment','balance','payoffMonth'])close(r[key],e[key],key);
 assert.equal(r.rows.length,e.rows.length);
 for(const [index,row] of r.rows.entries()){
  checkObject(row,e.rows[index],`month ${index+1}`);
  close(row.regular+row.extra,row.principal+row.interest,'debt cash allocation');
  close(row.outflow,row.principal+row.expense,'outflow conservation');close(row.required,row.outflow+row.reserve,'reserve separation');
 }
 checkObject(r.totals,e.totals,'totals');checkObject(r.firstYear,e.firstYear,'first year');
 close(r.principal-r.balance,r.totals.principal,'debt conservation');close(r.annual.reduce((a,y)=>a+y.totals.required,0),r.totals.required,'annual grouping');
});
for(const [i,c] of fixtures.comparisons.entries())test(`Decimal matched budget ${i+1}: note ${c.draft.annualRate}%, return ${c.draft.annualReturn}%, ${c.draft.horizon} months`,()=>{
 const result=calculateCompare(c.draft);assert.ok(result.result,result.issue??JSON.stringify(result.errors));const r=result.result,e=c.expected;
 for(const key of ['payment','budget','totalBudget','difference','realDifference','hurdle'])close(r[key],e[key],key);
 for(const key of ['pay','invest']){
  const a=r[key],b=e[key];checkObject(a,b,key);assert.equal(a.rows.length,b.rows.length);
  for(const [j,row] of a.rows.entries()){
   checkObject(row,b.rows[j],`${key} month ${j+1}`);close(row.budget,row.debtPaid+row.invested,'matched monthly cash');
   const prior=a.rows[j-1];close(row.assets,(prior?.assets??0)+row.growth+row.invested,'portfolio conservation');close(row.debt,(prior?.debt??r.balance)+row.interest-row.debtPaid,'debt conservation');
  }
  close(a.debtPaid+a.invested,r.totalBudget,'matched aggregate budget');
 }
 for(const [j,s] of r.scenarios.entries()) {close(s.rate,e.scenarios[j].rate);close(s.difference,e.scenarios[j].difference);}
});
test('Mortgage invalid drafts, cash and balance modes, manual PMI and overflow',()=>{
 for(const edit of [{price:''},{down:'300001'},{annualRate:'-1'},{term:'0'},{annualTax:'-1'},{pmiMonths:'1.1'},{horizon:'601'},{reserve:'-1'},{taxGrowth:'-100'},{annualTax:'100000000',taxGrowth:'100',horizon:'600'}])assert.equal(calculateMortgage({...mortgageDefaults,...edit}).result,null,JSON.stringify(edit));
 const cash=calculateMortgage({...mortgageDefaults,down:'300000',term:'bad',annualRate:'bad',pmi:'bad',extra:'bad',horizon:'12'}).result;assert.ok(cash);assert.equal(cash.payoffMonth,0);assert.equal(cash.payment,0);assert.equal(cash.first.required,450);
 const manual=calculateMortgage({...mortgageDefaults,pmiMonths:'0',horizon:'12'}).result;assert.equal(manual.totals.pmi,0);assert.equal(money(manual.first.required),'$1,888.92');
 assert.ok(calculateMortgage({...mortgageDefaults,mode:'balance',price:'bad',down:'bad',horizon:'13'}).result);
 const partial=calculateMortgage({...mortgageDefaults,horizon:'13'}).result;assert.equal(partial.annual.length,2);assert.equal(partial.annual[1].months,1);
});
test('Comparison crossover, no distinction, post-payoff events and return bounds',()=>{
 const hurdle=effectiveAnnual(.06,12)*100;
 for(const annualReturn of [String(hurdle-2),String(hurdle),String(hurdle+2)]){
  const r=calculateCompare({...compareDefaults,annualReturn}).result;assert.ok(r);close(r.hurdle,hurdle/100);
  if(Number(annualReturn)<hurdle)assert.ok(r.difference<0);else if(Number(annualReturn)>hurdle)assert.ok(r.difference>0);else close(r.difference,0);
 }
 for(const edit of [{surplus:'0'},{horizon:'1'},{surplus:'0',events:[{id:1,month:'120',amount:'100'}]}]){const r=calculateCompare({...compareDefaults,...edit}).result;assert.ok(r);assert.equal(r.hurdle,null);close(r.difference,0);}
 const post=calculateCompare({...comparePresets[1].draft,horizon:'14',events:[{id:1,month:'14',amount:'500'}]}).result;assert.equal(post.pay.rows[13].invested,700);assert.equal(post.invest.rows[13].invested,700);assert.equal(post.difference,0);
 const high=calculateCompare({...compareDefaults,balance:'100',annualRate:'100',term:'12',horizon:'12',surplus:'1'}).result;assert.ok(high.hurdle>1);assert.equal(high.hurdleWithinBounds,false);
 for(const edit of [{balance:'0'},{annualRate:'-1'},{term:'0'},{horizon:'0'},{surplus:'-1'},{annualReturn:'-100'},{inflation:'-100'},{spread:'51'},{events:[{id:1,month:'121',amount:'100'}]},{balance:'100000000',surplus:'100000000',horizon:'600',annualReturn:'100'}])assert.equal(calculateCompare({...compareDefaults,...edit}).result,null,JSON.stringify(edit));
});
test('Public examples, route aliases, related and task integration, canonical privacy',()=>{
 for(const [slug,presets,calculate,aliases] of [[M,mortgagePresets,calculateMortgage,['mortgage payment calculator','PITI calculator','mortgage calculator with taxes and insurance']],[I,comparePresets,calculateCompare,['pay mortgage early or invest','mortgage payoff vs investing','break even investment return']]]){
  const g=guides.find(g=>g.slug===slug);assert.ok(g?.published);assert.equal(g.tool.anchor,'nm-'+slug);assert.equal(g.locale,'en');assert.equal(g.href,'/guides/'+slug);assert.ok(getRelatedGuides(slug).length>=5);
  assert.ok(taskFilters.find(t=>t.id==='loan-debt').slugs.includes(slug));for(const query of aliases)assert.ok(matchesToolSearch(query,[g.title,g.description,...g.tags].join(' ')),query);
  assert.deepEqual(publicPresets[g.href].ids,presets.map(p=>p.id));for(const preset of presets){assert.ok(calculate(preset.draft).result,preset.id);const url=new URL(publicPresetLink(g.href,preset.id));assert.equal(url.search,'?preset='+preset.id);assert.equal(url.hash,'#nm-'+slug);assert.equal(publicPresetId(g.href,url.search),preset.id);assert.equal(safePageContext(url.href,'',guides).page_location,publicPresetOrigin+g.href);}
  for(const q of ['?preset=unknown',`?preset=${presets[0].id}&balance=918273.61`,`?preset=${presets[0].id}&preset=${presets[0].id}`]){assert.equal(publicPresetId(g.href,q),null);assert.equal(safePageContext(publicPresetOrigin+g.href+q,'',guides),null);}
 }
 assert.ok(taskFilters.find(t=>t.id==='saving-investing').slugs.includes(I));assert.ok(guides.filter(g=>g.published).length>=149);assert.ok(guides.filter(g=>g.published&&g.tool).length>=148);
});
test('Export independent values, units and exclusions',()=>{
 const m=calculateMortgage(mortgageDefaults).result,i=calculateCompare(comparePresets[1].draft).result;
 assert.equal(money(m.payment),'$1,438.92');assert.equal(money(m.first.required),'$1,963.92');assert.match(mortgageSummary(m),/\$1,963\.92/);assert.match(mortgageCsv(m),/"reserve_allocation_USD"/);assert.equal(mortgageCsv(m).trim().split(/\r?\n/).length,361);
 assert.equal(i.pay.payoffMonth,6);assert.equal(i.invest.payoffMonth,12);assert.equal(i.pay.assets,1200);assert.equal(i.invest.assets,1200);assert.match(compareSummary(i),/\$1,200\.00/);assert.match(compareCsv(i),/"pay",6,200,200,0,0,0,0,0,0/);assert.match(compareCsv(i),/"invest",6,200,100,100,0,0,600,600,0/);
 for(const s of [mortgageCsv(m),mortgageSummary(m),compareCsv(i),compareSummary(i)])assert.doesNotMatch(s,/NaN|Infinity/);
});

test('Known-term payoff numerical conditioning: 140 principal/rate/term combinations', async()=>{
 const {amortizeLevelTerm}=await import('../../lib/finance/fixed-term.ts');
 for(const principal of [1,100,240000,1000000,100000000])for(const annual of [0,0.000001,0.01,0.06,0.18,0.5,1])for(const term of [12,120,360,600]){
  const r=amortizeLevelTerm({principal,rate:annual/12,term,periods:term,extra:0,events:[]});
  assert.equal(r.payoffMonth,term,`${principal}/${annual}/${term}`);assert.equal(r.balance,0);
  for(const row of r.rows){assert.ok(row.closing>=0&&row.closing<=row.opening+1e-5);close(row.opening+row.interest-row.paid,row.closing,'row cash conservation');}
  // Subtraction of two accumulated totals is conditioned by their magnitudes, not their difference.
  const bound=Math.max(1e-5,8*term*Number.EPSILON*Math.max(r.paid,r.interest,principal));
  assert.ok(Math.abs(r.paid-r.interest-principal)<=Math.min(bound,0.001),'lifetime principal conservation');
 }
});
