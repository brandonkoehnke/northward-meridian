export type Inputs = {w1:string; pf1:string; w2:string; pf2:string; ratingW:string; ratingVA:string; headroom:string};
export const defaults:Inputs={"w1": "400", "pf1": "0.8", "w2": "100", "pf2": "0.5", "ratingW": "600", "ratingVA": "1000", "headroom": "20"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [w1,pf1,w2,pf2,ratingW,ratingVA,headroom]=[input.w1,input.pf1,input.w2,input.pf2,input.ratingW,input.ratingVA,input.headroom].map(n);
  if(![w1,w2].every(x=>valid(x,0,1e5))||![pf1,pf2].every(x=>valid(x,0.01,1))||!valid(ratingW,1,1e6)||!valid(ratingVA,ratingW,1e6)||!valid(headroom,0,200))return fail('Enter valid real powers, true power factors and continuous UPS ratings, plus a nonnegative capacity margin.');
  const watts=w1+w2,va=w1/pf1+w2/pf2,requiredW=watts*(1+headroom/100),requiredVA=va*(1+headroom/100),wLoad=watts/ratingW*100,vaLoad=va/ratingVA*100;
  const status=watts>ratingW+1e-9||va>ratingVA+1e-9?'At least one continuous rating exceeded':requiredW>ratingW+1e-9||requiredVA>ratingVA+1e-9?'Within continuous ratings but below desired margin':'Both entered continuous ratings and desired margin met';
  return {result:{watts,va,requiredW,requiredVA,wLoad,vaLoad,status}};
}
