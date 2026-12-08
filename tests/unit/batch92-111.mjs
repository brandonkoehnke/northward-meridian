import assert from 'node:assert/strict';
import { cases } from '../fixtures/batch92-111.mjs';
function checkValue(actual,expected,fmt,context){
  if(typeof expected==='number'){
    assert.equal(typeof actual,'number',context);
    assert.ok(Number.isFinite(actual),context);
    const decimals=fmt==='prec8'?8:fmt==='prec'?4:2;
    // Independent numeric fixture tolerance: half the least displayed decimal place.
    assert.ok(Math.abs(actual-expected)<0.5*10**(-decimals)+1e-9,`${context}: expected ${expected}, got ${actual}`);
  }else assert.equal(actual,expected,context);
}
for(const c of cases){
  const {calculate,defaults}=await import(`../../app/guides/${c.slug}/model.ts`);
  assert.deepEqual(defaults,c.defaults,c.slug);
  const base=calculate(defaults);
  assert.ok(base.result,`${c.slug}: ${base.error}`);
  for(const m of c.metrics)checkValue(base.result[m.key],m.expected,m.fmt,`${c.slug}: ${m.label}`);
  for(const v of c.changes){const result=calculate({...defaults,...v.patch});assert.ok(result.result,`${c.slug}: ${result.error}`);const metric=c.metrics.find(m=>m.key===v.key);checkValue(result.result[v.key],v.expected,metric.fmt,`${c.slug}: change ${JSON.stringify(v.patch)}`);}
  assert.ok(calculate({...defaults,...c.invalid}).error,`${c.slug}: invalid case`);
  for(const [patch,key,expected] of c.extra){const result=calculate({...defaults,...patch});assert.ok(result.result,`${c.slug}: ${result.error}`);checkValue(result.result[key],expected,c.metrics.find(m=>m.key===key).fmt,`${c.slug}: boundary ${JSON.stringify(patch)}`);}
}
console.log(`PASS: ${cases.length} new independent model fixtures, alternate scenarios, invalid inputs and targeted boundaries.`);

// Independent explicit decision tables. Iterate the cross-product, including exact boundaries.
const usps=await import('../../app/guides/usps-shipping-partner-awaiting-item/model.ts');
const nextByStatus={
  partner:{yes:'Contact seller or shipper now',no:'Monitor seller estimate and partner tracking',unknown:'Ask seller for handoff and delivery estimate'},
  label:{yes:'Contact seller or shipper now',no:'Monitor seller estimate and partner tracking',unknown:'Ask seller for handoff and delivery estimate'},
  accepted:{yes:'Use official USPS help and notify seller',no:'Monitor USPS tracking',unknown:'Monitor USPS tracking'},
  other:{yes:'Follow the latest official status',no:'Follow the latest official status',unknown:'Follow the latest official status'},
};
for(const [status,table] of Object.entries(nextByStatus))for(const [overdue,next] of Object.entries(table))for(const days of ['0','7','365'])assert.equal(usps.calculate({status,overdue,days}).result.next,next);
const airline=await import('../../app/guides/airline-24-hour-cancellation-rule-checker/model.ts');
const phases=[{depart:'2026-12-15T14:59Z',eligible:false},{depart:'2026-12-15T15:00Z',eligible:true}];
const requests=[{request:'2026-12-09T14:59Z',inside:true},{request:'2026-12-09T15:00Z',inside:false}];
for(const scope of ['yes','no'])for(const seller of ['direct','agent'])for(const path of ['paid','hold','unknown'])for(const {depart,eligible} of phases)for(const {request,inside} of requests){
  let expected='';
  if(scope==='no')expected='U.S. rule scope not confirmed';
  else if(seller==='agent')expected='DOT airline rule does not require third-party agent refund';
  else if(path==='unknown')expected='Reservation path unclear; verify airline policy';
  else if(!eligible)expected='Booked less than seven days before departure';
  else if(!inside)expected='At or beyond 24-hour boundary; contact airline immediately';
  else expected=path==='paid'?'Within modeled direct-paid cancellation window; request promptly':'Within modeled hold window; verify quoted-price reservation';
  assert.equal(airline.calculate({...airline.defaults,scope,seller,path,depart,request}).result.status,expected);
}
assert.ok(airline.calculate({...airline.defaults,booked:'2027-02-29T10:00Z'}).error);
assert.ok(airline.calculate({...airline.defaults,booked:'2026-12-08T10:00+14:01'}).error);
const bank=await import('../../app/guides/power-bank-wh-airplane-carry-on-checker/model.ts');
for(const wh of [100,100.000001,160,160.000001])for(const quantity of [1,2,3])for(const bag of ['carry','checked'])for(const condition of ['ok','unsafe']){
  const category=wh<=100?'Up to 100 Wh per battery':wh<=160?'Over 100 through 160 Wh per battery':'Over 160 Wh per battery';
  const result=bank.calculate({...bank.defaults,method:'wh',wh:String(wh),quantity:String(quantity),bag,condition}).result;
  assert.equal(result.category,category);
  if(condition==='unsafe')assert.equal(result.status,'Do not pack; verify condition and carrier guidance');
  else if(wh>160)assert.equal(result.status,'Exceeds FAA passenger spare-battery limit');
  else if(bag==='checked')assert.equal(result.status,'Power banks are carry-on only; do not check');
  else if(wh>100&&quantity>2)assert.equal(result.status,'Exceeds FAA two-spare limit for larger batteries');
  else if(wh>100)assert.equal(result.status,'Airline approval required; confirm stricter carrier rules');
  else assert.equal(result.status,'Within FAA basic Wh category only; verify airline limits');
}
const passport=await import('../../app/guides/passport-arrival-before-trip-planner/model.ts');
assert.ok(passport.calculate({...passport.defaults,start:'2027-02-29'}).error);
assert.equal(passport.calculate({...passport.defaults,start:'2028-02-29',asof:'2028-02-29',trip:'2028-06-01',stage:'receipt',min:'0',max:'0',retMin:'0',retMax:'0'}).result.early,'2028-02-29');
console.log('PASS: 132 decision combinations (36 USPS, 48 airline rule, 48 battery), timestamp and leap-day boundaries.');
