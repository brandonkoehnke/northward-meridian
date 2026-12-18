/** Accumulation to an entered retirement target, not a drawdown or plan-law model. */
import { bounded, ceilCents, modelAmount, MAX_INPUT_MONEY, MAX_MODEL_MONEY, MAX_PERIODS, type FlowTiming } from './common.ts';
import { periodicFromEffective } from './rates.ts';
import { inflateAmount, purchasingPower } from './inflation.ts';

export type RetirementInput = Readonly<{
  initial: number; target: number; targetBasis: 'future' | 'today' | 'spending'; withdrawalRate: number;
  months: number; annualReturn: number; inflation: number; personal: number; employer: number;
  matchRate: number; matchCap: number; escalation: number; timing: FlowTiming;
}>;
export type RetirementRow = { month: number; opening: number; personal: number; fixedEmployer: number; match: number; growth: number; closing: number; real: number };
export type RetirementProjection = { rows: RetirementRow[]; closing: number; real: number; personalPaid: number; employerPaid: number; growth: number };
export type RetirementNeed = { status: 'solved'; requiredPersonal: number; requiredEmployer: number; requiredTotal: number; additional: number; adjusted: RetirementProjection } | { status: 'no-solution'; reason: string };
export type RetirementResult = { input: RetirementInput; targetFuture: number; targetToday: number; planned: RetirementProjection; shortfall: number; onTrack: boolean; need: RetirementNeed };

function validate(i: RetirementInput) {
  bounded(i.initial, 'Current retirement savings', 0, MAX_INPUT_MONEY);
  bounded(i.target, 'Entered target', 0, MAX_INPUT_MONEY);
  bounded(i.months, 'Months until retirement', 0, MAX_PERIODS, true);
  bounded(i.annualReturn, 'Effective annual return', -0.99, 1);
  bounded(i.inflation, 'Annual inflation', -0.99, 1);
  bounded(i.personal, 'Starting personal monthly contribution', 0, MAX_INPUT_MONEY);
  bounded(i.employer, 'Fixed employer monthly contribution', 0, MAX_INPUT_MONEY);
  bounded(i.matchRate, 'Employer match rate', 0, 1);
  bounded(i.matchCap, 'Eligible personal contribution cap', 0, MAX_INPUT_MONEY);
  bounded(i.escalation, 'Annual personal contribution increase', 0, 0.5);
  if (!['future', 'today', 'spending'].includes(i.targetBasis)) throw new RangeError('Choose a supported target basis.');
  if (i.targetBasis === 'spending') bounded(i.withdrawalRate, 'Illustrative withdrawal rate', 0.001, 1);
  if (i.timing !== 'end' && i.timing !== 'beginning') throw new RangeError('Choose a supported contribution timing.');
}
function employerMatch(i: RetirementInput, personal: number) { return i.matchRate * Math.min(personal, i.matchCap); }
function paid(i: RetirementInput, start: number, month: number) {
  const personal = start * Math.exp(Math.floor((month - 1) / 12) * Math.log1p(i.escalation));
  return { personal, fixedEmployer: i.employer, match: employerMatch(i, personal) };
}
function projection(i: RetirementInput, start: number): RetirementProjection {
  const rate = periodicFromEffective(i.annualReturn, 12);
  const rows: RetirementRow[] = [];
  let closing = i.initial, personalPaid = 0, employerPaid = 0, growthTotal = 0;
  for (let month = 1; month <= i.months; month++) {
    const opening = closing, p = paid(i, start, month);
    const total = modelAmount(p.personal + p.fixedEmployer + p.match);
    const growth = (opening + (i.timing === 'beginning' ? total : 0)) * rate;
    closing = modelAmount(opening + total + growth);
    personalPaid = modelAmount(personalPaid + p.personal);
    employerPaid = modelAmount(employerPaid + p.fixedEmployer + p.match);
    growthTotal += growth;
    rows.push({ month, opening, ...p, growth, closing, real: purchasingPower(closing, i.inflation, month) });
  }
  if (!Number.isFinite(growthTotal) || Math.abs(growthTotal) > MAX_MODEL_MONEY) throw new RangeError('Modeled cumulative growth is outside the supported balance range.');
  return { rows, closing, real: purchasingPower(closing, i.inflation, i.months), personalPaid, employerPaid, growth: growthTotal };
}
/** Evaluate a monotone target without clipping search candidates to the display cap. */
function rawEnd(i: RetirementInput, start: number): number {
  const rate = periodicFromEffective(i.annualReturn, 12);
  let balance = i.initial;
  for (let month = 1; month <= i.months; month++) {
    const p = paid(i, start, month), total = p.personal + p.fixedEmployer + p.match;
    balance += total + (balance + (i.timing === 'beginning' ? total : 0)) * rate;
  }
  return balance;
}
// Only absorb arithmetic round-off; do not treat a material shortfall as funded.
function meets(balance: number, target: number) { return balance >= target - 8 * Number.EPSILON * Math.max(1, balance, target); }
function solveNeed(i: RetirementInput, target: number, planned: RetirementProjection): RetirementNeed {
  const noSolution = (reason: string): RetirementNeed => ({ status: 'no-solution', reason });
  if (!i.months && !meets(i.initial, target)) return noSolution('No future contribution periods remain. The target cannot be reached by monthly contributions.');
  let cents = 0;
  if (!meets(rawEnd(i, 0), target)) {
    let low = 0, high = MAX_INPUT_MONEY * 100;
    if (!meets(rawEnd(i, high / 100), target)) return noSolution('The required starting personal contribution exceeds the supported $100 million monthly input limit.');
    // Search integer cents: the lower endpoint is insufficient and the upper endpoint meets the target.
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2);
      if (meets(rawEnd(i, mid / 100), target)) high = mid; else low = mid;
    }
    cents = high;
  }
  const requiredPersonal = cents / 100;
  const requiredEmployer = i.months ? i.employer + employerMatch(i, requiredPersonal) : 0;
  const proposedAdditional = meets(planned.closing, target) ? 0 : ceilCents(Math.max(0, requiredPersonal - i.personal));
  const nextPersonal = Math.min(MAX_INPUT_MONEY, i.personal + proposedAdditional);
  try {
    const adjusted = proposedAdditional === 0 ? planned : projection(i, nextPersonal);
    if (!meets(adjusted.closing, target)) return noSolution('The rounded contribution could not be verified against the target at supported precision.');
    return { status: 'solved', requiredPersonal, requiredEmployer, requiredTotal: requiredPersonal + requiredEmployer, additional: nextPersonal - i.personal, adjusted };
  } catch (error) {
    return noSolution(error instanceof Error ? error.message : 'The required contribution projection is outside supported bounds.');
  }
}
export function retirementPlan(input: RetirementInput): RetirementResult {
  validate(input);
  const todayTarget = input.targetBasis === 'spending' ? modelAmount(input.target / input.withdrawalRate) : input.target;
  const targetFuture = input.targetBasis === 'future' ? todayTarget : inflateAmount(todayTarget, input.inflation, input.months);
  const targetToday = input.targetBasis === 'future' ? purchasingPower(todayTarget, input.inflation, input.months) : todayTarget;
  const planned = projection(input, input.personal), onTrack = meets(planned.closing, targetFuture);
  return { input, targetFuture, targetToday, planned, onTrack, shortfall: onTrack ? 0 : targetFuture - planned.closing, need: solveNeed(input, targetFuture, planned) };
}
