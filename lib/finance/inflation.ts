/** Assumed forward inflation; not historical CPI, a forecast, or a tax model. */
import { bounded, modelAmount, MAX_PERIODS } from './common.ts';
export function inflationFactor(annualInflation: number, months: number): number {
  bounded(annualInflation, 'Annual inflation', -0.99, 1);
  bounded(months, 'Months', 0, MAX_PERIODS, true);
  return Math.exp(Math.log1p(annualInflation) * months / 12);
}
export function inflateAmount(todayAmount: number, annualInflation: number, months: number): number {
  return modelAmount(modelAmount(todayAmount) * inflationFactor(annualInflation, months));
}
export function purchasingPower(futureAmount: number, annualInflation: number, months: number): number {
  return modelAmount(modelAmount(futureAmount) / inflationFactor(annualInflation, months));
}
