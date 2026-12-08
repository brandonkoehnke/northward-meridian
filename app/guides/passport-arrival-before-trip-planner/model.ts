export type Inputs = {start:string; stage:string; asof:string; trip:string; min:string; max:string; outMin:string; outMax:string; retMin:string; retMax:string; buffer:string};
export const defaults:Inputs={"start": "2026-12-08", "stage": "handoff", "asof": "2026-12-08", "trip": "2027-02-15", "min": "4", "max": "6", "outMin": "3", "outMax": "14", "retMin": "3", "retMax": "14", "buffer": "7"};
const n=(s:string)=>/^-?\d+(?:\.\d{1,8})?$/.test(s.trim())?Number(s):NaN;
const valid=(x:number,min:number,max:number)=>Number.isFinite(x)&&x>=min&&x<=max;
const fail=(error:string):{error:string;result?:never}=>({error});
function day(s:string){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s.slice(0,4)<'1900'||s.slice(0,4)>'2200')return NaN;
  const t=Date.parse(s+'T00:00:00Z');
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t/86400000:NaN;
}
const isoDay=(d:number)=>new Date(d*86400000).toISOString().slice(0,10);
export function calculate(input:Inputs){
  const start=day(input.start),asof=day(input.asof),trip=day(input.trip);
  const [min,max,outMin,outMax,retMin,retMax,buffer]=[input.min,input.max,input.outMin,input.outMax,input.retMin,input.retMax,input.buffer].map(n);
  if(![start,asof,trip].every(Number.isFinite)||trip<asof||!['handoff','receipt'].includes(input.stage)||!valid(min,0,104)||!valid(max,min,104)||!valid(outMin,0,180)||!valid(outMax,outMin,180)||!valid(retMin,0,180)||!valid(retMax,retMin,180)||!valid(buffer,0,365)||![outMin,outMax,retMin,retMax,buffer].every(Number.isInteger))return fail('Enter valid dates, future travel, ordered processing/mailing ranges and whole mailing/buffer days.');
  const early=start+Math.ceil(min*7)+(input.stage==='receipt'?0:outMin)+retMin,late=start+Math.ceil(max*7)+(input.stage==='receipt'?0:outMax)+retMax,travelDays=trip-asof,target=trip-buffer;
  const status=travelDays<=14?'Review official urgent-travel appointment guidance now':asof>late?'Modeled window already passed; check actual application status':late<=target?'Entered range fits desired buffer; not a guarantee':early>trip?'Even early modeled arrival is after travel':'Modeled range or buffer conflicts with travel; review options';
  return {result:{early:isoDay(early),late:isoDay(late),target:isoDay(target),bufferDays:trip-late,daysToTrip:travelDays,status}};
}
