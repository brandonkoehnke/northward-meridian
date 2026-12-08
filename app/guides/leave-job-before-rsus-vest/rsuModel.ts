export type RsuInputs = {
  units: string;
  price: string;
  days: string;
  annualGain: string;
  earlyExtra: string;
  lateExtra: string;
  swing: string;
};

export const rsuDefaults: RsuInputs = {
  units: "200", price: "50", days: "90", annualGain: "20000",
  earlyExtra: "0", lateExtra: "0", swing: "20",
};

function number(value: string) {
  return value.trim() === "" ? NaN : Number(value);
}
const bounded = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;
const cents = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function calculateRsu(input: RsuInputs) {
  const units = number(input.units), price = number(input.price), days = number(input.days);
  const annualGain = number(input.annualGain), earlyExtra = number(input.earlyExtra), lateExtra = number(input.lateExtra), swing = number(input.swing);
  if (!bounded(units, 0, 1_000_000) || !bounded(price, 0, 100_000) || !Number.isInteger(days) || !bounded(days, 1, 730) || !bounded(annualGain, -10_000_000, 10_000_000) || !bounded(earlyExtra, 0, 10_000_000) || !bounded(lateExtra, 0, 10_000_000) || !bounded(swing, 0, 100)) {
    return { error: "Enter valid amounts, 1–730 whole waiting days, and a price sensitivity from 0 to 100%. The annual compensation difference can be negative." } as const;
  }
  // Compare both paths over a common horizon that includes the later departure.
  // Only count compensation that differs between paths, before tax.
  const forgone = annualGain * days / 365;
  const extraDifference = lateExtra - earlyExtra;
  const atPrice = (p: number) => ({ price: cents(p), vestValue: cents(units * p), advantage: cents(units * p + extraDifference - forgone) });
  const low = atPrice(price * (1 - swing / 100));
  const base = atPrice(price);
  const high = atPrice(price * (1 + swing / 100));
  const requiredValue = forgone - extraDifference;
  return { result: {
    low, base, high, forgone: cents(forgone), extraDifference: cents(extraDifference),
    breakEvenAnnual: cents((units * price + extraDifference) * 365 / days),
    breakEvenPrice: units > 0 && requiredValue >= 0 ? cents(requiredValue / units) : null,
    priceThresholdReason: units === 0 ? "No additional units: share price does not affect the comparison." : requiredValue < 0 ? "Waiting has a modeled advantage even at a zero share price." : "",
  } } as const;
}
