export type Inputs={status:string;days:string;due:string;standard:string;research:string};
export const defaults:Inputs={"status": "late", "days": "4", "due": "past", "standard": "unknown", "research": "no"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const status=input.status;if(!["late", "moving", "partner", "other"].includes(status))return fail("Choose a valid option: Latest USPS status");
  const days=n(input.days);if(!valid(days,0,365)||!Number.isInteger(days))return fail("Enter a valid value between 0 and 365 (whole number): Days since last confirmed USPS facility scan");
  const due=input.due;if(!["past", "within", "unknown"].includes(due))return fail("Choose a valid option: Expected delivery window");
  const standard=input.standard;if(!["past", "within", "unknown"].includes(standard))return fail("Choose a valid option: Mail-class service window");
  const research=input.research;if(!["yes", "no", "unknown"].includes(research))return fail("Choose a valid option: Official tracking offers an investigation step?");
  const state=status==='partner'?'USPS possession not confirmed':status==='other'?'Different status; use its official instructions':'USPS network movement reported';
const next=status==='partner'?'Ask the shipper about handoff':status==='other'?'Follow the latest USPS status instructions':research==='yes'?'Follow the official tracking investigation step':due==='past'||standard==='past'?'Contact USPS and the sender about the delay':due==='unknown'||standard==='unknown'?'Check mail-class standards and the delivery estimate':'Monitor tracking and keep the delivery estimate';
return {result:{state,next,days}};
}
