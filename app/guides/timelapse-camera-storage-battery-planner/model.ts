export type Inputs = {hours:string; interval:string; fps:string; mb:string; gb:string; wh:string; watts:string; exposure:string};
export const defaults:Inputs={"hours": "2", "interval": "10", "fps": "24", "mb": "25", "gb": "32", "wh": "15", "watts": "5", "exposure": "3"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [hours,interval,fps,mb,gb,wh,watts,exposure]=[input.hours,input.interval,input.fps,input.mb,input.gb,input.wh,input.watts,input.exposure].map(n);
  if(!valid(hours,0.001,8760)||!valid(interval,0.1,86400)||!valid(fps,1,240)||!valid(mb,0.001,1e5)||!valid(gb,0,1e6)||!valid(wh,0,1e6)||!valid(watts,0.001,1000)||!valid(exposure,0,86400))return fail('Enter positive duration, interval, frame rate, file size and power, plus valid storage, battery and exposure values.');
  const frames=Math.ceil(hours*3600/interval-1e-10),storage=frames*mb/1000,battery=hours*watts,margin=interval-exposure;
  return {result:{frames,clip:frames/fps,storage,space:gb-storage,battery,energy:wh-battery,runtime:wh/watts,margin,status:storage>gb+1e-9||battery>wh+1e-9||margin<=0?'At least one entered budget is insufficient or has no timing margin':'Entered budgets have room; confirm actual camera limits'}};
}
