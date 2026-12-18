'use client';
import { useMemo, useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { FinanceDownload, FinanceMetric, useFinanceReady } from '@/app/components/tools/FinanceUX';
import { EnergyTable } from '@/app/components/tools/EnergyUX';
import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import { trackToolAction } from '@/lib/analytics';
import { MAX_INPUT_MONEY } from '@/lib/finance/common';
import { money, decimal } from '@/lib/finance/forms';
import { calculateCompensation, compensationDefaults, compensationPresets, compensationSummary, compensationCsv, hourSensitivity, type CompensationDraft } from './model';
const anchor = 'nm-effective-compensation-calculator';
const detailsClass = 'min-w-0 rounded-xl border border-[var(--border)] p-3 sm:p-4';
const summaryClass = 'cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const rate = (n: number | null) => n === null ? 'Not available' : `${money(n)}/hr`;
export default function GuideTool() {
  const [draft, setDraft] = useState<CompensationDraft>({ ...compensationDefaults });
  const [interacted, setInteracted] = useState(false);
  const [notice, setNotice] = useState('');
  const hydrated = useFinanceReady();
  const { result: r, errors, issue } = useMemo(() => calculateCompensation(draft), [draft]);
  const summary = r ? compensationSummary(r) : '';
  function change<K extends keyof CompensationDraft>(key: K, value: CompensationDraft[K]) {
    setDraft(previous => ({ ...previous, [key]: value })); setInteracted(true); setNotice('');
  }
  function load(id: string) {
    const preset = compensationPresets.find(p => p.id === id); if (!preset) return;
    const changed = JSON.stringify(draft) !== JSON.stringify(preset.draft);
    setDraft({ ...preset.draft }); setInteracted(true);
    setNotice(`Loaded ${preset.label}. ${changed ? 'Replaced pay, hours, leave and compensation assumptions.' : 'Inputs already match.'} All figures are synthetic.`);
  }
  function reset() {
    if (JSON.stringify(draft) !== JSON.stringify(compensationDefaults)) trackToolAction('tool_reset', anchor);
    setDraft({ ...compensationDefaults }); setInteracted(false); setNotice('');
  }
  function field(key: Exclude<keyof CompensationDraft, 'mode'>, label: string, min: number, max: number, note?: string, unit?: string) {
    return <ToolNumberField key={key} label={label} value={draft[key]} onChange={value => change(key, value)} rules={{ min, max }} prefix={['salary','hourly','bonus','benefits'].includes(key) ? '$' : undefined} unit={unit} optional={key === 'actualHours'} customError={errors[key]} note={note} />;
  }
  const hourly = draft.mode === 'hourly';
  const advancedInvalid = Object.keys(errors).some(k => ['ptoWeeks','actualHours','bonus','benefits','overtime','multiplier'].includes(k));
  return <section id="nm-effective-compensation-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <div className="border-t border-[var(--border)] pt-10"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">Salary and Hourly Pay Calculator</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight">Separate your hourly equivalent from the value of time worked</h2>
      <p className="mt-4 text-base leading-7 text-[var(--muted)]">Convert salary to hourly pay or hourly pay to annual earnings. Then include paid time off, actual hours, bonus and employer benefits to see gross compensation per worked hour.</p>
      <fieldset disabled={!hydrated} className="mt-7 min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-3 sm:p-6">
        <legend className="sr-only">Compensation inputs and results</legend>
        <fieldset className="min-w-0 space-y-2"><legend className="text-sm font-semibold">Conversion mode</legend><label className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="compensation-mode" checked={!hourly} onChange={() => change('mode','salary')} />Salary to hourly</label><label className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="compensation-mode" checked={hourly} onChange={() => change('mode','hourly')} />Hourly to annual salary</label></fieldset>
        <ToolInputGroup title="Base pay and paid schedule">
          {hourly ? field('hourly','Base hourly pay',0,MAX_INPUT_MONEY,'Regular rate before additional overtime or bonus.','/hr') : field('salary','Annual base salary',0,MAX_INPUT_MONEY,'Enter actual annual base cash including paid leave and any unpaid-week reduction already applied.')}
          {field('paidHours','Regular paid hours per week',0.01,168,'Exclude additional overtime.','hours')}
          {field('paidWeeks','Paid weeks per year',0.01,52,'Includes paid leave. Reduce this for unpaid weeks.','weeks')}
        </ToolInputGroup>
        <ToolResultJump target={`${anchor}-results`} preview={r ? `Base equivalent ${rate(r.baseHourly)}; annual base ${money(r.base)}.` : 'Check the highlighted inputs.'} />
        <ToolInputGroup title="PTO, actual hours, bonus and benefits" advanced={{ preview: `${draft.ptoWeeks} paid weeks off; ${draft.actualHours || 'match paid hours'} actual regular hours; bonus and employer benefits.` }} invalid={advancedInvalid}>
          {field('ptoWeeks','PTO weeks within paid weeks',0,Math.max(0,Math.min(52,Number(draft.paidWeeks)||0)),'Use fractional weeks if needed; include holidays if they reduce worked hours.','weeks')}
          {field('actualHours',hourly ? 'Actual regular hours per worked week' : 'Actual hours per worked week',0,168,hourly ? 'Blank uses paid regular hours. Exclude the additional overtime entered below.' : 'Blank uses paid hours. Include all hours actually worked, including unpaid extra hours.','hours')}
          {field('bonus','Annual cash bonus',0,MAX_INPUT_MONEY,'Estimated additional cash, not already in base pay.')}
          {field('benefits','Annual employer benefit value',0,MAX_INPUT_MONEY,'Your estimated value of employer-paid insurance, retirement contributions or other noncash benefits. Exclude paid leave and cash already counted.')}
          {hourly && <>{field('overtime','Additional overtime hours per worked week',0,168,'Paid and worked on worked weeks only; not part of the regular paid or worked hours.','hours')}{Number(draft.overtime) > 0 && field('multiplier','Overtime pay multiplier',1,5,'Whole overtime pay multiple, not the extra premium alone. Enter your own assumption.','x')}</>}
        </ToolInputGroup>
        <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice}</p>
        <ToolResult id={`${anchor}-results`} ready={interacted && Boolean(r)}>
          <h3 className="text-lg font-semibold">Your modeled gross compensation</h3>
          {!interacted && <ToolNotice>Illustrative figures only. Edit an input or load a public example.</ToolNotice>}
          {!r ? <div role="alert"><ToolNotice tone="warning">{issue ?? 'Check the highlighted inputs. No stale result or export is shown.'}</ToolNotice></div> : <>
            {r.workedHours === 0 && <ToolNotice tone="warning" live>Actual annual worked hours are zero. Per-worked-hour compensation is undefined; annual cash and the paid-hour base equivalent remain available.</ToolNotice>}
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <FinanceMetric primary label="Base hourly equivalent" value={rate(r.baseHourly)} note="Annual base divided by paid regular hours; excludes overtime, bonus and benefits." />
              <FinanceMetric primary label="Annual base pay" value={money(r.base)} />
              <FinanceMetric label="Effective cash per worked hour" value={rate(r.cashPerHour)} note="Gross annual cash divided by actual annual worked hours." />
              <FinanceMetric label="Total compensation per worked hour" value={rate(r.totalPerHour)} note="Cash plus entered employer benefits; not spendable hourly pay." />
              <FinanceMetric label="Gross annual cash" value={money(r.cash)} />
              <FinanceMetric label="Modeled annual compensation" value={money(r.total)} />
            </div>
            <EnergyTable title="Pay and time breakdown" headers={['Measure','Annual amount']} rows={[
              ['Base pay',money(r.base)],['Additional overtime cash',money(r.overtimePay)],['Cash bonus',money(r.bonus)],['Gross annual cash',money(r.cash)],['Employer benefit value',money(r.benefits)],['Total modeled compensation',money(r.total)],['Regular paid hours',decimal(r.paidAnnualHours,4)],['Worked weeks',decimal(r.workedWeeks,4)],['Additional overtime hours',decimal(r.overtimeAnnualHours,4)],['Actual worked hours',decimal(r.workedHours,4)]
            ]} note="Paid leave is already included in regular paid hours and base cash. Benefits are not added to gross cash." />
            <details className={detailsClass}><summary className={summaryClass}>Actual-hours sensitivity</summary><div className="mt-4 space-y-3"><EnergyTable title="Hold annual compensation fixed; vary actual regular hours" headers={['Regular hours/week','Annual worked hours','Cash/worked hour','Total/worked hour']} note="Changes the time denominator only, not pay or overtime. This illustrates how unpaid or uncounted time affects an hourly equivalent; it is not a forecast of hourly earnings under a changed paid schedule." rows={hourSensitivity(r).map(s => [decimal(s.regular),decimal(s.hours),rate(s.cashPerHour),rate(s.totalPerHour)])} /></div></details>
            <ToolMethodology><p className="font-mono break-words">Paid hours = regular paid hours/week * paid weeks; worked hours = (actual regular hours + additional overtime hours) * (paid weeks - PTO weeks).</p><p>Annual base = {hourly ? 'hourly rate * paid regular hours' : 'entered annual salary'}; overtime cash = additional overtime hours * worked weeks * base hourly rate * entered multiplier (hourly mode only). Cash = base + overtime + bonus; total = cash + benefits.</p><p>Current substitution: {decimal(r.paidHours)} * {decimal(r.paidWeeks)} = {decimal(r.paidAnnualHours)} paid regular hours. ({decimal(r.actualHours)} + {decimal(r.overtimeHours)}) * ({decimal(r.paidWeeks)} - {decimal(r.ptoWeeks)}) = {decimal(r.workedHours)} worked hours. Annual cash = {money(r.base)} + {money(r.overtimePay)} + {money(r.bonus)} = {money(r.cash)}.</p><p>Salary is already annual base pay, not automatically prorated or credited with additional PTO. Hourly overtime is additional paid work on worked weeks only. Full precision is retained internally; the displayed rates round to cents. Zero worked hours has no per-worked-hour ratio.</p></ToolMethodology>
            <ToolActions><ToolCopy text={summary} anchor={anchor} /><FinanceDownload content={compensationCsv(r)} filename="nm-compensation.csv" label="Download compensation CSV" anchor={anchor} /><FinanceDownload content={summary} filename="nm-compensation-summary.txt" label="Download summary" anchor={anchor} csv={false} /></ToolActions><ToolSummary text={summary} />
          </>}
        </ToolResult>
        <ToolActions><ToolReset onReset={reset} /></ToolActions>
        <details className={detailsClass}><summary className={summaryClass}>Load or share a public example</summary><div className="mt-4 space-y-4"><ToolPresets presets={compensationPresets} onLoad={load} /><PublicPresetLinks path="/guides/effective-compensation-calculator" examples={compensationPresets} onLoad={load} /></div></details>
        <ToolExample>$52,000 over 40 paid hours and 52 paid weeks is $25 per paid hour. With two paid weeks off, 40 actual hours per worked week, a $2,000 bonus and $6,000 of separate employer benefits, annual worked hours are 2,000; cash is $54,000 ($27/hour worked) and modeled total compensation is $60,000 ($30/hour worked).</ToolExample>
        <ToolAssumptions>Gross US dollars, 52-week modeling year, average workweeks, user-entered overtime multiple and annual benefit estimates. No tax, payroll deductions, commute, self-employment, overtime eligibility or wage-law determination. Salary includes paid leave; do not count it again in benefits. Benefit values may not be accessible as cash. Up to $100 million per money input and bounded modeled amounts.</ToolAssumptions>
        <ToolPrivacy>Numbers remain in page memory. No account or automatic storage. Public examples do not share your current pay or hours; explicit copies, prints and downloads do. Consent-based analytics receives public tool metadata, not private pay figures.</ToolPrivacy>
      </fieldset>
    </div>
  </section>;
}
