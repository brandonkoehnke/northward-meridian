import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decimalError,mortgageHoldingSensitivity} from '../../lib/tool-ux-financial.ts';
import {calculate as mortgage,defaults as mortgageDefaults} from '../../app/guides/mortgage-discount-points-break-even/model.ts';
import {calculate as card,defaults as cardDefaults} from '../../app/guides/credit-card-interest-after-paying-off-balance/model.ts';
import {compareVesting,vestingDefaults} from '../../app/guides/401k-employer-match-vesting-leaving-job/vestingModel.ts';
import {calculateFreelance,freelanceDefaults,freelancePresets,solveFreelanceUtilization} from '../../app/guides/what-freelance-hourly-rate-equals-my-salary/freelanceModel.ts';
const cents=v=>Math.round(v*100)/100;
test('decimal drafts preserve engine grammar and bounds',()=>{
 for(const s of ['', '1e2','1,000','1.','1.234','-1','101'])assert.ok(decimalError(s,0,100,false,2,false),s);
 assert.equal(decimalError('100.00',0,100,false,2,false),undefined);
 assert.equal(decimalError('-100',-100,100),undefined);
 assert.equal(decimalError('1.5',0,10,true),'Enter a whole number.');
});
test('mortgage sensitivity has independent amortization outcomes and same-date bounds',()=>{
 const rows=mortgageHoldingSensitivity(mortgageDefaults);assert.deepEqual(rows.map(r=>r.month),[0,12,36,60,120,360]);
 for(const [month,net] of [[0,-4000],[12,-2999.57],[60,998.89],[120,5912.23],[360,18868.30]])assert.equal(cents(rows.find(r=>r.month===month).net),net);
 assert.equal(cents(mortgage({...mortgageDefaults,months:'12'}).result.net),-2999.57);
 assert.equal(cents(mortgage({...mortgageDefaults,months:'120'}).result.net),5912.23);
 assert.deepEqual(mortgageHoldingSensitivity({...mortgageDefaults,years:'1',months:'12'}).map(r=>r.month),[0,12]);
 assert.deepEqual(mortgageHoldingSensitivity({...mortgageDefaults,months:'361'}),[]);
 const zero={...mortgageDefaults,rateA:'0',rateB:'0'};
 assert.ok(mortgageHoldingSensitivity(zero).every(r=>r.net===-4000));assert.equal(mortgage(zero).result.rough,null);
});
test('trailing interest example and public presets agree with independent arithmetic',()=>{
 const r=card(cardDefaults).result;assert.equal(cents(r.estimate),19.73);assert.equal(cents(r.low),17.10);assert.equal(cents(r.high),22.36);
 assert.equal(cents(card({...cardDefaults,days:'5'}).result.estimate),6.58);assert.equal(cents(card({...cardDefaults,days:'25'}).result.estimate),32.88);
 assert.equal(card({...cardDefaults,days:'0'}).result.low,0);assert.ok(card({...cardDefaults,apr:''}).error);
});
test('vesting fixed balances, two public presets and precision boundaries',()=>{
 const r=compareVesting(vestingDefaults).result;assert.equal(r.gain,390000);assert.equal(r.now,3130000);assert.equal(r.later,3520000);
 assert.equal(compareVesting({...vestingDefaults,bBalance:'0',bNow:'0',bLater:'0'}).result.gain,240000);
 assert.equal(compareVesting({...vestingDefaults,aNow:'100',aLater:'100',bNow:'100',bLater:'100'}).result.gain,0);
 assert.ok(compareVesting({...vestingDefaults,aNow:'61'}).error);assert.ok(compareVesting({...vestingDefaults,own:'1.001'}).error);
});
test('freelance preserves valid arithmetic, distinguishes missing and zero',()=>{
 const r=calculateFreelance(freelanceDefaults);assert.equal(r.revenue,112000);assert.equal(r.workingHours,1920);assert.equal(r.billableHours,1248);assert.equal(cents(r.rate),89.74);
 assert.equal(cents(calculateFreelance(freelancePresets[0].draft).rate),116.67);assert.equal(cents(calculateFreelance(freelancePresets[1].draft).rate),72.92);
 assert.equal(calculateFreelance({...freelanceDefaults,utilization:'0'}).rate,null);
 for(const patch of [{salary:''},{salary:'-1'},{hours:'169'},{weeks:'53'},{utilization:'101'},{salary:'1e309'},{salary:'1e308',benefits:'1e308'}])assert.equal(calculateFreelance({...freelanceDefaults,...patch}),null);
 for(const h of [0,10,40,168])for(const w of [0,12,48,52])for(const p of [0,50,65,100]){
   const r=calculateFreelance({...freelanceDefaults,hours:String(h),weeks:String(w),utilization:String(p)});assert.equal(r.billableHours,h*w*p/100);assert.equal(r.rate,r.billableHours?112000/r.billableHours:null);
 }
});
test('reverse quoted-rate calculation exposes infeasible and undefined states',()=>{
 const r=solveFreelanceUtilization(112000,1920,'100');assert.equal(r.hours,1120);assert.equal(cents(r.share),58.33);assert.equal(r.feasible,true);
 assert.equal(solveFreelanceUtilization(112000,1920,'50').feasible,false);
 assert.equal(solveFreelanceUtilization(100,1,'100').feasible,true);
 assert.equal(solveFreelanceUtilization(0,1920,'100').share,0);
 for(const quote of ['0','','-1','abc','1e-320'])assert.equal(solveFreelanceUtilization(112000,1920,quote),null);
 assert.equal(solveFreelanceUtilization(112000,0,'100'),null);
});
