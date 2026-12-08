export type Inputs={service:string;limit1:string;limit2:string;load1:string;load2:string;reserve:string;known:string};
export const defaults:Inputs={"service": "split", "limit1": "50", "limit2": "50", "load1": "36", "load2": "15", "reserve": "20", "known": "yes"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const service=input.service;if(!["single", "split"].includes(service))return fail("Choose a valid option: Confirmed RV service configuration");
  const limit1=n(input.limit1);if(!valid(limit1,1,100))return fail("Enter a valid value between 1 and 100: Effective continuous limit leg 1 (A)");
  const limit2=n(input.limit2);if(!valid(limit2,0,100))return fail("Enter a valid value between 0 and 100: Effective continuous limit leg 2 (A; 0 for single leg)");
  const load1=n(input.load1);if(!valid(load1,0,200))return fail("Enter a valid value between 0 and 200: Simultaneous measured/nameplate input current leg 1 (A)");
  const load2=n(input.load2);if(!valid(load2,0,200))return fail("Enter a valid value between 0 and 200: Simultaneous measured/nameplate input current leg 2 (A)");
  const reserve=n(input.reserve);if(!valid(reserve,0,95))return fail("Enter a valid value between 0 and 95: Desired unused fraction of each entered limit (%)");
  const known=input.known;if(!["yes", "no"].includes(known))return fail("Choose a valid option: Confirmed loads, leg allocation and limits?");
  if(service==='single'&&(limit2!==0||load2!==0)||service==='split'&&limit2<=0)return fail('Enter zero for leg 2 on single-leg service; two-leg service requires both confirmed limits.');
const margin1=limit1-load1,margin2=limit2-load2,budget1=limit1*(1-reserve/100),budget2=limit2*(1-reserve/100);
const status=known==='no'?'Limits or allocation unconfirmed; no capacity conclusion':margin1<0||margin2<0?'At least one entered current limit exceeded':load1>budget1+1e-9||load2>budget2+1e-9?'Below entered limits but desired reserve not met':'Within both entered limits and desired reserve';
return {result:{margin1,margin2,budget1,budget2,status}};
}
