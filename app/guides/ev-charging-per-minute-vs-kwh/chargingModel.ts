export type ChargingInputs = { energy:string; rateKwh:string; feeKwh:string; rateMin:string; feeMin:string; averageKw:string };
export const chargingDefaults: ChargingInputs = { energy:"40",rateKwh:"0.45",feeKwh:"2",rateMin:"0.50",feeMin:"4",averageKw:"80" };
const number = (s:string) => /^\d+(?:\.\d{1,6})?$/.test(s.trim()) ? Number(s) : NaN;
export function compareCharging(input:ChargingInputs) {
  const e=number(input.energy), rk=number(input.rateKwh), fk=number(input.feeKwh), rm=number(input.rateMin), fm=number(input.feeMin), kw=number(input.averageKw);
  if (![e,kw].every(n=>Number.isFinite(n)&&n>=0.01&&n<=10000)) return {error:"Enter billed energy and average charging power from 0.01 to 10,000."};
  if (![rk,fk,rm,fm].every(n=>Number.isFinite(n)&&n>=0&&n<=10000)) return {error:"Enter nonnegative rates and fees up to 10,000. Use zero for an absent fee."};
  const minutes=e/kw*60, energyCost=e*rk+fk, timeCost=minutes*rm+fm;
  const difference=energyCost-timeCost, rawBudget=energyCost-fm;
  const budget=Math.abs(rawBudget)<=Number.EPSILON*Math.max(1,energyCost,fm)*4?0:rawBudget;
  // Finite positive crossover only when the time charge varies and its fixed fee is below the energy tariff total.
  const breakMinutes=rm>0&&budget>0 ? budget/rm : null;
  const breakKw=breakMinutes===null?null:e*60/breakMinutes;
  return {result:{minutes,energyCost,timeCost,difference,effectiveEnergy:energyCost/e,effectiveTime:timeCost/e,breakMinutes,breakKw,breakNote:rm===0?"No variable time charge; the time-priced cost is fixed.":budget<=0?"The time-priced fixed fees alone meet or exceed the energy-priced total; no positive charging time makes it cheaper.":"At a shorter billable charging time, the time-priced option is cheaper under these assumptions."}};
}
