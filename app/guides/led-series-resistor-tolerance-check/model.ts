export type Inputs = {vsMin:string; vsMax:string; vfMin:string; vfMax:string; r:string; tol:string; target:string; power:string};
export const defaults:Inputs={"vsMin": "4.75", "vsMax": "5.25", "vfMin": "1.8", "vfMax": "2.2", "r": "220", "tol": "5", "target": "20", "power": "0.125"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [vsMin,vsMax,vfMin,vfMax,r,tol,target,power]=[input.vsMin,input.vsMax,input.vfMin,input.vfMax,input.r,input.tol,input.target,input.power].map(n);
  if(!valid(vsMin,0.01,24)||!valid(vsMax,vsMin,24)||!valid(vfMin,0.01,24)||!valid(vfMax,vfMin,24)||!valid(r,0.01,1e7)||!valid(tol,0,50)||!valid(target,0.01,100)||!valid(power,0.001,5))return fail('Use positive ordered DC voltage ranges (up to 24 V), resistor, allowable current (up to 100 mA), tolerance and derated power.');
  const rMin=r*(1-tol/100),rMax=r*(1+tol/100),dropMax=Math.max(0,vsMax-vfMin),dropMin=Math.max(0,vsMin-vfMax),iMax=dropMax/rMin*1000,iMin=dropMin/rMax*1000,pMax=dropMax*dropMax/rMin,minNom=dropMax/(target/1000)/(1-tol/100);
  return {result:{iMin,iMax,pMax,minNom,util:pMax/power*100,status:iMax>target+1e-9||pMax>power+1e-9?'Entered current or power limit exceeded':dropMin===0?'Current may fall to zero at low supply':'Within entered steady-state bounds only'}};
}
