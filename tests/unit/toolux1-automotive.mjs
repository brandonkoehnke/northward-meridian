import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateIdle,idleDefaults,idlePriceSensitivity} from '../../app/guides/idle-or-turn-car-off-fuel-efficiency/idleModel.ts';
import {calculateGap,gapDefaults} from '../../app/guides/is-gap-insurance-worth-it/gapModel.ts';
import {assessBraking,brakingDefaults} from '../../app/guides/engine-braking-automatic-transmission/brakingModel.ts';
import {annualSpeedComparison,speedPriceSensitivity,refinanceHorizon} from '../../lib/tool-ux-automotive.ts';
import {speedDefaults} from '../../app/guides/highway-speed-fuel-cost-time-savings/speedModel.ts';
import {defaults,calculate} from '../../app/guides/auto-loan-refinance-longer-term-cost/model.ts';
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
test('idle: original fuel arithmetic, optional restart inverse and price sensitivity',()=>{
 const r=calculateIdle(idleDefaults);close(r.annualGallons,12.5);close(r.annualCost,43.75);assert.equal(r.breakEvenSeconds,null);
 const p=calculateIdle({...idleDefaults,minutes:'12',restart:'0.001'});close(p.annualGallons,30);close(p.breakEvenSeconds,12);close(p.netFuel,29.5);close(idlePriceSensitivity(idleDefaults).find(x=>x.price===5).cost,62.5);
 for(const rate of [0,.2,.3,1])for(const minutes of [0,2,12,60])for(const days of [0,100,250]){const v=calculateIdle({...idleDefaults,rate:String(rate),minutes:String(minutes),days:String(days)});close(v.annualCost,rate*(minutes*2*days/60)*3.5);}
});
test('idle: rejects malformed inputs and impossible schedules; zero idle rate not invertible',()=>{
 for(const patch of [{rate:''},{rate:'2x'},{minutes:'-1'},{days:'367'},{stops:'300',minutes:'10'},{restart:'-1'}])assert.equal(calculateIdle({...idleDefaults,...patch}),null);
 assert.equal(calculateIdle({...idleDefaults,rate:'0',restart:'0.001'}).breakEvenSeconds,null);assert.equal(calculateIdle({...idleDefaults,rate:'1e-320',restart:'1'}).breakEvenSeconds,null);
});
test('speed: annual scaling, equal speed and limit validation without assuming an MPG curve',()=>{
 const r=annualSpeedComparison(speedDefaults,100);close(r.slow,1400);close(r.fast,1680);close(r.extra,280);close(r.hours,200/7);
 close(speedPriceSensitivity(speedDefaults,100).find(x=>x.price===5).extra,400);
 assert.equal(annualSpeedComparison({...speedDefaults,limit:'65'},100),null);assert.equal(annualSpeedComparison(speedDefaults,1.5),null);
 const same=annualSpeedComparison({...speedDefaults,faster:'60',mpgFast:'30'},100);close(same.extra,0);close(same.hours,0);
});
test('GAP: monthly projection agrees with independent closed form and counts future periods, not month zero',()=>{
 for(const apr of [0,6.5,12])for(const depreciation of [0,12,25,100])for(const payment of [0,650,1500]){const g=calculateGap({...gapDefaults,apr:String(apr),annualDepreciation:String(depreciation),monthlyPayment:String(payment),monthsToModel:'24'});const i=apr/1200;for(const row of g.rows){const m=row.month;const expected=m===0?30000:i===0?Math.max(0,30000-payment*m):Math.max(0,30000*(1+i)**m-payment*((1+i)**m-1)/i);close(row.loanBalance,expected,1e-5);close(row.vehicleValue,m===0?26000:26000*(1-depreciation/100)**(m/12),1e-5);close(row.gap,Math.max(row.loanBalance-row.vehicleValue,0));}}
 const g=calculateGap({...gapDefaults,loanBalance:'1000',vehicleValue:'0',apr:'0',monthlyPayment:'1000',monthsToModel:'2'});assert.equal(g.currentGap,1000);assert.equal(g.underwaterMonths,0);assert.equal(g.lastUnderwater,0);
});
test('GAP: hypothetical settlement and deductible scenarios, invalid horizons, no coverage claims',()=>{
 const g=calculateGap(gapDefaults);close(g.currentGap,4000);close(g.shortfallWithoutGap,4500);close(g.residualWithFullEligibleGap,500);close(calculateGap({...gapDefaults,coversDeductible:'yes'}).residualWithFullEligibleGap,0);
 close(calculateGap({...gapDefaults,loanBalance:'100',vehicleValue:'200',deductible:'500'}).shortfallWithoutGap,100);
 for(const patch of [{annualDepreciation:'101'},{monthsToModel:'1.5'},{loanBalance:'abc'},{apr:'-2'},{coversDeductible:'unknown'}])assert.equal(calculateGap({...gapDefaults,...patch}),null);
});
test('braking: decision priority and diagnostic flags across all condition combinations',()=>{
 for(const situation of ['normal-driving','steep-descent','towing','slippery'])for(const longDescent of [false,true])for(const towing of [false,true])for(const slipperyRoad of [false,true])for(const warningLight of [false,true]){
 const r=assessBraking({...brakingDefaults,situation,longDescent,towing,slipperyRoad,warningLight});assert.equal(r.recommendation,slipperyRoad||situation==='slippery'?'traction-caution':towing||situation==='towing'?'towing-guidance':longDescent||situation==='steep-descent'?'appropriate':'normal-operation');assert.equal(r.diagnosticCaution,warningLight);}
 assert.equal(assessBraking({...brakingDefaults,unusualBehavior:true}).diagnosticCaution,true);
 assert.equal(assessBraking({...brakingDefaults,highRpmConcern:true}).diagnosticCaution,true);
});
test('refinance: discrete nonnegative windows can end; independent amortization checks at every month',()=>{
 const h=refinanceHorizon(defaults);assert.deepEqual(h.windows,[{start:6,end:36}]);
 const exit=(principal,apr,n,month)=>{const i=apr/1200,p=i?principal*i/(1-(1+i)**(-n)):principal/n;let bal=principal,paid=0;for(let m=0;m<Math.min(month,n);m++){bal=bal*(1+i)-p;paid+=p;}return paid+Math.max(0,bal);};
 for(const row of h.rows)close(row.saving,exit(18000,12,36,row.month)-exit(18000,8,60,row.month)-300,1e-6);
 assert.equal(refinanceHorizon({...defaults,newMonths:'0'}),null);assert.deepEqual(refinanceHorizon({...defaults,newRate:'12',newMonths:'36',cashFee:'0'}).windows,[{start:0,end:36}]);close(calculate(defaults).result.exitSaving,245.03,.01);
});
