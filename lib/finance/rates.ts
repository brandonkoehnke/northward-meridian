/** Rates are decimal fractions, not percentages. No fee-inclusive borrowing APR here. */
import { bounded } from './common.ts';
function frequency(periodsPerYear: number) {
  return bounded(periodsPerYear, 'Compounding periods per year', 1, 366, true);
}
export function effectiveAnnual(nominalAnnual: number, periodsPerYear: number): number {
  const m = frequency(periodsPerYear);
  if (!Number.isFinite(nominalAnnual) || nominalAnnual <= -m) throw new RangeError('Invalid nominal rate.');
  const result = Math.expm1(m * Math.log1p(nominalAnnual / m));
  if (!Number.isFinite(result)) throw new RangeError('Rate conversion overflow.');
  return result;
}
export function periodicFromEffective(effectiveAnnualRate: number, periodsPerYear: number): number {
  const m = frequency(periodsPerYear);
  if (!Number.isFinite(effectiveAnnualRate) || effectiveAnnualRate <= -1) throw new RangeError('Effective annual rate must exceed -100%.');
  return Math.expm1(Math.log1p(effectiveAnnualRate) / m);
}
export function nominalFromEffective(effectiveAnnualRate: number, periodsPerYear: number): number {
  return frequency(periodsPerYear) * periodicFromEffective(effectiveAnnualRate, periodsPerYear);
}
