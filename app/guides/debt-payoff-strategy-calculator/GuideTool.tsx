'use client';
import { useMemo, useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { BalanceChart, CashEvents, FinanceDownload, FinanceMetric, FinanceSchedule, FirstMonthField, financeAction, useFinanceReady } from '@/app/components/tools/FinanceUX';
import { EnergyTable } from '@/app/components/tools/EnergyUX';
import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import { trackToolAction } from '@/lib/analytics';
import { MAX_DEBTS, debtBalanceAt, debtStrategies } from '@/lib/finance/debt-allocation';
import { MAX_INPUT_MONEY, MAX_PERIODS } from '@/lib/finance/common';
import { money, monthCount, monthLabel } from '@/lib/finance/forms';
import { calculateDebt, cloneDebt, debtDefaults, debtPresets, debtSummary, debtCsv, strategyLabel, type DebtDraft, type DebtDraftRow } from './model';
const anchor = 'nm-debt-payoff-strategy-calculator';
const detailsClass = 'min-w-0 rounded-xl border border-[var(--border)] p-3 sm:p-4';
const summaryClass = 'cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const dateText = (n: number | null) => n === null ? 'Not reached' : monthCount(n);
export default function GuideTool() {
  const [draft, setDraft] = useState<DebtDraft>(() => cloneDebt(debtDefaults));
  const [interacted, setInteracted] = useState(false);
  const [notice, setNotice] = useState('');
  const [scheduleAccount, setScheduleAccount] = useState('all');
  const hydrated = useFinanceReady();
  const { result: r, errors, issue } = useMemo(() => calculateDebt(draft), [draft]);
  const summary = r ? debtSummary(r) : '';
  function change<K extends keyof DebtDraft>(key: K, value: DebtDraft[K]) {
    setDraft(previous => ({ ...previous, [key]: value })); setInteracted(true); setNotice('');
  }
  function updateDebt(id: number, key: 'balance' | 'annualRate' | 'minimum', value: string) {
    change('debts', draft.debts.map(d => d.id === id ? { ...d, [key]: value } : d));
  }
  function move(index: number, direction: -1 | 1) {
    const debts = [...draft.debts], target = index + direction;
    if (target < 0 || target >= debts.length) return;
    [debts[index], debts[target]] = [debts[target], debts[index]]; change('debts', debts);
  }
  function load(id: string) {
    const preset = debtPresets.find(p => p.id === id); if (!preset) return;
    const changed = JSON.stringify(draft) !== JSON.stringify(preset.draft);
    setDraft(cloneDebt(preset.draft)); setInteracted(true); setScheduleAccount('all');
    setNotice(`Loaded ${preset.label}. ${changed ? 'Replaced the debt list, budget, strategy and assumptions with the fixed example.' : 'Inputs already match.'} All figures are synthetic.`);
  }
  function reset() {
    if (JSON.stringify(draft) !== JSON.stringify(debtDefaults)) trackToolAction('tool_reset', anchor);
    setDraft(cloneDebt(debtDefaults)); setInteracted(false); setNotice(''); setScheduleAccount('all');
  }
  function debtField(d: DebtDraftRow, key: 'balance' | 'annualRate' | 'minimum') {
    const label = `Debt ${d.id} ${key === 'balance' ? 'balance' : key === 'annualRate' ? 'annual interest rate' : 'fixed minimum'}`;
    return <ToolNumberField key={`${d.id}-${key}`} label={label} value={d[key]} onChange={value => updateDebt(d.id, key, value)} rules={{ min: 0, max: key === 'annualRate' ? 100 : MAX_INPUT_MONEY }} prefix={key === 'annualRate' ? undefined : '$'} unit={key === 'annualRate' ? '%' : undefined} customError={errors[`debt.${d.id}.${key}`]} />;
  }
  const first = draft.debts[0];
  const advancedInvalid = Object.keys(errors).some(k => k === 'debts' || k === 'startMonth' || k === 'horizon' || k === 'events' || k.startsWith('event.') || (k.startsWith('debt.') && (!k.startsWith(`debt.${first.id}.`) || k.endsWith('.minimum'))));
  const selected = r?.selected;
  const detailAccount = r && r.input.debts.some(d => String(d.id) === scheduleAccount) ? scheduleAccount : 'all';
  const comparison = r?.scenarios.find(s => s.strategy === (draft.strategy === 'avalanche' ? 'snowball' : 'avalanche'));
  const chartMonths = selected && comparison ? Math.max(selected.rows.length, comparison.rows.length) : 0;
  const allPaid = r?.scenarios.every(s => s.status === 'paid-off');
  return <section id="nm-debt-payoff-strategy-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <div className="border-t border-[var(--border)] pt-10"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">Debt Payoff Calculator</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight">Compare repayment paths with the same budget</h2>
      <p className="mt-4 text-base leading-7 text-[var(--muted)]">Start with one balance and monthly payment. Add other debts, minimums, priorities and windfalls only if needed. Every strategy uses the same recurring cash budget and assumptions.</p>
      <fieldset disabled={!hydrated} className="mt-7 min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-3 sm:p-6">
        <legend className="sr-only">Debt payoff planning inputs and results</legend>
        <ToolInputGroup title={draft.debts.length === 1 ? 'Balance and payment' : `First listed debt (${first.id}) and total budget`}>
          {debtField(first, 'balance')}{debtField(first, 'annualRate')}
          <ToolNumberField label="Monthly debt budget" value={draft.budget} onChange={value => change('budget', value)} prefix="$" rules={{ min: 0, max: MAX_INPUT_MONEY }} customError={errors.budget} note="Total recurring cash for all entered debts, including their minimums. Not an additional payment." />
        </ToolInputGroup>
        <ToolResultJump target={`${anchor}-results`} preview={selected ? `Payoff: ${dateText(selected.payoffMonth)}; accrued interest ${money(selected.interest)}.` : 'Check the entered amounts and minimum payments.'} />
        <ToolInputGroup title="Multiple debts, minimums and windfalls" advanced={{ preview: `${draft.debts.length} debt${draft.debts.length === 1 ? '' : 's'}; ${draft.events.length} windfalls; ${strategyLabel[draft.strategy]} schedule.` }} invalid={advancedInvalid} columns={1}>
          <p className="text-sm leading-6 text-[var(--muted)]">Use generic numbered debts. No account names or numbers are needed. Enter fixed monthly minimums from your own assumptions. The first listed balance and rate are in the basic inputs above. Moving debts changes custom priority only; other strategies use the rate or remaining amount.</p>
          {draft.debts.map((d, index) => <fieldset key={d.id} className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-3"><legend className="px-1 font-semibold">Debt {d.id} (custom priority {index + 1})</legend>
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">{index !== 0 && <>{debtField(d, 'balance')}{debtField(d, 'annualRate')}</>}{debtField(d, 'minimum')}</div>
            <ToolActions><button type="button" className={financeAction} disabled={index === 0} onClick={() => move(index, -1)}>Move debt {d.id} up</button><button type="button" className={financeAction} disabled={index === draft.debts.length - 1} onClick={() => move(index, 1)}>Move debt {d.id} down</button><button type="button" className={financeAction} disabled={draft.debts.length === 1} onClick={() => { change('debts', draft.debts.filter(item => item.id !== d.id)); setScheduleAccount('all'); }}>Remove debt {d.id}</button></ToolActions>
          </fieldset>)}
          <button type="button" className={financeAction} disabled={draft.debts.length >= MAX_DEBTS} onClick={() => change('debts', [...draft.debts, { id: Math.max(...draft.debts.map(d => d.id)) + 1, balance: '0', annualRate: '0', minimum: '0' }])}>Add debt</button>
          <fieldset className="min-w-0 space-y-2"><legend className="text-sm font-semibold">Strategy to inspect</legend>{debtStrategies.map(strategy => <label key={strategy} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="debt-strategy" checked={draft.strategy === strategy} onChange={() => change('strategy', strategy)} />{strategyLabel[strategy]}</label>)}</fieldset>
          <ToolNumberField label="Projection horizon (months)" value={draft.horizon} onChange={value => change('horizon', value)} rules={{ min: 1, max: MAX_PERIODS, integer: true }} customError={errors.horizon} />
          <FirstMonthField label="First payment month (optional)" value={draft.startMonth} change={value => change('startMonth', value)} error={errors.startMonth} />
          <CashEvents events={draft.events} change={events => change('events', events)} errors={errors} horizon={Math.max(1, Math.min(MAX_PERIODS, Number(draft.horizon) || 1))} kind="payment" />
        </ToolInputGroup>
        <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice}</p>
        <ToolResult id={`${anchor}-results`} ready={interacted && Boolean(r)}>
          <h3 className="text-lg font-semibold">{strategyLabel[draft.strategy]} results</h3>
          {!interacted && <ToolNotice>Illustrative figures only. Edit an input or load a public example.</ToolNotice>}
          {!r || !selected ? <div role="alert"><ToolNotice tone="warning">{issue ?? 'Check the highlighted inputs. No stale result or export is shown.'}</ToolNotice></div> : <>
            {!allPaid && <ToolNotice tone="warning" live>At least one strategy does not pay off in {r.input.periods} months. Unfinished strategies show interest accrued and remaining debt at the same horizon, not lifetime interest savings.</ToolNotice>}
            {r.scenarios.some(s => s.accounts.some(a => a.balance > 0 && a.balance < 0.005)) && <ToolNotice tone="warning">A positive remaining account balance rounds to $0.00. That account is not marked paid off.</ToolNotice>}
            {r.scenarios.some(s => s.capitalizedInterest > 0.005) && <ToolNotice tone="warning">At least one debt has a payment below its monthly interest in a modeled scenario. Unpaid interest increases that balance and can itself accrue interest. Actual credit terms may differ.</ToolNotice>}
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <FinanceMetric primary label="Debt-free month" value={dateText(selected.payoffMonth)} note={selected.payoffMonth === null ? 'Not paid off within the horizon.' : monthLabel(draft.startMonth, selected.payoffMonth)} />
              <FinanceMetric primary label="Interest accrued" value={money(selected.interest)} note={selected.status === 'paid-off' ? 'Total modeled interest through payoff.' : 'Accrued only through the projection cap.'} />
              <FinanceMetric label="First debt cleared" value={dateText(selected.firstPayoffMonth)} note="Only counts a debt that had a positive starting balance." />
              <FinanceMetric label="Remaining debt" value={money(selected.balance)} />
              <FinanceMetric label="Actual cash paid" value={money(selected.paid)} />
              <FinanceMetric label="Unused scheduled windfalls" value={money(selected.unusedWindfall)} note="Includes amounts capped at payoff or scheduled after all debts are paid." />
            </div>
            {r.input.debts.length > 1 ? <>
            <EnergyTable title="Same cash budget, three strategies" headers={['Strategy', 'All debts paid', 'First debt cleared', 'Interest accrued', 'Cash paid', 'Ending debt']} note={allPaid ? 'All scenarios finish. Differences use full internal precision, not the sum of displayed rounded amounts.' : 'Incomplete scenarios are compared at the same entered cap; do not interpret their accrued interest as lifetime cost.'} rows={r.scenarios.map(s => [strategyLabel[s.strategy], dateText(s.payoffMonth), dateText(s.firstPayoffMonth), money(s.interest), money(s.paid), money(s.balance)])} />
            {allPaid && <p className="text-sm leading-6">Compared with snowball, avalanche changes modeled lifetime interest by {money(r.scenarios[0].interest - r.scenarios[1].interest)} (negative means lower interest). This is not a recommendation about which plan you can sustain.</p>}
            <EnergyTable title="Account-by-account outcomes" headers={['Debt', 'Payoff', 'Interest accrued', 'Cash paid', 'Ending balance', 'Unpaid interest added']} note="Selected strategy. Paid-off debts no longer receive their minimum; freed cash stays in the total budget." rows={selected.accounts.map(a => [`Debt ${a.id}`, a.payoffMonth === 0 ? 'Already zero' : dateText(a.payoffMonth), money(a.interest), money(a.paid), money(a.balance), money(a.capitalizedInterest)])} />
            </> : <ToolNotice>With one debt, all three repayment priorities produce the same schedule. Add more debts to compare strategies.</ToolNotice>}
            {comparison && <BalanceChart title="Remaining total debt" series={(r.input.debts.length > 1 ? [selected, comparison] : [selected]).map(s => ({ label: strategyLabel[s.strategy], points: Array.from({ length: chartMonths + 1 }, (_, month) => ({ month, value: debtBalanceAt(s, month, r.initial) })) }))} />}
            <details className={detailsClass}><summary className={summaryClass}>Monthly debt schedule</summary><div className="mt-4 min-w-0 space-y-4">
              <label className="block space-y-2 text-sm font-semibold">Schedule detail<select aria-label="Schedule detail" value={detailAccount} onChange={e => setScheduleAccount(e.target.value)} className="block min-h-11 w-full min-w-0 rounded-lg border border-[var(--border)] bg-white p-2"><option value="all">All debts</option>{r.input.debts.map(d => <option key={d.id} value={d.id}>Debt {d.id}</option>)}</select></label>
              {detailAccount === 'all' ? <FinanceSchedule key={`${selected.strategy}-all`} title="Monthly total cash and balances" headers={['Month', 'Opening', 'Interest', 'Regular cash used', 'Windfall used', 'Ending debt', 'Unused monthly cash']} rows={selected.rows.map(row => [monthLabel(draft.startMonth, row.period), money(row.opening), money(row.interest), money(row.budgetUsed), money(row.windfallUsed), money(row.closing), money(row.unusedBudget + row.unusedWindfall)])} /> : <FinanceSchedule key={`${selected.strategy}-${detailAccount}`} title={`Debt ${detailAccount} monthly allocation`} headers={['Month', 'Opening', 'Interest', 'Minimum paid', 'Extra paid', 'Principal paid', 'Ending balance']} rows={selected.rows.flatMap(row => row.accounts.filter(a => String(a.id) === detailAccount).map(a => [monthLabel(draft.startMonth, row.period), money(a.opening), money(a.interest), money(a.minimumPaid), money(a.extraPaid), money(a.principalPaid), money(a.closing)]))} />}
              <p className="text-sm leading-6 text-[var(--muted)]">Download the CSV for every strategy and debt, including exact interest and principal allocation. The rows marked All debts are totals, not additional payments.</p>
            </div></details>
            <ToolMethodology><p className="font-mono break-words">Interest = opening balance * annual rate / 12; due = opening balance + interest; closing balance = due - actual cash.</p><p>Recurring budget {money(r.input.budget)}; sum of entered fixed minima on initially open debts {money(r.enteredMinima)} before capping. Each month the model accrues interest, caps and pays minima, then allocates the remaining monthly budget and windfall in priority order. Avalanche ranks highest annual interest rate; snowball ranks smallest amount still due after minima; custom follows the list. Ties use stable debt IDs. Excess rolls to the next debt in the same month.</p><p>Interest is paid before principal, with any unpaid interest added to debt. Budget below capped minima is invalid even with a one-off windfall. The ledger uses high-precision decimal arithmetic, with cents rounded for display only. No monthly cash is modeled after final payoff; unused regular cash totals cover modeled months only.</p></ToolMethodology>
            <ToolActions><ToolCopy text={summary} anchor={anchor} /><FinanceDownload content={summary} generate={() => debtCsv(r)} filename="nm-debt-schedules.csv" label="Download debt CSV" anchor={anchor} /><FinanceDownload content={summary} filename="nm-debt-summary.txt" label="Download summary" anchor={anchor} csv={false} /></ToolActions>
            <ToolSummary text={summary} />
          </>}
        </ToolResult>
        <ToolActions><ToolReset onReset={reset} /></ToolActions>
        <details className={detailsClass}><summary className={summaryClass}>Load or share a public example</summary><div className="mt-4 space-y-4"><ToolPresets presets={debtPresets} onLoad={load} /><PublicPresetLinks path="/guides/debt-payoff-strategy-calculator" examples={debtPresets} onLoad={load} /></div></details>
        <ToolExample>With $100 and $200 of debt at 0%, each with a $50 fixed minimum, a $150 monthly budget clears the first debt in month 1 and all debt in month 2 when the first debt has priority. Total cash paid is $300. In month 2 the entire budget rolls to the remaining debt.</ToolExample>
        <ToolAssumptions>US dollars; fixed rates, fixed minima, no new purchases, no fees, penalties or variable rates. Monthly opening-balance interest differs from daily card accrual. Up to 20 debts, 600 months, 120 windfalls, $100 million per input and $1 trillion modeled aggregate debt. This is not a lender payoff quote or a determination of contractual priority.</ToolAssumptions>
        <ToolPrivacy>Your financial inputs stay in this page&apos;s memory. No account connection or automatic saving. Public links contain fixed examples only. Explicit copies, prints and exports contain your values; consented analytics receives public tool metadata, not these values.</ToolPrivacy>
      </fieldset>
    </div>
  </section>;
}
