import { MAX_INPUT_MONEY } from '../../../lib/finance/common.ts';
import { retirementPlan, type RetirementInput, type RetirementResult } from '../../../lib/finance/retirement.ts';
import { readNumber, money, decimal, csvText, type Errors } from '../../../lib/finance/forms.ts';
export type RetirementDraft = {
  initial: string; targetBasis: RetirementInput['targetBasis']; target: string; spending: string; withdrawalRate: string;
  horizonBasis: 'months' | 'ages'; months: string; currentAge: string; retirementAge: string;
  annualReturn: string; inflation: string; personal: string; employer: string; matchMode: 'fixed' | 'capped'; matchRate: string; matchCap: string;
  escalation: string; timing: RetirementInput['timing']; spread: string; dateShift: string;
};
export const retirementDefaults: RetirementDraft = { initial:'10000',targetBasis:'future',target:'100000',spending:'1200',withdrawalRate:'4',horizonBasis:'months',months:'120',currentAge:'40',retirementAge:'50',annualReturn:'0',inflation:'0',personal:'500',employer:'100',matchMode:'fixed',matchRate:'50',matchCap:'600',escalation:'0',timing:'end',spread:'2',dateShift:'5' };
export const retirementPresets: readonly {id:string;label:string;description:string;draft:RetirementDraft}[] = [
  {id:'retirement-gap-v1',label:'Monthly contribution gap',description:'$10,000 now, $100,000 target, 120 months and zero growth.',draft:retirementDefaults},
  {id:'retirement-match-v1',label:'Capped match and annual increases',description:'Age 40 to 42, $36,000 target, 50% match on up to $600/month, 10% annual personal increases.',draft:{...retirementDefaults,target:'36000',horizonBasis:'ages',retirementAge:'42',matchMode:'capped',escalation:'10',timing:'beginning'}},
  {id:'retirement-spending-v1',label:'Spending-based target',description:'Illustrative $1,200 annual portfolio-funded spending, 4% withdrawal assumption, 10% inflation, one year.',draft:{...retirementDefaults,initial:'0',targetBasis:'spending',months:'12',inflation:'10',personal:'2500',employer:'0'}},
];
export type RetirementScenario={label:string;months:number;annualReturn:number;result:RetirementResult|null;issue?:string};
export type RetirementView={base:RetirementResult;draft:RetirementDraft;scenarios:RetirementScenario[]};
export function calculateRetirement(draft:RetirementDraft):{errors:Errors;result:RetirementView|null;issue?:string}{
 const errors:Errors={};const num=(key:keyof RetirementDraft,min:number,max:number,integer=false)=>readNumber(draft[key],key,{min,max,integer},errors);
 if(!['future','today','spending'].includes(draft.targetBasis)||!['months','ages'].includes(draft.horizonBasis)||!['fixed','capped'].includes(draft.matchMode)||!['end','beginning'].includes(draft.timing))return {errors,result:null,issue:'Choose supported target, horizon, match and timing options.'};
 const initial=num('initial',0,MAX_INPUT_MONEY),target=num(draft.targetBasis==='spending'?'spending':'target',0,MAX_INPUT_MONEY),withdrawalRate=draft.targetBasis==='spending'?num('withdrawalRate',0.1,100)/100:0;
 let months=0;
 if(draft.horizonBasis==='months')months=num('months',0,600,true);else{
  const current=num('currentAge',18,100,true),retire=num('retirementAge',18,100,true);months=(retire-current)*12;
  if(!errors.currentAge&&!errors.retirementAge&&(months<0||months>600))errors.retirementAge='Target age must be at or after current age, within 50 years.';
 }
 const annualReturn=num('annualReturn',-99,100)/100,inflation=num('inflation',-99,100)/100,personal=num('personal',0,MAX_INPUT_MONEY),employer=num('employer',0,MAX_INPUT_MONEY),escalation=num('escalation',0,50)/100;
 const matchRate=draft.matchMode==='capped'?num('matchRate',0,100)/100:0,matchCap=draft.matchMode==='capped'?num('matchCap',0,MAX_INPUT_MONEY):0;
 const spread=num('spread',0,50)/100,dateShift=num('dateShift',0,10,true)*12;
 if(Object.keys(errors).length)return {errors,result:null};
 try{
  const input:RetirementInput={initial,target,targetBasis:draft.targetBasis,withdrawalRate,months,annualReturn,inflation,personal,employer,matchRate,matchCap,escalation,timing:draft.timing};
  const base=retirementPlan(input);
  const maximumMonths=draft.horizonBasis==='ages'?Math.min(600,(100-Number(draft.currentAge))*12):600;
  const alternatives=[{label:'Lower return',months,annualReturn:Math.max(-0.99,annualReturn-spread)},{label:'Base plan',months,annualReturn},{label:'Higher return',months,annualReturn:Math.min(1,annualReturn+spread)},{label:'Earlier target',months:Math.max(0,months-dateShift),annualReturn},{label:'Later target',months:Math.min(maximumMonths,months+dateShift),annualReturn}];
  const scenarios=alternatives.map(s=>{if(s.months===months&&s.annualReturn===annualReturn)return {...s,result:base};try{return {...s,result:retirementPlan({...input,months:s.months,annualReturn:s.annualReturn})};}catch(error){return {...s,result:null,issue:error instanceof Error?error.message:'Outside model bounds.'};}});
  return {errors,result:{base,draft,scenarios}};
 }catch(error){return {errors,result:null,issue:error instanceof Error?error.message:'Calculation unavailable.'};}
}
export const retirementPercent=(n:number)=>`${decimal(n*100,4)}%`;
export function retirementSummary(r:RetirementView){
 const b=r.base,i=b.input,n=b.need;
 return ['Northward Meridian - Retirement Contribution Gap Planner',`Starting assets ${money(i.initial)}; ${i.months} months${r.draft.horizonBasis==='ages'?` (ages ${r.draft.currentAge} to ${r.draft.retirementAge})`:''}; effective annual return ${retirementPercent(i.annualReturn)}; inflation ${retirementPercent(i.inflation)}; ${i.timing}-of-month deposits.`,`Target basis ${i.targetBasis}; entered ${money(i.target)}${i.targetBasis==='spending'?` annual portfolio-funded spending at ${retirementPercent(i.withdrawalRate)} illustrative withdrawal rate`:''}; target at retirement ${money(b.targetFuture)} (${money(b.targetToday)} in starting-period dollars).`,`Starting personal monthly contribution ${money(i.personal)}; fixed employer ${money(i.employer)}; additional match ${retirementPercent(i.matchRate)} on up to ${money(i.matchCap)} of personal monthly contributions. Annual personal increase ${retirementPercent(i.escalation)}; employer amount and eligible cap fixed.`,`Planned balance ${money(b.planned.closing)}; purchasing power ${money(b.planned.real)}; target shortfall ${money(b.shortfall)}. Planned personal contributions ${money(b.planned.personalPaid)}; employer contributions ${money(b.planned.employerPaid)}; growth ${money(b.planned.growth)}.`,n.status==='solved'?`Minimum starting personal ${money(n.requiredPersonal)}; associated employer ${money(n.requiredEmployer)}; combined starting contribution ${money(n.requiredTotal)}; additional starting personal ${money(n.additional)}; adjusted ending balance ${money(n.adjusted.closing)}.`:`No supported contribution solution: ${n.reason}`,`Sensitivity: ${r.scenarios.map(s=>`${s.label}: ${s.months} months at ${retirementPercent(s.annualReturn)}; ${s.result?`target ${money(s.result.targetFuture)}, planned ${money(s.result.planned.closing)}, additional personal ${s.result.need.status==='solved'?money(s.result.need.additional):'no supported solution'}`:'outside model bounds'}`).join('; ')}.`,`Illustrative accumulation only; no withdrawal safety, retirement readiness, market sequence, taxes, fees (use net return), legal contribution limits, vesting, pensions or Social Security model. Confirm plan terms and limits separately. Private values appear only in the visible or explicitly exported result.`].join('\n');
}
export function retirementCsv(r:RetirementView){
 const b=r.base,i=b.input;const rows:(string|number)[][]=[['plan','month','opening_USD','personal_USD','fixed_employer_USD','match_USD','growth_USD','closing_USD','start_period_USD','target_at_retirement_USD','annual_return_percent','annual_inflation_percent']];
 for(const [label,p] of [['planned',b.planned],...(b.need.status==='solved'?[['adjusted',b.need.adjusted] as const]:[])] as const){
  rows.push([label,0,i.initial,0,0,0,0,i.initial,i.initial,b.targetFuture,i.annualReturn*100,i.inflation*100]);
  for(const x of p.rows)rows.push([label,x.month,x.opening,x.personal,x.fixedEmployer,x.match,x.growth,x.closing,x.real,b.targetFuture,i.annualReturn*100,i.inflation*100]);
 }
 return csvText(rows);
}
