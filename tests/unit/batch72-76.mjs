import assert from 'node:assert/strict';
import { claimDefaults, calculateClaim } from '../../app/guides/home-insurance-claim-or-pay-out-of-pocket/claimModel.ts';
import { speedDefaults, compareSpeed } from '../../app/guides/highway-speed-fuel-cost-time-savings/speedModel.ts';
import { auxDefaults, calculateAux } from '../../app/guides/heat-pump-auxiliary-heat-cost/auxModel.ts';
import { FAT32_MAX_BYTES, sizeDefaults, checkSize, summarizeSizes } from '../../app/guides/file-too-large-for-fat32/sizeModel.ts';
import { accessOptions, buildingOptions, timeOptions, lockerDecision, lockerDefaults } from '../../app/es/guides/usps-paquete-casillero-sin-llave/lockerModel.ts';

function result(fn, defaults, overrides = {}) { const out = fn({...defaults, ...overrides}); assert.ok(out.result, out.error); return out.result; }
function close(actual, expected) { assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`); }
const claim = (v = {}) => result(calculateClaim, claimDefaults, v);
assert.deepEqual(claim(), {payout:1000, repairWithClaim:2500, extra:750, claimScenario:3250, net:250, threshold:1000/3});
assert.equal(claim({annualExtra:'400'}).net,-200);
assert.equal(claim({annualExtra:'0'}).net,1000);
assert.equal(claim({deductible:'5000'}).payout,0);
assert.equal(claim({eligible:'0',annualExtra:'0'}).net,0);
assert.equal(claim({eligible:'2750'}).net,0);
assert.equal(claim({repair:'1.30',eligible:'0.30',deductible:'0.10',annualExtra:'0.10',years:'2'}).net,0);
for (const bad of [{repair:'0'},{eligible:'3501'},{annualExtra:'-1'},{years:'0'},{years:'1.5'},{deductible:''},{repair:'Infinity'},{repair:'0.001'},{deductible:'0.123'}]) assert.ok(calculateClaim({...claimDefaults,...bad}).error, JSON.stringify(bad));

const speed = (v = {}) => result(compareSpeed,speedDefaults,v);
const s = speed();
close(s.slowMinutes,150); close(s.fastMinutes,30+720/7); close(s.minutesSaved,120/7); close(s.slowFuel,14); close(s.fastFuel,16.8); close(s.extraFuel,2.8); close(s.costPerHourSaved,9.8);
close(speed({otherMinutes:'0'}).minutesSaved,120/7);
assert.equal(speed({faster:'60'}).costPerHourSaved,null);
assert.equal(speed({faster:'60'}).minutesSaved,0);
assert.ok(speed({mpgFast:'40'}).extraFuel<0);
assert.equal(speed({price:'0'}).extraFuel,0);
for(const bad of [{limit:'65'},{faster:'75'},{slower:'71'},{distance:'0'},{distance:'0.001'},{mpgFast:'0'},{mpgSlow:'1e-300'},{price:'-1'},{otherMinutes:''}]) assert.ok(compareSpeed({...speedDefaults,...bad}).error, JSON.stringify(bad));

const aux = (v = {}) => result(calculateAux,auxDefaults,v);
assert.deepEqual(aux(),{lowEnergy:100,highEnergy:100,energy:200,cost:40,lowHourly:1,highHourly:2,equivalentEnergy:80,equivalentCost:16,difference:24});
assert.equal(aux({lowHours:'0',highHours:'0'}).cost,0);
assert.equal(aux({highKw:'5',highHours:'0'}).cost,20);
assert.equal(aux({cop:'1'}).difference,0);
assert.equal(aux({cop:'0.5'}).difference,-40);
assert.equal(aux({price:'0'}).cost,0);
assert.equal(aux({days:'1',lowHours:'14',highHours:'10'}).energy,170);
for(const bad of [{days:'1'},{lowHours:'-1'},{highKw:'4'},{highKw:'0'},{lowKw:'0'},{cop:'0'},{cop:'1e-300'},{price:'-1'},{days:'1.2'},{lowHours:''}]) assert.ok(calculateAux({...auxDefaults,...bad}).error, JSON.stringify(bad));

const size = (v = {}) => result(checkSize,sizeDefaults,v);
assert.equal(FAT32_MAX_BYTES,2**32-1);
assert.deepEqual(size(),{largest:5000000000,total:6000000000,free:16000000000,overLimit:true,overBy:705032705,spaceShort:0});
assert.equal(size({largest:'4294967295'}).overLimit,false);
assert.equal(size({largest:'4294967296'}).overBy,1);
assert.equal(size({largest:'4000000000',free:'1000000000'}).spaceShort,5000000000);
assert.equal(size({free:''}).spaceShort,null);
assert.deepEqual(summarizeSizes([0,4294967295,4294967296]),{largest:4294967296,total:8589934591,count:3,oversized:1});
assert.deepEqual(summarizeSizes([3,4]),{largest:4,total:7,count:2,oversized:0});
for(const bad of [[],[-1],[NaN],[Number.MAX_SAFE_INTEGER,1],Array(5001).fill(0)]) assert.equal(summarizeSizes(bad),null);
for(const bad of [{largest:'5000000001',total:'5000000000'},{largest:'-1'},{total:'1.2'},{free:'1e9'},{largest:'9007199254740992'},{largest:''}]) assert.ok(checkSize({...sizeDefaults,...bad}).error, JSON.stringify(bad));

let lockerCount=0;
for(const [access] of accessOptions) for(const [building] of buildingOptions) for(const [elapsed] of timeOptions) {
  const r=lockerDecision({access,building,elapsed});
  assert.equal(r.steps.length,4); assert.equal(new Set(r.steps).size,4); assert.match(r.summary,/Please help me confirm the locker location/);
  if(elapsed==='late') assert.match(r.steps[2],/presente una solicitud de servicio/);
  else assert.match(r.steps[2],/más de un día hábil postal/);
  if(access==='key') assert.match(r.summary,/key does not work/);
  if(access==='code') assert.match(r.summary,/access code does not work/);
  if(access==='none') assert.match(r.summary,/did not receive/);
  if(building==='yes') assert.match(r.steps[1],/administración/);
  lockerCount++;
}
assert.equal(lockerCount,36);
assert.equal(lockerDecision(lockerDefaults).heading,'Confirme el tiempo desde la entrega registrada');
console.log(`PASS: claim payout, cents, sensitivity and boundary scenarios; speed/time, fuel and legal-cap arithmetic; exclusive auxiliary stage runtime and COP comparison; FAT32 exact byte boundary and selection summary; ${lockerCount} Spanish parcel-locker combinations.`);
