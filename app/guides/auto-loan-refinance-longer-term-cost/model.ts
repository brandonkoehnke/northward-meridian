export type Inputs =  { principal: string; oldRate: string; oldMonths: string; newRate: string; newMonths: string; cashFee: string; financedFee: string; exit: string };
export const defaults: Inputs = {"principal": "18000", "oldRate": "12", "oldMonths": "36", "newRate": "8", "newMonths": "60", "cashFee": "300", "financedFee": "0", "exit": "12"};
const number = (s:string) => /^\d+(?:\.\d{1,8})?$/.test(s.trim()) ? Number(s) : NaN;
const integer = (s:string) => /^\d+$/.test(s.trim()) ? Number(s) : NaN;
const valid = (n:number,min=0,max=1e9) => Number.isFinite(n) && n >= min && n <= max;
const whole = (n:number,min=0,max=1e9) => Number.isSafeInteger(n) && n >= min && n <= max;
export function calculate(input: Inputs) {
  const p=number(input.principal),a=number(input.oldRate),b=number(input.newRate),n=integer(input.oldMonths),m=integer(input.newMonths),cash=number(input.cashFee),rolled=number(input.financedFee),h=integer(input.exit);
  if(!valid(p,0.01,1e7)||!valid(a,0,100)||!valid(b,0,100)||!whole(n,1,120)||!whole(m,1,120)||!valid(cash,0,1e7)||!valid(rolled,0,1e7)||!whole(h,0,120))return {error:"Enter a positive balance, nonnegative rates and costs, and whole supported month counts."};
  function loan(balance:number,apr:number,months:number){const r=apr/1200;const pay=r===0?balance/months:balance*r/(-Math.expm1(-months*Math.log1p(r)));const elapsed=Math.min(h,months);const left=elapsed===months?0:r===0?balance-pay*elapsed:pay*(-Math.expm1(-(months-elapsed)*Math.log1p(r)))/r;return {pay,total:pay*months,left,exit:pay*elapsed+left};}
  const old=loan(p,a,n),next=loan(p+rolled,b,m);return {result:{oldPayment:old.pay,newPayment:next.pay,paymentChange:old.pay-next.pay,oldTotal:old.total,newTotal:next.total+cash,totalSaving:old.total-next.total-cash,oldBalance:old.left,newBalance:next.left,exitSaving:old.exit-next.exit-cash}};
}
