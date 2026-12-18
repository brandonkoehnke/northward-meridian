import { readNumber, money, decimal, csvText, type Errors } from '../../../lib/finance/forms.ts';
import { MAX_INPUT_MONEY, MAX_MODEL_MONEY, modelAmount } from '../../../lib/finance/common.ts';
export type CompensationDraft = { mode: 'salary' | 'hourly'; salary: string; hourly: string; paidHours: string; paidWeeks: string; ptoWeeks: string; actualHours: string; bonus: string; benefits: string; overtime: string; multiplier: string };
export const compensationDefaults: CompensationDraft = { mode: 'salary', salary: '52000', hourly: '25', paidHours: '40', paidWeeks: '52', ptoWeeks: '0', actualHours: '', bonus: '0', benefits: '0', overtime: '0', multiplier: '1.5' };
export const compensationPresets: readonly { id: string; label: string; description: string; draft: CompensationDraft }[] = [
  { id: 'salary-base-v1', label: 'Salary conversion', description: '$52,000, 40 hours and 52 paid weeks.', draft: compensationDefaults },
  { id: 'salary-pto-benefits-v1', label: 'Salary with PTO and benefits', description: '$52,000, two paid weeks off, $2,000 bonus and $6,000 benefits.', draft: { ...compensationDefaults, ptoWeeks: '2', actualHours: '40', bonus: '2000', benefits: '6000' } },
  { id: 'hourly-overtime-v1', label: 'Hourly with overtime', description: '$25/hour, 50 paid weeks, two weeks PTO and five overtime hours at 1.5x per worked week.', draft: { ...compensationDefaults, mode: 'hourly', paidWeeks: '50', ptoWeeks: '2', overtime: '5' } },
];
export type CompensationResult = { draft: CompensationDraft; base: number; baseHourly: number; paidHours: number; paidWeeks: number; paidAnnualHours: number; ptoWeeks: number; workedWeeks: number; actualHours: number; overtimeHours: number; overtimeAnnualHours: number; multiplier: number; overtimePay: number; workedHours: number; bonus: number; benefits: number; cash: number; total: number; cashPerHour: number | null; totalPerHour: number | null };
export function calculateCompensation(draft: CompensationDraft): { errors: Errors; result: CompensationResult | null; issue?: string } {
  const errors: Errors = {};
  if (!['salary','hourly'].includes(draft.mode)) errors.mode = 'Select salary or hourly.';
  const num = (key: keyof CompensationDraft, min: number, max: number) => readNumber(draft[key], key, { min, max }, errors);
  const salary = draft.mode === 'salary' ? num('salary', 0, MAX_INPUT_MONEY) : 0;
  const hourly = draft.mode === 'hourly' ? num('hourly', 0, MAX_INPUT_MONEY) : 0;
  const paidHours = num('paidHours', 0.01, 168), paidWeeks = num('paidWeeks', 0.01, 52);
  const ptoWeeks = num('ptoWeeks', 0, paidWeeks);
  const actualHours = draft.actualHours.trim() ? num('actualHours', 0, 168) : paidHours;
  const bonus = num('bonus', 0, MAX_INPUT_MONEY), benefits = num('benefits', 0, MAX_INPUT_MONEY);
  const overtimeHours = draft.mode === 'hourly' ? num('overtime', 0, 168) : 0;
  const multiplier = draft.mode === 'hourly' && overtimeHours > 0 ? num('multiplier', 1, 5) : 1;
  if (actualHours + overtimeHours > 168) errors.overtime = 'Actual regular plus overtime hours cannot exceed 168 per workweek.';
  if (Object.keys(errors).length) return { errors, result: null };
  try {
    const paidAnnualHours = paidHours * paidWeeks, workedWeeks = paidWeeks - ptoWeeks;
    const base = modelAmount(draft.mode === 'salary' ? salary : hourly * paidAnnualHours);
    const baseHourly = modelAmount(draft.mode === 'salary' ? base / paidAnnualHours : hourly);
    const overtimeAnnualHours = overtimeHours * workedWeeks;
    const overtimePay = modelAmount(overtimeAnnualHours * baseHourly * multiplier);
    const workedHours = (actualHours + overtimeHours) * workedWeeks;
    const cash = modelAmount(base + overtimePay + bonus), total = modelAmount(cash + benefits);
    const cashPerHour = workedHours > 0 ? modelAmount(cash / workedHours) : null;
    const totalPerHour = workedHours > 0 ? modelAmount(total / workedHours) : null;
    return { errors, result: { draft, base, baseHourly, paidHours, paidWeeks, paidAnnualHours, ptoWeeks, workedWeeks, actualHours, overtimeHours, overtimeAnnualHours, multiplier, overtimePay, workedHours, bonus, benefits, cash, total, cashPerHour, totalPerHour } };
  } catch (error) { return { errors, result: null, issue: error instanceof Error ? error.message : 'Calculation unavailable.' }; }
}
export function hourSensitivity(r: CompensationResult) {
  return [...new Set([Math.max(0, r.actualHours - 5), r.actualHours, Math.min(168 - r.overtimeHours, r.actualHours + 5)])].map(regular => {
    const hours = (regular + r.overtimeHours) * r.workedWeeks;
    const cash = hours ? r.cash / hours : null, total = hours ? r.total / hours : null;
    return { regular, hours, cashPerHour: cash !== null && cash <= MAX_MODEL_MONEY ? cash : null, totalPerHour: total !== null && total <= MAX_MODEL_MONEY ? total : null };
  });
}
const perHour = (value: number | null) => value === null ? 'Not defined (zero worked hours)' : `${money(value)}/hr`;
export function compensationSummary(r: CompensationResult) {
  return ['Northward Meridian - Effective Compensation Calculator (USD; gross, annual)',
    `Mode: ${r.draft.mode}; base annual cash ${money(r.base)}; base hourly equivalent ${perHour(r.baseHourly)}.`,
    `Regular paid hours/week ${decimal(r.paidHours)}; paid weeks ${decimal(r.paidWeeks)}; paid regular hours/year ${decimal(r.paidAnnualHours)}. PTO weeks within paid weeks ${decimal(r.ptoWeeks)}; worked weeks ${decimal(r.workedWeeks)}.`,
    `Actual regular hours per worked week ${decimal(r.actualHours)}; additional paid overtime hours per worked week ${decimal(r.overtimeHours)}; multiplier ${decimal(r.multiplier)}; overtime cash ${money(r.overtimePay)}.`,
    `Actual annual worked hours ${decimal(r.workedHours)}; bonus ${money(r.bonus)}; employer benefit estimate ${money(r.benefits)}.`,
    `Gross annual cash ${money(r.cash)}; modeled annual compensation ${money(r.total)}; effective cash per worked hour ${perHour(r.cashPerHour)}; total compensation per worked hour ${perHour(r.totalPerHour)}.`,
    'Annual salary is already annual base pay; no second PTO credit or automatic proration. Hourly base includes paid regular PTO hours; overtime is paid/worked only in worked weeks. Benefits are estimated employer value, not spendable income; exclude paid leave and amounts already included as cash. No taxes, deductions, legal wage entitlement, overtime classification, or guaranteed bonus. Private inputs are not stored or shared automatically.'
  ].join('\n');
}
export function compensationCsv(r: CompensationResult) {
  return csvText([['measure','value','unit'],['mode',r.draft.mode,''],['annual_base',r.base,'USD'],['base_hourly',r.baseHourly,'USD/hour'],['paid_hours_week',r.paidHours,'hours'],['paid_weeks',r.paidWeeks,'weeks'],['pto_weeks',r.ptoWeeks,'weeks'],['worked_weeks',r.workedWeeks,'weeks'],['regular_paid_hours',r.paidAnnualHours,'hours'],['actual_regular_hours_week',r.actualHours,'hours'],['overtime_hours_week',r.overtimeHours,'hours'],['overtime_multiplier',r.multiplier,'multiple'],['overtime_pay',r.overtimePay,'USD'],['annual_worked_hours',r.workedHours,'hours'],['bonus',r.bonus,'USD'],['benefits',r.benefits,'USD'],['cash',r.cash,'USD'],['total',r.total,'USD'],['cash_per_worked_hour',r.cashPerHour ?? 'not defined','USD/hour'],['total_per_worked_hour',r.totalPerHour ?? 'not defined','USD/hour']]);
}
