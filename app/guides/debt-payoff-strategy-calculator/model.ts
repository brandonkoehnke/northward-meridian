import { projectDebt, debtStrategies, MAX_DEBTS, type DebtInput, type DebtProjection, type DebtStrategy } from '../../../lib/finance/debt-allocation.ts';
import { MAX_INPUT_MONEY, MAX_PERIODS } from '../../../lib/finance/common.ts';
import { readNumber, readEvents, validateStartMonth, monthLabel, money, decimal, csvText, describeEvents, type EventDraft, type Errors } from '../../../lib/finance/forms.ts';
export type DebtDraftRow = { id: number; balance: string; annualRate: string; minimum: string };
export type DebtDraft = { debts: DebtDraftRow[]; budget: string; strategy: DebtStrategy; horizon: string; startMonth: string; events: EventDraft[] };
export const debtDefaults: DebtDraft = { debts: [{ id: 1, balance: '3000', annualRate: '18', minimum: '0' }], budget: '200', strategy: 'avalanche', horizon: '600', startMonth: '', events: [] };
const comparison: DebtDraft = { ...debtDefaults, debts: [{ id: 1, balance: '1000', annualRate: '12', minimum: '50' }, { id: 2, balance: '2000', annualRate: '24', minimum: '100' }], budget: '300', events: [{ id: 1, month: '3', amount: '400' }] };
export const debtPresets: readonly { id: string; label: string; description: string; draft: DebtDraft }[] = [
  { id: 'single-debt-v1', label: 'Single-debt example', description: '$3,000 at 18% with a $200 monthly payment.', draft: debtDefaults },
  { id: 'two-debt-windfall-v1', label: 'Two debts and windfall', description: '$3,000 across two debts, a $300 budget and $400 extra in month 3.', draft: comparison },
  { id: 'zero-rate-rollover-v1', label: 'Zero-rate rollover', description: '$100 and $200 at 0%, each with a $50 minimum, and $150 monthly.', draft: { ...debtDefaults, debts: [{ id: 1, balance: '100', annualRate: '0', minimum: '50' }, { id: 2, balance: '200', annualRate: '0', minimum: '50' }], budget: '150' } },
];
export const strategyLabel: Record<DebtStrategy, string> = { avalanche: 'Avalanche', snowball: 'Snowball', custom: 'Custom order' };
export const cloneDebt = (draft: DebtDraft): DebtDraft => ({ ...draft, debts: draft.debts.map(d => ({ ...d })), events: draft.events.map(e => ({ ...e })) });
export type DebtResult = { draft: DebtDraft; input: DebtInput; scenarios: DebtProjection[]; selected: DebtProjection; initial: number; enteredMinima: number };
export function calculateDebt(draft: DebtDraft): { errors: Errors; result: DebtResult | null; issue?: string } {
  const errors: Errors = {};
  if (draft.debts.length < 1 || draft.debts.length > MAX_DEBTS) errors.debts = `Enter 1 to ${MAX_DEBTS} debts.`;
  if (!debtStrategies.includes(draft.strategy)) errors.strategy = 'Choose a supported strategy.';
  const debts = draft.debts.slice(0, MAX_DEBTS).map(d => { const annualRatePercent=readNumber(d.annualRate, `debt.${d.id}.annualRate`, { min: 0, max: 100 }, errors); return { id: d.id,
    principal: readNumber(d.balance, `debt.${d.id}.balance`, { min: 0, max: MAX_INPUT_MONEY }, errors),
    annualRatePercent, rate: annualRatePercent / 1200,
    minimum: readNumber(d.minimum, `debt.${d.id}.minimum`, { min: 0, max: MAX_INPUT_MONEY }, errors) }; });
  const budget = readNumber(draft.budget, 'budget', { min: 0, max: MAX_INPUT_MONEY }, errors);
  const periods = readNumber(draft.horizon, 'horizon', { min: 1, max: MAX_PERIODS, integer: true }, errors);
  const events = readEvents(draft.events, periods, errors);
  validateStartMonth(draft.startMonth, errors);
  if (Object.keys(errors).length) return { errors, result: null };
  try {
    const input: DebtInput = { debts, budget, periods, events };
    const scenarios = debtStrategies.map(strategy => projectDebt(input, strategy));
    const infeasible = scenarios.find(s => s.status === 'infeasible');
    if (infeasible) return { errors: { budget: `Month ${infeasible.infeasibleMonth}: the recurring budget cannot cover ${money(infeasible.requiredMinimum!)} of capped minimum payments. A one-off windfall does not resolve the ongoing budget shortfall.` }, result: null };
    return { errors, result: { draft, input, scenarios, selected: scenarios.find(s => s.strategy === draft.strategy)!, initial: debts.reduce((s, d) => s + d.principal, 0), enteredMinima: debts.filter(d => d.principal > 0).reduce((s, d) => s + d.minimum, 0) } };
  } catch (error) { return { errors, result: null, issue: error instanceof Error ? error.message : 'Calculation unavailable.' }; }
}
export function debtSummary(r: DebtResult) {
  const label = (n: number | null) => n === null ? 'Not reached' : monthLabel(r.draft.startMonth, n);
  return ['Northward Meridian - Debt Payoff Strategy Planner (USD)',
    `Initial debt: ${money(r.initial)}; recurring monthly budget: ${money(r.input.budget)}; horizon ${r.input.periods} months.`,
    ...r.input.debts.map(d => `Debt ${d.id}: ${money(d.principal)}, fixed annual interest ${decimal(d.rate * 1200, 8)}%, fixed minimum ${money(d.minimum)}.`),
    `Custom order: ${r.input.debts.map(d => `Debt ${d.id}`).join(', ')}. First payment: ${r.draft.startMonth || 'Not entered'}. End-month windfalls: ${describeEvents(r.input.events)}.`,
    ...r.scenarios.map(s => `${strategyLabel[s.strategy]}: ${s.status}; payoff ${label(s.payoffMonth)}; first initially open debt paid ${label(s.firstPayoffMonth)}; interest accrued ${money(s.interest)}; cash paid ${money(s.paid)}; ending debt ${money(s.balance)}; unpaid interest added ${money(s.capitalizedInterest)}; unused scheduled windfalls ${money(s.unusedWindfall)}; unused regular cash during modeled months ${money(s.unusedBudget)}.`),
    `Selected schedule: ${strategyLabel[r.selected.strategy]}.`,
    ...r.selected.accounts.map(a => `Debt ${a.id}: payoff ${label(a.payoffMonth)}; ending balance ${money(a.balance)}; interest accrued ${money(a.interest)}; paid ${money(a.paid)}.`),
    'Same budget and windfalls in each scenario. Monthly interest = opening balance * annual rate / 12. Minimums first; remaining budget then windfall rolls through priority debts. Snowball ranks post-minimum amounts still due; equal priorities use stable debt IDs. Unpaid interest is capitalized. No new charges, changing rates/minima, fees, daily accrual, grace periods, contractual allocation rules or legal priority claims. Incomplete projections are not lifetime payoff costs. High-precision decimal cash ledger; display rounds to cents. A positive sub-cent balance is not treated as paid off. Private values stay in page memory unless explicitly exported.'
  ].join('\n');
}
export function debtCsv(r: DebtResult) {
  return csvText([['strategy','month','calendar','debt','opening','interest','minimum_paid','extra_paid','total_paid','interest_paid','principal_paid','unpaid_interest_added','closing','month_budget_used','month_windfall_used','month_unused_budget','month_unused_windfall'],
    ...r.scenarios.flatMap(s => s.rows.flatMap(row => [
      [strategyLabel[s.strategy],row.period,monthLabel(r.draft.startMonth,row.period),'All debts',row.opening,row.interest,row.accounts.reduce((a,b)=>a+b.minimumPaid,0),row.accounts.reduce((a,b)=>a+b.extraPaid,0),row.paid,row.accounts.reduce((a,b)=>a+b.interestPaid,0),row.accounts.reduce((a,b)=>a+b.principalPaid,0),row.accounts.reduce((a,b)=>a+b.capitalizedInterest,0),row.closing,row.budgetUsed,row.windfallUsed,row.unusedBudget,row.unusedWindfall],
      ...row.accounts.map(a => [strategyLabel[s.strategy],row.period,monthLabel(r.draft.startMonth,row.period),`Debt ${a.id}`,a.opening,a.interest,a.minimumPaid,a.extraPaid,a.paid,a.interestPaid,a.principalPaid,a.capitalizedInterest,a.closing,'','','',''])
    ]))]);
}
