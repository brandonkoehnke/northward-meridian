export type Inputs={winW:string;portW:string;winHours:string;portHours:string;rate:string;winPrice:string;portPrice:string;years:string;fit:string};
export const defaults:Inputs={"winW": "650", "portW": "1000", "winHours": "600", "portHours": "800", "rate": "0.2", "winPrice": "350", "portPrice": "500", "years": "5", "fit": "yes"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const winW=n(input.winW);if(!valid(winW,1,100000))return fail("Enter a valid value between 1 and 100000: Window AC average running input (W)");
  const portW=n(input.portW);if(!valid(portW,1,100000))return fail("Enter a valid value between 1 and 100000: Portable AC average running input (W)");
  const winHours=n(input.winHours);if(!valid(winHours,0,8760))return fail("Enter a valid value between 0 and 8760: Window AC annual operating hours");
  const portHours=n(input.portHours);if(!valid(portHours,0,8760))return fail("Enter a valid value between 0 and 8760: Portable AC annual operating hours");
  const rate=n(input.rate);if(!valid(rate,0,10))return fail("Enter a valid value between 0 and 10: Electricity price ($/kWh)");
  const winPrice=n(input.winPrice);if(!valid(winPrice,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Window AC installed price ($)");
  const portPrice=n(input.portPrice);if(!valid(portPrice,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Portable AC installed price ($)");
  const years=n(input.years);if(!valid(years,0.25,30))return fail("Enter a valid value between 0.25 and 30: Comparison years");
  const fit=input.fit;if(!["yes", "no", "unknown"].includes(fit))return fail("Choose a valid option: Both options can meet cooling and installation needs?");
  const winKwh=winW*winHours/1000,portKwh=portW*portHours/1000,winTotal=winPrice+winKwh*rate*years,portTotal=portPrice+portKwh*rate*years;
return {result:{winKwh,portKwh,winTotal,portTotal,diff:portTotal-winTotal,status:fit==='yes'?'Cost comparison only; both options entered as suitable':'Verify cooling and installation suitability before comparing costs'}};
}
