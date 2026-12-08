export type Inputs={status:string;ship:string;delivery:string;proof:string;days:string};
export const defaults:Inputs={"status": "label", "ship": "past", "delivery": "within", "proof": "no", "days": "3"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const status=input.status;if(!["label", "pending", "partner", "accepted", "other"].includes(status))return fail("Choose a valid option: Latest tracking event");
  const ship=input.ship;if(!["past", "within", "unknown"].includes(ship))return fail("Choose a valid option: Promised ship-by date");
  const delivery=input.delivery;if(!["past", "within", "unknown"].includes(delivery))return fail("Choose a valid option: Promised delivery window");
  const proof=input.proof;if(!["yes", "no", "unknown"].includes(proof))return fail("Choose a valid option: Seller provided separate handoff evidence?");
  const days=n(input.days);if(!valid(days,0,365)||!Number.isInteger(days))return fail("Enter a valid value between 0 and 365 (whole number): Calendar days since label creation");
  const state=status==='label'?'Label exists; USPS acceptance not confirmed':status==='pending'?'Bulk shipment received; individual acceptance pending':status==='partner'?'Shipping partner; USPS handoff not confirmed':status==='accepted'?'USPS possession reported':'Use latest tracking status';
const next=status==='other'?'Follow latest official status':status==='accepted'?(delivery==='past'?'Contact USPS and seller about delay':'Monitor USPS tracking'):status==='partner'?'Ask seller about shipping partner handoff':status==='pending'?(delivery==='past'?'Ask seller and USPS about pending acceptance':'Monitor individual acceptance; ask seller for details'):delivery==='past'?'Contact seller about missed delivery promise':ship==='past'?'Ask seller to confirm handoff and ship-by promise':proof==='yes'?'Retain handoff evidence and monitor acceptance':ship==='unknown'?'Ask seller for expected ship-by date':'Monitor seller handling window';
return {result:{state,next,days}};
}
