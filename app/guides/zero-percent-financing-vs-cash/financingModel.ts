import { readToolNumber, type NumberRules } from '../../../lib/tool-ux.ts';

export const financingDefaults = {cashPrice:'5000',financedPrice:'5000',financingFees:'0',downPayment:'0',promoMonths:'12',annualReturn:'4',taxRate:'0',postPromoApr:'24'};
export type FinancingDraft=Record<keyof typeof financingDefaults,string>;
export type OfferType='true-zero-apr'|'deferred-interest';
type Field={key:keyof FinancingDraft;label:string;rules:NumberRules;prefix?:string;unit?:string;note?:string};
const money={min:0,max:1_000_000_000};
export const financingFields:readonly Field[]=[
 {key:'cashPrice',label:'Cash price',rules:money,prefix:'$'},
 {key:'financedPrice',label:'Financed purchase price',rules:money,prefix:'$'},
 {key:'financingFees',label:'Financing fees',rules:money,prefix:'$'},
 {key:'downPayment',label:'Down payment',rules:money,prefix:'$'},
 {key:'promoMonths',label:'Promotional period',rules:{min:1,max:120,integer:true},unit:'months'},
 {key:'annualReturn',label:'Annual return on retained cash',rules:{min:0,max:100},unit:'%',note:'Enter effective annual return before tax, or set tax to zero if already after tax.'},
 {key:'taxRate',label:'Tax rate on that return',rules:{min:0,max:100},unit:'%'},
 {key:'postPromoApr',label:'APR after the promotional period',rules:{min:0,max:1000},unit:'%',note:'Context only; no post-promotion interest is modeled.'},
];
export const financingPresets=[
 {id:'same-price',label:'Same price, 12 months',description:'Original $5,000 purchase, 4% annual return, no fees.',draft:financingDefaults},
 {id:'cash-discount',label:'Cash discount and fees',description:'$4,800 cash price, $5,000 financed, $100 fee.',draft:{...financingDefaults,cashPrice:'4800',financingFees:'100'}},
 {id:'no-return',label:'No earnings on cash',description:'Identical purchase prices with a 0% return.',draft:{...financingDefaults,annualReturn:'0'}},
] as const;
export const financingFormula='Monthly payment = (financed price − down payment) ÷ months.\nAfter-tax annual return = gross annual return × (1 − tax rate).\nMonthly return = (1 + after-tax annual return)^(1/12) − 1.\nEach month: earn interest on remaining cash, then subtract scheduled payment; any shortage is separate external cash flow.\nFinancing economic cost = financed price + fees − retained-cash earnings.\nNet financing advantage = cash price − financing economic cost.';
export type SimulationInput={cashPrice:number;financedPrice:number;financingFees:number;downPayment:number;promoMonths:number;annualReturn:number};
/** Original end-of-month payment arithmetic, with a bounded validated caller. Fees are separate cash costs. */
export function simulateFinancing(input:SimulationInput){
 const {cashPrice,financedPrice,financingFees,downPayment,promoMonths,annualReturn}=input;
 const monthlyPayment=(financedPrice-downPayment)/promoMonths;
 const monthlyRate=Math.pow(1+annualReturn,1/12)-1;
 let retainedCash=Math.max(cashPrice-downPayment,0),retainedCashEarnings=0,cashShortfall=0;
 for(let month=0;month<promoMonths;month++){
  const earnings=retainedCash*monthlyRate;retainedCashEarnings+=earnings;retainedCash+=earnings;
  if(retainedCash>=monthlyPayment)retainedCash-=monthlyPayment;else{cashShortfall+=monthlyPayment-retainedCash;retainedCash=0;}
 }
 const financingEconomicCost=financedPrice+financingFees-retainedCashEarnings;
 return {monthlyPayment,monthlyRate,retainedCashEarnings,endingRetainedCash:retainedCash,cashShortfall,financingEconomicCost,netAdvantage:cashPrice-financingEconomicCost};
}
/** Funding-aware break-even return. Search 0–100% effective after-tax return, not 0–10,000%. */
export function breakEvenReturn(input:SimulationInput){
 // An initial down payment greater than the cash-price budget cannot be funded by retained cash.
 if(input.downPayment>input.cashPrice)return null;
 const meets=(annualReturn:number)=>{const r=simulateFinancing({...input,annualReturn});return r.netAdvantage>=-0.000001 && r.cashShortfall<=0.000001;};
 if(meets(0))return 0;
 if(!meets(1))return null;
 let low=0,high=1;
 for(let i=0;i<60;i++){const mid=(low+high)/2;if(meets(mid))high=mid;else low=mid;}
 return high;
}
export function calculateFinancing(draft:FinancingDraft,offer:OfferType){
 const v={} as Record<keyof FinancingDraft,number>;
 for(const f of financingFields){if(f.key==='postPromoApr'&&offer==='deferred-interest')continue;const r=readToolNumber(draft[f.key],f.rules);if(r.issue!==null)return null;v[f.key]=r.value;}
 if(v.downPayment>v.financedPrice)return null;
 const input={cashPrice:v.cashPrice,financedPrice:v.financedPrice,financingFees:v.financingFees,downPayment:v.downPayment,promoMonths:v.promoMonths,annualReturn:v.annualReturn/100*(1-v.taxRate/100)};
 return {...simulateFinancing(input),input,afterTaxReturn:input.annualReturn,initialBudgetShortfall:Math.max(v.downPayment-v.cashPrice,0),breakEven:breakEvenReturn(input)};
}
export function financingSensitivity(draft:FinancingDraft,offer:OfferType){
 const r=calculateFinancing(draft,offer);if(!r)return [];
 const rates=[...new Set([0,2,4,6,8,Number(draft.annualReturn)])].sort((a,b)=>a-b);
 return rates.map(rate=>{const result=simulateFinancing({...r.input,annualReturn:rate/100*(1-Number(draft.taxRate)/100)});return {rate,net:result.netAdvantage,shortfall:result.cashShortfall};});
}
