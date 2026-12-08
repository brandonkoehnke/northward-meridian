export type Inputs = {scenario:string; amount:string; cash:string; days:string; deadline:string; asof:string};
export const defaults:Inputs={"scenario": "qualified", "amount": "5000", "cash": "3000", "days": "20", "deadline": "2027-04-15", "asof": "2027-02-01"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
function day(s:string){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s.slice(0,4)<'1900'||s.slice(0,4)>'2200')return NaN;
  const t=Date.parse(s+'T00:00:00Z');
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t/86400000:NaN;
}
export function calculate(input:Inputs){
  const [amount,cash,days]=[input.amount,input.cash,input.days].map(n);
  if(!valid(amount,0,1e8)||!valid(cash,0,1e8)||!['continue','pending','ordinary','qualified','deemed'].includes(input.scenario))return fail('Enter valid amounts and administrator-confirmed scenario.');
  if(input.scenario==='continue'||input.scenario==='pending'||input.scenario==='deemed'){
    const guidance=input.scenario==='continue'?'Confirm payment method and due dates; no offset assumed':input.scenario==='pending'?'Ask administrator whether and when an offset will occur':'Deemed distribution is not the same as an eligible offset; obtain tax guidance';
    return {result:{amount,eligible:'Not determined',available:'Not modeled',short:'Not modeled',deadline:'No rollover deadline inferred',guidance}};
  }
  let remaining:number;
  if(input.scenario==='ordinary'){if(!valid(days,0,36500)||!Number.isInteger(days))return fail('Enter whole elapsed days since ordinary eligible offset.');remaining=60-days;}
  else {const due=day(input.deadline),today=day(input.asof);if(!Number.isFinite(due)||!Number.isFinite(today))return fail('Enter valid confirmed QPLO deadline and comparison date.');remaining=due-today;}
  return {result:{amount,eligible:'Confirmed eligible offset (your selection)',available:Math.min(amount,cash),short:Math.max(0,amount-cash),deadline:remaining<0?'Entered or usual deadline has passed':`${remaining} calendar days remaining`,guidance:remaining<0?'Ask a tax professional about available relief; do not assume eligibility':'Confirm deposit acceptance and reporting before deadline'}};
}
