export type Inputs={rentalDays:string;tollDays:string;unlimited:string;includedExtra:string;useFee:string;mode:string;cap:string;tolls:string;personal:string;allowed:string};
export const defaults:Inputs={"rentalDays": "5", "tollDays": "2", "unlimited": "12", "includedExtra": "0", "useFee": "5", "mode": "use", "cap": "20", "tolls": "18", "personal": "16", "allowed": "yes"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const rentalDays=n(input.rentalDays);if(!valid(rentalDays,1,365)||!Number.isInteger(rentalDays))return fail("Enter a valid value between 1 and 365 (whole number): Charged rental days");
  const tollDays=n(input.tollDays);if(!valid(tollDays,0,365)||!Number.isInteger(tollDays))return fail("Enter a valid value between 0 and 365 (whole number): Expected days with toll use");
  const unlimited=n(input.unlimited);if(!valid(unlimited,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Inclusive plan charge per rental day ($)");
  const includedExtra=n(input.includedExtra);if(!valid(includedExtra,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Tolls or fees not included in inclusive plan ($)");
  const useFee=n(input.useFee);if(!valid(useFee,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Pay-per-use service fee per chargeable day ($)");
  const mode=input.mode;if(!["use", "all"].includes(mode))return fail("Choose a valid option: Service fee charged on");
  const cap=n(input.cap);if(!valid(cap,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Maximum total service fee ($; 0 = no cap)");
  const tolls=n(input.tolls);if(!valid(tolls,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Expected actual tolls with rental service ($)");
  const personal=n(input.personal);if(!valid(personal,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Expected tolls plus fees with own payment ($)");
  const allowed=input.allowed;if(!["yes", "no", "unknown"].includes(allowed))return fail("Choose a valid option: Own payment authorized and compatible?");
  if(tollDays>rentalDays)return fail('Toll-use days cannot exceed charged rental days.');
const inclusive=unlimited*rentalDays+includedExtra,raw=tollDays===0?0:useFee*(mode==='all'?rentalDays:tollDays),service=cap>0?Math.min(raw,cap):raw,usage=service+tolls,personalCost=personal;
const options=[{label:'Inclusive plan',cost:inclusive},{label:'Pay per use',cost:usage},...(allowed==='yes'?[{label:'Own payment',cost:personalCost}]:[])];options.sort((a,b)=>a.cost-b.cost);
return {result:{inclusive,usage,service,personalCost,status:Math.abs(options[0].cost-options[1].cost)<0.005?'Tie among modeled authorized options':options[0].label}};
}
