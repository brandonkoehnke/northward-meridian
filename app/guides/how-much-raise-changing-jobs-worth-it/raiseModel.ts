import { readToolNumber, type NumberRules } from '../../../lib/tool-ux.ts';

const MONEY = 1_000_000_000;
export const raiseDefaults = {currentSalary:'90000', bonusDifference:'-2000', retirementDifference:'-1800', healthCostDifference:'1200', commuteCostDifference:'3000', otherRecurringCostDifference:'1000', oneTimeSwitchingCosts:'4000', expectedYears:'3', extraCommuteMinutesPerDay:'45', commuteDaysPerWeek:'5', workWeeksPerYear:'48', offerSalary:'105000'};
export type RaiseDraft = Record<keyof typeof raiseDefaults,string>;
type Field = {key:keyof RaiseDraft;label:string;rules:NumberRules;prefix?:string;unit?:string};
export const raiseFields:readonly Field[] = [
 {key:'currentSalary',label:'Current base salary',rules:{min:0.01,max:MONEY},prefix:'$',unit:'/yr'},
 {key:'bonusDifference',label:'Annual bonus difference (new − current)',rules:{min:-MONEY,max:MONEY},prefix:'$',unit:'/yr'},
 {key:'retirementDifference',label:'Retirement contribution difference (new − current)',rules:{min:-MONEY,max:MONEY},prefix:'$',unit:'/yr'},
 {key:'healthCostDifference',label:'Health / benefit cost difference (new − current)',rules:{min:-MONEY,max:MONEY},prefix:'$',unit:'/yr'},
 {key:'commuteCostDifference',label:'Commute cost difference (new − current)',rules:{min:-MONEY,max:MONEY},prefix:'$',unit:'/yr'},
 {key:'otherRecurringCostDifference',label:'Other recurring cost difference (new − current)',rules:{min:-MONEY,max:MONEY},prefix:'$',unit:'/yr'},
 {key:'oneTimeSwitchingCosts',label:'One-time costs or compensation forfeited',rules:{min:0,max:MONEY},prefix:'$'},
 {key:'expectedYears',label:'Expected time at new job',rules:{min:0.01,max:100},unit:'years'},
 {key:'extraCommuteMinutesPerDay',label:'Extra commute time',rules:{min:0,max:1440},unit:'min/day'},
 {key:'commuteDaysPerWeek',label:'Commute days',rules:{min:0,max:7},unit:'/week'},
 {key:'workWeeksPerYear',label:'Work weeks',rules:{min:0,max:52},unit:'/yr'},
 {key:'offerSalary',label:'Proposed base salary',rules:{min:0,max:MONEY},prefix:'$',unit:'/yr'},
];
export const raisePresets = [
 {id:'higher-costs',label:'Higher costs and lower benefits',description:'Original illustrative inputs and $105,000 proposed salary.',draft:raiseDefaults},
 {id:'lower-costs',label:'Lower costs and better benefits',description:'Same current salary, improved retirement and lower commute costs.',draft:{...raiseDefaults,bonusDifference:'0',retirementDifference:'2000',healthCostDifference:'-600',commuteCostDifference:'-1200',otherRecurringCostDifference:'0',oneTimeSwitchingCosts:'1000',extraCommuteMinutesPerDay:'0',offerSalary:'92000'}},
] as const;
export const raiseFormula = 'Recurring compensation = bonus difference + retirement difference.\nRecurring costs = health + commute + other cost differences.\nRecurring disadvantage = recurring costs − recurring compensation.\nAnnualized switching cost = one-time costs ÷ years.\nRequired raise = recurring disadvantage + annualized switching cost.\nBreak-even salary = current salary + required raise.\nAnnual offer advantage before one-time costs = proposed salary − current salary − recurring disadvantage.\nHorizon advantage = annual offer advantage × years − one-time costs.\nExtra commute hours = minutes/day × days/week × weeks/year ÷ 60.';

export function calculateRaise(draft:RaiseDraft) {
 const v = {} as Record<keyof RaiseDraft,number>;
 for(const f of raiseFields){if(f.key==='offerSalary')continue;const r=readToolNumber(draft[f.key],f.rules);if(r.issue!==null)return null;v[f.key]=r.value;}
 const offer=readToolNumber(draft.offerSalary,raiseFields[raiseFields.length-1].rules);
 const compensation=v.bonusDifference+v.retirementDifference;
 const costs=v.healthCostDifference+v.commuteCostDifference+v.otherRecurringCostDifference;
 const disadvantage=costs-compensation;
 const annualized=v.oneTimeSwitchingCosts/v.expectedYears;
 const requiredRaise=disadvantage+annualized;
 const salary=v.currentSalary+requiredRaise;
 const hours=v.extraCommuteMinutesPerDay*v.commuteDaysPerWeek*v.workWeeksPerYear/60;
 const burden=disadvantage*v.expectedYears+v.oneTimeSwitchingCosts;
 const annualOffer=offer.issue===null?offer.value-v.currentSalary-disadvantage:null;
 const horizonOffer=annualOffer===null?null:annualOffer*v.expectedYears-v.oneTimeSwitchingCosts;
 return {currentSalary:v.currentSalary,years:v.expectedYears,oneTime:v.oneTimeSwitchingCosts,compensation,costs,disadvantage,annualized,requiredRaise,salary,percent:requiredRaise/v.currentSalary*100,hours,burden,offerSalary:offer.value,annualOffer,horizonOffer};
}
export type RaiseResult = NonNullable<ReturnType<typeof calculateRaise>>;
/** Compare only equivalent current job salary and evaluation horizon; no composite score. */
export function compareRaise(a:RaiseResult,b:RaiseResult) {
 if(a.currentSalary!==b.currentSalary||a.years!==b.years||a.horizonOffer===null||b.horizonOffer===null)return null;
 return {horizonDelta:b.horizonOffer-a.horizonOffer,annualDelta:b.annualOffer!-a.annualOffer!,hoursDelta:b.hours-a.hours};
}
export function raiseSensitivity(draft:RaiseDraft){
 const result=calculateRaise(draft);if(!result)return [];
 return [...new Set([1,2,3,5,10,result.years])].sort((a,b)=>a-b).map(years=>({years,salary:calculateRaise({...draft,expectedYears:String(years)})!.salary}));
}
