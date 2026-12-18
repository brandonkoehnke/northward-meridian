/** Numerically stable remaining-term schedule for known level-payment loans.
 * Reuses the existing payment formula and amortization row contract, but avoids
 * repeatedly subtracting nearly equal interest and payments on long/high-rate terms.
 * Contractual-payment/negative-amortization models retain amortizeFixedRate unchanged.
 */
import { levelPayment, type AmortizationResult, type AmortizationRow } from './amortization.ts';
import { bounded, eventMap, modelAmount, moneyTolerance, MAX_INPUT_MONEY, MAX_PERIODS, type CashEvent } from './common.ts';
export type FixedTermInput={principal:number;rate:number;term:number;periods:number;extra:number;events:readonly CashEvent[]};
export function amortizeLevelTerm(input:FixedTermInput):AmortizationResult {
 const {principal,rate,term,periods,extra}=input;
 const payment=levelPayment(principal,rate,term); // validates principal, rate and term
 bounded(extra,'Recurring extra',0,MAX_INPUT_MONEY);bounded(periods,'Projection horizon',1,MAX_PERIODS,true);
 const events=eventMap(input.events,periods),rows:AmortizationRow[]=[];
 const logRate=Math.log1p(rate),denominator=-Math.expm1(-term*logRate);
 function scheduledBalance(month:number){return month>=term?0:rate===0?principal*(term-month)/term:principal*(-Math.expm1(-(term-month)*logRate))/denominator;}
 let balance=principal,offset=0,interestTotal=0,paid=0,appliedEvents=0;
 for(let period=1;period<=periods&&balance>0;period++){
  const opening=balance,interest=opening*rate,due=modelAmount(opening+interest);
  // The regular schedule is the present value of the remaining contractual payments.
  // Carry the future value of previous extras separately instead of accumulating
  // subtraction error through hundreds of nearly interest-only payments.
  const grownOffset=offset*(1+rate);
  const afterRegular=Math.max(0,scheduledBalance(period)-grownOffset);
  const regular=Math.min(payment,due); // never exceed the scheduled payment or the actual amount due
  const recurringExtra=Math.min(extra,afterRegular),lumpExtra=Math.min(events.get(period)??0,Math.max(0,afterRegular-recurringExtra));
  const extraCash=recurringExtra+lumpExtra;
  offset=grownOffset+extraCash;
  balance=modelAmount(Math.max(0,afterRegular-extraCash));
  const actualPaid=regular+extraCash,netPrincipal=opening-balance;
  // Numerical consistency: the closed-form debt path and cash path must agree
  // to scale-aware floating-point precision, not a cent-level forgiveness rule.
  const tolerance=Math.max(moneyTolerance(principal,opening,due,payment)*8,1e-8);
  if(Math.abs(due-actualPaid-balance)>tolerance)throw new RangeError('The level-payment schedule exceeds supported numerical precision. Reduce the loan amount or rate.');
  rows.push({period,opening,interest,regular,regularPrincipal:Math.max(0,regular-interest),recurringExtra,lumpExtra,extra:extraCash,extraInterest:0,extraPrincipal:extraCash,capitalizedInterest:0,paid:actualPaid,netPrincipal,closing:balance});
  interestTotal+=interest;paid+=actualPaid;appliedEvents+=lumpExtra;
 }
 const complete=balance===0;
 return {status:complete?'paid-off':'not-paid-off',rows,balance,payoffMonth:complete?rows.length:null,interest:interestTotal,paid,principalRepaid:principal-balance,capitalizedInterest:0,unusedEventAmount:Math.max(0,input.events.reduce((sum,e)=>sum+e.amount,0)-appliedEvents),finalPayment:complete?(rows.at(-1)?.paid??0):null};
}
