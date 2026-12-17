import {readToolNumber} from "../../../../lib/tool-ux.ts";

export type RaiseInputs = {
  currency: "USD" | "MXN" | "EUR" | "COP" | "ARS" | "CLP" | "PEN" | "OTHER";
  basis: "gross" | "net";
  current: string;
  offer: string;
  benefits: string;
  commute: string;
  other: string;
  once: string;
  years: string;
  hours: string;
  weeks: string;
  hourValue: string;
  premium: string;
};

export const raiseDefaults: RaiseInputs = {
  currency: "USD", basis: "gross", current: "60000", offer: "68000", benefits: "-1000",
  commute: "150", other: "50", once: "2000", years: "2", hours: "2", weeks: "48", hourValue: "0", premium: "5",
};
export const publicRaiseExamples: readonly {id:string;label:string;draft:RaiseInputs}[] = [
  {id:'higher-costs',label:'Mayores gastos y menos beneficios',draft:raiseDefaults},
  {id:'lower-costs',label:'Menores gastos y mejores beneficios',draft:{...raiseDefaults,offer:'63000',benefits:'1500',commute:'-100',other:'-50',once:'1000',hours:'-1'}},
];
const LIMIT = 1_000_000_000_000;
function num(s: string) { return readToolNumber(s).value ?? NaN; }
const bounded = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;

export function calculateRaise(input: RaiseInputs) {
  const current = num(input.current), offer = num(input.offer), benefits = num(input.benefits);
  const commute = num(input.commute), other = num(input.other), once = num(input.once), years = num(input.years);
  const hours = num(input.hours), weeks = num(input.weeks), hourValue = num(input.hourValue), premium = num(input.premium);
  if (!bounded(current, 0.01, LIMIT) || !bounded(offer, 0, LIMIT) || !bounded(benefits, -LIMIT, LIMIT) || !bounded(commute, -LIMIT, LIMIT) || !bounded(other, -LIMIT, LIMIT) || !bounded(once, 0, LIMIT) || !bounded(years, 0.25, 20) || !bounded(hours, -168, 168) || !bounded(weeks, 0, 52) || !bounded(hourValue, 0, LIMIT) || !bounded(premium, 0, 100)) {
    return { error: "Revise los datos: el sueldo actual debe ser positivo, los gastos únicos no pueden ser negativos, el plazo debe ser de 0,25 a 20 años y el objetivo de aumento de 0 a 100 %. Compruebe también las horas y semanas." } as const;
  }
  const annualCosts = 12 * (commute + other);
  const annualTimeHours = hours * weeks;
  const timeValue = annualTimeHours * hourValue;
  const annualDifference = offer - current + benefits - annualCosts;
  const adjustedDifference = annualDifference - timeValue;
  const annualizedOnce = once / years;
  const rawBreakEven = current - benefits + annualCosts + timeValue + annualizedOnce;
  const breakEven = Math.max(0, rawBreakEven);
  const target = Math.max(0, rawBreakEven + current * premium / 100);
  return { result: {
    annualCosts, annualTimeHours, timeValue, annualDifference, monthlyDifference: annualDifference / 12,
    adjustedDifference, firstYearDifference: annualDifference - once,
    horizonDifference: adjustedDifference * years - once, breakEven, target,
    raisePercent: (breakEven - current) / current * 100,
    paybackMonths: once === 0 ? 0 : annualDifference > 0 ? 12 * once / annualDifference : null,
  } } as const;
}

/** Compare only offers on the same currency, salary basis, current salary and horizon. */
export function compareSpanishOffers(a: RaiseInputs, b: RaiseInputs) {
  const first=calculateRaise(a).result, second=calculateRaise(b).result;
  if(!first || !second || a.currency!==b.currency || a.basis!==b.basis || Number(a.current)!==Number(b.current) || Number(a.years)!==Number(b.years)) return null;
  return {first,second,delta:second.horizonDifference-first.horizonDifference, timeDelta:second.annualTimeHours-first.annualTimeHours};
}
export function spanishRaiseSensitivity(input: RaiseInputs) {
  if(!calculateRaise(input).result) return [];
  return [...new Set([1,2,3,5,10,Number(input.years)])].sort((a,b)=>a-b).flatMap(years=>{
    const result=calculateRaise({...input,years:String(years)}).result;
    return result?[{years,breakEven:result.breakEven,target:result.target,horizonDifference:result.horizonDifference}]:[];
  });
}
