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

/** Effective annual rates as decimal fractions; both gross factors must be positive. */
export function realAnnualReturn(nominal: number, inflation: number): number {
  if (!Number.isFinite(nominal) || nominal <= -1 || !Number.isFinite(inflation) || inflation <= -1) throw new RangeError('Annual rates must be finite and exceed -100%.');
  const real = (nominal - inflation) / (1 + inflation);
  if (!Number.isFinite(real) || real <= -1) throw new RangeError('Real return is outside numerical bounds.');
  return real;
}
export function nominalForRealReturn(real: number, inflation: number): number {
  if (!Number.isFinite(real) || real <= -1 || !Number.isFinite(inflation) || inflation <= -1) throw new RangeError('Annual rates must be finite and exceed -100%.');
  const nominal = Math.expm1(Math.log1p(real) + Math.log1p(inflation));
  if (!Number.isFinite(nominal) || nominal <= -1) throw new RangeError('Required nominal return is outside numerical bounds.');
  return nominal;
}
