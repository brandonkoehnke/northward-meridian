export type Inputs = {mode:string; liters:string; oldIef:string; newIef:string; oldW:string; oldH:string; newW:string; newH:string; days:string; rate:string; cost:string};
export const defaults:Inputs={"mode": "ief", "liters": "10", "oldIef": "1.5", "newIef": "2.5", "oldW": "500", "oldH": "8", "newW": "400", "newH": "6", "days": "120", "rate": "0.25", "cost": "240"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [liters,oldIef,newIef,oldW,oldH,newW,newH,days,rate,cost]=[input.liters,input.oldIef,input.newIef,input.oldW,input.oldH,input.newW,input.newH,input.days,input.rate,input.cost].map(n);
  if(!valid(days,0,366)||!valid(rate,0,100)||!valid(cost,0,1e6)||!['ief','measured'].includes(input.mode))return fail('Enter valid days, rate, cost and comparison method.');
  if(input.mode==='ief'&&(!valid(liters,0,1000)||!valid(oldIef,0.01,100)||!valid(newIef,0.01,100)))return fail('Enter nonnegative moisture load and positive IEF ratings.');
  if(input.mode==='measured'&&(![oldW,newW].every(x=>valid(x,0,10000))||![oldH,newH].every(x=>valid(x,0,24))))return fail('Enter valid measured watts and daily hours for both units.');
  const old=input.mode==='ief'?liters/oldIef*days:oldW*oldH*days/1000, replacement=input.mode==='ief'?liters/newIef*days:newW*newH*days/1000,saving=(old-replacement)*rate;
  return {result:{old,replacement,oldCost:old*rate,newCost:replacement*rate,saving,low:saving*0.75,high:saving*1.25,payback:saving>0?cost/saving:null}};
}
