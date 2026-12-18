import { MAX_INPUT_MONEY, type FlowTiming } from '../../../lib/finance/common.ts';
import { solveTVM, type TVMMode, type TVMSolution, type TargetDirection } from '../../../lib/finance/tvm.ts';
import { readNumber, money, decimal, csvText, type Errors } from '../../../lib/finance/forms.ts';
export type TVMDraft={mode:TVMMode;pv:string;fv:string;pmt:string;annual:string;periods:string;cadence:'annual'|'monthly';timing:FlowTiming;direction:TargetDirection};
export const tvmDefaults:TVMDraft={mode:'fv',pv:'1000',fv:'10000',pmt:'0',annual:'5',periods:'5',cadence:'annual',timing:'end',direction:'at-least'};
export const tvmPresets:readonly {id:string;label:string;description:string;draft:TVMDraft}[]=[
 {id:'future-lump-v1',label:'Future value',description:'$1,000 for five years at 5% effective annual return.',draft:tvmDefaults},
 {id:'present-lump-v1',label:'Present value',description:'Discount $10,000 five years at 5%, with no payments.',draft:{...tvmDefaults,mode:'pv'}},
 {id:'monthly-payment-v1',label:'Solve monthly deposit',description:'$1,000 today, $2,200 in 12 months, zero growth.',draft:{...tvmDefaults,mode:'pmt',fv:'2200',annual:'0',periods:'12',cadence:'monthly'}},
];
export const tvmPercent=(rate:number)=>`${decimal(Math.abs(rate*100)<0.0000005?0:rate*100,6)}%`;
export function calculateTVM(draft:TVMDraft):{errors:Errors;result:TVMSolution|null;issue?:string;status?:string}{
 const errors:Errors={};const num=(key:'pv'|'fv'|'pmt'|'annual'|'periods',min:number,max:number,integer=false)=>readNumber(draft[key],key,{min,max,integer},errors);
 if(!['annual','monthly'].includes(draft.cadence))return {errors,result:null,issue:'Unknown cadence.'};
 const cadence=draft.cadence==='monthly'?12:1, pv=draft.mode==='pv'?0:num('pv',0,MAX_INPUT_MONEY),fv=draft.mode==='fv'?0:num('fv',0,MAX_INPUT_MONEY),pmt=draft.mode==='pmt'?0:num('pmt',-MAX_INPUT_MONEY,MAX_INPUT_MONEY),annual=draft.mode==='rate'?0:num('annual',-99,100)/100,periods=num('periods',0,50*cadence,true);
 if(Object.keys(errors).length)return {errors,result:null};
 const result=solveTVM({mode:draft.mode,pv,fv,pmt,annual,periods,cadence,timing:draft.timing,direction:draft.direction});
 return result.status==='solved'?{errors,result}:{errors,result:null,issue:result.reason,status:result.status};
}
export function tvmSummary(r:TVMSolution){return ['Northward Meridian - Time Value of Money Workbench',`Solve ${r.mode}; present balance ${money(r.pv)}; ending balance ${money(r.fv)}; signed periodic payment ${money(r.pmt)} (positive deposit, negative withdrawal); effective annual rate ${tvmPercent(r.annual)}; periodic rate ${tvmPercent(r.periodic)}; ${r.periods} ${r.cadence===12?'monthly':'annual'} periods, ${r.timing}-of-period timing.`,r.target===null?'Forward calculation.':`Entered target ${money(r.target)}; ending minus target ${money(r.residual??0)}.${r.mode==='term'?` Earliest whole period, target direction ${r.direction}.`:''}`,`Growth ${money(r.growth)}; FV = PV × growth factor + PMT × annuity factor. No leverage, negative balances, irregular cash flows, taxes, fees or forecast; rate inverse limited to unique nonnegative deposit patterns.`].join('\n');}
export function tvmCsv(r:TVMSolution){return csvText([['period','opening_USD','signed_payment_USD','growth_USD','closing_USD'],[0,r.pv,0,0,r.pv],...r.rows.map(x=>[x.period,x.opening,x.payment,x.growth,x.closing])]);}
