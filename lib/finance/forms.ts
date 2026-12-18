import { readToolNumber, numberIssueText, type NumberRules } from '../tool-ux.ts';
import { MAX_EVENTS, MAX_INPUT_MONEY, type CashEvent } from './common.ts';
export type Errors = Record<string, string>;
export type EventDraft = { id: number; month: string; amount: string };
export function readNumber(raw: string, key: string, rules: NumberRules, errors: Errors): number {
  const parsed = readToolNumber(raw, rules);
  if (parsed.issue) { errors[key] = numberIssueText(parsed.issue, rules) ?? 'Invalid number.'; return 0; }
  return parsed.value;
}
export function readEvents(drafts: readonly EventDraft[], horizon: number, errors: Errors): CashEvent[] {
  if (drafts.length > MAX_EVENTS) errors.events = `Use at most ${MAX_EVENTS} events.`;
  return drafts.slice(0, MAX_EVENTS).map((draft, index) => ({
    period: readNumber(draft.month, `event.${index}.month`, { min: 1, max: horizon, integer: true }, errors),
    amount: readNumber(draft.amount, `event.${index}.amount`, { min: 0, max: MAX_INPUT_MONEY }, errors),
  }));
}
export function validateStartMonth(value: string, errors: Errors) {
  if (value && !/^(?:19\d{2}|20\d{2}|21\d{2}|2200)-(?:0[1-9]|1[0-2])$/.test(value)) {
    errors.startMonth = 'Use a month between January 1900 and December 2200, or leave blank.';
  }
}
/** Period 1 is the entered first contribution/payment month; no daily interest/date math. */
export function monthLabel(firstMonth: string, period: number): string {
  if (period === 0) return 'Start';
  if (!firstMonth) return `Month ${period}`;
  const [year, month] = firstMonth.split('-').map(Number);
  const index = year * 12 + month - 1 + period - 1;
  return `${Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`;
}
export const money = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2,
}).format(Math.abs(value) < 0.005 ? 0 : value);
export const monthCount = (months: number) => `${months} ${months === 1 ? 'month' : 'months'}`;
export const decimal = (value: number, digits = 4) => new Intl.NumberFormat('en-US', {
  maximumFractionDigits: digits,
}).format(value);
export function csvText(rows: readonly (readonly (string | number)[])[]): string {
  return rows.map(row => row.map(cell => {
    if (typeof cell === 'number') {
      if (!Number.isFinite(cell)) throw new RangeError('Cannot export a nonfinite number.');
      return String(cell);
    }
    // Text-only spreadsheet formula protection; numeric negatives remain numeric.
    const safe = /^[\s]*[=+\-@]/.test(cell) ? `'${cell}` : cell;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(',')).join('\r\n') + '\r\n';
}
export function describeEvents(events: readonly CashEvent[]): string {
  return events.length ? events.map(e => `month ${e.period}: ${money(e.amount)}`).join('; ') : 'None';
}
