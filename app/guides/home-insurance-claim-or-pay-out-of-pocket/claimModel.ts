export type ClaimInputs = { repair: string; eligible: string; deductible: string; annualExtra: string; years: string };
export const claimDefaults: ClaimInputs = { repair: "3500", eligible: "3000", deductible: "2000", annualExtra: "250", years: "3" };
export function calculateClaim(input: ClaimInputs) {
  const { repair, eligible, deductible, annualExtra, years } = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, value.trim() === "" ? NaN : Number(value)])) as Record<keyof ClaimInputs, number>;
  if (![repair, eligible, deductible, annualExtra].every(v => Number.isFinite(v) && v >= 0 && v <= 10000000) || repair < 0.01) return { error: "Enter nonnegative dollar amounts up to $10,000,000 and a positive repair estimate." };
  if (eligible > repair) return { error: "The entered eligible repair amount cannot exceed the total repair estimate in this model." };
  if (!Number.isInteger(years) || years < 1 || years > 20) return { error: "Enter 1–20 whole years for the hypothetical premium scenario." };
  // Calculate in whole cents to keep equality and signed comparisons stable.
  const cents = (n: number) => Math.round(n * 100);
  if (![repair, eligible, deductible, annualExtra].every(n => Math.abs(n * 100 - cents(n)) < 0.00001)) return { error: "Use dollar amounts rounded to cents." };
  const payout = Math.max(0, cents(eligible) - cents(deductible));
  const extra = cents(annualExtra) * years;
  const repairCents = cents(repair);
  return { result: { payout: payout / 100, repairWithClaim: (repairCents - payout) / 100, extra: extra / 100, claimScenario: (repairCents - payout + extra) / 100, net: (payout - extra) / 100, threshold: payout / 100 / years } };
}
