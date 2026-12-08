export type Inputs = {type:string; original:string; balance:string; extra:string; pmi:string; current:string};
export const defaults:Inputs={"type": "covered", "original": "300000", "balance": "252000", "extra": "10000", "pmi": "120", "current": "yes"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  if(input.type!=='covered')return fail('The conventional borrower-paid PMI rules do not apply universally. Ask your servicer which cancellation rules apply.');
  const [original,balance,extra,pmi]=[input.original,input.balance,input.extra,input.pmi].map(n);
  if(!valid(original,1,1e8)||!valid(balance,0,1e8)||!valid(extra,0,balance)||!valid(pmi,0,1e5)||!['yes','no'].includes(input.current))return fail('Enter original value, current balance and proposed principal payment no larger than balance.');
  const threshold=Math.floor((original*80+1e-7))/100,scheduled=Math.floor((original*78+1e-7))/100,after=balance-extra,remaining=Math.max(0,after-threshold);
  return {result:{threshold,scheduled,needed:Math.max(0,balance-threshold),after,ltv:after/original*100,remaining,status:remaining>0.00001?'Above 80% request threshold':input.current==='yes'?'Threshold reached; verify all other cancellation conditions':'Threshold reached; payment history condition not confirmed',annual:pmi*12}};
}
