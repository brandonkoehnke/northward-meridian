import { readToolNumber, type NumberRules } from '../../../lib/tool-ux.ts';
export const freelanceDefaults={salary:'90000',retirement:'4500',benefits:'9500',expenses:'8000',extraCosts:'0',hours:'40',weeks:'48',utilization:'65'};
export type FreelanceDraft=typeof freelanceDefaults;
export const freelanceFields:readonly {key:keyof FreelanceDraft;label:string;rules:NumberRules;prefix?:string;unit?:string}[]=[
  {key:'salary',label:'Annual employee salary',rules:{min:0},prefix:'$',unit:'/yr'},
  {key:'retirement',label:'Employer retirement contributions',rules:{min:0},prefix:'$',unit:'/yr'},
  {key:'benefits',label:'Other benefits to replace',rules:{min:0},prefix:'$',unit:'/yr'},
  {key:'expenses',label:'Business operating expenses',rules:{min:0},prefix:'$',unit:'/yr'},
  {key:'extraCosts',label:'Additional annual costs',rules:{min:0},prefix:'$',unit:'/yr'},
  {key:'hours',label:'Working hours per week',rules:{min:0,max:168},unit:'hr'},
  {key:'weeks',label:'Working weeks per year',rules:{min:0,max:52},unit:'weeks'},
  {key:'utilization',label:'Billable share of working hours',rules:{min:0,max:100},unit:'%'},
];
export const freelancePresets=[
  {id:'low-utilization',label:'50% billable time',description:'Original compensation and costs; half of working time is invoiceable.',draft:{...freelanceDefaults,utilization:'50'}},
  {id:'high-utilization',label:'80% billable time',description:'Original compensation and costs; four-fifths of working time is invoiceable.',draft:{...freelanceDefaults,utilization:'80'}},
];
export function calculateFreelance(draft:FreelanceDraft){
  const entries=freelanceFields.map(f=>[f.key,readToolNumber(draft[f.key],f.rules).value] as const);
  if(entries.some(([,v])=>v===null))return null;
  const v=Object.fromEntries(entries) as Record<keyof FreelanceDraft,number>;
  const revenue=v.salary+v.retirement+v.benefits+v.expenses+v.extraCosts;
  const workingHours=v.hours*v.weeks,billableHours=workingHours*v.utilization/100;
  const rate=billableHours>0?revenue/billableHours:null;
  const sensitivity=[50,60,65,70,80].map(p=>{const h=workingHours*p/100;return {p,h,rate:h>0?revenue/h:null};});
  if(![revenue,workingHours,billableHours,rate??0,...sensitivity.map(s=>s.rate??0)].every(Number.isFinite))return null;
  return {revenue,workingHours,billableHours,rate,sensitivity};
}
export function solveFreelanceUtilization(revenue:number,workingHours:number,quote:string){
  const q=readToolNumber(quote,{min:0}).value;
  if(q===null||q===0||!Number.isFinite(revenue)||revenue<0||!Number.isFinite(workingHours)||workingHours<=0)return null;
  const hours=revenue/q,share=hours/workingHours*100;
  if(!Number.isFinite(hours)||!Number.isFinite(share))return null;
  return {hours,share,feasible:share<=100};
}
export const freelanceFormula='Target revenue = salary + employer retirement contributions + other employer benefits + business expenses + additional costs. Annual working hours = hours/week × weeks/year. Billable hours = annual working hours × billable share / 100. Required hourly rate = target revenue / billable hours (if positive). At a quoted hourly rate, required billable hours = target revenue / quoted rate; required billable share = required billable hours / working hours × 100.';
