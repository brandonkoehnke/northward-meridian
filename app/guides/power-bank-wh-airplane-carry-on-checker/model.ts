export type Inputs = {method:string; wh:string; voltage:string; mah:string; quantity:string; bag:string; condition:string};
export const defaults:Inputs={"method": "mah", "wh": "74", "voltage": "3.7", "mah": "20000", "quantity": "1", "bag": "carry", "condition": "ok"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [wh,voltage,mah,quantity]=[input.wh,input.voltage,input.mah,input.quantity].map(n);
  if(!['wh','mah'].includes(input.method)||!['carry','checked'].includes(input.bag)||!['ok','unsafe'].includes(input.condition)||!valid(quantity,1,100)||!Number.isInteger(quantity))return fail('Choose a label method, baggage and condition, and enter a positive whole quantity.');
  if(input.method==='wh'?!valid(wh,0.000001,1e5):!valid(voltage,0.01,1000)||!valid(mah,0.01,1e8))return fail('Enter the positive rated Wh or the label nominal voltage and corresponding mAh.');
  const rating=input.method==='wh'?wh:voltage*mah/1000,category=rating<=100+1e-10?'Up to 100 Wh per battery':rating<=160+1e-10?'Over 100 through 160 Wh per battery':'Over 160 Wh per battery';
  const status=input.condition==='unsafe'?'Do not pack; verify condition and carrier guidance':rating>160+1e-10?'Exceeds FAA passenger spare-battery limit':input.bag==='checked'?'Power banks are carry-on only; do not check':rating>100+1e-10?(quantity>2?'Exceeds FAA two-spare limit for larger batteries':'Airline approval required; confirm stricter carrier rules'):'Within FAA basic Wh category only; verify airline limits';
  return {result:{rating,category,status,bag:'Carry-on only; protect from damage and short circuit'}};
}
