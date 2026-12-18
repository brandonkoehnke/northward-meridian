import { MAX_INPUT_MONEY, modelAmount } from '../../../lib/finance/common.ts';
import { inflateAmount, purchasingPower, realAnnualReturn, nominalForRealReturn } from '../../../lib/finance/inflation.ts';
import { readNumber, money, decimal, csvText, type Errors } from '../../../lib/finance/forms.ts';
export const percent=(n:number)=>`${decimal(n*100,6)}%`;
export type RealDraft={mode:'return'|'purchasing'|'required';amount:string;years:string;nominal:string;inflation:string;targetReal:string;spread:string};
export const realDefaults:RealDraft={mode:'return',amount:'10000',years:'1',nominal:'6',inflation:'3',targetReal:'3',spread:'1'};
export const realPresets:readonly {id:string;label:string;description:string;draft:RealDraft}[]=[
 {id:'real-return-v1',label:'Return after inflation',description:'$10,000, 6% annual return, 3% inflation, one year.',draft:realDefaults},
 {id:'future-purchasing-v1',label:'Future purchasing power',description:'$10,000 after ten years at 3% assumed inflation.',draft:{...realDefaults,mode:'purchasing',years:'10'}},
 {id:'required-real-v1',label:'Target real return',description:'Target 3% real return with 2% inflation for five years.',draft:{...realDefaults,mode:'required',inflation:'2',years:'5'}},
];
export type RealRow={month:number;nominal:number;real:number};
export type RealResult={draft:RealDraft;amount:number;years:number;nominal:number;inflation:number;real:number;ending:number;power:number;targetFuture:number;spread:number;rows:RealRow[];scenarios:{label:string;inflation:number;real:number;power:number|null;nominal:number}[]};
function grow(amount:number,rate:number,months:number){return modelAmount(amount*Math.exp(Math.log1p(rate)*months/12));}
export function calculateReal(draft:RealDraft):{errors:Errors;result:RealResult|null;issue?:string}{
 const errors:Errors={};const num=(key:keyof RealDraft,min:number,max:number,integer=false)=>readNumber(draft[key],key,{min,max,integer},errors);
 if(!['return','purchasing','required'].includes(draft.mode))return {errors,result:null,issue:'Select a supported mode.'};
 const amount=num('amount',0,MAX_INPUT_MONEY),years=num('years',0,50,true),inflation=num('inflation',-99,100)/100,spread=num('spread',0,50)/100;
 const entered=draft.mode==='return'?num('nominal',-99,100)/100:draft.mode==='required'?num('targetReal',-99,100)/100:0;
 if(Object.keys(errors).length)return {errors,result:null};
 try{
  const nominal=draft.mode==='required'?nominalForRealReturn(entered,inflation):entered;
  const real=realAnnualReturn(nominal,inflation),months=years*12;
  const rows=Array.from({length:months+1},(_,month)=>{const n=grow(amount,nominal,month);return {month,nominal:n,real:purchasingPower(n,inflation,month)};});
  const last=rows[rows.length-1],targetFuture=inflateAmount(amount,inflation,months);
  const scenarios=[{label:'Lower inflation',inflation:Math.max(-0.99,inflation-spread)},{label:'Base inflation',inflation},{label:'Higher inflation',inflation:Math.min(1,inflation+spread)}].map(s=>{
    const rr=realAnnualReturn(nominal,s.inflation);let power:number|null=null;
    try{power=purchasingPower(last.nominal,s.inflation,months);}catch{ /* An out-of-range alternative does not suppress the valid base case. */ }
    return {...s,real:rr,power,nominal};
  });
  return {errors,result:{draft,amount,years,nominal,inflation,real,ending:last.nominal,power:last.real,targetFuture,spread,rows,scenarios}};
 }catch(error){return {errors,result:null,issue:error instanceof Error?error.message:'Calculation unavailable.'};}
}
export function realSummary(r:RealResult){return ['Northward Meridian - Real Return and Purchasing-Power Calculator',`Mode ${r.draft.mode}; starting/fixed amount ${money(r.amount)}; ${r.years} years; effective nominal return ${percent(r.nominal)}; assumed inflation ${percent(r.inflation)}; real annual return ${percent(r.real)}.`,`Nominal ending/fixed amount ${money(r.ending)}; purchasing power in start-period dollars ${money(r.power)}; future dollars needed to match the entered amount today ${money(r.targetFuture)}.`,`Inflation sensitivity +/- ${decimal(r.spread*100)} percentage points (clipped to -99% and 100%); nominal rate fixed.`,`No live CPI, historical lookup, forecast, taxes, fees or cash flows. Rates are constant assumptions. In purchasing-power mode nominal growth is zero; in required-return mode the nominal rate is solved at the base inflation rate.`].join('\n');}
export function realCsv(r:RealResult){return csvText([['month','nominal_USD','start_period_USD','nominal_annual_percent','inflation_annual_percent','real_annual_percent'],...r.rows.map(row=>[row.month,row.nominal,row.real,r.nominal*100,r.inflation*100,r.real*100])]);}
