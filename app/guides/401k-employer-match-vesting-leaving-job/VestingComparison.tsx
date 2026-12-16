"use client";
import { useState } from "react";
import { ToolAssumptions, ToolCopy, ToolDecimalField, ToolExample, ToolMethodology, ToolNotice, ToolPresets, ToolPrivacy, ToolResultJump, ToolSummary } from "@/app/components/tools/ToolUX";
import { describePresetChanges } from "@/lib/tool-ux";
import { decimalError } from "@/lib/tool-ux-financial";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { compareVesting, vestingDefaults, type VestingInputs } from "./vestingModel";
const money=(cents:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
const fields: {key:keyof VestingInputs;label:string;hint:string}[] = [{"key": "own", "label": "Own and other fully vested balance ($)", "hint": "Exclude the employer balances modeled below."}, {"key": "aBalance", "label": "Employer source A balance ($)", "hint": "For example, employer match, including earnings."}, {"key": "aNow", "label": "Source A vested now (%)", "hint": "Use the percentage for this source, not the total account."}, {"key": "aLater", "label": "Source A vested later (%)", "hint": "Confirmed percentage on the alternative departure date."}, {"key": "bBalance", "label": "Employer source B balance ($)", "hint": "For example, profit-sharing. Use zero if unused."}, {"key": "bNow", "label": "Source B vested now (%)", "hint": "Use 0 if there is no source B."}, {"key": "bLater", "label": "Source B vested later (%)", "hint": "Use 0 if there is no source B."}];
const presets=[
  {id:'one-source',label:'One employer source',description:'Original source A; source B is unused.',draft:{...vestingDefaults,bBalance:'0',bNow:'0',bLater:'0'}},
  {id:'fully-vested',label:'Already fully vested',description:'Both sources are fully vested at both departure dates.',draft:{...vestingDefaults,aNow:'100',aLater:'100',bNow:'100',bLater:'100'}},
];
const formula='Vested source amount = balance × vested percentage / 100, rounded per source to cents. Total vested = own fully vested balance + vested source A + vested source B. Additional vested = total vested later - total vested now. Unvested = total modeled account - vested total.';
function fieldError(key:keyof VestingInputs,input:VestingInputs){
  const isPercent=key.endsWith('Now')||key.endsWith('Later');
  const error=decimalError(input[key],0,isPercent?100:1e8,false,2,false);
  if(error)return error;
  if(key==='aLater'||key==='bLater'){
    const now=key==='aLater'?'aNow':'bNow';
    if(!decimalError(input[now],0,100,false,2,false)&&Number(input[key])<Number(input[now]))return 'Later percentage cannot be lower than current percentage.';
  }
}
export default function VestingComparison() {
  const [input,setInput]=useState<VestingInputs>(vestingDefaults);
  const [active,setActive]=useState(false),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0);
  const output=compareVesting(input), r=active?output.result:undefined;
  function activate(){ if(!active) trackEvent("guide_tool_started",{tool:"vesting-comparison"}); setActive(true); }
  function load(id:string){const p=presets.find(p=>p.id===id);if(!p)return;setNotice(describePresetChanges(input,p.draft,fields));setInput({...p.draft});setRevision(v=>v+1);activate();}
  function change(key:keyof VestingInputs,value:string){setInput(old=>({...old,[key]:value}));setNotice('');setRevision(v=>v+1);activate();}
  function reset(){if(active)trackToolAction('tool_reset','vesting-comparison');setInput(vestingDefaults);setActive(false);setNotice('');setRevision(v=>v+1);}
  const summary=r?`Fixed-balance vesting comparison (USD)\nVested now: ${money(r.now)}\nVested later: ${money(r.later)}\nAdditional vested: ${money(r.gain)}\nBalances are held constant; this does not determine vesting dates or distribution amounts.`:'';
  return <section id="vesting-comparison" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">401(k) vesting comparison</p>
      <h2 className="mt-3 text-2xl font-semibold">Compare ownership at two confirmed vesting percentages.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use source balances from your plan statement, including investment gains or losses. Enter your own fully vested balance separately. For one employer source, use zero for the second balance; for more than two, calculate other sources separately. The later percentages must come from your plan administrator.</p>
      <div className="mt-5 space-y-3"><ToolResultJump target="vesting-comparison-results" preview={r?`Additional vested: ${money(r.gain)}`:'Run the example or enter your values.'}/><ToolPresets presets={presets} onLoad={load} notice={notice}/></div>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">{fields.map(f=><ToolDecimalField key={f.key} label={f.label} value={input[f.key]} note={f.hint} error={active?fieldError(f.key,input):undefined} onChange={value=>change(f.key,value)}/>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
      <div id="vesting-comparison-results" tabIndex={-1} data-nm-result-scope data-nm-result={r ? "ready" : undefined} className="scroll-mt-24 focus-visible:outline-2 focus-visible:outline-[var(--accent)] mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{output.error}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><ToolNotice><p>At the confirmed later percentages, modeled additional ownership is <strong>{money(r.gain)}</strong>. This is not a forecast of future account value.</p></ToolNotice>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{[["Total modeled account",money(r.total)],["Vested if leaving now",money(r.now)],["Potentially unvested now",money(r.unvestedNow)],["Vested at later percentages",money(r.later)],["Potentially unvested later",money(r.unvestedLater)],["Additional vested balance",money(r.gain)],["Source A vested now",money(r.aNow)],["Source B vested now",money(r.bNow)]].map(([label,value])=><div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          </>}
      </div>
      <div className="mt-5 space-y-4">
        {r&&<><ToolSummary text={summary}/><ToolCopy key={revision} text={summary} anchor="vesting-comparison"/></>}
        <ToolAssumptions><p>Balances are held constant. This is not a distribution, tax, legal or investment recommendation. It does not predict the credited vesting date, future contributions, investment returns or forfeiture/restoration timing.</p></ToolAssumptions>
        <ToolMethodology><p>{formula}</p>{r&&<p>Current inputs: {money(r.later)} − {money(r.now)} = {money(r.gain)}. Source calculations use exact cents and basis points; each source is rounded to cents.</p>}<ToolCopy kind="formula" text={formula}/></ToolMethodology>
        <ToolExample><p>In the initial example, source A has $12,000 at 40% now and 60% later. Additional vested amount: $2,400. Source B has $6,000 at 25% now and 50% later, adding $1,500. The total increase is $3,900.</p></ToolExample>
        <ToolPrivacy><p>Inputs stay in page memory. Copy only if you want these amounts on your clipboard.</p></ToolPrivacy>
      </div>
    </div>
  </section>;
}
