export type Inputs = {w1:string; w2:string; h:string; trim:string; rw:string; rl:string; repeat:string; start:string; spare:string; price:string};
export const defaults:Inputs={"w1": "144", "w2": "120", "h": "96", "trim": "4", "rw": "20.5", "rl": "33", "repeat": "21", "start": "10", "spare": "1", "price": "50"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [w1,w2,h,trim,rw,rl,repeat,start,spare,price]=[input.w1,input.w2,input.h,input.trim,input.rw,input.rl,input.repeat,input.start,input.spare,input.price].map(n);
  if(!valid(w1,0.01,1e5)||!valid(w2,0,1e5)||!valid(h,0.01,1000)||!valid(trim,0,100)||!valid(rw,0.01,1000)||!valid(rl,0.01,1000)||!valid(repeat,0,1000)||!valid(start,0,rl*12)||!valid(spare,0,100)||!Number.isInteger(spare)||!valid(price,0,1e5))return fail('Enter positive wall and physical roll dimensions, valid allowances and a whole number of spare rolls.');
  const drops=Math.ceil(w1/rw-1e-10)+Math.ceil(w2/rw-1e-10),plain=h+trim,matched=repeat>0?Math.ceil(plain/repeat-1e-10)*repeat:plain;
  const usable=rl*12-start,per=Math.floor(usable/matched+1e-10),plainPer=Math.floor(rl*12/plain+1e-10);
  if(per<1||plainPer<1)return fail('A full drop does not fit within the selected roll and alignment allowance. Check the dimensions.');
  const rolls=Math.ceil(drops/per)+spare,plainRolls=Math.ceil(drops/plainPer)+spare;
  return {result:{drops,plain,matched,per,plainPer,rolls,plainRolls,extra:rolls-plainRolls,cost:rolls*price,unused:usable-per*matched}};
}
