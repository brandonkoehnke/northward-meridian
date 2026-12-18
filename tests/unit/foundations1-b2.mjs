import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { projectDebt, MAX_DEBTS } from '../../lib/finance/debt-allocation.ts';
import { amortizeFixedRate } from '../../lib/finance/amortization.ts';
import { calculateDebt, debtDefaults, debtPresets, cloneDebt, debtSummary, debtCsv } from '../../app/guides/debt-payoff-strategy-calculator/model.ts';
import { calculateCompensation, compensationDefaults, compensationPresets, compensationSummary, compensationCsv, hourSensitivity } from '../../app/guides/effective-compensation-calculator/model.ts';
import { guides, getRelatedGuides } from '../../lib/guides.ts';
import { taskFilters } from '../../lib/tool-discovery.ts';
import { publicPresets, publicPresetId, publicPresetLink, publicPresetOrigin } from '../../lib/public-presets.ts';
import { safePageContext } from '../../lib/analytics-transport.ts';
import { matchesToolSearch, emptyLibrary, changeLibrary, parseLibrary } from '../../lib/tool-library.ts';
const D='debt-payoff-strategy-calculator', C='effective-compensation-calculator';
const fixture=JSON.parse(fs.readFileSync(new URL('../fixtures/foundations1/finance-b2-oracles.json',import.meta.url),'utf8'));
const close=(actual,expected,label='')=>{
  if(expected===null){assert.equal(actual,null,label);return;}
  const n=Number(expected);
  assert.ok(Number.isFinite(actual),`${label}: ${actual} nonfinite`);
  assert.ok(Math.abs(actual-n)<=Math.max(1e-7,64*Number.EPSILON*Math.max(1,Math.abs(n))),`${label}: ${actual} != ${expected}`);
};
function input(c){return {debts:c.debts.map(d=>({id:d.id,principal:+d.principal,rate:+d.rate,minimum:+d.minimum})),budget:+c.budget,periods:c.periods,events:c.events.map(e=>({period:e.period,amount:+e.amount}))};}
function compareLedger(actual,expected,label){
  for(const k of ['strategy','status','payoffMonth','firstPayoffMonth','infeasibleMonth']) assert.equal(actual[k],expected[k],`${label} ${k}`);
  for(const k of ['requiredMinimum','balance','interest','paid','capitalizedInterest','unusedWindfall','unusedBudget'])close(actual[k],expected[k],`${label} ${k}`);
  assert.equal(actual.rows.length,expected.rows.length,label);
  for(let i=0;i<actual.rows.length;i++){
    const a=actual.rows[i],e=expected.rows[i];
    assert.equal(a.period,e.period); assert.deepEqual(a.priority,e.priority,`${label}, month ${i+1} priority`);
    for(const k of ['opening','interest','paid','closing','budgetUsed','windfallUsed','unusedBudget','unusedWindfall'])close(a[k],e[k],`${label} month ${i+1} ${k}`);
    assert.equal(a.accounts.length,e.accounts.length);
    for(let j=0;j<a.accounts.length;j++){
      const ar=a.accounts[j],er=e.accounts[j];assert.equal(ar.id,er.id);
      for(const k of ['opening','interest','minimumPaid','extraPaid','paid','interestPaid','principalPaid','capitalizedInterest','closing'])close(ar[k],er[k],`${label} debt ${ar.id}, month ${i+1} ${k}`);
    }
  }
  for(let i=0;i<actual.accounts.length;i++){
    const a=actual.accounts[i],e=expected.accounts[i];assert.equal(a.id,e.id);assert.equal(a.payoffMonth,e.payoffMonth);close(a.balance,e.balance);
  }
}
for(const c of fixture.debt)test(`Debt Decimal ledger: ${c.input.name} (three strategies)`,()=>{
  const x=input(c.input);
  for(const e of c.expected){
    const a=projectDebt(x,e.strategy);compareLedger(a,e,c.input.name+' '+e.strategy);
    close(x.debts.reduce((s,d)=>s+d.principal,0)+a.interest-a.paid,a.balance,'aggregate conservation');
    for(const row of a.rows){
      close(row.opening+row.interest-row.paid,row.closing,'monthly conservation');
      close(row.paid,row.budgetUsed+row.windfallUsed,'actual cash reconciliation');
      close(row.budgetUsed+row.unusedBudget,x.budget,'budget reconciliation');
      close(row.windfallUsed+row.unusedWindfall,x.events.filter(e=>e.period===row.period).reduce((s,e)=>s+e.amount,0),'windfall reconciliation');
      for(const d of row.accounts){close(d.opening+d.interest-d.paid,d.closing);close(d.principalPaid+d.interestPaid,d.paid);close(d.interestPaid+d.capitalizedInterest,d.interest);assert.ok(d.closing>=0);}
    }
    close(a.unusedWindfall+a.rows.reduce((s,row)=>s+row.windfallUsed,0),x.events.reduce((s,e)=>s+e.amount,0));
  }
});
test('single debt matches independently qualified B1 amortization for fixed regular cash and one-offs',()=>{
  for(const rate of [0,1e-10,0.015,0.06])for(const payment of [0,50,500,5000]){
    const x={debts:[{id:1,principal:1200,rate,minimum:0}],budget:payment,periods:24,events:[{period:3,amount:100},{period:24,amount:250}]};
    const a=projectDebt(x,'avalanche'),b=amortizeFixedRate({principal:1200,rate,payment,periods:24,extra:0,events:x.events});
    assert.equal(a.payoffMonth,b.payoffMonth);close(a.balance,b.balance);close(a.interest,b.interest);close(a.paid,b.paid);close(a.capitalizedInterest,b.capitalizedInterest);close(a.unusedWindfall,b.unusedEventAmount);
  }
});
test('debt explicit bounds and malformed contracts fail closed',()=>{
  const base={debts:[{id:1,principal:1000,rate:0.01,minimum:20}],budget:50,periods:12,events:[]};
  for(const x of [{...base,debts:[]},{...base,debts:Array.from({length:MAX_DEBTS+1},(_,i)=>({...base.debts[0],id:i+1}))},{...base,debts:[base.debts[0],base.debts[0]]},{...base,debts:[{...base.debts[0],rate:0.1}]},{...base,budget:NaN},{...base,periods:0},{...base,events:[{period:13,amount:20}]},{...base,debts:[{id:1,principal:100000000,rate:1/12,minimum:0}],budget:0,periods:600}])assert.throws(()=>projectDebt(x,'avalanche'),RangeError);
  assert.throws(()=>projectDebt(base,'invalid'),RangeError);
});
test('20 debts and 600 months are bounded; zero minimum/interest is not falsely repaid',()=>{
  const x={debts:Array.from({length:20},(_,i)=>({id:i+1,principal:1000,rate:0,minimum:0})),budget:0,periods:600,events:[]};
  const a=projectDebt(x,'custom');assert.equal(a.rows.length,600);assert.equal(a.balance,20000);assert.equal(a.status,'not-paid-off');assert.equal(a.payoffMonth,null);assert.equal(a.interest,0);
});
test('debt draft errors suppress results; fixed minima cap at actual due; windfalls cannot rescue the recurring budget',()=>{
  let d=cloneDebt(debtPresets[2].draft);d.budget='99';d.events=[{id:1,month:'1',amount:'500'}];let r=calculateDebt(d);assert.equal(r.result,null);assert.match(r.errors.budget,/cannot cover/);
  d.budget='150';d.debts[0].balance='';r=calculateDebt(d);assert.equal(r.result,null);assert.ok(r.errors['debt.1.balance']);
  d=cloneDebt(debtDefaults);d.debts[0].balance='20';d.debts[0].annualRate='0';d.debts[0].minimum='100';d.budget='20';r=calculateDebt(d);assert.equal(r.result.selected.payoffMonth,1);
  d.horizon='2';d.events=[{id:1,month:'3',amount:'10'}];r=calculateDebt(d);assert.equal(r.result,null);assert.ok(r.errors['event.0.month']);
});
test('debt presets and exported allocation contain independent figures and no double-counted aggregate rows',()=>{
  const r=calculateDebt(debtPresets[1].draft).result;assert.ok(r);assert.equal(r.selected.payoffMonth,10);close(r.scenarios[0].interest,fixture.debt[1].expected[0].interest);close(r.scenarios[1].interest,fixture.debt[1].expected[1].interest);
  assert.match(debtSummary(r),/Avalanche: paid-off/);assert.match(debtSummary(r),/\$230\.05/);assert.match(debtSummary(r),/\$283\.78/);
  const csv=debtCsv(calculateDebt(debtPresets[2].draft).result);assert.match(csv,/"Avalanche",1,"Month 1","All debts",300,0,100,50,150,0,150,0,150,150,0,0,0/);assert.match(csv,/"Avalanche",1,"Month 1","Debt 1",100,0,50,50,100,0,100,0,0/);
  assert.match(csv,/"Custom order",2/);assert.doesNotMatch(csv,/NaN|Infinity/);
});
for(const c of fixture.compensation)test(`Compensation Decimal oracle: ${c.name}`,()=>{
  const a=calculateCompensation(c.draft).result;assert.ok(a,c.name);
  for(const [k,v] of Object.entries(c.expected))close(a[k],v,k);
  close(a.cash,a.base+a.overtimePay+a.bonus);close(a.total,a.cash+a.benefits);
});
test('salary/hourly round trip and paid-week treatment',()=>{
  const a=calculateCompensation({...compensationDefaults,salary:'48000',paidWeeks:'48',paidHours:'40',ptoWeeks:'2'}).result;
  assert.equal(a.base,48000);assert.equal(a.baseHourly,25);assert.equal(a.workedHours,1840);
  const b=calculateCompensation({...a.draft,mode:'hourly',hourly:String(a.baseHourly)}).result;close(a.base,b.base);close(a.cashPerHour,b.cashPerHour);
});
test('compensation invalid fields and hidden-mode values',()=>{
  for(const d of [{...compensationDefaults,paidWeeks:'0'},{...compensationDefaults,paidHours:'0'},{...compensationDefaults,ptoWeeks:'53'},{...compensationDefaults,mode:'hourly',overtime:'130'},{...compensationDefaults,mode:'hourly',overtime:'1',multiplier:'0.9'},{...compensationDefaults,benefits:'-1'},{...compensationDefaults,actualHours:'169'}])assert.equal(calculateCompensation(d).result,null);
  const r=calculateCompensation({...compensationDefaults,overtime:'garbage',multiplier:'invalid',hourly:'invalid'}).result;assert.ok(r);assert.equal(r.overtimePay,0);assert.equal(r.workedHours,2080);
  const h=calculateCompensation({...compensationDefaults,mode:'hourly',salary:'invalid',overtime:'0',multiplier:'invalid'}).result;assert.ok(h);assert.equal(h.base,52000);
});
test('paid leave and zero worked hours do not create invented effective rates',()=>{
  const r=calculateCompensation({...compensationDefaults,ptoWeeks:'52'}).result;assert.ok(r);assert.equal(r.cash,52000);assert.equal(r.baseHourly,25);assert.equal(r.workedHours,0);assert.equal(r.cashPerHour,null);assert.equal(r.totalPerHour,null);assert.match(compensationSummary(r),/Not defined/);assert.match(compensationCsv(r),/"cash_per_worked_hour","not defined"/);
});
test('hour sensitivity holds annual cash and benefit estimates fixed and changes only actual work denominator',()=>{
  const r=calculateCompensation(compensationPresets[1].draft).result;const s=hourSensitivity(r);assert.deepEqual(s.map(a=>a.hours),[1750,2000,2250]);close(s[0].cashPerHour,54000/1750);close(s[2].totalPerHour,60000/2250);assert.equal(s[1].cashPerHour,27);assert.equal(s[1].totalPerHour,30);
});
test('compensation exports retain cash and employer value separately, with explicit overtime and privacy assumptions',()=>{
  const r=calculateCompensation(compensationPresets[2].draft).result;assert.match(compensationCsv(r),/"overtime_pay",9000,"USD"/);assert.match(compensationCsv(r),/"annual_worked_hours",2160,"hours"/);assert.match(compensationSummary(r),/\$59,000\.00/);assert.match(compensationSummary(r),/exclude paid leave/i);assert.doesNotMatch(compensationCsv(r),/NaN|Infinity/);
});
test('B2 registry, discovery, reciprocal workflows and identifier-only library',()=>{
  const published=guides.filter(g=>g.published),known=new Set(published.filter(g=>g.tool).map(g=>g.slug));assert.ok(published.length>=145);assert.ok(known.size>=144);
  for(const [slug,task,aliases] of [[D,'loan-debt',['debt snowball','debt avalanche','credit card payoff','windfalls']],[C,'job-change',['salary to hourly','hourly to salary','total compensation','PTO','benefits']]]){
    const g=published.find(g=>g.slug===slug);assert.ok(g);assert.equal(g.href,'/guides/'+slug);assert.equal(g.tool.anchor,'nm-'+slug);assert.equal(g.locale,'en');
    for(const query of aliases)assert.ok(matchesToolSearch(query,[g.title,g.description,...g.tags].join(' ')),query);
    assert.ok(taskFilters.find(t=>t.id===task).slugs.includes(slug));assert.ok(getRelatedGuides(slug).length>=4);
    const state=changeLibrary(emptyLibrary(),{type:'favorite',slug},known);assert.deepEqual(parseLibrary(JSON.stringify(state),known),state);assert.deepEqual(state.favorites,[slug]);
  }
  assert.ok(getRelatedGuides('loan-amortization-extra-payment-calculator').some(g=>g.slug===D));assert.ok(getRelatedGuides('credit-card-interest-after-paying-off-balance').some(g=>g.slug===D));assert.ok(getRelatedGuides('compare-commute-costs').some(g=>g.slug===C));
});
test('B2 immutable preset allowlists and canonical public analytics context',()=>{
  for(const [slug,presets,calc] of [[D,debtPresets,calculateDebt],[C,compensationPresets,calculateCompensation]]){
    const path='/guides/'+slug;assert.deepEqual(publicPresets[path].ids,presets.map(p=>p.id));
    for(const p of presets){assert.ok(calc(p.draft).result,p.id);const url=new URL(publicPresetLink(path,p.id));assert.equal(url.search,'?preset='+p.id);assert.equal(url.hash,'#nm-'+slug);assert.equal(publicPresetId(path,url.search),p.id);assert.equal(safePageContext(url.href,'',guides).page_location,publicPresetOrigin+path);}
    for(const query of ['?preset=unknown',`?preset=${presets[0].id}&salary=918273.61`,`?preset=${presets[0].id}&preset=${presets[0].id}`,'?mode=hourly']){assert.equal(publicPresetId(path,query),null);assert.equal(safePageContext(publicPresetOrigin+path+query,'',guides),null);}
  }
});
