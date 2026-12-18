/** Bounded numerical contracts shared by the first two financial planners. */
export const MAX_PERIODS = 600;
export const MAX_INPUT_MONEY = 100_000_000;
// Deliberately below the specification's provisional 1e15: preserve sub-cent resolution.
export const MAX_MODEL_MONEY = 1_000_000_000_000;
export const MAX_EVENTS = 120;
export type CashEvent = Readonly<{ period: number; amount: number }>;
export type FlowTiming = 'end' | 'beginning';
export type SolveResult =
  | { status: 'solved' | 'already-met'; value: number; exact?: number; residual?: number }
  | { status: 'no-solution-within-bounds' | 'ambiguous/unsupported' | 'invalid'; reason: string };

export function bounded(value: number, name: string, min: number, max: number, integer = false): number {
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
    throw new RangeError(`${name} must be ${integer ? 'a whole number ' : ''}between ${min} and ${max}.`);
  }
  return value;
}
export function modelAmount(value: number): number {
  if (!Number.isFinite(value) || value < 0 || value > MAX_MODEL_MONEY) {
    throw new RangeError('The projection exceeds the supported $1 trillion balance limit. Shorten the horizon or reduce the amounts/rate.');
  }
  return value;
}
/** Numerical round-off only; this is not a blanket financial error tolerance. */
export function moneyTolerance(...values: number[]): number {
  return Math.max(1e-8, 8 * Number.EPSILON * Math.max(1, ...values.map(Math.abs)));
}
export function ceilCents(value: number): number {
  const cents = value * 100;
  return Math.ceil(cents - 8 * Number.EPSILON * Math.max(1, Math.abs(cents))) / 100;
}
export function eventMap(events: readonly CashEvent[], periods: number): Map<number, number> {
  if (events.length > MAX_EVENTS) throw new RangeError(`Use at most ${MAX_EVENTS} extra-payment events.`);
  const result = new Map<number, number>();
  for (const event of events) {
    bounded(event.period, 'Event month', 1, periods, true);
    bounded(event.amount, 'Event amount', 0, MAX_INPUT_MONEY);
    result.set(event.period, (result.get(event.period) ?? 0) + event.amount);
  }
  return result;
}
export function invalidSolve(error: unknown): SolveResult {
  return { status: 'invalid', reason: error instanceof Error ? error.message : 'Invalid calculation inputs.' };
}
