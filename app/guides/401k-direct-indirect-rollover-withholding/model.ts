export type Inputs = {eligible:string; gross:string; path:string; actual:string; target:string; days:string};
export const defaults:Inputs={"eligible": "eligible", "gross": "10000", "path": "indirect", "actual": "8000", "target": "10000", "days": "20"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  if(input.eligible!=='eligible')return fail('Confirm an eligible fully pre-tax employer-plan distribution; other types require separate guidance.');
  const [gross,actual,target,days]=[input.gross,input.actual,input.target,input.days].map(n);
  if(!valid(gross,0.01,1e8)||!valid(target,0,gross)||!['direct','indirect'].includes(input.path))return fail('Enter a valid gross amount and desired rollover no larger than gross.');
  if(input.path==='direct')return {result:{standard:0,net:target,withheld:0,cash:0,notRolled:gross-target,deadline:'Direct transfer; no 60-day receipt countdown',status:'Confirm full or partial direct transfer with receiving plan'}};
  if(!valid(actual,0,gross)||!valid(days,0,36500)||!Number.isInteger(days))return fail('Enter actual cash received and whole days since receipt.');
  const standard=Math.round(gross*20)/100,expectedNet=gross-standard;
  return {result:{standard,net:actual,withheld:gross-actual,cash:Math.max(0,target-actual),notRolled:gross-target,deadline:days<=60?`${60-days} days to usual deadline`:'Usual 60-day period has elapsed',status:actual>expectedNet+0.011?'Net exceeds standard 80%; verify distribution and withholding':days>60?'Confirm exception or waiver with tax professional':'Confirm eligible deposit and receipt date'}};
}
