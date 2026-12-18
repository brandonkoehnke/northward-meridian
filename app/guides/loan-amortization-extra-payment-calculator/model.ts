import { levelPayment, balanceAt, type AmortizationInput, type AmortizationResult } from '../../../lib/finance/amortization.ts';
import { MAX_INPUT_MONEY, MAX_PERIODS } from '../../../lib/finance/common.ts';
import { amortizeLevelTerm } from '../../../lib/finance/fixed-term.ts';
import { amortizeEnteredPayment, minimumLevelPayment } from '../../../lib/finance/entered-loan.ts';
import { readNumber, readEvents, validateStartMonth, monthLabel, money, decimal, csvText, describeEvents,
  type EventDraft, type Errors } from '../../../lib/finance/forms.ts';
export type LoanDraft = {
  mode: 'term' | 'payment'; principal: string; annualRate: string; term: string; payment: string;
  extra: string; horizon: string; inspectMonth: string; targetTerm: string; startMonth: string; events: EventDraft[];
};
export const loanDefaults: LoanDraft = {
  mode: 'term', principal: '12000', annualRate: '12', term: '12', payment: '1066.19',
  extra: '0', horizon: '600', inspectMonth: '12', targetTerm: '', startMonth: '', events: [],
};
export const loanPresets: readonly { id: string; label: string; description: string; draft: LoanDraft }[] = [
  { id: 'standard-loan-v1', label: 'Standard loan example', description: '$12,000, a 12% note rate, and 12 monthly payments.', draft: { ...loanDefaults } },
  { id: 'extra-payment-v1', label: 'One-off extra example', description: 'The same loan with an additional $500 in month 3.', draft: { ...loanDefaults, events: [{ id: 1, month: '3', amount: '500' }] } },
  { id: 'zero-interest-v1', label: 'Zero-interest example', description: '$12,000 at 0%, with $100 extra each month.', draft: { ...loanDefaults, annualRate: '0', extra: '100' } },
];
export function cloneLoan(draft: LoanDraft): LoanDraft { return { ...draft, events: draft.events.map(event => ({ ...event })) }; }
export type LoanResult = {
  draft: LoanDraft; input: AmortizationInput; baseline: AmortizationResult; accelerated: AmortizationResult;
  annualRate: number; inspectMonth: number; baselineBalance: number; acceleratedBalance: number;
  interestSaved: number | null; monthsSaved: number | null; targetTerm: number | null; targetPayment: number | null;
};
export function calculateLoan(draft: LoanDraft): { errors: Errors; result: LoanResult | null; issue?: string } {
  const errors: Errors = {};
  if (!['term', 'payment'].includes(draft.mode)) errors.mode = 'Choose a supported payment mode.';
  const principal = readNumber(draft.principal, 'principal', { min: 0.01, max: MAX_INPUT_MONEY }, errors);
  const annualRatePercent = readNumber(draft.annualRate, 'annualRate', { min: 0, max: 100 }, errors);
  const annualRate = annualRatePercent / 100;
  const term = draft.mode === 'term' ? readNumber(draft.term, 'term', { min: 1, max: MAX_PERIODS, integer: true }, errors) : 12;
  const enteredPayment = draft.mode === 'payment' ? readNumber(draft.payment, 'payment', { min: 0, max: MAX_INPUT_MONEY }, errors) : 0;
  const horizon = draft.mode === 'payment' ? readNumber(draft.horizon, 'horizon', { min: 1, max: MAX_PERIODS, integer: true }, errors) : MAX_PERIODS;
  const extra = readNumber(draft.extra, 'extra', { min: 0, max: MAX_INPUT_MONEY }, errors);
  const inspectMonth = readNumber(draft.inspectMonth, 'inspectMonth', { min: 0, max: horizon, integer: true }, errors);
  const targetTerm = draft.targetTerm.trim() ? readNumber(draft.targetTerm, 'targetTerm', { min: 1, max: MAX_PERIODS, integer: true }, errors) : null;
  const events = readEvents(draft.events, horizon, errors);
  validateStartMonth(draft.startMonth, errors);
  if (Object.keys(errors).length) return { errors, result: null };
  try {
    // Subnormal rates can lose precision in the level-payment formula.
    // At this cutoff even the maximum balance/horizon accrues far below a cent.
    const rawRate = annualRatePercent / 1200;
    const rate = rawRate < 1e-250 ? 0 : rawRate;
    const payment = draft.mode === 'term' ? levelPayment(principal, rate, term) : enteredPayment;
    const input: AmortizationInput = { principal, rate, payment, periods: horizon, extra, events };
    // Keep the known term as an independent constraint; an extreme derived
    // payment can round to interest-only in binary floating point. Never
    // infer that term from a separately entered contractual payment.
    const schedule = (plan: AmortizationInput) => draft.mode === 'term'
      ? amortizeLevelTerm({ ...plan, term })
      : amortizeEnteredPayment({ ...plan, annualRatePercent });
    const baseline = schedule({ ...input, extra: 0, events: [] });
    const accelerated = schedule(input);
    const bothPaid = baseline.status === 'paid-off' && accelerated.status === 'paid-off';
    const targetPayment = targetTerm === null ? null : minimumLevelPayment(principal, annualRatePercent, targetTerm);
    return { errors, result: { draft, input, baseline, accelerated, annualRate, inspectMonth,
      baselineBalance: balanceAt(baseline, inspectMonth, principal), acceleratedBalance: balanceAt(accelerated, inspectMonth, principal),
      interestSaved: bothPaid ? baseline.interest - accelerated.interest : null,
      monthsSaved: bothPaid ? baseline.payoffMonth! - accelerated.payoffMonth! : null, targetTerm, targetPayment } };
  } catch (error) { return { errors, result: null, issue: error instanceof Error ? error.message : 'Calculation unavailable.' }; }
}
export function loanSummary(result: LoanResult): string {
  const r = result, a = r.accelerated, b = r.baseline;
  return [
    'Northward Meridian - Loan Amortization and Extra-Payment Planner (USD)',
    `Starting principal: ${money(r.input.principal)}; annual note rate: ${decimal(r.annualRate * 100, 8)}%; monthly note rate: ${decimal(r.input.rate * 100, 8)}%.`,
    `Payment source: ${r.draft.mode === 'term' ? 'derived from ' + r.draft.term + ' months (unrounded internally)' : 'entered contractual payment'}; regular payment: ${money(r.input.payment)}.`,
    `Recurring extra: ${money(r.input.extra)}; end-month one-off extras: ${describeEvents(r.input.events)}.`,
    `First modeled payment month: ${r.draft.startMonth || 'Not entered'}; horizon cap: ${r.input.periods} months.`,
    `Baseline: ${b.status}; payoff ${b.payoffMonth === null ? 'not reached' : monthLabel(r.draft.startMonth, b.payoffMonth)}; interest accrued ${money(b.interest)}; ending balance ${money(b.balance)}.`,
    `With extras: ${a.status}; payoff ${a.payoffMonth === null ? 'not reached' : monthLabel(r.draft.startMonth, a.payoffMonth)}; interest accrued ${money(a.interest)}; ending balance ${money(a.balance)}.`,
    r.interestSaved === null ? 'Lifetime savings unavailable: at least one scenario is not paid within the horizon.' : `Interest avoided: ${money(r.interestSaved)}; months saved: ${r.monthsSaved}.`,
    `Actual total cash paid with extras: ${money(a.paid)}; final payment: ${a.finalPayment === null ? 'not reached' : money(a.finalPayment)}; unused planned one-off cash: ${money(a.unusedEventAmount)}.`,
    `Balances at ${monthLabel(r.draft.startMonth, r.inspectMonth)}: baseline ${money(r.baselineBalance)}; with extras ${money(r.acceleratedBalance)}.`,
    r.targetPayment === null ? '' : `Independent ${r.targetTerm}-month payoff payment without extras: ${money(r.targetPayment)} (minimum sufficient cent verified against the payment equation).`,
    `Unpaid interest added to balance in the extra-payment scenario: ${money(a.capitalizedInterest)}. Capitalization is a simplified model assumption, not a lender rule.`,
    'Fixed-rate monthly model, end-month payments, full internal precision and display rounded to cents. Extras cover unpaid interest before principal. No daily accrual, fees, penalties, escrow, precomputed interest or lender allocation rules. This is not a payoff quote.',
    'Private inputs stay in page memory; this exported summary contains entered financial values.',
  ].filter(Boolean).join('\n');
}
export function loanCsv(result: LoanResult): string {
  const header = ['scenario', 'period', 'month', 'opening_usd', 'interest_accrued_usd', 'regular_paid_usd', 'regular_principal_usd', 'recurring_extra_paid_usd', 'one_off_paid_usd', 'extra_to_interest_usd', 'extra_to_principal_usd', 'unpaid_interest_added_usd', 'total_paid_usd', 'net_principal_reduction_usd', 'closing_usd', 'annual_note_rate'];
  return csvText([header, ...(['baseline', 'accelerated'] as const).flatMap(name => result[name].rows.map(row => [name, row.period, monthLabel(result.draft.startMonth, row.period), row.opening, row.interest, row.regular, row.regularPrincipal, row.recurringExtra, row.lumpExtra, row.extraInterest, row.extraPrincipal, row.capitalizedInterest, row.paid, row.netPrincipal, row.closing, result.annualRate]))]);
}
