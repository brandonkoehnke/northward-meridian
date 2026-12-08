export type Inputs = {status:string; overdue:string; days:string};
export const defaults:Inputs={"status": "partner", "overdue": "yes", "days": "4"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const days=n(input.days); if(!valid(days,0,365)||!Number.isInteger(days)||!['partner','label','accepted','other'].includes(input.status)||!['yes','no','unknown'].includes(input.overdue))return fail('Enter a valid status, delivery-window answer and whole day count.');
  const owner=input.status==='partner'?'Shipping partner, not confirmed with USPS':input.status==='label'?'Physical handoff not established':input.status==='accepted'?'USPS possession scan recorded':'Use latest status; possession not inferred';
  const next=input.status==='other'?'Follow the latest official status':input.status==='accepted'?(input.overdue==='yes'?'Use official USPS help and notify seller':'Monitor USPS tracking'):(input.overdue==='yes'?'Contact seller or shipper now':input.overdue==='unknown'?'Ask seller for handoff and delivery estimate':'Monitor seller estimate and partner tracking');
  return {result:{owner,next,elapsed:days}};
}
