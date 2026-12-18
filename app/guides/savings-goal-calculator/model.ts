import { projectPeriodicCashFlows, requiredContribution, earliestTargetMonth, requiredEffectiveReturn,
  type CashFlowInput, type CashFlowProjection } from '../../../lib/finance/cash-flow.ts';
import { periodicFromEffective } from '../../../lib/finance/rates.ts';
import { inflateAmount, purchasingPower } from '../../../lib/finance/inflation.ts';
import { MAX_INPUT_MONEY, MAX_PERIODS, type SolveResult } from '../../../lib/finance/common.ts';
import { readNumber, readEvents, validateStartMonth, monthLabel, money, decimal, csvText, describeEvents,
  type EventDraft, type Errors } from '../../../lib/finance/forms.ts';

export type SavingsMode = 'contribution' | 'growth' | 'date' | 'return';
export type SavingsDraft = {
  mode: SavingsMode; initial: string; monthly: string; target: string; months: string;
  annualRate: string; timing: 'end' | 'beginning'; inflation: string; todayTarget: boolean;
  rateRange: string; startMonth: string; events: EventDraft[];
};
export const savingsDefaults: SavingsDraft = {
  mode: 'contribution', initial: '2000', monthly: '400', target: '20000', months: '36',
  annualRate: '4', timing: 'end', inflation: '0', todayTarget: false,
  rateRange: '2', startMonth: '', events: [],
};
const oracle = { ...savingsDefaults, initial: '1000', monthly: '100', target: '3000', months: '12', annualRate: '12.68250301319697' };
export const savingsPresets: readonly { id: string; label: string; description: string; draft: SavingsDraft }[] = [
  { id: 'compound-growth-v1', label: 'Compound-growth example', description: 'A synthetic 1% monthly rate: $1,000 plus $100 a month. Not a return forecast.', draft: { ...oracle, mode: 'growth' } },
  { id: 'monthly-target-v1', label: 'Monthly target example', description: 'Solve the monthly contribution for a $3,000 target over 12 months.', draft: { ...oracle, mode: 'contribution' } },
  { id: 'zero-growth-v1', label: 'Zero-growth example', description: 'A $20,000 target with a $2,000 starting balance and no assumed return.', draft: { ...savingsDefaults, annualRate: '0' } },
];
export function cloneSavings(draft: SavingsDraft): SavingsDraft {
  return { ...draft, events: draft.events.map(event => ({ ...event })) };
}
export type SavingsResult = {
  draft: SavingsDraft; input: CashFlowInput; projection: CashFlowProjection; annualRate: number;
  monthly: number; inflation: number; goal: number | null; nominalGoal: number | null;
  months: number; horizon: number; range: number; solution: SolveResult | null; ignoredEvents: number;
};
export function calculateSavings(draft: SavingsDraft): { errors: Errors; result: SavingsResult | null; issue?: string } {
  const errors: Errors = {};
  if (!['contribution', 'growth', 'date', 'return'].includes(draft.mode)) errors.mode = 'Choose a supported calculation.';
  if (!['end', 'beginning'].includes(draft.timing)) errors.timing = 'Choose a contribution timing.';
  const initial = readNumber(draft.initial, 'initial', { min: 0, max: MAX_INPUT_MONEY }, errors);
  const monthly = draft.mode === 'contribution' ? 0 : readNumber(draft.monthly, 'monthly', { min: 0, max: MAX_INPUT_MONEY }, errors);
  const goal = draft.mode === 'growth' ? null : readNumber(draft.target, 'target', { min: 0, max: MAX_INPUT_MONEY }, errors);
  const months = readNumber(draft.months, 'months', { min: 0, max: MAX_PERIODS, integer: true }, errors);
  const annualRate = draft.mode === 'return' ? 0 : readNumber(draft.annualRate, 'annualRate', { min: -99, max: 100 }, errors) / 100;
  const inflation = draft.todayTarget && goal !== null ? readNumber(draft.inflation, 'inflation', { min: -99, max: 100 }, errors) / 100 : 0;
  const range = readNumber(draft.rateRange, 'rateRange', { min: 0, max: 50 }, errors) / 100;
  const events = readEvents(draft.events, months, errors);
  validateStartMonth(draft.startMonth, errors);
  if (Object.keys(errors).length) return { errors, result: null };
  try {
    const input: CashFlowInput = { initial, recurring: monthly, rate: periodicFromEffective(annualRate, 12), periods: months, timing: draft.timing, events };
    const nominalGoal = goal === null || draft.mode === 'date' ? null : inflateAmount(goal, inflation, months);
    let solution: SolveResult | null = null, actualMonthly = monthly, actualAnnual = annualRate, actualMonths = months;
    if (draft.mode === 'contribution') {
      solution = requiredContribution(input, nominalGoal!);
      if (!('value' in solution)) return { errors, result: null, issue: solution.reason };
      actualMonthly = solution.value;
    } else if (draft.mode === 'return') {
      solution = requiredEffectiveReturn(input, nominalGoal!);
      if (!('value' in solution)) return { errors, result: null, issue: solution.reason };
      actualAnnual = solution.value;
    } else if (draft.mode === 'date') {
      solution = earliestTargetMonth(input, goal!, inflation);
      if (solution.status === 'invalid') return { errors, result: null, issue: solution.reason };
      if ('value' in solution) actualMonths = solution.value;
    }
    const finalInput = { ...input, recurring: actualMonthly, rate: periodicFromEffective(actualAnnual, 12) };
    const projection = projectPeriodicCashFlows({ ...finalInput, periods: actualMonths, events: events.filter(event => event.period <= actualMonths) });
    return { errors, result: { draft, input: finalInput, projection, annualRate: actualAnnual,
      monthly: actualMonthly, inflation, goal, nominalGoal: goal === null ? null : inflateAmount(goal, inflation, actualMonths),
      months: actualMonths, horizon: months, range, solution,
      ignoredEvents: events.filter(event => event.period > actualMonths).length } };
  } catch (error) { return { errors, result: null, issue: error instanceof Error ? error.message : 'Calculation unavailable.' }; }
}
export type SavingsScenario = { label: string; rate: number; balance: number | null; contribution: number | null; targetMonth: string; issue?: string };
export function savingsScenarios(result: SavingsResult): SavingsScenario[] {
  return [['Lower', result.annualRate - result.range], ['Base', result.annualRate], ['Higher', result.annualRate + result.range]].map(([label, raw]) => {
    const rate = Number(raw);
    if (rate < -0.99 || rate > 1) return { label: String(label), rate, balance: null, contribution: null, targetMonth: 'Outside rate bounds' };
    try {
      const input = { ...result.input, rate: periodicFromEffective(rate, 12) };
      const balance = projectPeriodicCashFlows(input).closing;
      if (result.goal === null) return { label: String(label), rate, balance, contribution: null, targetMonth: 'No target in growth mode' };
      const required = requiredContribution(input, inflateAmount(result.goal, result.inflation, result.horizon));
      const reached = earliestTargetMonth(input, result.goal, result.inflation);
      return { label: String(label), rate, balance, contribution: 'value' in required ? required.value : null,
        targetMonth: 'value' in reached ? monthLabel(result.draft.startMonth, reached.value) : 'Not reached in horizon' };
    } catch (error) { return { label: String(label), rate, balance: null, contribution: null, targetMonth: 'Model limit', issue: String(error) }; }
  });
}
export function contributionSensitivity(result: SavingsResult): { monthly: number; balance: number | null }[] {
  return [0.75, 1, 1.25].map(factor => {
    const monthly = Math.round(result.monthly * factor * 100) / 100;
    try { return { monthly, balance: projectPeriodicCashFlows({ ...result.input, recurring: monthly }).closing }; }
    catch { return { monthly, balance: null }; }
  });
}
export function savingsSummary(result: SavingsResult): string {
  const r = result;
  return [
    'Northward Meridian - Savings Goal and Target-Date Planner (USD)',
    `Mode: ${r.draft.mode}; modeled result: ${monthLabel(r.draft.startMonth, r.months)} (${r.months} months).`,
    `Initial: ${money(r.input.initial)}; monthly contribution: ${money(r.monthly)}; timing: ${r.input.timing} of month.`,
    `Effective annual growth: ${decimal(r.annualRate * 100, 10)}%; monthly equivalent: ${decimal(r.input.rate * 100, 10)}%.`,
    `First modeled month: ${r.draft.startMonth || 'Not entered'}; maximum/planned horizon: ${r.horizon} months.`,
    `End-month one-off contributions: ${describeEvents(r.input.events)}.`,
    r.goal === null ? 'Growth mode: no target assessed.' : `Target: ${money(r.goal)} ${r.draft.todayTarget ? "in today's dollars" : 'future nominal dollars'}; assumed inflation: ${decimal(r.inflation * 100)}%; target at result month: ${money(r.nominalGoal!)}.`,
    `Ending balance: ${money(r.projection.closing)}; total contributed including initial balance: ${money(r.projection.contributed)}; growth: ${money(r.projection.growth)}.`,
    r.draft.todayTarget && r.goal !== null ? `Purchasing power at result month: ${money(purchasingPower(r.projection.closing, r.inflation, r.months))} in start-period dollars.` : '',
    r.solution ? `Solve status: ${r.solution.status}${'reason' in r.solution ? ': ' + r.solution.reason : ''}.` : '',
    r.ignoredEvents ? `${r.ignoredEvents} planned later events are not included after the reached target month.` : '',
    'Hypothetical constant rates, not forecasts. No taxes, fees, volatility or daily accrual. One-off deposits occur at month end. Full internal precision; displayed currency rounded to cents. Required monthly contributions round up to cents and are forward-checked.',
    'Private inputs remain in page memory. This copied/printed/downloaded summary contains entered financial values.',
  ].filter(Boolean).join('\n');
}
export function savingsCsv(result: SavingsResult): string {
  return csvText([
    ['period', 'month', 'opening_usd', 'growth_usd', 'recurring_usd', 'one_off_usd', 'closing_usd', 'effective_annual_rate', 'recurring_timing', 'initial_usd'],
    [0, 'Start', result.input.initial, 0, 0, 0, result.input.initial, result.annualRate, result.input.timing, result.input.initial],
    ...result.projection.rows.map(row => [row.period, monthLabel(result.draft.startMonth, row.period), row.opening, row.growth, row.recurring, row.lump, row.closing, result.annualRate, result.input.timing, result.input.initial]),
  ]);
}
