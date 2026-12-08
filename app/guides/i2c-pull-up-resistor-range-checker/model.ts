export type Inputs={v:string;vol:string;sink:string;cap:string;rise:string;r1:string;tol1:string;r2:string;tol2:string};
export const defaults:Inputs={"v": "3.3", "vol": "0.4", "sink": "3", "cap": "200", "rise": "300", "r1": "2200", "tol1": "5", "r2": "4700", "tol2": "5"};
const n=(s:string)=>/^-?(?:\d+(?:\.\d{0,8})?|\.\d{1,8})$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const v=n(input.v);if(!valid(v,0.1,12))return fail("Enter a valid value between 0.1 and 12: Maximum pull-up supply voltage (V)");
  const vol=n(input.vol);if(!valid(vol,0,12))return fail("Enter a valid value between 0 and 12: Specified maximum low-level voltage VOL (V)");
  const sink=n(input.sink);if(!valid(sink,0.001,1000))return fail("Enter a valid value between 0.001 and 1000: Guaranteed sink current at VOL (mA)");
  const cap=n(input.cap);if(!valid(cap,0.001,100000))return fail("Enter a valid value between 0.001 and 100000: Maximum bus capacitance (pF)");
  const rise=n(input.rise);if(!valid(rise,0.001,10000000.0))return fail("Enter a valid value between 0.001 and 10000000.0: Maximum 30–70% rise time (ns)");
  const r1=n(input.r1);if(!valid(r1,0.01,100000000.0))return fail("Enter a valid value between 0.01 and 100000000.0: First nominal pull-up (ohms)");
  const tol1=n(input.tol1);if(!valid(tol1,0,50))return fail("Enter a valid value between 0 and 50: First resistor tolerance (%)");
  const r2=n(input.r2);if(!valid(r2,0,100000000.0))return fail("Enter a valid value between 0 and 100000000.0: Existing parallel module pull-up (ohms; 0 = none)");
  const tol2=n(input.tol2);if(!valid(tol2,0,50))return fail("Enter a valid value between 0 and 50: Module resistor tolerance (%)");
  if(vol>=v)return fail('VOL must be below maximum pull-up voltage.');
const min=(v-vol)/(sink/1000),max=rise*1000/(0.8473*cap);
const eq=(a:number,b:number)=>b===0?a:1/(1/a+1/b);
const nom=eq(r1,r2),low=eq(r1*(1-tol1/100),r2*(1-tol2/100)),high=eq(r1*(1+tol1/100),r2*(1+tol2/100)),riseWorst=0.8473*high*cap/1000,sinkWorst=(v-vol)/low*1000;
const status=min>max?'No feasible effective resistance interval':low<min-1e-9||high>max+1e-9?'At least one entered tolerance limit exceeds the modeled window':'Entered tolerance interval within modeled limits';
return {result:{min,max,nom,low,high,riseWorst,sinkWorst,status}};
}
