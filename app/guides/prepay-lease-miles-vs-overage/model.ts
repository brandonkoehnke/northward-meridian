export type Inputs={allowedMiles:string;current:string;months:string;monthly:string;prepaid:string;preRate:string;overRate:string;refund:string;buy:string};
export const defaults:Inputs={"allowedMiles": "36000", "current": "30000", "months": "8", "monthly": "1000", "prepaid": "3000", "preRate": "0.15", "overRate": "0.25", "refund": "0", "buy": "no"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const allowedMiles=n(input.allowedMiles);if(!valid(allowedMiles,0,10000000.0)||!Number.isInteger(allowedMiles))return fail("Enter a valid value between 0 and 10000000.0 (whole number): Total contracted miles");
  const current=n(input.current);if(!valid(current,0,10000000.0)||!Number.isInteger(current))return fail("Enter a valid value between 0 and 10000000.0 (whole number): Miles already driven under lease");
  const months=n(input.months);if(!valid(months,0,120)||!Number.isInteger(months))return fail("Enter a valid value between 0 and 120 (whole number): Months remaining");
  const monthly=n(input.monthly);if(!valid(monthly,0,100000))return fail("Enter a valid value between 0 and 100000: Expected monthly miles");
  const prepaid=n(input.prepaid);if(!valid(prepaid,0,10000000.0)||!Number.isInteger(prepaid))return fail("Enter a valid value between 0 and 10000000.0 (whole number): Proposed prepaid extra miles");
  const preRate=n(input.preRate);if(!valid(preRate,0,100))return fail("Enter a valid value between 0 and 100: Prepaid price per mile ($)");
  const overRate=n(input.overRate);if(!valid(overRate,0,100))return fail("Enter a valid value between 0 and 100: Lease-end overage rate ($/mile)");
  const refund=n(input.refund);if(!valid(refund,0,100))return fail("Enter a valid value between 0 and 100: Confirmed refund per unused prepaid mile ($)");
  const buy=input.buy;if(!["no", "yes", "unknown"].includes(buy))return fail("Choose a valid option: Lease-end mileage charge waived by confirmed buyout terms?");
  if(refund>preRate)return fail('Refund per unused mile cannot exceed prepaid price in this model.');
const projected=current+months*monthly,excess=Math.max(0,projected-allowedMiles),charged=buy==='yes'?0:excess,used=Math.min(prepaid,charged),later=charged*overRate,pre=prepaid*preRate+(charged-used)*overRate-(prepaid-used)*refund,saving=later-pre;
const slope=overRate-refund,base=prepaid*(preRate-refund),candidate=slope>0?Math.floor(base/slope+1e-8)+1:Infinity;
const threshold=buy==='yes'||candidate>prepaid||prepaid===0?'No strict crossover under entered terms':candidate;
return {result:{projected,excess,later,pre,saving,threshold}};
}
