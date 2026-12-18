/** General regular cash flows. Balances are nonnegative; positive PMT deposits,
 * negative PMT withdraws. Rate input is effective annual, never loan APR. */
import { bounded, modelAmount, moneyTolerance, MAX_INPUT_MONEY, MAX_MODEL_MONEY, type FlowTiming } from './common.ts';
import { periodicFromEffective } from './rates.ts';
import { contributionFactor } from './cash-flow.ts';
export type Cadence=1|12;
export type TVMMode='fv'|'pv'|'pmt'|'rate'|'term';
export type TargetDirection='at-least'|'at-most';
export type TVMInput={mode:TVMMode;pv:number;fv:number;pmt:number;annual:number;periods:number;cadence:Cadence;timing:FlowTiming;direction:TargetDirection};
export type TVMRow={period:number;opening:number;payment:number;growth:number;closing:number};
export type TVMSolution={status:'solved';pv:number;fv:number;pmt:number;annual:number;periods:number;cadence:Cadence;timing:FlowTiming;direction:TargetDirection;mode:TVMMode;periodic:number;factor:number;growthFactor:number;rows:TVMRow[];growth:number;target:number|null;residual:number|null};
export type TVMFailure={status:'invalid'|'no-solution'|'ambiguous';reason:string};
const fail=(status:TVMFailure['status'],reason:string):TVMFailure=>({status,reason});
function factors(rate:number,periods:number,timing:FlowTiming){return {growthFactor:Math.exp(periods*Math.log1p(rate)),factor:contributionFactor(rate,periods,timing)};}
function raw(pv:number,pmt:number,rate:number,periods:number,timing:FlowTiming){const f=factors(rate,periods,timing);return pv*f.growthFactor+pmt*f.factor;}
function nonnegative(value:number,...scale:number[]){if(value<0&&Math.abs(value)<=moneyTolerance(...scale))return 0;return modelAmount(value);}
function step(opening:number,pmt:number,rate:number,timing:FlowTiming,period:number):TVMRow{
 const base=timing==='beginning'?nonnegative(opening+pmt,opening,pmt):opening;
 const growth=base*rate;
 const closing=nonnegative(timing==='beginning'?base+growth:opening+growth+pmt,opening,pmt,growth);
 return {period,opening,payment:pmt,growth,closing};
}
export function solveTVM(input:TVMInput):TVMSolution|TVMFailure{
 try{
  const {mode,cadence,timing,direction}=input;
  if(!['fv','pv','pmt','rate','term'].includes(mode)||![1,12].includes(cadence)||!['end','beginning'].includes(timing)||!['at-least','at-most'].includes(direction))return fail('invalid','Unknown calculation mode, cadence, timing or target direction.');
  const {fv}=input;
  let {pv,pmt,annual,periods}=input;
  const maxPeriods=50*cadence;
  if(mode!=='pv')bounded(pv,'Present balance',0,MAX_INPUT_MONEY);
  if(mode!=='fv')bounded(fv,'Target future balance',0,MAX_INPUT_MONEY);
  if(mode!=='pmt')bounded(pmt,'Periodic payment',-MAX_INPUT_MONEY,MAX_INPUT_MONEY);
  if(mode!=='rate')bounded(annual,'Effective annual rate',-0.99,1);
  bounded(periods,mode==='term'?'Search limit':'Periods',0,maxPeriods,true);
  const target=mode==='fv'?null:fv;
  if(mode==='rate'){
   if(pmt<0)return fail('ambiguous','Rate solving is limited to nonnegative deposits; mixed-sign cash flows may not have a unique supported root.');
   const exposed=periods>0&&(pv>0||(pmt>0&&(timing==='beginning'||periods>1)));
   if(!exposed)return fail(raw(pv,pmt,0,periods,timing)===fv?'ambiguous':'no-solution','No growth-exposed cash flow identifies a rate in this scenario.');
   let lo=-0.99,hi=1;
   const value=(a:number)=>raw(pv,pmt,periodicFromEffective(a,cadence),periods,timing);
   const low=value(lo),high=value(hi);
   // Clamp only round-off at the independent endpoint, not a money-sized tolerance.
   const lowTol=8*Number.EPSILON*Math.max(Math.abs(low),Math.abs(fv));
   const highTol=8*Number.EPSILON*Math.max(Math.abs(high),Math.abs(fv));
   if(fv<low-lowTol||fv>high+highTol)return fail('no-solution','No annual return between −99% and 100% reaches this target.');
   if(fv===value(0))annual=0;else if(fv<=low)annual=lo;else if(fv>=high)annual=hi;else{
    for(let k=0;k<100;k++){const mid=(lo+hi)/2;if(mid===lo||mid===hi)break;if(value(mid)<fv)lo=mid;else hi=mid;}
    annual=Math.abs(value(lo)-fv)<=Math.abs(value(hi)-fv)?lo:hi;
   }
  }
  const periodic=periodicFromEffective(annual,cadence);
  if(mode==='term'){
   const met=(balance:number)=>{const tol=8*Number.EPSILON*Math.max(Math.abs(balance),Math.abs(fv));return direction==='at-least'?balance>=fv-tol:balance<=fv+tol;};
   let current=pv,found=met(current)?0:null;
   for(let k=1;found===null&&k<=periods;k++){current=step(current,pmt,periodic,timing,k).closing;if(met(current))found=k;}
   if(found===null)return fail('no-solution',`The target is not crossed within ${periods} whole periods.`);
   periods=found;
  }
  const {factor,growthFactor}=factors(periodic,periods,timing);
  if(mode==='pv'){
   pv=(fv-pmt*factor)/growthFactor;
   if(!Number.isFinite(pv)||pv<0||pv>MAX_INPUT_MONEY)return fail('no-solution','The required present balance is negative or exceeds the supported $100 million input limit.');
  }
  if(mode==='pmt'){
   if(periods===0)return fail(pv===fv?'ambiguous':'no-solution','At period zero a periodic payment cannot be identified.');
   pmt=(fv-pv*growthFactor)/factor;
   if(!Number.isFinite(pmt)||Math.abs(pmt)>MAX_INPUT_MONEY)return fail('no-solution','The required periodic payment exceeds the supported ±$100 million limit.');
  }
  const rows:TVMRow[]=[];let closing=pv,growth=0;
  for(let k=1;k<=periods;k++){const row=step(closing,pmt,periodic,timing,k);rows.push(row);closing=row.closing;growth+=row.growth;}
  // For inverse solutions, check the forward trajectory as well as the algebra.
  // Extremely ill-conditioned cancellation may fail even when an algebraic root exists.
  if(mode!=='fv'&&mode!=='term'&&Math.abs(closing-fv)>Math.max(0.0001,moneyTolerance(closing,fv,pv,Math.abs(pmt)*periods)*32))return fail('no-solution','The inverse solution could not be verified at supported numerical precision.');
  modelAmount(Math.abs(growth));bounded(closing,'Ending balance',0,MAX_MODEL_MONEY);
  return {status:'solved',pv,fv:closing,pmt,annual,periods,cadence,timing,direction,mode,periodic,factor,growthFactor,rows,growth,target,residual:target===null?null:closing-target};
 }catch(error){return fail('invalid',error instanceof Error?error.message:'Calculation unavailable.');}
}
