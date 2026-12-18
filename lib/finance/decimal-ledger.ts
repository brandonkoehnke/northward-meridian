/** Shared fixed-point decimal ledger for bounded note-interest cash flows. */
export const ZERO = BigInt(0);
const ONE = BigInt(1), TEN = BigInt(10);
// 60 decimal places leave ample guard digits for 600 months at <=100% note rate.
const SCALE = TEN ** BigInt(60);
export function ratio(value: number): [bigint, bigint] {
  const [mantissa, exponent = '0'] = String(value).toLowerCase().split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  const digits = BigInt(whole + fraction);
  const shift = Number(exponent) - fraction.length;
  return shift >= 0 ? [digits * TEN ** BigInt(shift), ONE] : [digits, TEN ** BigInt(-shift)];
}
export function fixed(value: number): bigint {
  const [numerator, denominator] = ratio(value);
  const result = numerator * SCALE / denominator;
  if (value > 0 && result === ZERO) throw new RangeError('Amount is below the supported decimal precision.');
  return result;
}
export const num = (value: bigint) => Number(value / SCALE) + Number(value % SCALE) / Number(SCALE);
export const min = (a: bigint, b: bigint) => a < b ? a : b;
export const max0 = (a: bigint) => a > ZERO ? a : ZERO;

export const total = (values: readonly bigint[]) => values.reduce((a,b)=>a+b,ZERO);
export function accrue(opening:bigint,numerator:bigint,divisor:bigint) {
  return (opening*numerator+divisor/BigInt(2))/divisor;
}
