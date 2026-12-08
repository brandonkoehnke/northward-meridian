export type Inputs =  { full: string; initial: string; laterCount: string; later: string; fee: string; extra: string; months: string };
export const defaults: Inputs = {"full": "900", "initial": "200", "laterCount": "5", "later": "150", "fee": "4", "extra": "0", "months": "6"};
const number = (s:string) => /^\d+(?:\.\d{1,8})?$/.test(s.trim()) ? Number(s) : NaN;
const integer = (s:string) => /^\d+$/.test(s.trim()) ? Number(s) : NaN;
const valid = (n:number,min=0,max=1e9) => Number.isFinite(n) && n >= min && n <= max;
const whole = (n:number,min=0,max=1e9) => Number.isSafeInteger(n) && n >= min && n <= max;
export function calculate(input: Inputs) {
  const full=number(input.full),initial=number(input.initial),n=integer(input.laterCount),later=number(input.later),fee=number(input.fee),extra=number(input.extra),months=integer(input.months);
  if(![full,initial,later,fee,extra].every(x=>valid(x,0,1e7))||!whole(n,0,120)||!whole(months,1,120))return {error:"Enter nonnegative quote amounts, a whole number of later installments and a positive policy term."};
  const total=initial+n*(later+fee)+extra;
  return {result:{full,total,extraCost:total-full,initialDifference:full-initial-extra,fullAverage:full/months,installmentAverage:total/months,breakEven:n>0?(full-initial-extra-n*fee)/n:null}};
}
