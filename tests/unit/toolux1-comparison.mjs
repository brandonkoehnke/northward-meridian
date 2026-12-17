import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculateRaise,compareRaise,raiseDefaults,raisePresets,raiseSensitivity} from '../../app/guides/how-much-raise-changing-jobs-worth-it/raiseModel.ts';
import {calculateFinancing,financingDefaults,financingPresets,financingSensitivity,simulateFinancing,breakEvenReturn} from '../../app/guides/zero-percent-financing-vs-cash/financingModel.ts';
const close=(actual,expected,tolerance=1e-7)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} != ${expected}`);
const finance=(patch={},offer='true-zero-apr')=>calculateFinancing({...financingDefaults,...patch},offer);
const raise=(patch={})=>calculateRaise({...raiseDefaults,...patch});
test('raise preserves original signed compensation, cost and horizon arithmetic',()=>{
 const r=raise();assert.equal(r.compensation,-3800);assert.equal(r.costs,5200);assert.equal(r.disadvantage,9000);close(r.salary,100333.33333333333);assert.equal(r.hours,180);assert.equal(r.burden,31000);assert.equal(r.horizonOffer,14000);
 const two=raise({expectedYears:'2'});assert.equal(two.salary,101000);assert.equal(two.requiredRaise,11000);assert.equal(two.horizonOffer,8000);
 for(const cost of [-10000,0,10000])for(const benefits of [-4000,0,4000])for(const years of [0.5,1,3,10]){const r=raise({bonusDifference:String(benefits),retirementDifference:'0',healthCostDifference:String(cost),commuteCostDifference:'0',otherRecurringCostDifference:'0',expectedYears:String(years)});close(r.salary,90000+cost-benefits+4000/years);}
});
test('raise comparison uses equivalent horizons, signed deltas and a separate time measure',()=>{
 const a=raise(),b=calculateRaise(raisePresets[1].draft);assert.equal(b.horizonOffer,16400);assert.equal(b.annualOffer,5800);assert.deepEqual(compareRaise(a,b),{horizonDelta:2400,annualDelta:-200,hoursDelta:-180});
 assert.equal(compareRaise(a,raise({expectedYears:'4'})),null);assert.equal(compareRaise(a,raise({currentSalary:'91000'})),null);assert.equal(compareRaise(a,raise({offerSalary:''})),null);
 assert.equal(raise({offerSalary:''}).salary,a.salary);assert.equal(raise({offerSalary:'-1'}).horizonOffer,null);
});
test('raise validation and horizon sensitivity',()=>{
 for(const patch of [{currentSalary:'0'},{currentSalary:''},{bonusDifference:'junk'},{oneTimeSwitchingCosts:'-1'},{expectedYears:'0'},{expectedYears:'1e-100'},{commuteDaysPerWeek:'8'},{workWeeksPerYear:'53'}])assert.equal(raise(patch),null);
 assert.deepEqual(raiseSensitivity(raiseDefaults).map(x=>[x.years,Math.round(x.salary)]),[[1,103000],[2,101000],[3,100333],[5,99800],[10,99400]]);
 assert.equal(raise({bonusDifference:'200000'}).salary<0,true);
});
test('financing uses original declining-balance arithmetic and does not double count cash shortfall',()=>{
 const zero=finance({cashPrice:'1200',financedPrice:'1200',annualReturn:'0'});assert.equal(zero.monthlyPayment,100);assert.equal(zero.netAdvantage,0);assert.equal(zero.breakEven,0);
 const discount=finance({...financingPresets[1].draft,annualReturn:'0'});close(discount.cashShortfall,200);assert.equal(discount.financingEconomicCost,5100);assert.equal(discount.netAdvantage,-300);
 const one=finance({cashPrice:'1000',financedPrice:'1000',promoMonths:'1',annualReturn:'12',taxRate:'25'});const expected=1000*(Math.pow(1.09,1/12)-1);close(one.retainedCashEarnings,expected);close(one.netAdvantage,expected);
 // Independent closed-form annuity balance when all scheduled payments can be covered.
 for(const price of [1000,5000,10000])for(const down of [0,100,500])for(const months of [1,6,12,36])for(const annual of [0,0.02,0.04]){
  const i={cashPrice:price,financedPrice:price,financingFees:0,downPayment:down,promoMonths:months,annualReturn:annual};const r=simulateFinancing(i);const rate=(1+annual)**(1/12)-1;const principal=price-down;const end=rate===0?0:principal*(1+rate)**months-(principal/months)*(((1+rate)**months-1)/rate);close(r.netAdvantage,end,1e-6);close(r.cashShortfall,0,1e-6);
 }
});
test('funding-aware inverse has consistent 100% search cap and valid zero-return states',()=>{
 const i={cashPrice:100,financedPrice:110,financingFees:0,downPayment:0,promoMonths:1,annualReturn:0};assert.equal(breakEvenReturn(i),null);
 const j={...i,financedPrice:105};close(breakEvenReturn(j),1.05**12-1,1e-6);
 const k={...i,financedPrice:110,downPayment:110};assert.equal(breakEvenReturn(k),null);
 const r=finance({cashPrice:'4800',financedPrice:'5000',financingFees:'100'});assert.ok(r.breakEven>0&&r.breakEven<1);const at=simulateFinancing({...r.input,annualReturn:r.breakEven});close(at.netAdvantage,0,1e-5);assert.ok(at.cashShortfall<1e-5);
 assert.equal(finance({cashPrice:'100',financedPrice:'200',downPayment:'150'}).initialBudgetShortfall,50);
});
test('financing validates bounded duration, tax, rates, conditional APR, and sensitivity',()=>{
 for(const patch of [{cashPrice:''},{annualReturn:'-1'},{annualReturn:'101'},{taxRate:'101'},{promoMonths:'0'},{promoMonths:'1.5'},{promoMonths:'121'},{promoMonths:'1e308'},{downPayment:'5001'},{financingFees:'bad'}])assert.equal(finance(patch),null);
 assert.equal(finance({postPromoApr:''}),null);assert.ok(finance({postPromoApr:''},'deferred-interest'));
 const rows=financingSensitivity(financingDefaults,'true-zero-apr');assert.deepEqual(rows.map(r=>r.rate),[0,2,4,6,8]);close(rows[0].net,0);close(rows[2].net,108.98245569407845);assert.ok(rows.every((r,i)=>i===0||r.net>=rows[i-1].net));
});
