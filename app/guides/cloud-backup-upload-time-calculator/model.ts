export type Inputs = {bytes:string; mbps:string; share:string; overhead:string; hours:string; cap:string};
export const defaults:Inputs={"bytes": "720000000000", "mbps": "100", "share": "50", "overhead": "20", "hours": "8", "cap": "0"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [bytes,mbps,share,overhead,hours,cap]=[input.bytes,input.mbps,input.share,input.overhead,input.hours,input.cap].map(n);
  if(!Number.isSafeInteger(bytes)||!valid(bytes,0,1e15)||!valid(mbps,0.01,1e6)||!valid(share,0.01,100)||!valid(overhead,0,1000)||!valid(hours,0.01,24)||!valid(cap,0,1e6))return fail('Enter whole bytes, positive upload speed and daily hours, and valid bandwidth, overhead and cap.');
  const speed=Math.min(mbps*share/100,cap===0?Infinity:cap),wire=bytes*(1+overhead/100),seconds=wire*8/(speed*1e6),active=seconds/3600;
  return {result:{speed,active,days:active/hours,windows:Math.ceil(active/hours),daily:speed*1e6/8*hours*3600/(1+overhead/100)/1e9,slower:active/0.8/hours,faster:active/1.2/hours}};
}
