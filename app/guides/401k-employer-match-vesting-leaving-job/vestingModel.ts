export type VestingInputs = { own: string; aBalance: string; aNow: string; aLater: string; bBalance: string; bNow: string; bLater: string };
export const vestingDefaults: VestingInputs = { own: "25000", aBalance: "12000", aNow: "40", aLater: "60", bBalance: "6000", bNow: "25", bLater: "50" };
// Exact cents and basis points, with bounded inputs to keep products safe integers.
const money = (s: string) => /^\d+(?:\.\d{1,2})?$/.test(s.trim()) ? Math.round(Number(s) * 100) : NaN;
const pct = (s: string) => /^\d+(?:\.\d{1,2})?$/.test(s.trim()) ? Math.round(Number(s) * 100) : NaN;
export function compareVesting(input: VestingInputs) {
  const own = money(input.own), a = money(input.aBalance), b = money(input.bBalance);
  const an = pct(input.aNow), al = pct(input.aLater), bn = pct(input.bNow), bl = pct(input.bLater);
  if (![own,a,b].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 1e10)) return { error: "Enter nonnegative balances up to $100 million, with at most two decimal places." };
  if (![an,al,bn,bl].every(n => Number.isSafeInteger(n) && n >= 0 && n <= 10000)) return { error: "Enter confirmed vesting percentages from 0 to 100, with at most two decimal places." };
  if (al < an || bl < bn) return { error: "The later vesting percentage cannot be lower than the current percentage in this fixed-balance model." };
  const vested = (balance: number, basis: number) => Math.round(balance * basis / 10000);
  const aNow = vested(a,an), aLater = vested(a,al), bNow = vested(b,bn), bLater = vested(b,bl);
  const total = own+a+b, now = own+aNow+bNow, later = own+aLater+bLater;
  return { result: { total, now, later, aNow, aLater, bNow, bLater, unvestedNow: total-now, unvestedLater: total-later, gain: later-now } };
}
