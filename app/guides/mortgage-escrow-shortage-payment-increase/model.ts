export type Inputs = {pi:string; old:string; annual:string; shortage:string; months:string; other:string; actual:string};
export const defaults:Inputs={"pi": "1200", "old": "400", "annual": "5400", "shortage": "1200", "months": "12", "other": "0", "actual": "1750"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [pi,old,annual,shortage,months,other,actual]=[input.pi,input.old,input.annual,input.shortage,input.months,input.other,input.actual].map(n);
  if(![pi,old,annual,shortage,other,actual].every(x=>valid(x,0,1e7))||!valid(months,1,120)||!Number.isInteger(months))return fail('Enter nonnegative statement amounts and a whole repayment term of at least one month.');
  const ongoing=annual/12+other,temp=shortage/months,total=pi+ongoing+temp;
  return {result:{oldTotal:pi+old,ongoing,change:ongoing-old,temp,total,after:pi+ongoing,diff:actual-total}};
}
