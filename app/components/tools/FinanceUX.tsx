'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import { ToolMetric, ToolNumberField } from './ToolUX';
import { EnergyTable } from './EnergyUX';
import { trackToolAction } from '@/lib/analytics';
import { MAX_EVENTS, MAX_INPUT_MONEY } from '@/lib/finance/common';
import { money, type Errors, type EventDraft } from '@/lib/finance/forms';

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
export const financeAction = 'min-h-11 rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50';
export function useFinanceReady() {
  return useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
}
export function FinanceMetric({ label, value, note, primary = false }: { label: string; value: string; note?: string; primary?: boolean }) {
  return <div data-metric={label} className="min-w-0"><ToolMetric label={label} value={value} description={note} primary={primary} /></div>;
}
export function FirstMonthField({ value, change, error, label }: { value: string; change: (value: string) => void; error?: string; label: string }) {
  const id = useId();
  return <div className="min-w-0 space-y-2">
    <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
    <input id={id} aria-label={label} type="month" min="1900-01" max="2200-12" value={value} onChange={event => change(event.target.value)}
      aria-invalid={Boolean(error)} aria-describedby={`${id}-note${error ? ` ${id}-error` : ''}`}
      className="min-h-11 w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-white p-2 focus-visible:outline-2 focus-visible:outline-[var(--accent)]" />
    <p id={`${id}-note`} className="text-xs leading-5 text-[var(--muted)]">Optional calendar labels only. Month 1 is the entered month; daily interest is not modeled.</p>
    {error && <p id={`${id}-error`} className="text-sm text-amber-900">{error}</p>}
  </div>;
}
export function CashEvents({ events, change, errors, horizon, kind }: {
  events: readonly EventDraft[]; change: (events: EventDraft[]) => void; errors: Errors; horizon: number; kind: 'contribution' | 'payment';
}) {
  const noun = kind === 'contribution' ? 'Contribution' : 'Extra payment';
  return <fieldset className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-3 sm:p-4">
    <legend className="px-1 font-semibold">{kind === 'contribution' ? 'One-off contributions' : 'One-off extra payments'}</legend>
    <p className="text-sm leading-6 text-[var(--muted)]">Enter month numbers, starting with 1. These amounts occur at month end. Multiple entries in the same month are added together. Up to {MAX_EVENTS} entries.</p>
    {events.map((event, index) => <div key={event.id} className="grid min-w-0 grid-cols-1 items-start gap-3 rounded-lg border border-[var(--border)] p-3 sm:grid-cols-2">
      <ToolNumberField label={`${noun} ${index + 1} month`} value={event.month} rules={{ min: 1, max: horizon, integer: true }} customError={errors[`event.${index}.month`]}
        onChange={month => change(events.map((item, i) => i === index ? { ...item, month } : item))} />
      <ToolNumberField label={`${noun} ${index + 1} amount`} value={event.amount} prefix="$" rules={{ min: 0, max: MAX_INPUT_MONEY }} customError={errors[`event.${index}.amount`]}
        onChange={amount => change(events.map((item, i) => i === index ? { ...item, amount } : item))} />
      <button type="button" className={financeAction} onClick={() => change(events.filter((_, i) => i !== index))}>Remove {noun.toLowerCase()} {index + 1}</button>
    </div>)}
    <button type="button" className={financeAction} disabled={events.length >= MAX_EVENTS || horizon < 1}
      onClick={() => change([...events, { id: Math.max(0, ...events.map(event => event.id)) + 1, month: '1', amount: '0' }])}>
      {kind === 'contribution' ? 'Add contribution' : 'Add extra payment'}
    </button>
    {errors.events && <p role="alert" className="text-sm text-amber-900">{errors.events}</p>}
  </fieldset>;
}
export function FinanceDownload({ content, filename, label, anchor, csv = true, generate }: {
  content: string; filename: string; label: string; anchor: string; csv?: boolean; generate?: () => string;
}) {
  const [feedback, setFeedback] = useState<{ content: string; message: string } | null>(null);
  function download() {
    let url: string | null = null;
    const link = document.createElement('a');
    try {
      url = URL.createObjectURL(new Blob([generate ? generate() : content], { type: csv ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8' }));
      link.href = url; link.download = filename; document.body.appendChild(link); link.click();
      setFeedback({ content, message: 'Download requested. The file contains entered financial values.' });
      trackToolAction('tool_export', anchor);
    } catch {
      setFeedback({ content, message: 'Download unavailable. Review the visible table or copy the summary instead.' });
    } finally {
      link.remove();
      if (url) { const created = url; window.setTimeout(() => URL.revokeObjectURL(created), 1000); }
    }
  }
  return <div className="min-w-0 space-y-1"><button type="button" className={financeAction} disabled={!content} data-nm-action="export" onClick={download}>{label}</button>
    <p role="status" className="max-w-sm text-sm leading-5">{feedback?.content === content ? feedback.message : ''}</p></div>;
}
/** Small dependency-free plot; the adjacent schedule is the numerical alternative. */
export function BalanceChart({ title, series }: { title: string; series: readonly { label: string; points: readonly { month: number; value: number }[] }[] }) {
  const id = useId();
  const maxValue = Math.max(1, ...series.flatMap(item => item.points.map(point => point.value)));
  const maxMonth = Math.max(1, ...series.flatMap(item => item.points.map(point => point.month)));
  const x = (month: number) => 78 + 540 * month / maxMonth;
  const y = (value: number) => 185 - 155 * value / maxValue;
  const compact = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(value);
  return <section className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-3 sm:p-4">
    <h3 className="font-semibold">{title}</h3>
    <svg viewBox="0 0 640 225" role="img" aria-labelledby={`${id}-title ${id}-description`} className="h-auto w-full max-w-full">
      <title id={`${id}-title`}>{title}</title><desc id={`${id}-description`}>Monthly modeled balances in dollars. The monthly schedule below contains the numerical values.</desc>
      {[0, 0.5, 1].map(fraction => <g key={fraction}><line x1="78" x2="618" y1={y(maxValue * fraction)} y2={y(maxValue * fraction)} stroke="var(--border)" />
        <text x="68" y={y(maxValue * fraction) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">{compact(maxValue * fraction)}</text></g>)}
      {series.map((item, index) => <polyline key={item.label} fill="none" stroke={index === 0 ? 'var(--accent)' : 'var(--muted)'} strokeWidth="3" strokeDasharray={index === 0 ? undefined : '7 5'}
        points={item.points.map(point => `${x(point.month)},${y(point.value)}`).join(' ')} />)}
      {[0, Math.floor(maxMonth / 2), maxMonth].filter((month, index, all) => all.indexOf(month) === index).map(month => <text key={month} x={x(month)} y="210" textAnchor={month === maxMonth ? 'end' : month === 0 ? 'start' : 'middle'} fontSize="12" fill="var(--muted)">Month {month}</text>)}
    </svg>
    <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">{series.map((item, index) => <p key={item.label}><span className="font-semibold">{item.label}</span> ({index === 0 ? 'solid' : 'dashed'}): {money(item.points.at(-1)?.value ?? 0)} at month {item.points.at(-1)?.month ?? 0}</p>)}</div>
    <p className="text-xs leading-5 text-[var(--muted)]">Changes with the entered assumptions, not a forecast. Open the monthly schedule for exact row values.</p>
  </section>;
}
export function FinanceSchedule({ title, headers, rows }: { title: string; headers: readonly string[]; rows: readonly (readonly string[])[] }) {
  const [requestedPage, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / 12)), page = Math.min(requestedPage, pages - 1);
  if (!rows.length) return <p className="text-sm">No monthly periods in this result.</p>;
  return <div className="min-w-0 space-y-3">
    <EnergyTable title={title} headers={headers} rows={rows.slice(page * 12, page * 12 + 12)}
      note="Display rounds to cents; totals use full internal precision and may differ from the sum of rounded rows. CSV retains numeric precision." />
    <div className="flex flex-wrap items-center gap-3"><button type="button" className={financeAction} disabled={page === 0} onClick={() => setPage(page - 1)}>Previous 12 months</button>
      <p role="status" className="text-sm">Rows {page * 12 + 1}-{Math.min(rows.length, page * 12 + 12)} of {rows.length}</p>
      <button type="button" className={financeAction} disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next 12 months</button></div>
  </div>;
}
