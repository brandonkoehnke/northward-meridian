'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { copyToolText, numberIssueText, readToolNumber, toolText, type NumberRules, type ToolLocale } from '@/lib/tool-ux';
import { trackToolAction } from '@/lib/analytics';

const box = 'rounded-xl border border-[var(--border)] bg-white p-4 sm:p-5';
const disclosure = 'rounded-xl border border-[var(--border)] p-4';
const action = 'min-h-11 rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50';
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

/** An editable draft, not a formatted or clamped numeric value. */
export function ToolNumberField({label, value, onChange, rules = {}, unit, prefix, note, customError, optional = false, locale = 'en'}: {
  label: string; value: string; onChange: (value: string) => void; rules?: NumberRules;
  unit?: string; prefix?: string; note?: string; customError?: string; optional?: boolean; locale?: ToolLocale;
}) {
  const id = useId();
  const error = (optional && !value.trim() ? undefined : numberIssueText(readToolNumber(value, rules).issue, rules, locale)) ?? customError;
  const description = [unit || prefix ? `${id}-unit` : '', note ? `${id}-note` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ');
  return <div className="min-w-0 space-y-2">
    <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
    <div className={`flex min-w-0 items-center rounded-lg border bg-white px-3 ${error ? 'border-amber-700' : 'border-[var(--border)]'} focus-within:outline-2 focus-within:outline-[var(--accent)]`}>
      {prefix && <span id={!unit ? `${id}-unit` : undefined} className="shrink-0 text-sm text-[var(--muted)]">{prefix}</span>}
      <input id={id} aria-label={label} aria-invalid={Boolean(error)} aria-describedby={description || undefined}
        type="number" inputMode={rules.integer ? 'numeric' : 'decimal'} min={rules.min} max={rules.max} step={rules.integer ? 1 : 'any'}
        value={value} onChange={e => onChange(e.target.value)} className="min-h-11 w-full min-w-0 bg-transparent px-2 py-2 focus-visible:outline-2 focus-visible:outline-[var(--accent)]" />
      {unit && <span id={`${id}-unit`} className="shrink-0 text-xs text-[var(--muted)]">{unit}</span>}
    </div>
    {note && <p id={`${id}-note`} className="text-xs leading-5 text-[var(--muted)]">{note}</p>}
    {error && <p id={`${id}-error`} className="text-sm font-medium text-amber-900">{error}</p>}
  </div>;
}

export function ToolInputGroup({title, children, columns = 2, note}: {title: string; children: ReactNode; columns?: 1 | 2 | 3; note?: ReactNode}) {
  const grid = columns === 3 ? 'sm:grid-cols-3' : columns === 2 ? 'sm:grid-cols-2' : '';
  return <fieldset className="min-w-0 space-y-4 rounded-xl border border-[var(--border)] p-4">
    <legend className="px-1 font-semibold">{title}</legend>
    <div className={`grid min-w-0 gap-4 ${grid}`}>{children}</div>
    {note && <p className="text-sm leading-6 text-[var(--muted)]">{note}</p>}
  </fieldset>;
}

/** The live region is concise; large tables and calculations remain outside it. */
export function ToolResult({ready, children, id}: {ready: boolean; children: ReactNode; id?: string}) {
  return <div id={id} tabIndex={id ? -1 : undefined} data-nm-result-scope="true" data-nm-result={ready ? 'ready' : undefined} className="min-w-0 space-y-4 scroll-mt-24 focus-visible:outline-2 focus-visible:outline-[var(--accent)]">{children}</div>;
}
export function ToolNotice({children, tone = 'neutral', live = false}: {children: ReactNode; tone?: 'neutral' | 'warning'; live?: boolean}) {
  return <div role={live ? 'status' : undefined} className={`rounded-xl border p-4 text-sm leading-6 ${tone === 'warning' ? 'border-amber-400 bg-amber-50 text-amber-950' : 'border-[var(--border)] bg-[var(--background)]'}`}>{children}</div>;
}
export function ToolMetric({label, value, description, primary = false}: {label: string; value: ReactNode; description?: ReactNode; primary?: boolean}) {
  return <div className={`${box} ${primary ? 'border-[var(--accent)] bg-[var(--background)]' : ''}`}>
    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">{label}</p>
    <p className="mt-3 break-words text-2xl font-semibold tabular-nums">{value}</p>
    {description && <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p>}
  </div>;
}

export function ToolMethodology({locale = 'en', children}: {locale?: ToolLocale; children: ReactNode}) {
  return <details className={disclosure}><summary className={`cursor-pointer text-sm font-semibold ${focus}`}>{toolText[locale].methodology}</summary><div className="mt-3 space-y-3 text-sm leading-6">{children}</div></details>;
}
export function ToolAssumptions({locale = 'en', children}: {locale?: ToolLocale; children: ReactNode}) {
  return <aside className="rounded-xl border border-[var(--border)] p-4 text-sm leading-6"><h3 className="font-semibold">{toolText[locale].assumptions}</h3><div className="mt-2 space-y-2 text-[var(--muted)]">{children}</div></aside>;
}
export function ToolExample({locale = 'en', children}: {locale?: ToolLocale; children: ReactNode}) {
  return <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-sm leading-6"><h3 className="font-semibold">{toolText[locale].example}</h3><div className="mt-2 space-y-2">{children}</div></div>;
}
export type ToolPreset = { id: string; label: string; description: string };
export function ToolPresets({presets, onLoad, notice, locale = 'en'}: {presets: readonly ToolPreset[]; onLoad: (id: string) => void; notice?: string; locale?: ToolLocale}) {
  const t = toolText[locale];
  return <fieldset className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-4"><legend className="px-1 font-semibold">{t.presets}</legend>
    <p className="text-sm leading-6 text-[var(--muted)]">{t.presetHelp}</p>
    <div className="grid gap-3 sm:grid-cols-2">{presets.map(p => <div key={p.id} className="min-w-0 space-y-1"><button type="button" className={`${action} w-full text-left`} onClick={() => onLoad(p.id)}>{p.label}</button><p className="text-xs leading-5 text-[var(--muted)]">{p.description}</p></div>)}</div>
    <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice ?? ''}</p>
  </fieldset>;
}
export function ToolActions({children}: {children: ReactNode}) {
  return <div className="flex flex-wrap items-start gap-3">{children}</div>;
}
export function ToolReset({onReset, locale = 'en'}: {onReset: () => void; locale?: ToolLocale}) {
  return <button type="button" data-nm-action="reset" className={action} onClick={onReset}>{toolText[locale].reset}</button>;
}
export function ToolCopy({text, kind = 'summary', anchor, locale = 'en'}: {text: string; kind?: 'summary' | 'formula'; anchor?: string; locale?: ToolLocale}) {
  const t = toolText[locale];
  const [feedback, setFeedback] = useState<{text: string; ok: boolean} | null>(null);
  const sequence = useRef(0);
  async function copy() {
    const token = ++sequence.current;
    const ok = await copyToolText(text, async v => {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(v);
    });
    if (token !== sequence.current) return;
    setFeedback({text, ok});
    if (ok && anchor && kind === 'summary') trackToolAction('tool_export', anchor);
  }
  return <div className="min-w-0 space-y-1">
    <button type="button" className={action} disabled={!text} onClick={() => void copy()}>{kind === 'formula' ? t.copyFormula : t.copy}</button>
    <p role="status" className="max-w-sm text-sm leading-5">{feedback?.text === text ? feedback.ok ? t.copied : t.copyFailed : ''}</p>
  </div>;
}
export function ToolSummary({text, locale = 'en'}: {text: string; locale?: ToolLocale}) {
  return <details className={disclosure}><summary className={`cursor-pointer text-sm font-semibold ${focus}`}>{toolText[locale].summary}</summary><p className="mt-2 whitespace-pre-wrap break-words text-sm">{text}</p><p className="mt-2 text-xs leading-5 text-[var(--muted)]">{toolText[locale].copyPrivacy}</p></details>;
}
export function ToolPrivacy({children, locale = 'en'}: {children: ReactNode; locale?: ToolLocale}) {
  return <div className="text-sm leading-6 text-[var(--muted)]"><p className="font-semibold text-[var(--foreground)]">{toolText[locale].privacy}</p>{children}</div>;
}

/** User-initiated navigation: no URL state or automatic focus changes. */
export function ToolResultJump({target, preview, locale = 'en'}: {target: string; preview?: ReactNode; locale?: ToolLocale}) {
  return <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3 text-sm sm:hidden">
    <div className="min-w-0 break-words">{preview}</div>
    <button type="button" className={action} onClick={() => {
      const result = document.getElementById(target);
      if (result) { result.focus({preventScroll:true}); result.scrollIntoView({block:'start',behavior:'auto'}); }
    }}>{locale === 'es' ? 'Ver resultados' : 'View results'}</button>
  </div>;
}
/** Domain-specific decimal grammar remains caller-owned; keep drafts editable. */
export function ToolDecimalField({label,value,onChange,note,error}: {label:string;value:string;onChange:(value:string)=>void;note?:string;error?:string}) {
  const id=useId();
  return <div className="min-w-0 space-y-1">
    <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
    <input id={id} aria-label={label} aria-invalid={Boolean(error)} aria-describedby={[note ? `${id}-hint` : '',error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined} type="text" inputMode="decimal" value={value} onChange={e=>onChange(e.currentTarget.value)} className={`min-h-11 w-full min-w-0 rounded-lg border bg-white p-2 text-base ${error ? 'border-amber-700' : 'border-[var(--border)]'} ${focus}`} />
    {note && <p id={`${id}-hint`} className="text-xs leading-5 text-[var(--muted)]">{note}</p>}
    {error && <p id={`${id}-error`} className="text-sm text-amber-900">{error}</p>}
  </div>;
}
