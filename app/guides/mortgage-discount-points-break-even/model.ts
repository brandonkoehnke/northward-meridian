export type Inputs = {principal:string; years:string; rateA:string; rateB:string; costA:string; costB:string; months:string};
export const defaults:Inputs={"principal": "200000", "years": "30", "rateA": "6", "rateB": "5.5", "costA": "0", "costB": "4000", "months": "60"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [principal,years,rateA,rateB,costA,costB,months]=[input.principal,input.years,input.rateA,input.rateB,input.costA,input.costB,input.months].map(n);
  if(!valid(principal,1,1e8)||!valid(years,1,50)||!Number.isInteger(years)||![rateA,rateB].every(x=>valid(x,0,30))||![costA,costB].every(x=>valid(x,-1e7,1e7))||!valid(months,0,years*12)||!Number.isInteger(months))return fail('Enter same-principal fixed-rate quotes, whole term and holding months, and valid cash closing differences.');
  const term=years*12;
  function amort(rate:number,k:number){const r=rate/1200,p=r===0?principal/term:principal*r/(-Math.expm1(-term*Math.log1p(r)));let b=principal,interest=0;for(let i=0;i<k;i++){const charge=b*r;interest+=charge;b=Math.max(0,b+charge-p);}return {p,b:k===term?0:b,interest};}
  const a=amort(rateA,months),b=amort(rateB,months),costDiff=costB-costA,monthly=a.p-b.p;
  return {result:{paymentA:a.p,paymentB:b.p,monthly,costDiff,rough:monthly>0&&costDiff>=0?costDiff/monthly:null,interestA:a.interest,interestB:b.interest,balanceA:a.b,balanceB:b.b,net:costA+a.interest-costB-b.interest}};
}
