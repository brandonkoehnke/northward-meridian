export type Inputs = {start:string; end:string; unit:string; hours:string; usage:string; water:string; sewer:string; billing:string};
export const defaults:Inputs={"start": "1000", "end": "1004", "unit": "gal", "hours": "2", "usage": "no", "water": "5", "sewer": "7", "billing": "kgal"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
export function calculate(input:Inputs){
  const [start,end,hours,water,sewer]=[input.start,input.end,input.hours,input.water,input.sewer].map(n);
  if(!valid(start,0,1e12)||!valid(end,start,1e12)||!valid(hours,0.01,168)||![water,sewer].every(x=>valid(x,0,1e4))||!['gal','cf','ccf'].includes(input.unit)||!['kgal','ccf'].includes(input.billing)||!['yes','no'].includes(input.usage))return fail('Enter ordered readings without meter rollover, positive elapsed hours and valid rate units.');
  const galPerCf=7.48051948051948,gal=(end-start)*(input.unit==='gal'?1:input.unit==='cf'?galPerCf:100*galPerCf),flow=gal/hours,month=flow*24*30,year=flow*24*365,billingGal=input.billing==='kgal'?1000:100*galPerCf;
  return {result:{gal,flow,day:flow*24,month,year,monthly:month/billingGal*(water+sewer),annual:year/billingGal*(water+sewer),status:input.usage==='yes'?'Intentional use may explain the reading; repeat a no-use test':hours<2?'Shorter than EPA two-hour test; repeat before interpreting':gal>0?'Meter changed during entered no-use period; investigate possible leak':'No change observed; intermittent leaks remain possible'}};
}
