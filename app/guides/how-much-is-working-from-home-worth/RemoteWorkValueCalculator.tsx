'use client';

import { useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolMetric, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { describePresetChanges } from '@/lib/tool-ux';
import { trackToolAction } from '@/lib/analytics';
import { calculateRemoteWork, remoteDefaults, remoteFields, remoteFormula, remotePresets, type RemoteDraft } from './remoteWorkModel';

const dollars = (value: number) => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(value);
const number = (value: number) => new Intl.NumberFormat('en-US', {maximumFractionDigits:1}).format(value);
const precise = (value:number) => new Intl.NumberFormat('en-US',{maximumSignificantDigits:8}).format(value);
const anchor = 'remote-work-value-calculator';
export default function RemoteWorkValueCalculator() {
  const [draft,setDraft] = useState<RemoteDraft>({...remoteDefaults});
  const [presetNotice,setPresetNotice] = useState('');
  const [revision,setRevision] = useState(0);
  const result = calculateRemoteWork(draft);
  function load(id:string) {
    const preset=remotePresets.find(p=>p.id===id);
    if (!preset) return;
    setPresetNotice(describePresetChanges(draft,preset.draft,remoteFields));
    setDraft({...preset.draft}); setRevision(r=>r+1);
  }
  function reset() {
    const changed=remoteFields.some(({key})=>draft[key]!==remoteDefaults[key]);
    setDraft({...remoteDefaults});setPresetNotice('');setRevision(r=>r+1);
    if(changed) trackToolAction('tool_reset',anchor);
  }
  function fields(keys: readonly (keyof RemoteDraft)[]) {
    return keys.map(key=>{
      const f=remoteFields.find(s=>s.key===key)!;
      return <ToolNumberField key={key} label={f.label} rules={f.rules} unit={f.unit} prefix={f.prefix} note={f.note} customError={key==='remoteDays'&&!result.ok&&result.reason==='schedule'?'Proposed office days cannot exceed current office days.':undefined} value={draft[key]}
        onChange={value=>{setDraft(prev=>({...prev,[key]:value}));setPresetNotice('');setRevision(r=>r+1);}} />;
    });
  }
  const summary=result.ok?`Annual remote work estimate (USD)\nAnnual cash savings: ${dollars(result.cashSavings)}\nCommute hours recovered: ${number(result.hoursSaved)} hours\nApproximate gross salary offset: ${dollars(result.grossEquivalent)}\nNet annual advantage after pay cut: ${dollars(result.netAdvantage)}\nEstimated marginal tax: ${precise(result.values.taxRate)}%\nTime is not priced. Benefits, fixed costs and individual tax details are excluded.`:'';
  return <section id="remote-work-value-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-16 sm:px-6">
    <div className="border-t border-[var(--border)] pt-12">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Remote Work Value Calculator</p>
      <h2 className="mt-5 text-3xl font-semibold tracking-tight">What does working from home save you?</h2>
      <p className="mt-6 text-lg leading-8 text-[var(--muted)]">Compare your current office schedule with a proposed remote or hybrid schedule. Enter incremental costs only: spending that changes because of where you work.</p>
      <div className="mt-10 space-y-6 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-7 md:p-9">
        <ToolResultJump target={`${anchor}-results`} preview={result.ok ? `Net annual estimate: ${dollars(result.netAdvantage)}` : "Check the entered values."}/>
 <ToolPresets presets={remotePresets} onLoad={load} notice={presetNotice} />
        <ToolInputGroup title="Work schedules" columns={3} note="Count weeks you would normally commute, excluding vacation and other weeks off. Hybrid schedules are supported.">{fields(['officeDays','remoteDays','weeks'])}</ToolInputGroup>
        <ToolInputGroup title="Cost per office day">{fields(['miles','mileCost','parking','tolls','otherOffice','minutes'])}</ToolInputGroup>
        <ToolInputGroup title="Remote-work expenses and salary" invalid={!result.ok} advanced={{initiallyOpen:true,preview:`Home expenses: $${draft.homeExtra}/yr; marginal tax: ${draft.taxRate}%; pay reduction: $${draft.salaryDifference}/yr.`}}>{fields(['homeExtra','taxRate','salaryDifference'])}</ToolInputGroup>
        <ToolResult id={`${anchor}-results`} ready={result.ok}>
          <h3 className="font-semibold">Your results</h3>
          {!result.ok ? <ToolNotice tone="warning" live>{result.reason==='overflow'?'These values produce a result outside the supported numeric range. Reduce the inputs.':'Enter valid nonnegative values, a tax rate from 0% to 60%, and a proposed schedule with no more office days than your current schedule.'}</ToolNotice> : <>
            <ToolNotice live tone={result.netAdvantage<0?'warning':'neutral'}>
              <p className="font-semibold">{result.cashSavings>=0?`The proposed schedule saves about ${dollars(result.cashSavings)} in annual out-of-pocket expenses.`:`The proposed schedule adds about ${dollars(-result.cashSavings)} in annual out-of-pocket expenses.`}</p>
              <p>{result.netAdvantage<0?`After the entered pay cut, the modeled net annual disadvantage is ${dollars(-result.netAdvantage)}.`:`After the entered pay cut, the modeled net annual advantage is ${dollars(result.netAdvantage)}.`}</p>
            </ToolNotice>
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <ToolMetric primary label="Annual cash savings" value={dollars(result.cashSavings)} description="Expenses avoided minus extra annual home-work costs." />
              <ToolMetric label="Commute hours recovered" value={`${number(result.hoursSaved)} hours`} description="Time recovered annually; no dollar value assigned." />
              <ToolMetric label="Approximate gross salary offset" value={dollars(result.grossEquivalent)} description="Cash savings converted to gross wages using your estimated marginal tax rate." />
              <ToolMetric label="Net annual advantage after pay cut" value={dollars(result.netAdvantage)} description="Cash savings minus the estimated after-tax impact of the entered salary reduction." />
            </div>
            <p className="text-sm leading-6 text-[var(--muted)]">You would avoid {number(result.daysAvoided)} office days and recover approximately {number(result.hoursSaved)} commute hours per year. The salary comparison is an estimate, not an after-tax payroll calculation.</p>
            <ToolSummary text={summary}/>
          </>}
        </ToolResult>
        <ToolPrivacy><p>This calculator keeps inputs in page memory. Copying a summary puts the displayed amounts on your clipboard; only copy if you want to retain or share them.</p></ToolPrivacy>
        <ToolActions>{result.ok&&<ToolCopy key={revision} text={summary} anchor={anchor}/>}<ToolReset onReset={reset}/></ToolActions>
        <ToolAssumptions><p>Defaults are editable illustrative US dollar estimates, not current market or tax rates. The proposed office schedule cannot exceed the current schedule.</p><p>This calculator excludes employer benefit changes, relocation, childcare differences, changes in vehicle ownership, tax deductions, and job quality. Vehicle cost per mile must reflect costs that truly change with commuting; fixed payments and insurance do not always disappear when driving less. Compare the full job offers separately.</p></ToolAssumptions>
        <ToolMethodology>
          <p className="whitespace-pre-wrap break-words">{remoteFormula}</p>
          {result.ok&&<div className="space-y-1"><p className="font-semibold">Using your inputs (approximate display)</p><p className="break-words">({precise(result.values.officeDays)} − {precise(result.values.remoteDays)}) × {precise(result.values.weeks)} = {precise(result.daysAvoided)} avoided office days.</p><p className="break-words">{precise(result.daysAvoided)} × {precise(result.dailyCost)} − {precise(result.values.homeExtra)} ≈ {dollars(result.cashSavings)} annual cash savings.</p><p>Results use unrounded values internally; displayed dollar results round to whole dollars.</p></div>}
          <ToolCopy kind="formula" text={remoteFormula}/>
        </ToolMethodology>
        <ToolExample><p>With the hybrid example, 96 avoided office days at $12.50 per day save $1,200 before $600 of extra home expenses. The net cash savings are $600; 60 minutes per avoided commute gives 96 hours recovered.</p><p>At a 25% marginal tax assumption, $600 ÷ 0.75 = $800 in gross salary equivalent. Time is separate.</p></ToolExample>
      </div>
    </div>
  </section>;
}
