import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { retirementPlan } from '../../lib/finance/retirement.ts';
import { projectPeriodicCashFlows } from '../../lib/finance/cash-flow.ts';
import { periodicFromEffective } from '../../lib/finance/rates.ts';
import { calculateRetirement, retirementDefaults, retirementPresets, retirementSummary, retirementCsv } from '../../app/guides/retirement-contribution-gap-calculator/model.ts';
import { guides, getRelatedGuides } from '../../lib/guides.ts';
import { taskFilters } from '../../lib/tool-discovery.ts';
import { matchesToolSearch } from '../../lib/tool-library.ts';
import { publicPresets, publicPresetLink, publicPresetId, publicPresetOrigin } from '../../lib/public-presets.ts';
import { safePageContext } from '../../lib/analytics-transport.ts';
import { money } from '../../lib/finance/forms.ts';
const fixture=JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/finance-d2-oracles.json',import.meta.url),'utf8'));
const slug='retirement-contribution-gap-calculator';
const close=(a,b,label='')=>{assert.ok(Number.isFinite(a),label);const tol=Math.max(1e-6,512*Number.EPSILON*Math.max(1,Math.abs(a),Math.abs(b)));assert.ok(Math.abs(a-b)<=tol,`${label}: ${a} vs ${b}; tolerance ${tol}`);};
function ledger(actual,expected,initial){
 for(const key of ['closing','real','personalPaid','employerPaid','growth'])close(actual[key],expected[key],key);
 for(const row of expected.rows)for(const [key,value] of Object.entries(row))close(actual.rows[row.month-1][key],value,`month ${row.month} ${key}`);
 for(const [k,row] of actual.rows.entries()){
  close(row.opening,actual.rows[k-1]?.closing??initial,'opening continuity');close(row.closing,row.opening+row.personal+row.fixedEmployer+row.match+row.growth,'cash conservation');
 }
 close(actual.closing,initial+actual.personalPaid+actual.employerPaid+actual.growth,'total conservation');
}
for(const [k,c] of fixture.entries())test(`Retirement Decimal case ${k+1}: ${c.input.months} months / ${c.input.annualReturn*100}%`,()=>{
 const a=retirementPlan(c.input),e=c.expected;for(const key of ['targetFuture','targetToday','shortfall'])close(a[key],e[key],key);assert.equal(a.onTrack,e.onTrack);ledger(a.planned,e.planned,c.input.initial);assert.equal(a.need.status,e.need.status);
 if(a.need.status==='solved'){
  for(const key of ['requiredPersonal','requiredEmployer','requiredTotal','additional'])close(a.need[key],e.need[key],key);
  ledger(a.need.adjusted,e.need.adjusted,c.input.initial);assert.ok(a.need.adjusted.closing>=a.targetFuture-Math.max(1e-6,512*Number.EPSILON*a.targetFuture));
 }
});
test('Three fixed examples, precise minimum cents and age conversion',()=>{
 const [basic,match,spending]=retirementPresets.map(p=>calculateRetirement(p.draft).result.base);
 assert.equal(basic.planned.closing,82000);assert.equal(basic.shortfall,18000);assert.equal(basic.need.requiredTotal,750);assert.equal(basic.need.requiredPersonal,650);assert.equal(basic.need.additional,150);
 assert.equal(match.input.months,24);assert.equal(match.planned.closing,31300);assert.equal(match.need.requiredPersonal,650.8);close(match.need.adjusted.closing,36000.16);close(match.planned.rows[12].personal,550);close(match.planned.rows[12].match,275);assert.equal(match.need.requiredEmployer,400);
 assert.equal(spending.targetToday,30000);close(spending.targetFuture,33000);assert.equal(spending.need.additional,250);
 const prior=retirementPlan({...match.input,personal:650.79});assert.equal(prior.onTrack,false);assert.ok(prior.planned.closing<36000);
});
test('Fixed contribution plan agrees with existing cash flow model without replacing it',()=>{
 for(const annualReturn of [-0.2,0,1e-10,0.06,0.2])for(const timing of ['end','beginning']){
  const i={...fixture[0].input,annualReturn,timing};const a=retirementPlan(i),b=projectPeriodicCashFlows({initial:i.initial,recurring:i.personal+i.employer,rate:periodicFromEffective(annualReturn,12),periods:i.months,timing,events:[]});close(a.planned.closing,b.closing);for(const [k,row] of a.planned.rows.entries())close(row.closing,b.rows[k].closing);
 }
});
test('Nominal and today-dollar target equivalence; date sensitivity recomputes inflation',()=>{
 const draft={...retirementDefaults,targetBasis:'today',target:'100000',months:'120',inflation:'3',annualReturn:'5',dateShift:'1'};const a=calculateRetirement(draft).result;const b=calculateRetirement({...draft,targetBasis:'future',target:String(a.base.targetFuture)}).result;
 close(a.base.targetFuture,b.base.targetFuture);close(a.base.planned.real,b.base.planned.real);close(a.base.need.requiredPersonal,b.base.need.requiredPersonal);
 const earlier=a.scenarios.find(x=>x.label==='Earlier target'),later=a.scenarios.find(x=>x.label==='Later target');assert.equal(earlier.months,108);assert.equal(later.months,132);close(earlier.result.targetFuture,100000*1.03**9);close(later.result.targetFuture,100000*1.03**11);close(b.scenarios.find(x=>x.label==='Later target').result.targetFuture,b.base.targetFuture);
});
test('Already-funded, zero periods, employer-only funding, capped match and explicit unsupported target',()=>{
 let r=calculateRetirement({...retirementDefaults,personal:'1000'}).result.base;assert.equal(r.onTrack,true);assert.equal(r.need.additional,0);assert.equal(r.need.adjusted,r.planned);
 r=calculateRetirement({...retirementDefaults,months:'0'}).result.base;assert.equal(r.need.status,'no-solution');assert.equal(r.planned.closing,10000);
 r=calculateRetirement({...retirementDefaults,months:'0',target:'10000'}).result.base;assert.equal(r.need.status,'solved');assert.equal(r.need.requiredTotal,0);
 r=calculateRetirement({...retirementDefaults,employer:'800',personal:'0'}).result.base;assert.equal(r.need.requiredPersonal,0);assert.equal(r.need.requiredEmployer,800);assert.equal(r.need.additional,0);
 r=retirementPlan({...fixture[0].input,initial:0,target:100000000,months:1,annualReturn:-0.99,timing:'beginning',employer:0});assert.equal(r.need.status,'no-solution');
});
test('Invalid and hidden drafts, age bounds, withdrawal rate, escalation and alternative overflow',()=>{
 for(const change of [{initial:''},{months:'601'},{months:'2.5'},{annualReturn:'-100'},{inflation:'101'},{personal:'-1'},{employer:'NaN'},{escalation:'51'},{matchMode:'capped',matchCap:'-1'},{matchMode:'capped',matchRate:'101'},{targetBasis:'spending',withdrawalRate:'0'},{horizonBasis:'ages',currentAge:'50',retirementAge:'40'},{horizonBasis:'ages',currentAge:'18',retirementAge:'70'},{targetBasis:'bad'},{timing:'bad'}])assert.equal(calculateRetirement({...retirementDefaults,...change}).result,null,JSON.stringify(change));
 assert.ok(calculateRetirement({...retirementDefaults,matchRate:'bad',matchCap:'bad',withdrawalRate:'bad',retirementAge:'bad'}).result);
 assert.equal(calculateRetirement({...retirementDefaults,initial:'100000000',months:'600',annualReturn:'100'}).result,null);
 const a=calculateRetirement({...retirementDefaults,initial:'100000000',months:'600',annualReturn:'0',spread:'50'}).result;assert.ok(a);assert.equal(a.scenarios.find(x=>x.label==='Higher return').result,null);
 const b=calculateRetirement({...retirementDefaults,horizonBasis:'ages',currentAge:'95',retirementAge:'99',dateShift:'5'}).result;assert.equal(b.scenarios.find(x=>x.label==='Later target').months,60);
});
test('Exports, immutable public examples, privacy and workflow integration',()=>{
 const g=guides.find(x=>x.slug===slug);assert.equal(g.tool.anchor,'nm-'+slug);assert.equal(g.href,'/guides/'+slug);assert.ok(guides.filter(x=>x.published).length>=152);assert.ok(guides.filter(x=>x.published&&x.tool).length>=151); // DEV-2 separately preserves all 152 route identities.
 for(const q of ['retirement savings calculator','retirement contribution calculator','retirement gap','401k savings calculator'])assert.ok(matchesToolSearch(q,[g.title,g.description,...g.tags].join(' ')),q);
 for(const task of ['saving-investing','job-change'])assert.ok(taskFilters.find(t=>t.id===task).slugs.includes(slug));
 for(const related of ['savings-goal-calculator','real-return-purchasing-power-calculator','time-value-of-money-calculator','effective-compensation-calculator','401k-max-out-early-miss-employer-match'])assert.ok(getRelatedGuides(slug).some(x=>x.slug===related));
 for(const from of ['real-return-purchasing-power-calculator','time-value-of-money-calculator','effective-compensation-calculator','401k-max-out-early-miss-employer-match'])assert.ok(getRelatedGuides(from).some(x=>x.slug===slug));
 assert.deepEqual(publicPresets[g.href].ids,retirementPresets.map(p=>p.id));for(const p of retirementPresets){const r=calculateRetirement(p.draft).result;assert.ok(r);const url=new URL(publicPresetLink(g.href,p.id));assert.equal(url.search,'?preset='+p.id);assert.equal(url.hash,'#nm-'+slug);assert.equal(publicPresetId(g.href,url.search),p.id);assert.equal(safePageContext(url.href,'',guides).page_location,publicPresetOrigin+g.href);assert.doesNotMatch(retirementCsv(r),/NaN|Infinity/);}
 assert.equal(publicPresetId(g.href,'?preset=retirement-gap-v1&amount=918273.61'),null);
 const r=calculateRetirement(retirementDefaults).result;assert.equal(money(r.base.need.additional),'$150.00');assert.match(retirementSummary(r),/additional starting personal \$150\.00/);const csv=retirementCsv(r);assert.match(csv,/"planned",1,10000,500,100,0,0,10600,10600,100000,0,0/);assert.match(csv,/"adjusted",120,99250,650,100,0,0,100000,100000,100000,0,0/);assert.equal(csv.trim().split(/\r?\n/).length,243);
});
