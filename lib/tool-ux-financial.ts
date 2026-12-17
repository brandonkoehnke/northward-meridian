/** Helpers for the C1 financial examples. Engines remain the source of truth. */
import { calculate as mortgage, type Inputs as MortgageInputs } from '../app/guides/mortgage-discount-points-break-even/model.ts';
import { readToolNumber } from './tool-ux.ts';

export function decimalError(value:string,min:number,max:number,integer=false,precision=8,signed=true):string|undefined {
  const grammar = new RegExp(`^${signed ? '-?' : ''}\\d+(?:\\.\\d{1,${precision}})?$`);
  if(!grammar.test(value.trim())) return `Enter a decimal number with at most ${precision} decimal places.`;
  const parsed=readToolNumber(value,{min,max,integer});
  if(parsed.issue==='integer')return 'Enter a whole number.';
  if(parsed.issue)return `Enter a value from ${min} to ${max}.`;
  return undefined;
}

/** Compare equivalent exit dates, holding all other inputs constant. No extrapolation. */
export function mortgageHoldingSensitivity(input:MortgageInputs) {
  if(!mortgage(input).result) return [];
  const term=Number(input.years)*12;
  const months=[...new Set([0,12,36,60,120,term,Number(input.months)].filter(n=>n<=term))].sort((a,b)=>a-b);
  return months.flatMap(month=>{
    const output=mortgage({...input,months:String(month)}).result;
    return output ? [{month,net:output.net}] : [];
  });
}
