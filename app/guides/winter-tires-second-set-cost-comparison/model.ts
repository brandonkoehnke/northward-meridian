export type Inputs={miles:string;winter:string;allCost:string;allLife:string;allAge:string;winterCost:string;winterLife:string;winterAge:string;wheels:string;swaps:string;years:string};
export const defaults:Inputs={"miles": "12000", "winter": "40", "allCost": "800", "allLife": "50000", "allAge": "6", "winterCost": "700", "winterLife": "40000", "winterAge": "6", "wheels": "600", "swaps": "150", "years": "5"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const miles=n(input.miles);if(!valid(miles,0,100000))return fail("Enter a valid value between 0 and 100000: Annual miles");
  const winter=n(input.winter);if(!valid(winter,0,100))return fail("Enter a valid value between 0 and 100: Share driven on winter set (%)");
  const allCost=n(input.allCost);if(!valid(allCost,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Replacement all-season set installed ($)");
  const allLife=n(input.allLife);if(!valid(allLife,1,1000000.0))return fail("Enter a valid value between 1 and 1000000.0: All-season set modeled mileage life");
  const allAge=n(input.allAge);if(!valid(allAge,0.25,30))return fail("Enter a valid value between 0.25 and 30: All-season modeled calendar life (years)");
  const winterCost=n(input.winterCost);if(!valid(winterCost,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Replacement winter set installed ($)");
  const winterLife=n(input.winterLife);if(!valid(winterLife,1,1000000.0))return fail("Enter a valid value between 1 and 1000000.0: Winter set modeled mileage life");
  const winterAge=n(input.winterAge);if(!valid(winterAge,0.25,30))return fail("Enter a valid value between 0.25 and 30: Winter set modeled calendar life (years)");
  const wheels=n(input.wheels);if(!valid(wheels,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Additional wheels and sensors, one-time ($)");
  const swaps=n(input.swaps);if(!valid(swaps,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Annual swaps and storage ($)");
  const years=n(input.years);if(!valid(years,0.25,30))return fail("Enter a valid value between 0.25 and 30: Ownership comparison years");
  const one=allCost*Math.max(miles/allLife,1/allAge)*years;
const twoWear=(allCost*Math.max(miles*(1-winter/100)/allLife,1/allAge)+winterCost*Math.max(miles*winter/100/winterLife,1/winterAge))*years;
const two=twoWear+wheels+swaps*years,extra=two-one,annual=extra/years;
return {result:{one,twoWear,two,extra,annual}};
}
