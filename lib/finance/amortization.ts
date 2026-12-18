import { bounded, eventMap, modelAmount, moneyTolerance, MAX_INPUT_MONEY, MAX_PERIODS,
  type CashEvent } from './common.ts';

export type AmortizationInput = Readonly<{
  principal: number; rate: number; payment: number; periods: number;
  extra: number; events: readonly CashEvent[];
}>;
export type AmortizationRow = {
  period: number; opening: number; interest: number;
  regular: number; regularPrincipal: number; recurringExtra: number; lumpExtra: number;
  extra: number; extraInterest: number; extraPrincipal: number; capitalizedInterest: number;
  paid: number; netPrincipal: number; closing: number;
};
export type AmortizationResult = {
  status: 'paid-off' | 'not-paid-off'; rows: AmortizationRow[]; balance: number;
  payoffMonth: number | null; interest: number; paid: number; principalRepaid: number;
  capitalizedInterest: number; unusedEventAmount: number; finalPayment: number | null;
};
export function levelPayment(principal: number, rate: number, periods: number): number {
  bounded(principal, 'Principal', 0, MAX_INPUT_MONEY);
  bounded(rate, 'Periodic loan rate', 0, 1);
  bounded(periods, 'Loan term', 1, MAX_PERIODS, true);
  if (rate === 0) return principal / periods;
  return modelAmount(principal * rate / -Math.expm1(-periods * Math.log1p(rate)));
}
function capped(requested: number, due: number): number {
  // Close only floating-point residue, never silently forgive a cent of real debt.
  return requested + moneyTolerance(requested, due) >= due ? due : requested;
}
export function amortizeFixedRate(input: AmortizationInput): AmortizationResult {
  bounded(input.principal, 'Principal', 0, MAX_INPUT_MONEY);
  bounded(input.rate, 'Periodic loan rate', 0, 1);
  bounded(input.payment, 'Regular payment', 0, MAX_INPUT_MONEY);
  bounded(input.extra, 'Recurring extra', 0, MAX_INPUT_MONEY);
  bounded(input.periods, 'Projection horizon', 1, MAX_PERIODS, true);
  const events = eventMap(input.events, input.periods);
  const rows: AmortizationRow[] = [];
  let balance = input.principal, interestTotal = 0, paid = 0, capitalizedInterest = 0, appliedEvents = 0;
  for (let period = 1; period <= input.periods && balance > 0; period++) {
    const opening = balance, interest = opening * input.rate;
    const due = modelAmount(opening + interest);
    const regular = capped(input.payment, due);
    const afterRegular = Math.max(0, due - regular);
    const recurringExtra = capped(input.extra, afterRegular);
    const lumpExtra = capped(events.get(period) ?? 0, Math.max(0, afterRegular - recurringExtra));
    const extra = recurringExtra + lumpExtra;
    const actualPaid = regular + extra;
    const extraInterest = Math.min(extra, Math.max(0, interest - regular));
    const extraPrincipal = extra - extraInterest;
    const capitalized = Math.max(0, interest - actualPaid);
    balance = modelAmount(Math.max(0, due - actualPaid));
    rows.push({ period, opening, interest, regular, regularPrincipal: Math.max(0, regular - interest),
      recurringExtra, lumpExtra, extra, extraInterest, extraPrincipal, capitalizedInterest: capitalized,
      paid: actualPaid, netPrincipal: actualPaid - interest, closing: balance });
    interestTotal += interest; paid += actualPaid; capitalizedInterest += capitalized; appliedEvents += lumpExtra;
  }
  const complete = balance === 0;
  return { status: complete ? 'paid-off' : 'not-paid-off', rows, balance,
    payoffMonth: complete ? rows.length : null, interest: interestTotal, paid,
    principalRepaid: input.principal - balance, capitalizedInterest,
    unusedEventAmount: Math.max(0, input.events.reduce((total, event) => total + event.amount, 0) - appliedEvents),
    finalPayment: complete ? (rows.at(-1)?.paid ?? 0) : null };
}
export function balanceAt(result: AmortizationResult, month: number, principal: number): number {
  bounded(month, 'Selected month', 0, MAX_PERIODS, true);
  if (month === 0) return principal;
  return result.rows[month - 1]?.closing ?? (result.status === 'paid-off' ? 0 : result.balance);
}
