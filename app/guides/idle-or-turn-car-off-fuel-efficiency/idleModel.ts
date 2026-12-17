import {readToolNumber} from '../../../lib/tool-ux.ts';
export type IdleInputs={rate:string;minutes:string;stops:string;days:string;price:string;restart:string};
export const idleDefaults:IdleInputs={rate:'0.30',minutes:'5',stops:'2',days:'250',price:'3.50',restart:''};
export const idleFields=[
 {key:'rate',label:'Idle fuel use',unit:'US gal/hr',rules:{min:0,max:100}},
 {key:'minutes',label:'Length of each stop',unit:'min',rules:{min:0,max:1440}},
 {key:'stops',label:'Stops per day',unit:'stops',rules:{min:0,max:1440}},
 {key:'days',label:'Days per year',unit:'days',rules:{min:0,max:366}},
 {key:'price',label:'Fuel price',unit:'$/US gal',rules:{min:0,max:100}},
 {key:'restart',label:'Estimated fuel used per restart (optional)',unit:'US gal',rules:{min:0,max:1}},
] as const;
export function calculateIdle(input:IdleInputs){
 const values=idleFields.map(f=>f.key==='restart'&&!input.restart.trim()?null:readToolNumber(input[f.key],f.rules));
 if(values.some(v=>v!==null&&v.issue!==null))return null;
 const [rate,minutes,stops,days,price,restart]=values.map(v=>v?.value??null);
 if(rate===null||minutes===null||stops===null||days===null||price===null||minutes*stops>1440)return null;
 const gallonsPerStop=rate*minutes/60,annualIdleMinutes=minutes*stops*days,annualGallons=rate*annualIdleMinutes/60;
 const seconds=restart===null||rate===0?null:restart/rate*3600;
 return {rate,minutes,stops,days,price,restart,gallonsPerStop,costPerStop:gallonsPerStop*price,annualIdleMinutes,annualGallons,annualCost:annualGallons*price,fiveYearGallons:annualGallons*5,fiveYearCost:annualGallons*price*5,breakEvenSeconds:seconds!==null&&Number.isFinite(seconds)?seconds:null,netFuel:restart===null?null:(gallonsPerStop-restart)*stops*days};
}
export function idlePriceSensitivity(input:IdleInputs){const r=calculateIdle(input);return r?[...new Set([0,2.5,3.5,5,r.price])].sort((a,b)=>a-b).map(price=>({price,cost:r.annualGallons*price})):[];}
export const idleFormula='Fuel per stop = idle rate × stop minutes / 60\nAnnual idle fuel = fuel per stop × stops per day × days per year\nAnnual idle cost = annual idle fuel × fuel price\nFuel-only break-even seconds = restart fuel / idle rate × 3600 (positive idle rate required)';
