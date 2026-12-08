export type Inputs = {balance:string; apr:string; basis:string; days:string; extra:string};
export const defaults:Inputs={"balance": "2000", "apr": "24", "basis": "365", "days": "15", "extra": "2"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [balance,apr,basis,days,extra]=[input.balance,input.apr,input.basis,input.days,input.extra].map(n);
  if(!valid(balance,0,1e7)||!valid(apr,0,100)||![360,365].includes(basis)||!valid(days,0,366)||!Number.isInteger(days)||!valid(extra,0,30)||!Number.isInteger(extra))return fail('Enter nonnegative balance, APR, whole day counts and the issuer rate basis.');
  const dailyRate=apr/100/basis,daily=balance*dailyRate;
  return {result:{dailyRate:dailyRate*100,daily,estimate:daily*days,low:daily*Math.max(0,days-extra),high:daily*(days+extra)}};
}
