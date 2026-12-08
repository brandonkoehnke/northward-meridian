import assert from 'node:assert/strict';
import { noAccessDefaults, getNoAccessPlan } from '../../app/guides/usps-no-access-to-delivery-location/noAccessModel.ts';
import { bonusDefaults, calculateBonus, bonusTaxNote } from '../../app/guides/sign-on-bonus-repayment-calculator/bonusModel.ts';
import { raiseDefaults, calculateRaise } from '../../app/es/guides/cuanto-aumento-sueldo-cambiar-trabajo/raiseModel.ts';

// Check all 216 combinations of age, location, obstruction, retry and urgency.
let combinations = 0;
for (const age of ['unknown','within','over']) for (const location of ['house','apartment','business','other']) for (const obstruction of ['no','yes','unknown']) for (const retry of ['unknown','no','yes']) for (const urgent of [false,true]) {
  const plan = getNoAccessPlan({...noAccessDefaults,age,location,obstruction,retry,urgent});
  assert.equal(plan.headline, age === 'over' ? 'Submit a USPS service request' : age === 'within' ? 'Monitor the next-business-day retry' : 'Check the timestamp of the latest scan');
  const steps = plan.steps.join(' ');
  assert.equal(steps.includes('building management'), location === 'apartment');
  assert.equal(steps.includes('Confirm receiving hours'), location === 'business');
  assert.equal(steps.includes('Remove the access obstruction'), obstruction === 'yes');
  assert.equal(steps.includes('a further attempt also failed'), retry === 'yes');
  assert.equal(steps.includes('For an urgent item'), urgent);
  combinations++;
}
assert.equal(combinations,216);

const bonus = (v = {}) => { const out = calculateBonus({...bonusDefaults,...v}); assert.ok(out.result, out.error); return out.result; };
const badBonus = (v) => assert.ok(calculateBonus({...bonusDefaults,...v}).error);
assert.deepEqual(bonus(), {now:5000,later:0,retained:7000,remainingAfterContribution:5000,monthsWait:5,repaymentSavings:5000,forgoneGain:5000,waitAdvantage:0});
const cliff = bonus({bonus:'10000',method:'cliff',completed:'11',future:'12',monthlyGain:'2000'});
assert.equal(cliff.now,10000); assert.equal(cliff.later,0); assert.equal(cliff.waitAdvantage,8000);
assert.equal(bonus({bonus:'10000',method:'cliff',completed:'12',future:'12'}).now,0);
assert.equal(bonus({completed:'0'}).now,12000);
assert.equal(bonus({bonus:'100',commitment:'3',completed:'1',future:'2'}).now,66.67);
assert.equal(bonus({method:'custom',customNow:'3000',customFuture:'1800',contribution:'2000'}).remainingAfterContribution,1000);
assert.equal(bonus({contribution:'10000'}).remainingAfterContribution,0);
assert.equal(bonus({monthlyGain:'-500'}).waitAdvantage,7500);
assert.equal(bonus({monthlyGain:'2000'}).waitAdvantage,-5000);
for (const v of [{bonus:'-1'},{bonus:''},{bonus:'Infinity'},{commitment:'0'},{commitment:'12.5'},{completed:'13'},{future:'6'},{future:'13'},{contribution:'-1'},{method:'custom',customNow:'13000'},{method:'custom',customFuture:''},{method:'custom',future:'7',customNow:'5000',customFuture:'4000'}]) badBonus(v);
assert.match(bonusTaxNote('same'),/not automatic/); assert.match(bonusTaxNote('later'),/No refund is estimated/); assert.match(bonusTaxNote('unknown'),/original payment date/);
assert.deepEqual(bonus({taxTiming:'later'}),bonus({taxTiming:'same'}));

const raise = (v = {}) => { const out = calculateRaise({...raiseDefaults,...v}); assert.ok(out.result,out.error); return out.result; };
const badRaise = (v) => assert.ok(calculateRaise({...raiseDefaults,...v}).error);
const r = raise();
assert.equal(r.annualCosts,2400); assert.equal(r.annualDifference,4600); assert.equal(r.breakEven,64400); assert.equal(r.target,67400); assert.equal(r.firstYearDifference,2600); assert.equal(r.horizonDifference,7200); assert.equal(r.annualTimeHours,96); assert.ok(Math.abs(r.paybackMonths-120/23)<1e-9);
const neutral = {current:'40000',offer:'40000',benefits:'0',commute:'0',other:'0',once:'0',hours:'0',premium:'0'};
assert.equal(raise(neutral).annualDifference,0); assert.equal(raise(neutral).breakEven,40000); assert.equal(raise(neutral).target,40000); assert.equal(raise(neutral).paybackMonths,0);
assert.equal(raise({...neutral,offer:'41200',commute:'100'}).annualDifference,0);
assert.equal(raise({...neutral,offer:'39000',commute:'-150'}).annualDifference,800);
assert.equal(raise({...neutral,once:'1000',offer:'40000'}).paybackMonths,null);
assert.equal(raise({...neutral,once:'1000',offer:'41200'}).paybackMonths,10);
assert.equal(raise({...neutral,benefits:'2000',other:'-100'}).breakEven,36800);
assert.equal(raise({...neutral,hours:'2',weeks:'50',hourValue:'20'}).breakEven,42000);
assert.equal(raise({...neutral,hours:'-2',weeks:'50',hourValue:'20'}).breakEven,38000);
assert.equal(raise({...neutral,benefits:'100000'}).breakEven,0);
assert.equal(raise({...neutral,benefits:'100000',premium:'5'}).target,0);
assert.deepEqual(raise({currency:'MXN',basis:'net'}),raise());
for(const v of [{current:'0'},{current:''},{offer:'-1'},{once:'-1'},{years:'0'},{weeks:'53'},{hours:'169'},{hourValue:'-1'},{premium:'101'},{benefits:'Infinity'},{commute:''}]) badRaise(v);
console.log('PASS: 216 USPS decision combinations; sign-on bonus schedule, timing, contribution, tax-note and boundary cases; Spanish raise, signed cost/benefit, time, horizon, currency and validation cases.');
