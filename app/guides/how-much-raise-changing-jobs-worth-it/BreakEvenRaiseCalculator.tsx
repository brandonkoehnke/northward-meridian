'use client';

import PublicPresetLinks from '@/app/components/tools/PublicPresetLinks';
import {useState} from 'react';
import {ToolActions,ToolAssumptions,ToolCopy,ToolExample,ToolInputGroup,ToolMethodology,ToolMetric,ToolNotice,ToolNumberField,ToolPresets,ToolPrivacy,ToolReset,ToolResult,ToolResultJump,ToolSummary} from '@/app/components/tools/ToolUX';
import {describePresetChanges} from '@/lib/tool-ux';
import {trackToolAction} from '@/lib/analytics';
import {calculateRaise,compareRaise,raiseDefaults,raiseFields,raiseFormula,raisePresets,raiseSensitivity,type RaiseDraft,type RaiseResult} from './raiseModel';
const anchor='break-even-raise-calculator';
const money=(v:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(v);
const signed=(v:number)=>v>0?`+${money(v)}`:money(v);
const number=(v:number)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(v);
const precise=(v:number)=>new Intl.NumberFormat('en-US',{maximumSignificantDigits:10}).format(v);
export default function BreakEvenRaiseCalculator(){
 const [draft,setDraft]=useState<RaiseDraft>({...raiseDefaults});
 const [notice,setNotice]=useState('');
 const [interacted,setInteracted]=useState(false);
 const [baseline,setBaseline]=useState<RaiseResult|null>(null);
 const [revision,setRevision]=useState(0);
 const r=calculateRaise(draft);
 const delta=baseline&&r?compareRaise(baseline,r):null;
 const sensitivity=raiseSensitivity(draft);
 function load(id:string){const preset=raisePresets.find(p=>p.id===id);if(!preset)return;setNotice(describePresetChanges(draft,preset.draft,raiseFields));setDraft({...preset.draft});setInteracted(true);setRevision(n=>n+1);}
 function reset(){const changed=baseline!==null||raiseFields.some(f=>draft[f.key]!==raiseDefaults[f.key]);setDraft({...raiseDefaults});setBaseline(null);setNotice('');setInteracted(false);setRevision(n=>n+1);if(changed)trackToolAction('tool_reset',anchor);}
 function fields(keys:readonly(keyof RaiseDraft)[]){return keys.map(key=>{const f=raiseFields.find(f=>f.key===key)!;return <ToolNumberField key={key} label={f.label} rules={f.rules} optional={key==='offerSalary'} note={key==='offerSalary'?'Optional. Leave blank to calculate only the break-even salary.':undefined} prefix={f.prefix} unit={f.unit} value={draft[key]} onChange={value=>{setDraft(p=>({...p,[key]:value}));setNotice('');setInteracted(true);setRevision(n=>n+1);}}/>;});}
 const summary=r?`Gross-dollar job-change estimate (USD)\nCurrent salary: ${money(r.currentSalary)}\nBreak-even new salary: ${money(r.salary)}\nRequired raise: ${signed(r.requiredRaise)} (${number(r.percent)}%)\nExtra commute time: ${number(r.hours)} hours/year\nHorizon: ${r.years} years\n${r.horizonOffer===null?'Proposed salary not evaluated.':`Proposed salary: ${money(r.offerSalary!)}; modeled horizon advantage: ${signed(r.horizonOffer)}`}\n${delta?`Scenario B minus A: ${signed(delta.horizonDelta)} over horizon; ${number(delta.hoursDelta)} hours/year commute difference.\n`:''}No tax, time valuation, or nonfinancial recommendation.`:'';
 return <section id="break-even-raise-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-16 sm:px-6">
 <div className="border-t border-[var(--border)] pt-12"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Break-Even Raise Calculator</p><h2 className="mt-5 text-3xl font-semibold tracking-tight">How much would the new job need to pay?</h2><p className="mt-6 text-lg leading-8 text-[var(--muted)]">Compare gross compensation and recurring costs against the same current job. The proposed salary is optional for the break-even calculation.</p>
 <div className="mt-10 min-w-0 space-y-6 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-7">
 <ToolResultJump target={`${anchor}-results`} preview={r?`Break-even estimate: ${money(r.salary)}`:'Check the entered values.'}/>
 <ToolPresets presets={raisePresets} onLoad={load} notice={notice}/>
 <PublicPresetLinks path="/guides/how-much-raise-changing-jobs-worth-it" examples={raisePresets} onLoad={load}/>
 <ToolInputGroup title="Base salaries" note="Use comparable gross annual salaries.">{fields(['currentSalary','offerSalary'])}</ToolInputGroup>
 <ToolInputGroup title="Recurring compensation differences" invalid={!r} advanced={{preview:r?`Net annual compensation difference: ${signed(r.compensation)}. Review bonus and retirement inputs.`:"Review the entered values."}} note="New minus current. Positive means the new job provides more; negative means less.">{fields(['bonusDifference','retirementDifference'])}</ToolInputGroup>
 <ToolInputGroup title="Recurring cost differences" invalid={!r} advanced={{preview:r?`Net annual cost difference: ${signed(r.costs)}. Review health, commuting and other costs.`:"Review the entered values."}} note="New minus current. Positive means the new job costs more; negative means less.">{fields(['healthCostDifference','commuteCostDifference','otherRecurringCostDifference'])}</ToolInputGroup>
 <ToolInputGroup title="One-time switching costs and time horizon">{fields(['oneTimeSwitchingCosts','expectedYears'])}</ToolInputGroup>
 <ToolInputGroup title="Commute time" invalid={!r} advanced={{preview:r?`${number(r.hours)} additional hours per year; not priced in the financial result.`:"Review the entered values."}} columns={3} note="Extra time is reported separately, without a dollar value.">{fields(['extraCommuteMinutesPerDay','commuteDaysPerWeek','workWeeksPerYear'])}</ToolInputGroup>
 <ToolResult id={`${anchor}-results`} ready={interacted&&r!==null}>
 <h3 className="font-semibold">Your results</h3>
 {!interacted&&<ToolNotice>Illustrative example only. Replace the example assumptions with the differences between your actual jobs.</ToolNotice>}
 {!r?<ToolNotice tone="warning" live>Check the highlighted inputs. A positive current salary and time horizon are required.</ToolNotice>:<ToolNotice live>{r.salary<0?'The mathematical break-even salary is negative: modeled non-salary gains exceed the required compensation. A negative salary is not an offer.':`The modeled break-even salary is ${money(r.salary)} per year before taxes and nonfinancial factors.`}</ToolNotice>}
 <div className="grid min-w-0 gap-4 sm:grid-cols-2">
 <ToolMetric primary label="Break-even new salary" value={r?money(r.salary):'Not available'}/>
 <ToolMetric label="Raise needed to break even" value={r?signed(r.requiredRaise):'Not available'} description="Positive means more base salary is required; negative means other financial differences favor the new job."/>
 <ToolMetric label="Break-even raise percentage" value={r?`${number(r.percent)}%`:'Not available'}/>
 <ToolMetric label="Recurring compensation difference" value={r?signed(r.compensation):'Not available'}/>
 <ToolMetric label="Recurring cost difference" value={r?signed(r.costs):'Not available'}/>
 <ToolMetric label="Annualized one-time switching cost" value={r?money(r.annualized):'Not available'}/>
 <ToolMetric label="Additional commute time" value={r?`${number(r.hours)} hr/yr`:'Not available'}/>
 <ToolMetric label="Modeled financial burden over time horizon" value={r?money(r.burden):'Not available'}/>
 </div>
 {r&&<>{r.horizonOffer===null&&<ToolNotice>Enter a valid proposed salary to compare an offer. The break-even estimate remains available.</ToolNotice>}<div className="grid min-w-0 gap-4 sm:grid-cols-2"><ToolMetric label="Annual offer advantage before switching costs" value={r.annualOffer===null?'Not available':signed(r.annualOffer)}/><ToolMetric label="Offer advantage over horizon" value={r.horizonOffer===null?'Not available':signed(r.horizonOffer)} description="Against staying at the current job, after one-time costs."/></div>
 <div className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-4"><h3 className="font-semibold">Compare two job offers</h3><p className="text-sm leading-6">Capture the current proposed offer as Scenario A, then edit the inputs or load another example for Scenario B. Both must use the same current salary and time horizon. No combined score or automatic recommendation.</p>
 <ToolActions><button type="button" className="min-h-11 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold focus-visible:outline-2 disabled:opacity-50" disabled={r.horizonOffer===null} onClick={()=>setBaseline(r)}>Capture current offer as A</button>{baseline&&<button type="button" className="min-h-11 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold focus-visible:outline-2" onClick={()=>setBaseline(null)}>Clear comparison</button>}</ToolActions>
 {baseline&&<><p role="status" className="text-sm">Scenario A captured: {money(baseline.offerSalary!)} proposed salary; {baseline.years} years. Comparison is held in this page only.</p>{delta?<div className="overflow-x-auto rounded-sm focus-visible:outline-2 focus-visible:outline-[var(--accent)]" role="region" aria-label="Job offer comparison table" tabIndex={0}><p className="mb-2 text-xs text-[var(--muted)] md:hidden">Scroll horizontally to view all comparison values.</p><table className="w-full text-left text-sm tabular-nums"><caption className="sr-only">Job offer comparison, B minus A</caption><thead><tr><th scope="col" className="p-2">Metric</th><th scope="col" className="p-2">A: captured</th><th scope="col" className="p-2">B: current</th><th scope="col" className="p-2">B − A</th></tr></thead><tbody>{[
 ['Proposed salary',money(baseline.offerSalary!),money(r.offerSalary!),signed(r.offerSalary!-baseline.offerSalary!)],['Break-even salary',money(baseline.salary),money(r.salary),signed(r.salary-baseline.salary)],['Annual advantage',signed(baseline.annualOffer!),signed(r.annualOffer!),signed(delta.annualDelta)],['Horizon advantage',signed(baseline.horizonOffer!),signed(r.horizonOffer!),signed(delta.horizonDelta)],['Extra commute hours/year',number(baseline.hours),number(r.hours),number(delta.hoursDelta)],
 ].map(row=><tr key={row[0]} className="border-t border-[var(--border)]"><th scope="row" className="p-2 font-medium">{row[0]}</th>{row.slice(1).map((cell,i)=><td key={i} className="p-2">{cell}</td>)}</tr>)}</tbody></table></div>:<ToolNotice tone="warning">Comparison unavailable: use the same current base salary and time horizon, with valid proposed salaries.</ToolNotice>}</>}
 </div>
 <div className="space-y-2 rounded-xl border border-[var(--border)] p-4"><h3 className="font-semibold">Time horizon sensitivity</h3><p className="text-sm">Only the expected years change. All entered compensation and costs stay fixed.</p><table className="w-full text-left text-sm tabular-nums"><caption className="sr-only">Break-even salary by years</caption><thead><tr><th scope="col" className="p-2">Years</th><th scope="col" className="p-2">Break-even salary</th></tr></thead><tbody>{sensitivity.map(s=><tr key={s.years} className="border-t border-[var(--border)]"><th scope="row" className="p-2 font-medium">{s.years}</th><td className="p-2">{money(s.salary)}</td></tr>)}</tbody></table></div><ToolSummary text={summary}/></>}
 </ToolResult>
 <ToolActions>{r&&<ToolCopy key={revision} text={summary} anchor={anchor}/>}<ToolReset onReset={reset}/></ToolActions>
 <ToolAssumptions><p>Gross-dollar, undiscounted comparison; no payroll tax, job quality, PTO, flexibility, promotions, job security, or monetary value of commute time. Enter recurring differences consistently and avoid double-counting forfeited benefits as both recurring and one-time costs. Defaults are synthetic, not market data.</p><p>The model permits fractional years from 0.01 to 100, up to seven commute days/week and 52 work weeks/year. The proposed offer does not change the break-even amount.</p></ToolAssumptions>
 <ToolMethodology><p className="whitespace-pre-wrap break-words">{raiseFormula}</p>{r&&<><p className="font-semibold">Using your inputs (display rounded)</p><p className="break-words">{precise(r.costs)} − ({precise(r.compensation)}) + {precise(r.oneTime)} ÷ {precise(r.years)} ≈ {signed(r.requiredRaise)} required raise.</p><p className="break-words">{precise(r.currentSalary)} + ({precise(r.requiredRaise)}) ≈ {money(r.salary)} break-even salary.</p></>}<ToolCopy kind="formula" text={raiseFormula}/></ToolMethodology>
 <ToolExample><p>At $90,000 current salary, $3,800 less compensation, $5,200 more annual costs and $4,000 one-time costs over three years, the required raise is about $10,333 and break-even salary $100,333. A $105,000 offer produces $14,000 of modeled advantage over three years.</p></ToolExample>
 <ToolPrivacy><p>Inputs and captured comparisons stay in page memory. Reset clears the comparison. Copying a summary puts the displayed values on your clipboard; no custom input sharing or automatic storage is provided.</p></ToolPrivacy>
 </div></div></section>;
}
