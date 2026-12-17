import test from 'node:test';
import assert from 'node:assert/strict';
import {waterModel,waterDefaults,waterSensitivity,dryerModel,dryerDefaults,dryerSensitivity,dishModel,dishDefaults,ownership,touSensitivity,auxSensitivity} from '../../lib/tool-ux-energy.ts';
import {defaults,calculate} from '../../app/guides/time-of-use-electricity-rate-plan-comparison/model.ts';
import {auxDefaults,calculateAux} from '../../app/guides/heat-pump-auxiliary-heat-cost/auxModel.ts';
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
test('water heater: original valid costs, horizon and rate-only sensitivity',()=>{
 const r=waterModel(waterDefaults);close(r.savings,450);close(r.premium,1700);close(r.payback,1700/450);close(r.ten,2800);close(r.five,550);close(r.tenYearRateCeiling,.48);close(waterSensitivity(waterDefaults).find(x=>x.rate===.4).benefit,800);
 for(const rate of [0,.1,.2,.4])for(const kwh of [0,500,1000,2000])for(const rebate of [0,500,3500]){const r=waterModel({...waterDefaults,electricityRate:String(rate),hpwhAnnualEnergyUse:String(kwh),incentive:String(rebate)});for(const row of r.rows){close(row.alternative,1800+650*row.year);close(row.upgrade,3500-rebate+rate*kwh*row.year);close(row.benefit,row.alternative-row.upgrade);}}
 for(const patch of [{currentAnnualCost:''},{hpwhAnnualEnergyUse:'-1'},{electricityRate:'2x'},{incentive:'3501'},{hpwhInstalledCost:'Infinity'}])assert.equal(waterModel({...waterDefaults,...patch}),null);
});
test('ownership: no false payback for upfront advantage, cost growth or nonfinite inverse',()=>{
 assert.equal(ownership(100,200,200,300).payback,null);assert.equal(ownership(100,200,200,300).ten,-900);assert.equal(ownership(100,100,500,200).payback,null);assert.equal(ownership(1e-320,0,100,0).payback,null);
});
test('dryer: electric and gas branches, avoided vent cost exactly once, usage sensitivity',()=>{
 const r=dryerModel(dryerDefaults,'electric');close(r.savings,78);close(r.premium,600);close(r.ten,180);close(r.payback,600/78);close(r.tenYearLoadsNeeded,600/156);close(dryerSensitivity(dryerDefaults,'electric').find(x=>x.loads===10).benefit,960);
 const gas=dryerModel(dryerDefaults,'gas');assert.equal(gas.savings,0);assert.equal(gas.payback,null);assert.equal(gas.tenYearLoadsNeeded,null);close(gas.ten,-600);
 for(const type of ['electric','gas'])for(const loads of [0,1,5,10])for(const rate of [0,.2,.4])for(const vent of [0,100,900]){const r=dryerModel({...dryerDefaults,loadsPerWeek:String(loads),electricityRate:String(rate),avoidedVentCost:String(vent)},type);const base=type==='gas'?loads*52*.2*1.5:loads*52*3*rate;close(r.currentAnnual,base);close(r.newAnnual,loads*52*1.5*rate);close(r.premium,600-vent);close(r.ten,10*(base-loads*52*1.5*rate)-600+vent);}
 assert.equal(dryerModel({...dryerDefaults,rebate:'1501'},'electric'),null);assert.equal(dryerModel({...dryerDefaults,gasPrice:''},'gas'),null);assert.ok(dryerModel({...dryerDefaults,gasPrice:''},'electric'));
});
test('dishwasher: annual component accounting and valid break-even inversion',()=>{
 const r=dishModel(dishDefaults);close(r.dwAnnual,133.224);close(r.handAnnual,153.14624);close(r.annualDifference,19.92224);close(r.annualWaterDifference,2912);close(r.breakEvenMinutes,6.746499149326003);close(r.dw.reduce((a,b)=>a+b,0),r.dwAnnual);close(r.hand.reduce((a,b)=>a+b,0),r.handAnnual);
 const exact=dishModel({...dishDefaults,handWashMinutes:String(r.breakEvenMinutes)});close(exact.dwPer,exact.handPer);
 for(const loads of [0,.001,1,5,10])for(const minutes of [0,3,8,15])for(const hot of [0,60,100]){const x=dishModel({...dishDefaults,loadsPerWeek:String(loads),handWashMinutes:String(minutes),handWashHotShare:String(hot)});const hand=minutes*1.8*(.012+hot/100*.183*.2)+.1;close(x.handPer,hand);close(x.handAnnual,hand*loads*52);close(x.annualDifference,(hand-.5124)*loads*52);}
});
test('dishwasher: empty, malformed, impossible share and inverse degeneracies',()=>{
 for(const patch of [{loadsPerWeek:''},{handWashMinutes:'abc'},{handWashHotShare:'101'},{faucetFlow:'-1'}])assert.equal(dishModel({...dishDefaults,...patch}),null);
 assert.equal(dishModel({...dishDefaults,waterCostPerThousand:'0',electricityPrice:'0'}).breakEvenMinutes,null);assert.equal(dishModel({...dishDefaults,handDetergent:'100'}).breakEvenGallons,null);assert.equal(dishModel({...dishDefaults,faucetFlow:'0'}).breakEvenMinutes,null);assert.equal(dishModel({...dishDefaults,faucetFlow:'1e-320'}).breakEvenMinutes,null);
});
test('TOU: existing model unchanged, shift sensitivity and unreachable/fractional cases',()=>{
 const r=calculate(defaults).result;close(r.flatCost,210);close(r.after,185);close(r.afterSaving,25);assert.deepEqual(touSensitivity(defaults).map(x=>x.shift),[0,75,100,150,300]);for(const row of touSensitivity(defaults)){close(row.cost,210-row.shift*.25);close(row.saving,row.shift*.25);}
 close(calculate({...defaults,touFee:'40'}).result.needed,100);assert.equal(calculate({...defaults,touFee:'100'}).result.needed,null);assert.deepEqual(touSensitivity({...defaults,shift:'301'}),[]);const tiny=touSensitivity({...defaults,peak:'0.00000001',shift:'0'});assert.equal(tiny.at(-1).shift,1e-8);
});
test('aux heat: original exclusive-runtime engine and price-only sensitivity',()=>{
 const r=calculateAux(auxDefaults).result;close(r.energy,200);close(r.cost,40);close(r.equivalentEnergy,80);close(r.difference,24);for(const row of auxSensitivity(auxDefaults))close(row.cost,row.price*200);assert.deepEqual(auxSensitivity({...auxDefaults,days:'1'}),[]);close(calculateAux({...auxDefaults,lowHours:'40',highKw:'5',highHours:'0'}).result.energy,200);close(calculateAux({...auxDefaults,cop:'0.5'}).result.difference,-40);
});
