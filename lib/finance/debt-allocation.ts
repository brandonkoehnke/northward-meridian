import { bounded, eventMap, modelAmount, moneyTolerance, MAX_INPUT_MONEY, MAX_PERIODS, type CashEvent } from './common.ts';

export const MAX_DEBTS = 20;
export const debtStrategies = ['avalanche', 'snowball', 'custom'] as const;
export type DebtStrategy = typeof debtStrategies[number];
export type Debt = Readonly<{ id: number; principal: number; rate: number; minimum: number }>;
export type DebtInput = Readonly<{ debts: readonly Debt[]; budget: number; periods: number; events: readonly CashEvent[] }>;
export type DebtAccountRow = { id: number; opening: number; interest: number; minimumPaid: number; extraPaid: number; paid: number; interestPaid: number; principalPaid: number; capitalizedInterest: number; closing: number };
export type DebtMonth = { period: number; opening: number; interest: number; paid: number; closing: number; budgetUsed: number; windfallUsed: number; unusedBudget: number; unusedWindfall: number; accounts: DebtAccountRow[]; priority: number[] };
export type DebtProjection = { strategy: DebtStrategy; status: 'paid-off' | 'not-paid-off' | 'infeasible'; payoffMonth: number | null; firstPayoffMonth: number | null; infeasibleMonth: number | null; requiredMinimum: number | null; rows: DebtMonth[]; balance: number; interest: number; paid: number; capitalizedInterest: number; unusedWindfall: number; unusedBudget: number; accounts: { id: number; balance: number; payoffMonth: number | null; interest: number; paid: number; capitalizedInterest: number }[] };
const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);
// Same monthly accrual and floating-point payoff convention as amortizeFixedRate.
function cap(request: number, due: number) { return request + moneyTolerance(request, due) >= due ? due : request; }
export function projectDebt(input: DebtInput, strategy: DebtStrategy): DebtProjection {
  if (!debtStrategies.includes(strategy)) throw new RangeError('Unknown allocation strategy.');
  if (input.debts.length < 1 || input.debts.length > MAX_DEBTS) throw new RangeError(`Enter 1 to ${MAX_DEBTS} debts.`);
  bounded(input.budget, 'Monthly budget', 0, MAX_INPUT_MONEY);
  bounded(input.periods, 'Projection horizon', 1, MAX_PERIODS, true);
  const windfalls = eventMap(input.events, input.periods);
  const ids = new Set<number>();
  const accounts = input.debts.map((debt, order) => {
    bounded(debt.id, 'Debt ID', 1, Number.MAX_SAFE_INTEGER, true);
    if (ids.has(debt.id)) throw new RangeError('Debt IDs must be distinct.');
    ids.add(debt.id);
    bounded(debt.principal, 'Balance', 0, MAX_INPUT_MONEY);
    bounded(debt.rate, 'Monthly note rate', 0, 1 / 12);
    bounded(debt.minimum, 'Fixed monthly minimum', 0, MAX_INPUT_MONEY);
    return { debt, order, balance: debt.principal, payoffMonth: debt.principal === 0 ? 0 : null as number | null, interest: 0, paid: 0, capitalizedInterest: 0 };
  });
  let balance = modelAmount(sum(accounts.map(a => a.balance))), interest = 0, paid = 0, capitalizedInterest = 0, usedWindfall = 0, unusedBudget = 0;
  let infeasibleMonth: number | null = null, requiredMinimum: number | null = null;
  const rows: DebtMonth[] = [];
  for (let period = 1; period <= input.periods && balance > 0; period++) {
    const opening = balance;
    const monthAccounts = accounts.filter(a => a.balance > 0).map(a => {
      const accrued = a.balance * a.debt.rate;
      const due = modelAmount(a.balance + accrued);
      const minimumPaid = cap(a.debt.minimum, due);
      return { a, opening: a.balance, interest: accrued, due, minimumPaid, remaining: Math.max(0, due - minimumPaid), extraPaid: 0 };
    });
    modelAmount(sum(monthAccounts.map(a => a.due)));
    const minimumTotal = sum(monthAccounts.map(a => a.minimumPaid));
    // A windfall never substitutes for a sustainable recurring minimum budget.
    if (minimumTotal > input.budget + moneyTolerance(minimumTotal, input.budget)) {
      infeasibleMonth = period; requiredMinimum = minimumTotal; break;
    }
    const windfall = windfalls.get(period) ?? 0;
    let pool = Math.max(0, input.budget - minimumTotal) + windfall;
    const order = monthAccounts.filter(a => a.remaining > 0).sort((a, b) => {
      if (strategy === 'custom') return a.a.order - b.a.order;
      if (strategy === 'avalanche') return b.a.debt.rate - a.a.debt.rate || a.a.debt.id - b.a.debt.id;
      return a.remaining - b.remaining || a.a.debt.id - b.a.debt.id;
    });
    for (const a of order) {
      if (pool <= 0) break;
      a.extraPaid = cap(pool, a.remaining);
      pool = Math.max(0, pool - a.extraPaid);
    }
    const detail = monthAccounts.map(item => {
      const cash = item.minimumPaid + item.extraPaid;
      const closing = modelAmount(Math.max(0, item.remaining - item.extraPaid));
      const interestPaid = Math.min(item.interest, cash);
      const capitalized = Math.max(0, item.interest - cash);
      item.a.balance = closing; item.a.interest += item.interest; item.a.paid += cash; item.a.capitalizedInterest += capitalized;
      if (closing === 0) item.a.payoffMonth = period;
      return { id: item.a.debt.id, opening: item.opening, interest: item.interest, minimumPaid: item.minimumPaid, extraPaid: item.extraPaid, paid: cash, interestPaid, principalPaid: Math.max(0, cash - interestPaid), capitalizedInterest: capitalized, closing };
    });
    const actualPaid = sum(detail.map(a => a.paid)), accrued = sum(detail.map(a => a.interest));
    const budgetUsed = Math.min(input.budget, actualPaid), windfallUsed = Math.min(windfall, Math.max(0, actualPaid - budgetUsed));
    balance = modelAmount(sum(accounts.map(a => a.balance)));
    interest += accrued; paid += actualPaid; capitalizedInterest += sum(detail.map(a => a.capitalizedInterest));
    usedWindfall += windfallUsed; unusedBudget += Math.max(0, input.budget - budgetUsed);
    rows.push({ period, opening, interest: accrued, paid: actualPaid, closing: balance, budgetUsed, windfallUsed, unusedBudget: Math.max(0, input.budget - budgetUsed), unusedWindfall: Math.max(0, windfall - windfallUsed), accounts: detail, priority: order.map(a => a.a.debt.id) });
  }
  const status = infeasibleMonth !== null ? 'infeasible' : balance === 0 ? 'paid-off' : 'not-paid-off';
  const first = accounts.flatMap(a => a.debt.principal > 0 && a.payoffMonth !== null ? [a.payoffMonth] : []);
  return { strategy, status, payoffMonth: status === 'paid-off' ? rows.length : null, firstPayoffMonth: first.length ? Math.min(...first) : null, infeasibleMonth, requiredMinimum, rows, balance, interest, paid, capitalizedInterest,
    unusedWindfall: Math.max(0, sum(input.events.map(e => e.amount)) - usedWindfall), unusedBudget,
    accounts: accounts.map(a => ({ id: a.debt.id, balance: a.balance, payoffMonth: a.payoffMonth, interest: a.interest, paid: a.paid, capitalizedInterest: a.capitalizedInterest })) };
}
export function debtBalanceAt(result: DebtProjection, month: number, opening: number) {
  bounded(month, 'Selected month', 0, MAX_PERIODS, true);
  return month === 0 ? opening : result.rows[month - 1]?.closing ?? result.balance;
}
