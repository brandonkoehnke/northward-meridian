import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readToolNumber,numberIssueText,describePresetChanges,copyToolText,toolText} from '../../lib/tool-ux.ts';
import {calculateRemoteWork,remoteDefaults,remotePresets,remoteFields,remoteFormula} from '../../app/guides/how-much-is-working-from-home-worth/remoteWorkModel.ts';
import {compareCommutes} from '../../app/guides/compare-commute-costs/commuteModel.ts';

const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);
const valid=draft=>{const r=calculateRemoteWork(draft);assert.equal(r.ok,true);return r;};
test('editable number drafts distinguish missing, zero, invalid, range and integer values',()=>{
  for(const [text,issue] of [['','missing'],[' ','missing'],['$12','invalid'],['1,200','invalid'],['0x10','invalid'],['Infinity','invalid'],['1e309','invalid'],['NaN','invalid'],['-','invalid'],['1.2.3','invalid'],['-1','below'],['11','above'],['1.5','integer']]) {
    assert.deepEqual(readToolNumber(text,{min:0,max:10,integer:true}),{value:null,issue},text);
  }
  for(const [text,value] of [['0',0],[' 2 ',2],['.25',.25],['1e2',100],['-3.5',-3.5]]) assert.deepEqual(readToolNumber(text),{value,issue:null});
  assert.deepEqual(readToolNumber('10',{min:0,max:10}),{value:10,issue:null});
});
test('all shared labels and every numeric error are available in both locales',()=>{
  assert.deepEqual(Object.keys(toolText.en),Object.keys(toolText.es));
  for(const key of Object.keys(toolText.en))assert.notEqual(toolText.en[key],toolText.es[key],key);
  for(const issue of ['missing','invalid','below','above','integer']) {
    const en=numberIssueText(issue,{min:0,max:60},'en'),es=numberIssueText(issue,{min:0,max:60},'es');
    assert.ok(en&&es&&en!==es);assert.ok(!es.includes('undefined'));
  }
  assert.equal(numberIssueText(null,{},'en'),undefined);
});
test('preset change notice identifies changed labels, not private values',()=>{
  const fields=[{key:'a',label:'Office days'},{key:'b',label:'Annual salary'}];
  const old={a:'5',b:'987654.32'},next={a:'3',b:'0'};
  const text=describePresetChanges(old,next,fields);
  assert.match(text,/Office days; Annual salary/);assert.doesNotMatch(text,/987654|\b3\b/);
  assert.equal(describePresetChanges(next,next,fields),toolText.en.unchanged);
  assert.match(describePresetChanges(old,next,fields,'es'),/^Ejemplo cargado/);
  assert.equal(old.b,'987654.32');
});
test('clipboard resolves only successful writes; failure and missing API never report success',async()=>{
  let actual;assert.equal(await copyToolText('example',async t=>{actual=t;}),true);assert.equal(actual,'example');
  assert.equal(await copyToolText('example',async()=>{throw Error('denied');}),false);
  assert.equal(await copyToolText('example'),false);assert.equal(await copyToolText('',async()=>assert.fail('must not write')),false);
});
test('remote-work defaults and two fixed presets match independent hand calculations',()=>{
  const r=valid(remoteDefaults);near(r.daysAvoided,240);near(r.dailyCost,12.5);near(r.cashSavings,2400);near(r.hoursSaved,240);near(r.grossEquivalent,3200);near(r.netAdvantage,2400);
  const hybrid=valid(remotePresets[0].draft);near(hybrid.daysAvoided,96);near(hybrid.cashSavings,600);near(hybrid.hoursSaved,96);near(hybrid.grossEquivalent,800);near(hybrid.netAdvantage,600);
  const paycut=valid(remotePresets[1].draft);near(paycut.afterTaxPayCut,3000);near(paycut.netAdvantage,-600);
  assert.equal(new Set(remotePresets.map(x=>x.id)).size,2);assert.equal(remoteFields.length,12);
  assert.match(remoteFormula,/avoided days × daily cost/);assert.match(remoteFormula,/gross salary reduction ×/);
});
test('remote-work invalid, cross-field, negative outcome, tax endpoints and overflow',()=>{
  for(const [key,value] of [['miles',''],['weeks','53'],['officeDays','8'],['taxRate','60.1'],['taxRate','100'],['salaryDifference','1000001'],['mileCost','-1'],['parking','abc']]) assert.deepEqual(calculateRemoteWork({...remoteDefaults,[key]:value}),{ok:false,reason:'inputs'});
  assert.deepEqual(calculateRemoteWork({...remoteDefaults,officeDays:'2',remoteDays:'3'}),{ok:false,reason:'schedule'});
  assert.deepEqual(calculateRemoteWork({...remoteDefaults,miles:'1e308',mileCost:'1e308'}),{ok:false,reason:'overflow'});
  const same=valid({...remoteDefaults,remoteDays:'5'});near(same.daysAvoided,0);near(same.cashSavings,-600);near(same.hoursSaved,0);
  near(valid({...remoteDefaults,taxRate:'60'}).grossEquivalent,6000);
  near(valid({...remoteDefaults,taxRate:'0'}).grossEquivalent,2400);
  near(valid({...remoteDefaults,remoteDays:'2.5'}).daysAvoided,120);
});
test('remote-work extraction preserves prior valid arithmetic across deterministic grid',()=>{
  for(const days of [0,2.5,5,7])for(const weeks of [0,1,48,52])for(const tax of [0,25,60])for(const pay of [0,4000]){
    const draft={...remoteDefaults,remoteDays:String(days),officeDays:'7',weeks:String(weeks),taxRate:String(tax),salaryDifference:String(pay)};
    const r=valid(draft);const avoided=(7-days)*weeks,cost=30*.25+5,savings=avoided*cost-600;
    near(r.cashSavings,savings);near(r.hoursSaved,avoided);near(r.grossEquivalent,savings/(1-tax/100));near(r.netAdvantage,savings-pay*(1-tax/100));
  }
});
test('commute engine unchanged: same-days and lower-attendance examples, signed deltas and zero',()=>{
  const a={miles:10,minutes:20,days:240,mpg:30,fees:0},b={miles:25,minutes:40,days:240,mpg:30,fees:0},common={fuel:3.5,wear:.1,tax:25};
  const r=compareCommutes(a,b,common);near(r.cost,1560);near(r.cash,840);near(r.miles,7200);near(r.hours,160);near(r.gross,2080);
  const hybrid=compareCommutes(a,{...b,days:96},common);near(hybrid.cost,0);near(hybrid.miles,0);near(hybrid.hours,-32);near(hybrid.gross,0);
  near(compareCommutes(a,{...b,days:0},common).cost,-1040);near(compareCommutes(b,a,common).cost,-1560);
});
