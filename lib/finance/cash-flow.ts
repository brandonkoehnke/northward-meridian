import { bounded, eventMap, modelAmount, moneyTolerance, ceilCents, invalidSolve,
  MAX_INPUT_MONEY, MAX_PERIODS, MAX_MODEL_MONEY,
  type CashEvent, type FlowTiming, type SolveResult } from './common.ts';
import { periodicFromEffective } from './rates.ts';
import { inflationFactor } from './inflation.ts';

export type CashFlowInput = Readonly<{
  initial: number; recurring: number; rate: number; periods: number;
  timing: FlowTiming; events: readonly CashEvent[];
}>;
export type CashFlowRow = {
  period: number; opening: number; recurring: number; lump: number;
  growth: number; contributions: number; closing: number;
};
export type CashFlowProjection = {
  rows: CashFlowRow[]; closing: number; contributed: number; growth: number;
};
function prepare(input: CashFlowInput) {
  bounded(input.initial, 'Initial balance', 0, MAX_INPUT_MONEY);
  bounded(input.recurring, 'Monthly contribution', 0, MAX_INPUT_MONEY);
  bounded(input.rate, 'Periodic rate', -0.999999, 1);
  bounded(input.periods, 'Months', 0, MAX_PERIODS, true);
  if (input.timing !== 'end' && input.timing !== 'beginning') throw new RangeError('Unknown contribution timing.');
  return eventMap(input.events, input.periods);
}
/** Stable annuity factor, including exact zero and rates very close to zero. */
export function contributionFactor(rate: number, periods: number, timing: FlowTiming): number {
  bounded(rate, 'Periodic rate', -0.999999, 1);
  bounded(periods, 'Months', 0, MAX_PERIODS, true);
  if (timing !== 'end' && timing !== 'beginning') throw new RangeError('Unknown contribution timing.');
  const factor = rate === 0 ? periods : Math.expm1(periods * Math.log1p(rate)) / rate;
  return factor * (timing === 'beginning' ? 1 + rate : 1);
}
function step(input: CashFlowInput, opening: number, period: number, lump: number): CashFlowRow {
  const growth = (opening + (input.timing === 'beginning' ? input.recurring : 0)) * input.rate;
  const contributions = input.recurring + lump;
  const closing = modelAmount(opening + contributions + growth);
  return { period, opening, recurring: input.recurring, lump, growth, contributions, closing };
}
export function projectPeriodicCashFlows(input: CashFlowInput): CashFlowProjection {
  const events = prepare(input);
  const rows: CashFlowRow[] = [];
  let closing = input.initial, contributed = input.initial;
  for (let period = 1; period <= input.periods; period++) {
    const row = step(input, closing, period, events.get(period) ?? 0);
    rows.push(row); closing = row.closing; contributed += row.contributions;
  }
  return { rows, closing, contributed, growth: closing - contributed };
}
/** Search evaluations may exceed the display cap; only a valid final projection is displayed. */
function rawFutureValue(input: CashFlowInput): number {
  const logRate = Math.log1p(input.rate);
  let value = input.initial * Math.exp(input.periods * logRate)
    + input.recurring * contributionFactor(input.rate, input.periods, input.timing);
  for (const event of input.events) value += event.amount * Math.exp((input.periods - event.period) * logRate);
  return value;
}
export function futureValue(input: CashFlowInput): number {
  prepare(input);
  return modelAmount(rawFutureValue(input));
}
export function requiredContribution(input: CashFlowInput, target: number): SolveResult {
  try {
    prepare(input); bounded(target, 'Target', 0, MAX_MODEL_MONEY);
    const withoutRecurring = rawFutureValue({ ...input, recurring: 0 });
    if (withoutRecurring >= target) return { status: 'already-met', value: 0, exact: 0 };
    if (input.periods === 0) return { status: 'no-solution-within-bounds', reason: 'No contribution period is available at month zero.' };
    const factor = contributionFactor(input.rate, input.periods, input.timing);
    const exact = (target - withoutRecurring) / factor;
    if (!Number.isFinite(exact) || exact > MAX_INPUT_MONEY) return { status: 'no-solution-within-bounds', reason: 'The required contribution exceeds $100 million per month.' };
    let value = ceilCents(exact);
    let result = projectPeriodicCashFlows({ ...input, recurring: value });
    if (result.closing + moneyTolerance(target, result.closing) < target) {
      value += 0.01; result = projectPeriodicCashFlows({ ...input, recurring: value });
    }
    if (result.closing + moneyTolerance(target, result.closing) < target) {
      return { status: 'invalid', reason: 'The monthly contribution failed its forward target check.' };
    }
    return { status: 'solved', value, exact, residual: result.closing - target };
  } catch (error) { return invalidSolve(error); }
}
/** Enumerate whole months: a falling balance/inflating target need not be monotone in time. */
export function earliestTargetMonth(input: CashFlowInput, target: number, annualInflation = 0): SolveResult {
  try {
    const events = prepare(input);
    bounded(target, 'Target', 0, MAX_INPUT_MONEY);
    bounded(annualInflation, 'Inflation', -0.99, 1);
    let closing = input.initial;
    if (closing >= target) return { status: 'already-met', value: 0 };
    for (let period = 1; period <= input.periods; period++) {
      closing = step(input, closing, period, events.get(period) ?? 0).closing;
      const adjustedTarget = target * inflationFactor(annualInflation, period);
      if (closing + moneyTolerance(closing, adjustedTarget) >= adjustedTarget) return { status: 'solved', value: period };
    }
    return { status: 'no-solution-within-bounds', reason: `The target is not reached within ${input.periods} months under these assumptions.` };
  } catch (error) { return invalidSolve(error); }
}
/** Unique rate only for nonnegative deposits with at least one growth-exposed dollar. */
export function requiredEffectiveReturn(input: CashFlowInput, target: number): SolveResult {
  try {
    prepare(input); bounded(target, 'Target', 0, MAX_MODEL_MONEY);
    const exposed = input.periods > 0 && (input.initial > 0
      || (input.recurring > 0 && (input.timing === 'beginning' || input.periods > 1))
      || input.events.some(event => event.amount > 0 && event.period < input.periods));
    const evaluate = (annualRate: number) => rawFutureValue({ ...input, rate: periodicFromEffective(annualRate, 12) });
    if (!exposed) {
      const fixed = evaluate(0);
      return Math.abs(fixed - target) <= moneyTolerance(fixed, target)
        ? { status: 'ambiguous/unsupported', reason: 'The target is independent of return: no contribution earns growth before this horizon.' }
        : { status: 'no-solution-within-bounds', reason: 'Changing the return cannot reach this target with these cash-flow dates.' };
    }
    let lo = -0.99, hi = 1;
    const lowValue = evaluate(lo), highValue = evaluate(hi);
    // The closed form and the independently stepped projection can differ by roundoff
    // at a permitted endpoint. Allow only numerical tolerance, not a wider rate domain.
    if (target < lowValue - moneyTolerance(target, lowValue)
      || target > highValue + moneyTolerance(target, highValue)) {
      return { status: 'no-solution-within-bounds', reason: 'No effective annual return between -99% and 100% reaches this target.' };
    }
    for (let iteration = 0; iteration < 100; iteration++) {
      const mid = (lo + hi) / 2;
      if (evaluate(mid) < target) lo = mid; else hi = mid;
    }
    const value = (lo + hi) / 2;
    const verified = projectPeriodicCashFlows({ ...input, rate: periodicFromEffective(value, 12) });
    const residual = verified.closing - target;
    if (Math.abs(residual) > Math.max(1e-6, 64 * Number.EPSILON * Math.max(target, verified.closing))) {
      return { status: 'invalid', reason: 'The inverse result failed its forward residual check.' };
    }
    return { status: 'solved', value, residual };
  } catch (error) { return invalidSolve(error); }
}
