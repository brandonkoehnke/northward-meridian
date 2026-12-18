'use client';

import { useMemo, useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField,
  ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { BalanceChart, CashEvents, FinanceDownload, FinanceMetric, FinanceSchedule, FirstMonthField, useFinanceReady } from '@/app/components/tools/FinanceUX';
import { EnergyTable } from '@/app/components/tools/EnergyUX';
import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import { trackToolAction } from '@/lib/analytics';
import { money, decimal, monthLabel, monthCount } from '@/lib/finance/forms';
import { purchasingPower } from '@/lib/finance/inflation';
import { calculateSavings, cloneSavings, savingsDefaults, savingsPresets, savingsScenarios, contributionSensitivity,
  savingsSummary, savingsCsv, type SavingsDraft } from './model';

const anchor = 'nm-savings-goal-calculator';
const detailsClass = 'min-w-0 rounded-xl border border-[var(--border)] p-3 sm:p-4';
const summaryClass = 'cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const modes = [['contribution', 'Monthly savings'], ['growth', 'Balance growth'], ['date', 'Target month'], ['return', 'Required return']] as const;
const labels: Record<string, string> = { mode: 'calculation mode', initial: 'initial balance', monthly: 'monthly contribution', target: 'target', months: 'horizon', annualRate: 'annual growth', timing: 'deposit timing', inflation: 'inflation', todayTarget: 'target dollar basis', rateRange: 'scenario range', startMonth: 'first month', events: 'one-off contributions' };

export default function GuideTool() {
  const [draft, setDraft] = useState<SavingsDraft>(() => cloneSavings(savingsDefaults));
  const [interacted, setInteracted] = useState(false);
  const [notice, setNotice] = useState('');
  const hydrated = useFinanceReady();
  const calculation = useMemo(() => calculateSavings(draft), [draft]);
  const { result: r, errors } = calculation;
  const scenarios = useMemo(() => r ? savingsScenarios(r) : [], [r]);
  const contributions = useMemo(() => r ? contributionSensitivity(r) : [], [r]);
  const summary = r ? savingsSummary(r) : '';
  function change<K extends keyof SavingsDraft>(key: K, value: SavingsDraft[K]) {
    setDraft(previous => ({ ...previous, [key]: value })); setInteracted(true); setNotice('');
  }
  function load(id: string) {
    const preset = savingsPresets.find(item => item.id === id); if (!preset) return;
    const changed = (Object.keys(draft) as (keyof SavingsDraft)[]).filter(key => JSON.stringify(draft[key]) !== JSON.stringify(preset.draft[key])).map(key => labels[key]);
    setDraft(cloneSavings(preset.draft)); setInteracted(true);
    setNotice(`Loaded ${preset.label}. ${changed.length ? 'Changed: ' + changed.join(', ') + '.' : 'Inputs already match.'} All figures are synthetic.`);
  }
  function reset() {
    if (JSON.stringify(draft) !== JSON.stringify(savingsDefaults)) trackToolAction('tool_reset', anchor);
    setDraft(cloneSavings(savingsDefaults)); setInteracted(false); setNotice('');
  }
  function field(key: 'initial' | 'monthly' | 'target' | 'months' | 'annualRate' | 'inflation' | 'rateRange', label: string, note?: string) {
    const rules = key === 'months' ? { min: 0, max: 600, integer: true } : key === 'rateRange' ? { min: 0, max: 50 }
      : key === 'annualRate' || key === 'inflation' ? { min: -99, max: 100 } : { min: 0, max: 100000000 };
    return <ToolNumberField key={key} label={label} value={draft[key]} onChange={value => change(key, value)} rules={rules}
      prefix={['initial', 'monthly', 'target'].includes(key) ? '$' : undefined} unit={['annualRate', 'inflation', 'rateRange'].includes(key) ? '%' : undefined}
      customError={errors[key]} note={note} />;
  }
  const answer = r ? draft.mode === 'contribution' ? money(r.monthly) : draft.mode === 'growth' ? money(r.projection.closing)
    : draft.mode === 'return' ? `${decimal(r.annualRate * 100, 6)}%`
    : r.solution && 'value' in r.solution ? monthCount(r.months) : 'Not reached' : 'Not available';
  const primaryLabel = draft.mode === 'contribution' ? 'Required monthly savings' : draft.mode === 'growth' ? 'Projected balance' : draft.mode === 'return' ? 'Required effective annual return' : 'Earliest target month';
  let contributed = r?.input.initial ?? 0;
  const contributionPoints = r ? [{ month: 0, value: contributed }, ...r.projection.rows.map(row => ({ month: row.period, value: (contributed += row.contributions) }))] : [];
  const advancedInvalid = Object.keys(errors).some(key => ['inflation', 'timing', 'rateRange', 'startMonth', 'events'].includes(key) || key.startsWith('event.'));
  return <section id="nm-savings-goal-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <div className="border-t border-[var(--border)] pt-10"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">Savings Goal Calculator</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight">Turn a target into a monthly plan</h2>
      <p className="mt-4 text-base leading-7 text-[var(--muted)]">Calculate a savings contribution or compound growth first. Explore a target month, required return, or one-off deposits when needed. All figures are in US dollars.</p>
      <fieldset disabled={!hydrated} className="mt-7 min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-3 sm:p-6">
        <legend className="sr-only">Savings planning inputs and results</legend>
        <fieldset className="min-w-0"><legend className="mb-2 text-sm font-semibold">Calculate</legend><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{modes.map(([mode, label]) => <label key={mode} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm ${draft.mode === mode ? 'border-[var(--accent)] bg-[var(--background)] font-semibold' : 'border-[var(--border)]'}`}>
          <input type="radio" name="savings-mode" value={mode} checked={draft.mode === mode} onChange={() => change('mode', mode)} />{label}</label>)}</div></fieldset>
        <ToolInputGroup title="Your starting figures">
          {field('initial', 'Initial savings')}
          {draft.mode !== 'growth' && field('target', 'Savings target', draft.todayTarget ? 'Purchasing power in start-period dollars; inflated at each candidate month.' : 'A fixed future-dollar target.')}
          {draft.mode !== 'contribution' && field('monthly', 'Monthly contribution')}
          {field('months', 'Horizon (months)', draft.mode === 'date' ? 'Search only these whole months, up to 600.' : 'Whole months, from 0 to 600.')}
          {draft.mode !== 'return' && field('annualRate', 'Effective annual growth rate', 'For an effective annual yield such as APY, include compounding already. A return assumption is not a forecast.')}
        </ToolInputGroup>
        <ToolResultJump target={`${anchor}-results`} preview={`${primaryLabel}: ${answer}`} />
        <ToolInputGroup title="Timing, one-off deposits and scenarios" invalid={advancedInvalid} columns={1}
          advanced={{ preview: `${draft.timing === 'end' ? 'End' : 'Beginning'}-month regular deposits; ${draft.events.length} one-off entries. ${draft.todayTarget && draft.mode !== 'growth' ? "Target in today's dollars." : 'Nominal-dollar calculation.'}` }}>
          <fieldset className="min-w-0 space-y-2"><legend className="text-sm font-semibold">Regular deposit timing</legend>{(['end', 'beginning'] as const).map(timing => <label key={timing} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="savings-timing" checked={draft.timing === timing} onChange={() => change('timing', timing)} />{timing === 'end' ? 'End of each month' : 'Beginning of each month'}</label>)}</fieldset>
          <FirstMonthField label="First contribution month (optional)" value={draft.startMonth} change={value => change('startMonth', value)} error={errors.startMonth} />
          {draft.mode !== 'growth' && <div className="space-y-3"><label className="flex min-h-11 items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={draft.todayTarget} onChange={event => change('todayTarget', event.target.checked)} />Target is in today&apos;s dollars</label>
            {draft.todayTarget && field('inflation', 'Assumed annual inflation', 'A user assumption, not historical CPI or a prediction. The target rises or falls at each month. Getting there once does not guarantee maintaining that purchasing power.')}</div>}
          {field('rateRange', 'Lower/higher rate difference', 'Percentage points around the base return, not probabilities. Out-of-range scenarios are labeled unavailable.')}
          <CashEvents events={draft.events} change={events => change('events', events)} errors={errors} horizon={Math.max(0, Math.min(600, Number(draft.months) || 0))} kind="contribution" />
        </ToolInputGroup>
        <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice}</p>
        <ToolResult id={`${anchor}-results`} ready={interacted && Boolean(r)}>
          <h3 className="text-lg font-semibold">Your modeled result</h3>
          {!interacted && <ToolNotice>Illustrative figures only. Change an input or load an example to evaluate a scenario.</ToolNotice>}
          {!r ? <div role="alert"><ToolNotice tone="warning">{calculation.issue ?? 'Check the highlighted inputs. No result or export is available until they are valid.'}</ToolNotice></div> : <>
            {r.solution && 'reason' in r.solution && <ToolNotice tone="warning" live>{r.solution.reason} The balance below is at the search horizon, not a successful target date.</ToolNotice>}
            {draft.mode === 'return' && <ToolNotice tone="warning">This is the constant mathematical return needed to hit the target, not an available product, expected market return, or investment recommendation.</ToolNotice>}
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2"><FinanceMetric primary label={primaryLabel} value={answer}
              note={draft.mode === 'contribution' ? 'Rounded up to cents and checked against the forward projection.' : draft.mode === 'date' ? monthLabel(draft.startMonth, r.months) : 'Hypothetical constant-rate model.'} />
              {draft.mode !== 'growth' && <FinanceMetric label="Projected balance" value={money(r.projection.closing)} note={`At ${monthLabel(draft.startMonth, r.months)}.`} />}
              <FinanceMetric label="Total contributed" value={money(r.projection.contributed)} note="Includes the initial balance and deposits actually modeled." />
              <FinanceMetric label="Modeled growth" value={money(r.projection.growth)} note="May be negative. No taxes, fees, or volatility modeled." />
              {r.nominalGoal !== null && <FinanceMetric label="Goal surplus or shortfall" value={money(r.projection.closing - r.nominalGoal)} note={`Positive is above the ${money(r.nominalGoal)} future-dollar target at this month.`} />}
              {draft.todayTarget && r.goal !== null && <FinanceMetric label="Purchasing power" value={money(purchasingPower(r.projection.closing, r.inflation, r.months))} note="In start-period dollars, at the entered inflation assumption." />}
            </div>
            {draft.mode === 'contribution' && r.solution?.status === 'already-met' && <ToolNotice>No recurring deposit is needed to meet the target at this horizon under the modeled starting balance, one-off deposits and return. This does not mean the goal is funded today.</ToolNotice>}
            {r.ignoredEvents > 0 && <ToolNotice>{r.ignoredEvents} later one-off entries are outside the reached target month and are not included in this stopped projection.</ToolNotice>}
            <BalanceChart title="Balance and money contributed" series={[{ label: 'Balance', points: [{ month: 0, value: r.input.initial }, ...r.projection.rows.map(row => ({ month: row.period, value: row.closing }))] }, { label: 'Contributed', points: contributionPoints }]} />
            <details className={detailsClass}><summary className={summaryClass}>Compare return and contribution assumptions</summary><div className="mt-4 space-y-4">
              <EnergyTable title="Lower, base and higher returns" headers={['Scenario', 'Annual growth', `Balance at month ${r.horizon}`, 'Required monthly savings', 'Target reached']}
                note="The balance and target month hold your modeled monthly deposit fixed. Required monthly savings solves the target again at the same full horizon. Other inputs stay fixed. These are scenarios, not probabilities."
                rows={scenarios.map(item => [item.label, `${decimal(item.rate * 100)}%`, item.balance === null ? 'Unavailable' : money(item.balance), item.contribution === null ? 'Not applicable / unavailable' : money(item.contribution), item.targetMonth])} />
              <EnergyTable title="Contribution sensitivity" headers={['Monthly deposit', `Balance at month ${r.horizon}`]}
                note="Monthly deposits at 75%, 100% and 125% of the modeled amount. Return, timing, one-off deposits and horizon stay fixed."
                rows={contributions.map(item => [money(item.monthly), item.balance === null ? 'Model limit' : money(item.balance)])} />
            </div></details>
            <details className={detailsClass}><summary className={summaryClass}>Monthly savings schedule</summary><div className="mt-4"><FinanceSchedule title="Monthly savings schedule" headers={['Month', 'Opening', 'Growth', 'Regular deposit', 'One-off', 'Closing']}
              rows={r.projection.rows.map(row => [monthLabel(draft.startMonth, row.period), money(row.opening), money(row.growth), money(row.recurring), money(row.lump), money(row.closing)])} /></div></details>
            <ToolMethodology><p className="break-words font-mono">r = (1 + effective annual rate)^(1/12) - 1. FV = P(1+r)^n + C[(1+r)^n - 1]/r + sum(Lk(1+r)^(n-k)).</p>
              <p>P is initial savings; C is the regular monthly deposit; Lk is an end-month one-off deposit in month k; n is whole months. For beginning-month regular deposits, multiply their annuity factor by (1+r). At zero rate that factor is n.</p>
              <p>Current substitution: P = {money(r.input.initial)}, C = {money(r.monthly)}, r = {decimal(r.input.rate, 10)}, n = {r.months}; {r.input.events.length} one-off entries. The monthly recurrence produces {money(r.projection.closing)}.</p>
              <p>Monthly savings solves C = max(0, (target minus future value without recurring deposits) / contribution factor), then rounds upward to cents and forward-checks. Target month scans each whole month from zero. Required return uses a bounded unique-root search from -99% to 100% effective annually and verifies the forward residual. Zero-period, impossible and rate-independent targets are stated explicitly.</p>
              <p>For a target in today&apos;s dollars, the future target is T(1+inflation)^(n/12). The target-month search adjusts it at each candidate month. One-off deposits always occur at month end, even with beginning-month regular deposits.</p>
            </ToolMethodology>
            <ToolActions><ToolCopy text={summary} anchor={anchor} /><FinanceDownload content={savingsCsv(r)} filename="nm-savings-schedule.csv" label="Download savings CSV" anchor={anchor} />
              <FinanceDownload content={summary} filename="nm-savings-summary.txt" label="Download summary" anchor={anchor} csv={false} /></ToolActions>
            <ToolSummary text={summary} />
          </>}
        </ToolResult>
        <ToolActions><ToolReset onReset={reset} /></ToolActions>
        <details className={detailsClass}><summary className={summaryClass}>Load or share a public example</summary><div className="mt-4 space-y-4"><ToolPresets presets={savingsPresets} onLoad={load} />
          <PublicPresetLinks path="/guides/savings-goal-calculator" examples={savingsPresets} onLoad={load} /></div></details>
        <ToolExample>A synthetic effective annual rate of 12.6825030132% equals 1% a month. Starting with $1,000 and adding $100 at each month end for 12 months gives $2,395.08, including $195.08 of growth. Beginning-month deposits give $2,407.76. To reach $3,000, the model requires $147.70 a month, rounded upward. These rates illustrate arithmetic, not expected returns.</ToolExample>
        <ToolAssumptions>Monthly, constant-rate deposits only; no withdrawals, tax rules, investment fees, variable returns or daily interest. Up to 600 months, 120 one-off entries, $100 million per input and $1 trillion per modeled balance. A required return is a mathematical condition, not evidence of feasibility. Rounding and real-world account terms can change actual outcomes.</ToolAssumptions>
        <ToolPrivacy>Calculations stay in this page&apos;s memory. No account or automatic saving of your numbers. Public links contain fixed examples only. Explicit copies, prints and downloads include your financial values; review them before sharing. Consent-based analytics, when enabled, uses public tool metadata rather than these inputs or results.</ToolPrivacy>
      </fieldset>
    </div>
  </section>;
}
