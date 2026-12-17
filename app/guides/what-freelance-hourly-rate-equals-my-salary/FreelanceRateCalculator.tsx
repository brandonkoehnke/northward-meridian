'use client';
import { useState } from 'react';
import { ToolActions, ToolAssumptions, ToolCopy, ToolExample, ToolInputGroup, ToolMethodology, ToolMetric, ToolNotice, ToolNumberField, ToolPresets, ToolPrivacy, ToolReset, ToolResult, ToolResultJump, ToolSummary } from '@/app/components/tools/ToolUX';
import { describePresetChanges } from '@/lib/tool-ux';
import { trackToolAction } from '@/lib/analytics';
import { calculateFreelance, freelanceDefaults, freelanceFields, freelanceFormula, freelancePresets, solveFreelanceUtilization, type FreelanceDraft } from './freelanceModel';
const usd=(n:number,digits=0)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:digits,maximumFractionDigits:digits}).format(n);
const num=(n:number,digits=0)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:digits}).format(n);
const anchor='freelance-rate-calculator';
export default function FreelanceRateCalculator(){
 const [draft,setDraft]=useState<FreelanceDraft>({...freelanceDefaults}),[quote,setQuote]=useState('100'),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0);
 const r=calculateFreelance(draft),reverse=r?solveFreelanceUtilization(r.revenue,r.workingHours,quote):null;
 function load(id:string){const p=freelancePresets.find(p=>p.id===id);if(!p)return;setNotice(describePresetChanges({...draft,quote},{...p.draft,quote:'100'},[...freelanceFields,{key:'quote',label:'Quoted hourly rate'}]));setDraft({...p.draft});setQuote('100');setRevision(v=>v+1);}
 function reset(){const changed=freelanceFields.some(f=>draft[f.key]!==freelanceDefaults[f.key])||quote!=='100';setDraft({...freelanceDefaults});setQuote('100');setNotice('');setRevision(v=>v+1);if(changed)trackToolAction('tool_reset',anchor);}
 function fields(keys:readonly (keyof FreelanceDraft)[]){return keys.map(key=>{const f=freelanceFields.find(x=>x.key===key)!;return <ToolNumberField key={key} label={f.label} value={draft[key]} rules={f.rules} prefix={f.prefix} unit={f.unit} onChange={value=>{setDraft(old=>({...old,[key]:value}));setNotice('');setRevision(v=>v+1);}}/>;});}
 const summary=r&&r.rate!==null?`Pre-tax freelance revenue comparison (USD)\nAnnual target: ${usd(r.revenue)}\nAnnual billable hours: ${num(r.billableHours,2)}\nRequired rate: ${usd(r.rate,2)}/hr\nExcludes personal tax differences and market demand.`:'';
 return <section id="freelance-rate-calculator" className="scroll-mt-24 mx-auto max-w-4xl px-4 py-16 sm:px-6"><div className="border-t border-[var(--border)] pt-12">
 <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Freelance Salary-Equivalent Rate Calculator</p><h2 className="mt-5 text-3xl font-semibold tracking-tight">What would you need to charge to replace your salary?</h2><p className="mt-6 leading-8 text-[var(--muted)]">Replace the illustrative inputs with compensation, costs and realistic billable time. This is a pre-tax economic comparison, not an exact take-home-pay estimate.</p>
 <div className="mt-8 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-7">
 <ToolResultJump target={`${anchor}-results`} preview={r?.rate!=null?`Required rate: ${usd(r.rate,2)}/hr`:'Check the entered values and billable hours.'}/>
 <ToolPresets presets={freelancePresets} onLoad={load} notice={notice}/>
 <ToolInputGroup title="Employment compensation to replace" note="Count employer-funded benefits only. Do not count employee premiums twice.">{fields(['salary','retirement','benefits'])}</ToolInputGroup>
 <ToolInputGroup title="Annual independent-work costs" invalid={!r} advanced={{preview:`Business expenses: $${draft.expenses}/yr; additional costs: $${draft.extraCosts}/yr.`}} note="Include operating expenses not already counted in compensation.">{fields(['expenses','extraCosts'])}</ToolInputGroup>
 <ToolInputGroup title="Working time and billable utilization" columns={3}>{fields(['hours','weeks','utilization'])}</ToolInputGroup>
 <ToolResult id={`${anchor}-results`} ready={Boolean(r&&r.rate!==null)}><h3 className="font-semibold">Your results</h3>
 {!r?<ToolNotice tone="warning" live>Enter valid nonnegative amounts and working time within the stated limits. Extremely large inputs may not be supported.</ToolNotice>:<>
 <ToolNotice tone={r.rate===null?'warning':'neutral'} live>{r.rate===null?'Enter working hours and a billable share above zero.':`Your estimated pre-tax salary-equivalent rate is ${usd(r.rate,2)} per billable hour.`}</ToolNotice>
 <div className="grid gap-3 sm:grid-cols-2"><ToolMetric primary label="Salary-equivalent hourly rate" value={r.rate===null?'Not available':`${usd(r.rate,2)}/hr`}/><ToolMetric label="Target annual freelance revenue" value={usd(r.revenue)}/><ToolMetric label="Billable hours per year" value={num(r.billableHours)}/><ToolMetric label="Total annual work hours" value={num(r.workingHours)}/></div>
 <details className="rounded-xl border border-[var(--border)] p-4" open><summary className="cursor-pointer font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]">How billable time changes the required rate</summary><p className="mt-2 text-sm text-[var(--muted)]">Only billable share changes. Annual revenue and total working hours remain constant.</p><div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Required rate by utilization</caption><thead><tr><th scope="col" className="p-2">Billable share</th><th scope="col" className="p-2">Hours/year</th><th scope="col" className="p-2">Required rate</th></tr></thead><tbody>{r.sensitivity.map(row=><tr key={row.p} className="border-t border-[var(--border)]"><th scope="row" className="p-2 font-normal">{row.p}%</th><td className="p-2">{num(row.h)}</td><td className="p-2 break-words">{row.rate===null?'Not available':`${usd(row.rate,2)}/hr`}</td></tr>)}</tbody></table></div></details>
 {summary&&<ToolSummary text={summary}/>}
 </>}
 </ToolResult>
 <ToolInputGroup title="Reverse calculation: test a quoted rate" columns={1} note="Keeps the revenue target and available working hours unchanged. This is a feasibility check, not a market-rate recommendation."><ToolNumberField label="Quoted hourly rate" value={quote} rules={{min:0}} prefix="$" unit="/hr" customError={quote.trim()!==''&&Number(quote)===0?'Enter a rate above zero.':undefined} onChange={value=>{setQuote(value);setNotice('');}}/>
 <ToolNotice tone={reverse&&!reverse.feasible?'warning':'neutral'} live>{reverse?`Required billable time: ${num(reverse.hours,2)} hours/year (${num(reverse.share,2)}% of available time). ${reverse.feasible?'Within the entered working hours; client demand is not guaranteed.':'Not feasible within the entered working hours.'}`:'Enter a positive quoted rate and valid working hours to estimate the required billable share.'}</ToolNotice></ToolInputGroup>
 <ToolActions>{summary&&<ToolCopy key={revision} text={summary} anchor={anchor}/>}<ToolReset onReset={reset}/></ToolActions>
 <ToolAssumptions><p>Defaults are illustrative US dollar values. This calculator excludes income and self-employment taxes, payroll-tax differences, deductions, unpaid invoices, business risk and market demand. Avoid double-counting benefits and expenses.</p></ToolAssumptions>
 <ToolMethodology><p>{freelanceFormula}</p>{r&&<p>Using your inputs: {usd(r.revenue)} ÷ {num(r.billableHours,2)} billable hours {r.rate===null?'is undefined at zero hours.':`≈ ${usd(r.rate,2)}/hr.`} Calculations use unrounded inputs.</p>}<ToolCopy kind="formula" text={freelanceFormula}/></ToolMethodology>
 <ToolExample><p>$90,000 salary + $4,500 retirement + $9,500 other benefits + $8,000 expenses = $112,000 revenue. At 40 hours per week, 48 weeks and 65% billable time, 1,248 billable hours require $89.74/hour. At a $100 quoted rate, 1,120 billable hours require approximately 58.33% of working time.</p></ToolExample>
 <ToolPrivacy><p>Inputs stay in page memory. Copying a summary puts calculated amounts on your clipboard only when requested.</p></ToolPrivacy>
 </div></div></section>;
}
