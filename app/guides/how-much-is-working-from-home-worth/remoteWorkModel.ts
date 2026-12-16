import { readToolNumber, type NumberRules } from '../../../lib/tool-ux.ts';

export const remoteDefaults = {
  officeDays:'5', remoteDays:'0', weeks:'48', miles:'30', mileCost:'0.25', parking:'0', tolls:'0', otherOffice:'5', homeExtra:'600', minutes:'60', taxRate:'25', salaryDifference:'0',
};
export type RemoteDraft = typeof remoteDefaults;
export const remoteFields: readonly {key:keyof RemoteDraft;label:string;rules:NumberRules;unit?:string;prefix?:string;note?:string}[] = [
  {key:'officeDays',label:'Current office days per week',rules:{min:0,max:7},unit:'days'},
  {key:'remoteDays',label:'Proposed office days per week',rules:{min:0,max:7},unit:'days'},
  {key:'weeks',label:'Working weeks per year',rules:{min:0,max:52},unit:'weeks'},
  {key:'miles',label:'Round-trip commute distance',rules:{min:0},unit:'miles'},
  {key:'mileCost',label:'Vehicle cost per mile',rules:{min:0},prefix:'$',note:'Use an incremental cost estimate, not a tax deduction rate by default.'},
  {key:'parking',label:'Parking per office day',rules:{min:0},prefix:'$'},
  {key:'tolls',label:'Tolls per office day',rules:{min:0},prefix:'$'},
  {key:'otherOffice',label:'Other extra office-day spending',rules:{min:0},prefix:'$',note:'Only the extra cost of meals, clothing, transit, or similar items compared with home.'},
  {key:'minutes',label:'Round-trip commute time',rules:{min:0},unit:'minutes'},
  {key:'homeExtra',label:'Extra annual home-work expenses',rules:{min:0},prefix:'$',note:'Additional electricity, heating, internet upgrades, equipment, or coworking costs not reimbursed.'},
  {key:'taxRate',label:'Estimated marginal tax rate',rules:{min:0,max:60},unit:'%',note:'Illustrative combined tax impact on additional wages, not your average tax rate.'},
  {key:'salaryDifference',label:'Annual gross salary reduction (optional)',rules:{min:0,max:1000000},prefix:'$',note:'Enter 0 if comparing costs only. For a remote offer with lower salary, enter the annual reduction.'},
];
export const remotePresets = [
  {id:'hybrid-three-days',label:'Hybrid: 3 office days',description:'Five current office days, three proposed, 48 weeks, original cost assumptions and no pay cut.',draft:{...remoteDefaults,remoteDays:'3'}},
  {id:'remote-pay-cut',label:'Remote: $4,000 pay cut',description:'No proposed office days, original cost assumptions and a $4,000 gross annual salary reduction.',draft:{...remoteDefaults,salaryDifference:'4000'}},
] as const;

export function calculateRemoteWork(draft: RemoteDraft) {
  const entries = remoteFields.map(({key,rules}) => [key,readToolNumber(draft[key],rules).value] as const);
  if (entries.some(([,v])=>v===null)) return {ok:false,reason:'inputs'} as const;
  const v = Object.fromEntries(entries) as Record<keyof RemoteDraft,number>;
  if (v.remoteDays > v.officeDays) return {ok:false,reason:'schedule'} as const;
  const daysAvoided = (v.officeDays-v.remoteDays)*v.weeks;
  const dailyCost = v.miles*v.mileCost+v.parking+v.tolls+v.otherOffice;
  const cashSavings = daysAvoided*dailyCost-v.homeExtra;
  const hoursSaved = daysAvoided*v.minutes/60;
  const grossEquivalent = cashSavings/(1-v.taxRate/100);
  const afterTaxPayCut = v.salaryDifference*(1-v.taxRate/100);
  const netAdvantage = cashSavings-afterTaxPayCut;
  if (![daysAvoided,dailyCost,cashSavings,hoursSaved,grossEquivalent,afterTaxPayCut,netAdvantage].every(Number.isFinite)) return {ok:false,reason:'overflow'} as const;
  return {ok:true,values:v,daysAvoided,dailyCost,cashSavings,hoursSaved,grossEquivalent,afterTaxPayCut,netAdvantage} as const;
}
export const remoteFormula = 'Avoided days = (current office days/week - proposed office days/week) × working weeks\nDaily cost = round-trip miles × vehicle cost/mile + parking + tolls + other extra office costs\nAnnual cash savings = avoided days × daily cost - additional annual home expenses\nCommute hours recovered = avoided days × round-trip minutes / 60\nGross salary equivalent = annual cash savings / (1 - marginal tax rate / 100)\nNet annual advantage = annual cash savings - gross salary reduction × (1 - marginal tax rate / 100)';
