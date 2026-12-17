import {readToolNumber} from '../../../lib/tool-ux.ts';
export type GapInputs={loanBalance:string;vehicleValue:string;apr:string;monthlyPayment:string;annualDepreciation:string;gapCost:string;deductible:string;monthsToModel:string;coversDeductible:string};
export const gapDefaults:GapInputs={loanBalance:'30000',vehicleValue:'26000',apr:'6.5',monthlyPayment:'650',annualDepreciation:'12',gapCost:'700',deductible:'500',monthsToModel:'60',coversDeductible:'no'};
export const gapFields=[
 {key:'loanBalance',label:'Current loan payoff',unit:'USD',rules:{min:0,max:1e7}},
 {key:'vehicleValue',label:'Estimated vehicle value today',unit:'USD',rules:{min:0,max:1e7}},
 {key:'apr',label:'Loan APR',unit:'%',rules:{min:0,max:100}},
 {key:'monthlyPayment',label:'Monthly loan payment',unit:'USD',rules:{min:0,max:1e7}},
 {key:'annualDepreciation',label:'Estimated annual depreciation',unit:'%',rules:{min:0,max:100}},
 {key:'gapCost',label:'GAP price',unit:'USD',rules:{min:0,max:1e7}},
 {key:'deductible',label:'Collision/comprehensive deductible',unit:'USD',rules:{min:0,max:1e7}},
 {key:'monthsToModel',label:'Months to project',unit:'months',rules:{min:1,max:120,integer:true}},
] as const;
export function calculateGap(input:GapInputs){
 const values=gapFields.map(f=>readToolNumber(input[f.key],f.rules));
 if(values.some(v=>v.issue!==null)||!['yes','no'].includes(input.coversDeductible))return null;
 const [loan,value,apr,payment,depreciation,cost,deductible,months]=values.map(v=>v.value!);
 const monthlyRate=apr/1200,factor=(1-depreciation/100)**(1/12);
 const rows=[{month:0,loanBalance:loan,vehicleValue:value,gap:Math.max(loan-value,0)}];
 for(let month=1;month<=months;month++){
  const prev=rows[rows.length-1];const loanBalance=Math.max(prev.loanBalance+prev.loanBalance*monthlyRate-payment,0),vehicleValue=prev.vehicleValue*factor;
  rows.push({month,loanBalance,vehicleValue,gap:Math.max(loanBalance-vehicleValue,0)});
 }
 const peak=rows.reduce((a,b)=>b.gap>a.gap?b:a),currentGap=rows[0].gap;
 const underwaterMonths=rows.slice(1).filter(row=>row.gap>0).length;
 const lastUnderwater=[...rows].reverse().find(row=>row.gap>0)?.month??null;
 const deductibleCovered=input.coversDeductible==='yes';
 // Hypothetical eligible total loss today: settlement first reduces the balance.
 // This is not an insurer payout calculation or a policy interpretation.
 const assumedPrimarySettlement=Math.max(value-deductible,0);
 const shortfallWithoutGap=Math.max(loan-assumedPrimarySettlement,0);
 const deductibleShortfall=Math.max(shortfallWithoutGap-currentGap,0);
 const residualWithFullEligibleGap=deductibleCovered?0:deductibleShortfall;
 return {rows,peak,currentGap,underwaterMonths,lastUnderwater,endsUnderwater:rows[rows.length-1].gap>0,cost,months,deductible,deductibleCovered,priceRatio:peak.gap>0?cost/peak.gap*100:null,initialInterest:loan*monthlyRate,payment,loan,value,monthlyRate,factor,assumedPrimarySettlement,shortfallWithoutGap,residualWithFullEligibleGap};
}
export const gapFormula='Loan balance next month = max(0, balance × (1 + APR / 1200) − payment)\nVehicle value next month = value × (1 − annual depreciation / 100)^(1/12)\nLoan-value gap = max(0, balance − vehicle value)';
