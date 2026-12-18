'use client';

import { useMemo, useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolNotice, ToolNumberField,
  ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { BalanceChart, CashEvents, FinanceDownload, FinanceMetric, FinanceSchedule, FirstMonthField, useFinanceReady } from '@/app/components/tools/FinanceUX';
import { EnergyTable } from '@/app/components/tools/EnergyUX';
import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import { trackToolAction } from '@/lib/analytics';
import { money, decimal, monthLabel, monthCount } from '@/lib/finance/forms';
import { balanceAt } from '@/lib/finance/amortization';
import { calculateLoan, cloneLoan, loanDefaults, loanPresets, loanSummary, loanCsv, type LoanDraft } from './model';

const anchor = 'nm-loan-amortization-extra-payment-calculator';
const detailsClass = 'min-w-0 rounded-xl border border-[var(--border)] p-3 sm:p-4';
const summaryClass = 'cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
const labels: Record<string, string> = { mode: 'payment mode', principal: 'principal', annualRate: 'note rate', term: 'term', payment: 'contractual payment', extra: 'recurring extra', horizon: 'projection horizon', inspectMonth: 'selected month', targetTerm: 'target term', startMonth: 'first payment month', events: 'one-off extras' };

export default function GuideTool() {
  const [draft, setDraft] = useState<LoanDraft>(() => cloneLoan(loanDefaults));
  const [interacted, setInteracted] = useState(false);
  const [notice, setNotice] = useState('');
  const [schedule, setSchedule] = useState<'baseline' | 'accelerated'>('accelerated');
  const hydrated = useFinanceReady();
  const calculation = useMemo(() => calculateLoan(draft), [draft]);
  const { result: r, errors } = calculation;
  const summary = r ? loanSummary(r) : '';
  function change<K extends keyof LoanDraft>(key: K, value: LoanDraft[K]) {
    setDraft(previous => ({ ...previous, [key]: value })); setInteracted(true); setNotice('');
  }
  function load(id: string) {
    const preset = loanPresets.find(item => item.id === id); if (!preset) return;
    const changed = (Object.keys(draft) as (keyof LoanDraft)[]).filter(key => JSON.stringify(draft[key]) !== JSON.stringify(preset.draft[key])).map(key => labels[key]);
    setDraft(cloneLoan(preset.draft)); setInteracted(true); setSchedule('accelerated');
    setNotice(`Loaded ${preset.label}. ${changed.length ? 'Changed: ' + changed.join(', ') + '.' : 'Inputs already match.'} All figures are synthetic.`);
  }
  function reset() {
    if (JSON.stringify(draft) !== JSON.stringify(loanDefaults)) trackToolAction('tool_reset', anchor);
    setDraft(cloneLoan(loanDefaults)); setInteracted(false); setNotice(''); setSchedule('accelerated');
  }
  function field(key: 'principal' | 'annualRate' | 'term' | 'payment' | 'extra' | 'horizon' | 'inspectMonth' | 'targetTerm', label: string, note?: string) {
    const isMonth = ['term', 'horizon', 'inspectMonth', 'targetTerm'].includes(key);
    const rules = isMonth ? { min: key === 'inspectMonth' ? 0 : 1, max: key === 'inspectMonth' && draft.mode === 'payment' ? Number(draft.horizon) || 600 : 600, integer: true }
      : { min: key === 'principal' ? 0.01 : 0, max: key === 'annualRate' ? 100 : 100000000 };
    return <ToolNumberField key={key} label={label} value={draft[key]} onChange={value => change(key, value)} rules={rules}
      prefix={['principal', 'payment', 'extra'].includes(key) ? '$' : undefined} unit={key === 'annualRate' ? '%' : undefined}
      optional={key === 'targetTerm'} customError={errors[key]} note={note} />;
  }
  const advancedInvalid = Object.keys(errors).some(key => ['horizon', 'inspectMonth', 'targetTerm', 'startMonth', 'events'].includes(key) || key.startsWith('event.'));
  const chartMonths = r ? Math.max(r.baseline.rows.length, r.accelerated.rows.length) : 0;
  return <section id="nm-loan-amortization-extra-payment-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-12 sm:px-6">
    <div className="border-t border-[var(--border)] pt-10"><p className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--accent)]">Loan Amortization Calculator</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight">See where each payment goes</h2>
      <p className="mt-4 text-base leading-7 text-[var(--muted)]">Calculate a fixed monthly loan payment, then compare recurring or one-off extras with the same loan without extras. All amounts are US dollars; this is a monthly model, not a lender payoff quote.</p>
      <fieldset disabled={!hydrated} className="mt-7 min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-3 sm:p-6">
        <legend className="sr-only">Loan planning inputs and results</legend>
        <fieldset className="min-w-0 space-y-2"><legend className="text-sm font-semibold">Regular payment</legend>{([['term', 'Calculate from remaining term'], ['payment', 'Use my contractual payment']] as const).map(([mode, label]) => <label key={mode} className="flex min-h-11 items-center gap-3 text-sm"><input type="radio" name="loan-mode" checked={draft.mode === mode} onChange={() => change('mode', mode)} />{label}</label>)}</fieldset>
        <ToolInputGroup title="Loan and monthly extra">
          {field('principal', 'Current loan balance')}
          {field('annualRate', 'Annual note interest rate', 'Use the contractual interest rate, not an APR that includes fees. Monthly rate = note rate / 12.')}
          {draft.mode === 'term' ? field('term', 'Remaining term (months)', 'The derived payment uses full precision internally; enter your actual payment to model lender rounding.') : field('payment', 'Contractual monthly payment', 'Principal and interest only. Do not include escrow or optional extras.')}
          {field('extra', 'Extra each month', 'Applied after the regular payment; any unpaid interest is covered before principal.')}
        </ToolInputGroup>
        <ToolResultJump target={`${anchor}-results`} preview={r ? `Regular payment ${money(r.input.payment)}; with extras ${r.accelerated.payoffMonth === null ? 'not repaid in horizon' : `paid in ${monthCount(r.accelerated.payoffMonth)}`}.` : 'Check the entered values.'} />
        <ToolInputGroup title="One-off extras, dates and balance checks" invalid={advancedInvalid} columns={1}
          advanced={{ preview: `${draft.events.length} one-off entries. ${draft.mode === 'term' ? 'Up to 600' : draft.horizon} months modeled; no payments after payoff.` }}>
          {draft.mode === 'payment' && field('horizon', 'Projection horizon (months)', 'Unpaid debt is shown at this cap. A short horizon is not a payoff forecast.')}
          <FirstMonthField label="First payment month (optional)" value={draft.startMonth} change={value => change('startMonth', value)} error={errors.startMonth} />
          <CashEvents events={draft.events} change={events => change('events', events)} errors={errors} horizon={draft.mode === 'term' ? 600 : Math.max(1, Math.min(600, Number(draft.horizon) || 1))} kind="payment" />
          {field('inspectMonth', 'Balance check month', 'Month zero is the starting balance. A paid-off loan has zero balance in later months.')}
          {field('targetTerm', 'Alternative payoff term (months)', 'Optional. Solve a separate regular payment without extras; this does not change the comparison above.')}
        </ToolInputGroup>
        <p role="status" className="text-sm leading-6" data-nm-preset-notice>{notice}</p>
        <ToolResult id={`${anchor}-results`} ready={interacted && Boolean(r)}>
          <h3 className="text-lg font-semibold">Your modeled comparison</h3>
          {!interacted && <ToolNotice>Illustrative figures only. Edit an input or load a public example to evaluate a scenario.</ToolNotice>}
          {!r ? <div role="alert"><ToolNotice tone="warning">{calculation.issue ?? 'Check the highlighted inputs. No stale calculation or export is shown.'}</ToolNotice></div> : <>
            {(r.baseline.status !== 'paid-off' || r.accelerated.status !== 'paid-off') && <ToolNotice tone="warning" live>At least one scenario does not pay off within {r.input.periods} months. Interest shown for that scenario is accrued only through this horizon; lifetime interest savings and months saved are unavailable.</ToolNotice>}
            {(r.baseline.capitalizedInterest > 0.005 || r.accelerated.capitalizedInterest > 0.005) && <ToolNotice tone="warning">A payment is below that month&apos;s interest. This model adds the unpaid portion to the balance and accrues later interest on it. Actual lender treatment may differ. Extra cash covers unpaid interest before reducing principal; it is not all labeled principal savings.</ToolNotice>}
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <FinanceMetric primary label="Regular monthly payment" value={money(r.input.payment)} note={draft.mode === 'term' ? 'Calculated from term; unrounded internally. Displayed cents may not be sufficient as an entered payment.' : 'Your entered payment, held fixed in both scenarios.'} />
              <FinanceMetric primary label="Interest avoided" value={r.interestSaved === null ? 'Not available' : money(r.interestSaved)} note="Lifetime difference only when both scenarios finish within the horizon." />
              <FinanceMetric label="Payoff with extras" value={r.accelerated.payoffMonth === null ? 'Not reached' : monthCount(r.accelerated.payoffMonth)} note={r.accelerated.payoffMonth === null ? `Balance at horizon: ${money(r.accelerated.balance)}.` : monthLabel(draft.startMonth, r.accelerated.payoffMonth)} />
              <FinanceMetric label="Months saved" value={r.monthsSaved === null ? 'Not available' : String(r.monthsSaved)} note="Extra payments can reduce the final payment even when the payoff month is unchanged." />
              <FinanceMetric label="Interest with extras" value={money(r.accelerated.interest)} note={r.accelerated.status === 'paid-off' ? 'Total modeled interest to payoff.' : 'Interest accrued through the horizon, including unpaid interest.'} />
              <FinanceMetric label="Final payment with extras" value={r.accelerated.finalPayment === null ? 'Not reached' : money(r.accelerated.finalPayment)} note="Capped at the balance plus accrued interest; no negative debt." />
            </div>
            {[r.baseline.balance, r.accelerated.balance].some(balance => balance > 0 && balance < 0.005) && <ToolNotice tone="warning">A positive remaining balance rounds to $0.00. That schedule is not marked paid off.</ToolNotice>}
            {r.accelerated.unusedEventAmount > 0.005 && <ToolNotice>{money(r.accelerated.unusedEventAmount)} of planned one-off extra cash is unused because the balance is paid off or a final payment is capped. It is not counted as money spent or interest saved.</ToolNotice>}
            <EnergyTable title="Same loan, two payment schedules" headers={['Measure', 'Without extras', 'With extras']}
              note="Both scenarios use the same starting balance, note rate and regular payment. Escrow, fees and penalties are not included."
              rows={[
                ['Payoff', r.baseline.payoffMonth === null ? 'Not reached in horizon' : monthCount(r.baseline.payoffMonth), r.accelerated.payoffMonth === null ? 'Not reached in horizon' : monthCount(r.accelerated.payoffMonth)],
                ['Interest accrued', money(r.baseline.interest), money(r.accelerated.interest)],
                ['Actual cash paid', money(r.baseline.paid), money(r.accelerated.paid)],
                ['Ending debt', money(r.baseline.balance), money(r.accelerated.balance)],
                [`Balance at ${monthLabel(draft.startMonth, r.inspectMonth)}`, money(r.baselineBalance), money(r.acceleratedBalance)],
                ['Unpaid interest added', money(r.baseline.capitalizedInterest), money(r.accelerated.capitalizedInterest)],
              ]} />
            {r.targetPayment !== null && <FinanceMetric label="Payment for alternative term" value={money(r.targetPayment)} note={`A separate ${r.targetTerm}-month payoff from the current balance, without extras. Minimum sufficient cent checked against the payment equation.`} />}
            <BalanceChart title="Remaining loan balance" series={(['baseline', 'accelerated'] as const).map(name => ({ label: name === 'baseline' ? 'Without extras' : 'With extras', points: Array.from({ length: chartMonths + 1 }, (_, month) => ({ month, value: balanceAt(r[name], month, r.input.principal) })) }))} />
            <details className={detailsClass}><summary className={summaryClass}>Monthly amortization schedule</summary><div className="mt-4 min-w-0 space-y-4">
              <label className="block space-y-2 text-sm font-semibold">Schedule to inspect<select aria-label="Schedule to inspect" value={schedule} onChange={event => setSchedule(event.target.value as 'baseline' | 'accelerated')}
                className="block min-h-11 w-full min-w-0 max-w-full rounded-lg border border-[var(--border)] bg-white p-2 focus-visible:outline-2 focus-visible:outline-[var(--accent)]"><option value="accelerated">With extra payments</option><option value="baseline">Without extra payments</option></select></label>
              <FinanceSchedule key={schedule} title="Monthly amortization schedule" headers={['Month', 'Opening', 'Interest', 'Regular cash', 'Extra cash', 'Extra to interest', 'Extra to principal', 'Closing']}
                rows={r[schedule].rows.map(row => [monthLabel(draft.startMonth, row.period), money(row.opening), money(row.interest), money(row.regular), money(row.extra), money(row.extraInterest), money(row.extraPrincipal), money(row.closing)])} />
              <p className="text-sm leading-6 text-[var(--muted)]">Opening balance + interest - actual regular and extra cash = closing balance. The CSV also separates recurring extras, one-off cash, regular principal, net principal reduction and unpaid interest added to the balance.</p>
            </div></details>
            <ToolMethodology><p className="break-words font-mono">r = annual note rate / 12. A = P*r / [1 - (1+r)^(-n)]; at r = 0, A = P/n.</p>
              <p>P is the starting principal, r is the monthly rate, n is the remaining term and A is the unrounded level payment. Each month: interest = opening balance * r; actual payment is capped at opening balance + interest. Regular cash is applied first, then recurring extra, then the one-off amount.</p>
              <p>Current substitution: P = {money(r.input.principal)}, r = {decimal(r.input.rate, 10)}, regular A = {decimal(r.input.payment, 10)} dollars; recurring extra = {money(r.input.extra)}. {draft.mode === 'term' ? `The payment was solved from n = ${draft.term}.` : 'A is your entered amount, not recalculated from a hidden term.'}</p>
              <p>Known-term schedules retain the term and use the present value of remaining payments; entered contractual amounts use high-precision decimal accrual without inferring a term. Interest is covered before principal. When total cash is below interest, the model capitalizes the shortfall; net principal reduction can therefore be negative. No cash is spent after payoff. Both schedules must finish before total interest avoided or months saved are reported.</p>
              <p>The optional alternative-term calculation solves a separate payment with no extras, rounds it upward to the minimum sufficient cent, verified against the exact payment equation. Display rounding is not lender penny-by-penny accrual. Calendar months are labels, not daily interest calculations.</p>
            </ToolMethodology>
            <ToolActions><ToolCopy text={summary} anchor={anchor} /><FinanceDownload content={loanCsv(r)} filename="nm-loan-schedules.csv" label="Download loan CSV" anchor={anchor} />
              <FinanceDownload content={summary} filename="nm-loan-summary.txt" label="Download summary" anchor={anchor} csv={false} /></ToolActions>
            <ToolSummary text={summary} />
          </>}
        </ToolResult>
        <ToolActions><ToolReset onReset={reset} /></ToolActions>
        <details className={detailsClass}><summary className={summaryClass}>Load or share a public example</summary><div className="mt-4 space-y-4"><ToolPresets presets={loanPresets} onLoad={load} />
          <PublicPresetLinks path="/guides/loan-amortization-extra-payment-calculator" examples={loanPresets} onLoad={load} /></div></details>
        <ToolExample>For $12,000 at a 12% annual note rate over 12 months, the displayed regular payment is $1,066.19 and full-precision total interest is $794.23. Add $500 in month 3: interest becomes $747.38 and the final payment is $519.34. Interest avoided is $46.84 using unrounded totals; the payoff month is still 12. Subtracting separately rounded displayed totals can differ by a cent.</ToolExample>
        <ToolAssumptions>Fixed note rate, monthly opening-balance interest and month-end payments. No daily accrual, fees, penalties, escrow, variable rates, precomputed interest, loan recasting or contractual allocation rules. Confirm how your servicer applies extra cash. Up to 600 months, 120 one-off entries, $100 million per input and $1 trillion per modeled balance. Unpaid-interest capitalization is an explicit simplification, not a contract claim.</ToolAssumptions>
        <ToolPrivacy>Your balances and payments stay in this page&apos;s memory. No account or automatic storage of your financial inputs. Public links load fixed examples only. Copies, prints and downloads contain the numbers you entered. Consent-based analytics, when enabled, receives public tool metadata, not these values.</ToolPrivacy>
      </fieldset>
    </div>
  </section>;
}
