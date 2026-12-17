import {readToolNumber} from '../../../../lib/tool-ux.ts';
import {calculateGap,type GapInputs} from '../../../guides/is-gap-insurance-worth-it/gapModel.ts';
export const spanishGapDefaults={payoff:'34000',insurancePayout:'29000',gapPrice:'900',apr:'8',remainingMonths:'66',vehicleValue:'29500',deductible:'500',monthlyPayment:'650',annualDepreciation:'12',coversDeductible:'no'};
export type SpanishGapInputs=typeof spanishGapDefaults;
export const spanishGapFields=[
 {key:'payoff',label:'Monto para liquidar el préstamo',unit:'USD',rules:{min:0,max:1e7}},
 {key:'insurancePayout',label:'Pago estimado del seguro',unit:'USD',rules:{min:0,max:1e7}},
 {key:'gapPrice',label:'Precio de GAP',unit:'USD',rules:{min:0,max:1e7}},
 {key:'apr',label:'APR del préstamo',unit:'%',rules:{min:0,max:100}},
 {key:'remainingMonths',label:'Plazo restante',unit:'meses',rules:{min:1,max:120,integer:true}},
 {key:'vehicleValue',label:'Valor estimado del carro',unit:'USD',rules:{min:0,max:1e7}},
 {key:'deductible',label:'Deducible del seguro',unit:'USD',rules:{min:0,max:1e7}},
 {key:'monthlyPayment',label:'Pago mensual del préstamo',unit:'USD',rules:{min:0,max:1e7}},
 {key:'annualDepreciation',label:'Depreciación anual estimada',unit:'%',rules:{min:0,max:100}},
] as const;
export const spanishGapPresets=[{id:'original',label:'Ejemplo original',description:'34,000 USD de saldo; 29,000 USD de pago estimado del seguro.',draft:spanishGapDefaults},{id:'equity',label:'Carro con valor superior a la deuda',description:'18,000 USD de saldo; 21,500 USD de pago estimado; 22,000 USD de valor.',draft:{...spanishGapDefaults,payoff:'18000',insurancePayout:'21500',vehicleValue:'22000'}},{id:'fast',label:'Depreciación más rápida',description:'Mismos datos originales, con depreciación anual ilustrativa del 25 %.',draft:{...spanishGapDefaults,annualDepreciation:'25'}}];
export function calculateSpanishGap(input:SpanishGapInputs){
 const fields=spanishGapFields.map(f=>readToolNumber(input[f.key],f.rules));
 const direct=fields.slice(0,5).some(x=>x.issue!==null)?null:(()=>{
  const [loan,payout,cost,apr,months]=fields.slice(0,5).map(x=>x.value!);
  const rate=apr/1200;
  const monthly=rate===0?cost/months:cost*rate/(-Math.expm1(-months*Math.log1p(rate)));
  const total=monthly*months;
  const exposure=Math.max(0,loan-payout);
  return {loan,payout,cost,months,exposure,monthly,total,interest:Math.max(0,total-cost),ratio:cost>0?exposure/cost:null};
 })();
 const projectionInput:GapInputs={loanBalance:input.payoff,vehicleValue:input.vehicleValue,apr:input.apr,monthlyPayment:input.monthlyPayment,annualDepreciation:input.annualDepreciation,gapCost:input.gapPrice,deductible:input.deductible,monthsToModel:input.remainingMonths,coversDeductible:input.coversDeductible};
 return {direct,projection:calculateGap(projectionInput)};
}
