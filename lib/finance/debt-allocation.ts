import { bounded, eventMap, MAX_MODEL_MONEY, MAX_INPUT_MONEY, MAX_PERIODS, type CashEvent } from './common.ts';
import { ZERO, ratio, fixed, num, min, max0, total, accrue } from './decimal-ledger.ts';

export const MAX_DEBTS = 20;
export const debtStrategies = ['avalanche', 'snowball', 'custom'] as const;
export type DebtStrategy = typeof debtStrategies[number];
export type Debt = Readonly<{ id: number; principal: number; rate: number; annualRatePercent?: number; minimum: number }>;
export type DebtInput = Readonly<{ debts: readonly Debt[]; budget: number; periods: number; events: readonly CashEvent[] }>;
export type DebtAccountRow = { id: number; opening: number; interest: number; minimumPaid: number; extraPaid: number; paid: number; interestPaid: number; principalPaid: number; capitalizedInterest: number; closing: number };
export type DebtMonth = { period: number; opening: number; interest: number; paid: number; closing: number; budgetUsed: number; windfallUsed: number; unusedBudget: number; unusedWindfall: number; accounts: DebtAccountRow[]; priority: number[] };
export type DebtProjection = { strategy: DebtStrategy; status: 'paid-off' | 'not-paid-off' | 'infeasible'; payoffMonth: number | null; firstPayoffMonth: number | null; infeasibleMonth: number | null; requiredMinimum: number | null; rows: DebtMonth[]; balance: number; interest: number; paid: number; capitalizedInterest: number; unusedWindfall: number; unusedBudget: number; accounts: { id: number; balance: number; payoffMonth: number | null; interest: number; paid: number; capitalizedInterest: number }[] };
/** Keep balances and cash in fixed-point decimal arithmetic until reporting. */
export function projectDebt(input: DebtInput, strategy: DebtStrategy): DebtProjection {
  if (!debtStrategies.includes(strategy)) throw new RangeError('Unknown allocation strategy.');
  if (input.debts.length < 1 || input.debts.length > MAX_DEBTS) throw new RangeError(`Enter 1 to ${MAX_DEBTS} debts.`);
  bounded(input.budget, 'Monthly budget', 0, MAX_INPUT_MONEY);
  bounded(input.periods, 'Projection horizon', 1, MAX_PERIODS, true);
  eventMap(input.events, input.periods);
  const windfalls = new Map<number,bigint>();
  let totalWindfalls=ZERO;
  for(const event of input.events){const v=fixed(event.amount);windfalls.set(event.period,(windfalls.get(event.period)??ZERO)+v);totalWindfalls+=v;}
  const budget=fixed(input.budget), limit=fixed(MAX_MODEL_MONEY);
  function checked(v:bigint){if(v>limit)throw new RangeError('The projection exceeds the supported $1 trillion balance limit. Shorten the horizon or reduce the amounts/rate.');return v;}
  const ids = new Set<number>();
  const accounts = input.debts.map((debt, order) => {
    bounded(debt.id, 'Debt ID', 1, Number.MAX_SAFE_INTEGER, true);
    if (ids.has(debt.id)) throw new RangeError('Debt IDs must be distinct.');
    ids.add(debt.id);
    bounded(debt.principal, 'Balance', 0, MAX_INPUT_MONEY);
    bounded(debt.rate, 'Monthly note rate', 0, 1 / 12);
    bounded(debt.minimum, 'Fixed monthly minimum', 0, MAX_INPUT_MONEY);
    if(debt.annualRatePercent!==undefined){bounded(debt.annualRatePercent,'Annual note rate',0,100);if(debt.annualRatePercent/1200!==debt.rate)throw new RangeError('Inconsistent note rate.');}
    const [rn,rd]=ratio(debt.annualRatePercent??debt.rate);
    return {debt,order,rn,rd:debt.annualRatePercent===undefined?rd:rd*BigInt(1200),minimum:fixed(debt.minimum),balance:fixed(debt.principal),payoffMonth:debt.principal===0?0:null as number|null,interest:ZERO,paid:ZERO,capitalizedInterest:ZERO};
  });
  let balance=checked(total(accounts.map(a=>a.balance))),interest=ZERO,paid=ZERO,capitalizedInterest=ZERO,usedWindfall=ZERO,unusedBudget=ZERO;
  let infeasibleMonth:number|null=null,requiredMinimum:number|null=null;
  const rows:DebtMonth[]=[];
  for(let period=1;period<=input.periods&&balance>ZERO;period++){
    const opening=balance;
    const monthAccounts=accounts.filter(a=>a.balance>ZERO).map(a=>{
      const accrued=accrue(a.balance,a.rn,a.rd),due=checked(a.balance+accrued),minimumPaid=min(a.minimum,due);
      return {a,opening:a.balance,interest:accrued,due,minimumPaid,remaining:due-minimumPaid,extraPaid:ZERO};
    });
    checked(total(monthAccounts.map(a=>a.due)));
    const minimumTotal=total(monthAccounts.map(a=>a.minimumPaid));
    // A one-off windfall never substitutes for a sustainable recurring budget.
    if(minimumTotal>budget){infeasibleMonth=period;requiredMinimum=num(minimumTotal);break;}
    const windfall=windfalls.get(period)??ZERO;
    let pool=budget-minimumTotal+windfall;
    const order=monthAccounts.filter(a=>a.remaining>ZERO).sort((a,b)=>{
      if(strategy==='custom')return a.a.order-b.a.order;
      const difference=strategy==='avalanche'?b.a.rn*a.a.rd-a.a.rn*b.a.rd:a.remaining-b.remaining;
      return difference===ZERO?a.a.debt.id-b.a.debt.id:difference>ZERO?1:-1;
    });
    for(const a of order){if(pool===ZERO)break;a.extraPaid=min(pool,a.remaining);pool-=a.extraPaid;}
    let actualPaid=ZERO,accrued=ZERO,capitalizedMonth=ZERO;
    const detail=monthAccounts.map(item=>{
      const cash=item.minimumPaid+item.extraPaid,closing=checked(item.remaining-item.extraPaid),interestPaid=min(item.interest,cash),capitalized=max0(item.interest-cash);
      item.a.balance=closing;item.a.interest+=item.interest;item.a.paid+=cash;item.a.capitalizedInterest+=capitalized;
      if(closing===ZERO)item.a.payoffMonth=period;
      actualPaid+=cash;accrued+=item.interest;capitalizedMonth+=capitalized;
      return {id:item.a.debt.id,opening:num(item.opening),interest:num(item.interest),minimumPaid:num(item.minimumPaid),extraPaid:num(item.extraPaid),paid:num(cash),interestPaid:num(interestPaid),principalPaid:num(cash-interestPaid),capitalizedInterest:num(capitalized),closing:num(closing)};
    });
    const budgetUsed=min(budget,actualPaid),windfallUsed=min(windfall,actualPaid-budgetUsed);
    balance=checked(total(accounts.map(a=>a.balance)));interest+=accrued;paid+=actualPaid;capitalizedInterest+=capitalizedMonth;usedWindfall+=windfallUsed;unusedBudget+=budget-budgetUsed;
    rows.push({period,opening:num(opening),interest:num(accrued),paid:num(actualPaid),closing:num(balance),budgetUsed:num(budgetUsed),windfallUsed:num(windfallUsed),unusedBudget:num(budget-budgetUsed),unusedWindfall:num(windfall-windfallUsed),accounts:detail,priority:order.map(a=>a.a.debt.id)});
  }
  const status=infeasibleMonth!==null?'infeasible':balance===ZERO?'paid-off':'not-paid-off';
  const first=accounts.flatMap(a=>a.debt.principal>0&&a.payoffMonth!==null?[a.payoffMonth]:[]);
  return {strategy,status,payoffMonth:status==='paid-off'?rows.length:null,firstPayoffMonth:first.length?Math.min(...first):null,infeasibleMonth,requiredMinimum,rows,balance:num(balance),interest:num(interest),paid:num(paid),capitalizedInterest:num(capitalizedInterest),unusedWindfall:num(totalWindfalls-usedWindfall),unusedBudget:num(unusedBudget),accounts:accounts.map(a=>({id:a.debt.id,balance:num(a.balance),payoffMonth:a.payoffMonth,interest:num(a.interest),paid:num(a.paid),capitalizedInterest:num(a.capitalizedInterest)}))};
}
export function debtBalanceAt(result: DebtProjection, month: number, opening: number) {
  bounded(month, 'Selected month', 0, MAX_PERIODS, true);
  return month === 0 ? opening : result.rows[month - 1]?.closing ?? result.balance;
}
