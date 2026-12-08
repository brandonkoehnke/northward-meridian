import assert from 'node:assert/strict';
import { cases } from '../fixtures/batch112-131.mjs';
let assertions=0;
const check=(actual,expected,fmt,context)=>{
  assertions++;
  if(typeof expected==='number'){
    const decimals=fmt==='prec'?4:2;
    assert.equal(typeof actual,'number',context);
    assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<0.5*10**(-decimals)+1e-9,`${context}: expected ${expected}, got ${actual}`);
  }else assert.equal(actual,expected,context);
};
for(const c of cases){
  let calculate,defaults;
  if(c.locale==='es'){
    const base=await import(`../../app/guides/${c.pair}/model.ts`);
    const {translate}=await import(`../../app/es/guides/${c.slug}/model.ts`);
    defaults=base.defaults;calculate=input=>{const r=base.calculate(input);return r.result?{result:translate(r.result)}:r;};
  }else ({calculate,defaults}=await import(`../../app/guides/${c.slug}/model.ts`));
  assert.deepEqual(defaults,c.defaults,c.slug);
  const base=calculate(defaults);assert.ok(base.result,`${c.slug}: ${base.error}`);
  for(const m of c.metrics)check(base.result[m.key],m.expected,m.fmt,`${c.slug}: ${m.label}`);
  for(const v of c.changes){const r=calculate({...defaults,...v.patch});assert.ok(r.result,`${c.slug}: ${r.error}`);check(r.result[v.key],v.expected,c.metrics.find(m=>m.key===v.key).fmt,`${c.slug}: ${JSON.stringify(v.patch)}`);}
  for(const [patch,key,expected] of c.extra){const r=calculate({...defaults,...patch});assert.ok(r.result,`${c.slug}: ${r.error}`);check(r.result[key],expected,c.metrics.find(m=>m.key===key).fmt,`${c.slug}: ${JSON.stringify(patch)}`);}
  assert.ok(calculate({...defaults,...c.invalid}).error,`${c.slug}: invalid input`);
}
// USPS precedence: actual status outranks a reported investigation step; no arbitrary elapsed-day deadline.
const transit=await import('../../app/guides/usps-in-transit-next-facility-arriving-late/model.ts');
const {translate}=await import('../../app/es/guides/usps-en-transito-llegando-tarde/model.ts');
let combinations=0;
for(const status of ['late','moving','partner','other'])for(const due of ['past','within','unknown'])for(const standard of ['past','within','unknown'])for(const research of ['yes','no','unknown']){
 const expected=status==='partner'?'Ask the shipper about handoff':status==='other'?'Follow the latest USPS status instructions':research==='yes'?'Follow the official tracking investigation step':due==='past'||standard==='past'?'Contact USPS and the sender about the delay':due==='unknown'||standard==='unknown'?'Check mail-class standards and the delivery estimate':'Monitor tracking and keep the delivery estimate';
 const r=transit.calculate({status,due,standard,research,days:'365'}).result;assert.equal(r.next,expected);assert.notEqual(translate(r).next,r.next);assert.notEqual(translate(r).state,r.state);combinations++;
}
const label=await import('../../app/guides/usps-shipping-label-created-awaiting-item/model.ts');
for(const ship of ['past','within','unknown'])for(const delivery of ['past','within','unknown'])for(const proof of ['yes','no','unknown']){
 const expected=delivery==='past'?'Contact seller about missed delivery promise':ship==='past'?'Ask seller to confirm handoff and ship-by promise':proof==='yes'?'Retain handoff evidence and monitor acceptance':ship==='unknown'?'Ask seller for expected ship-by date':'Monitor seller handling window';assert.equal(label.calculate({...label.defaults,ship,delivery,proof}).result.next,expected);combinations++;
}
// Independent household fixtures: all calculations below are derived from quoted fees and event counts, not another invocation of the production model.
const traveler=await import('../../app/guides/precheck-global-entry-nexus-clear-comparison/model.ts');
const scenario=(patch={})=>{const out=traveler.calculate({...traveler.defaults,...patch});assert.ok(out.result,out.error);assert.equal(out.result.plans.length,8);return Object.fromEntries(out.result.plans.map(p=>[p.id,p]));};
const near=(actual,expected,desc)=>{assert.ok(Math.abs(actual-expected)<1e-7,`${desc}: expected ${expected}, got ${actual}`);};
const a=scenario();
assert.equal(a.none.cost,0);assert.equal(a.none.uses,0);
near(a.pre.fees,3*79.75,'two adults plus one teen turns 18');near(a.pre.credits,120,'shared credit not per traveler');near(a.pre.cost,3*79.75-120,'PreCheck cash');near(a.pre.uses,5*8*0.75,'group teen factor');near(a.pre.netHours,5*8*.75*15/60-2,'two enrollment events');
near(a.global.fees,2*120,'confirmed minor waiver');near(a.global.cost,2*120-120+50,'Global cash');near(a.global.uses,5*(8+2),'security and arrivals');near(a.global.hours,5*(8*15+2*20)/60,'Global hours');
near(a['none-clear'].fees,3*(219+125)+2*(219+2*125),'adult ages into CLEAR+');near(a['global-clear'].uses,a.global.uses,'no double-counted security screening');near(a['global-clear'].hours-a.global.hours,5*4*5/60,'marginal CLEAR time');near(a.nexus.cost,240+100,'no NEXUS credit without coverage');near(a.nexus.hours,5*(8*15+2*20+2*20)/60,'NEXUS adds land');
const single=scenario({adults:'1',children:'',govCredit:'120',preTravel:'0',globalTravel:'0',nexusTravel:'0',preHours:'0',globalHours:'0',nexusHours:'0'});
near(single.pre.cost,0,'credit capped at actual fee');near(single.global.cost,0,'GE covered');near(single.nexus.cost,120,'NEXUS not covered');near(single['none-clear'].cost,5*219,'five yearly charges');
const repeat=scenario({adults:'1',children:'17',govCredit:'120',creditInterval:'12',creditFor:'all',guardianWaiver:'yes',preTravel:'0',globalTravel:'0',nexusTravel:'0',clearCredit:'219',clearCreditMonths:'0'});
near(repeat.pre.credits,2*79.75,'credit refresh for aging adult');near(repeat.global.fees,120,'minor fee waiver at initial application; no extra GE fee on birthday');near(repeat['none-clear'].cost,4*125,'new adult pays incremental CLEAR annual fee after first year');
const existing=scenario({adults:'1',children:'',existingGov:'global',govMonths:'24',existingClearMonths:'6',govCredit:'120',creditMonths:'36',creditFor:'all',globalTravel:'0',globalHours:'0',preTravel:'0',preHours:'0'});
near(existing.none.fees,0,'baseline sunk fees excluded');near(existing.none.uses,2*(8+2)+4*.5-4*.5,'overlap first six months');near(existing.global.fees,120,'renewal at month 24');near(existing.global.credits,0,'credit not yet available');near(existing.global.uses,5*(8+2),'existing GE then renewal');near(existing['none-clear'].fees,5*219,'five annual renewal charges at months 6/18/30/42/54');
const coveredChild=scenario({adults:'1',children:'17',existingGov:'global',govMonths:'24',existingMinors:'yes',globalTravel:'0',globalHours:'0'});near(coveredChild.none.uses,2*(8+2),'existing individually enrolled child remains covered after turning 18');
const uncoveredChild=scenario({adults:'1',children:'17',existingGov:'global',govMonths:'24',existingMinors:'no',globalTravel:'0',globalHours:'0'});near(uncoveredChild.none.uses,8*.75,'uncovered child prevents joint customs and then joint PreCheck');
const preOnly=scenario({adults:'1',children:'',creditFor:'pre',preTravel:'0',globalTravel:'0'});near(preOnly.pre.cost,0,'PreCheck-only credit');near(preOnly.global.cost,120,'PreCheck-only credit does not cover GE');
const full=scenario({adults:'5',children:'',clearCredit:'0'});near(full['none-clear'].fees,5*(2*219+3*125),'family plan limited to three add-ons per primary');
const waived=scenario({guardianWaiver:'no'});near(waived.global.fees,4*120,'unwaived minors');const uncertain=scenario({guardianWaiver:'unknown',nexusPre:'unknown'});assert.equal(uncertain.nexus.screen,'verify');near(uncertain.nexus.uses,5*(2+2),'unconfirmed PreCheck benefit not counted');
for(const preEligible of ['yes','no','unknown'])for(const globalEligible of ['yes','no','unknown'])for(const nexusEligible of ['yes','no','unknown'])for(const clearEligible of ['yes','no','unknown']){
 const r=scenario({preEligible,globalEligible,nexusEligible,clearEligible});for(const [id,gov] of [['pre',preEligible],['global',globalEligible],['nexus',nexusEligible]]){
  assert.equal(r[id].screen,gov==='yes'?'confirmed':gov==='no'?'unavailable':'verify');assert.equal(r[id+'-clear'].screen,gov==='no'||clearEligible==='no'?'unavailable':gov==='unknown'||clearEligible==='unknown'?'verify':'confirmed');
 }combinations++;
}
for(const invalid of [{adults:'0'},{children:'18'},{children:'10,,12'},{clearDepartures:'9'},{govMonths:'1',existingGov:'none'},{existingClearMonths:'13'},{creditInterval:'0'},{teenIndicator:'101'},{preFee:'-1'}])assert.ok(traveler.calculate({...traveler.defaults,...invalid}).error,JSON.stringify(invalid));
console.log(`PASS: ${cases.length} routine/localized fixture suites, ${assertions} expected-value checks; ${combinations} USPS and travel eligibility combinations plus household cost, expiry, age, shared-credit and invalid-input boundaries.`);
