"use client";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { compareVesting, vestingDefaults, type VestingInputs } from "./vestingModel";
const money=(cents:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
const fields: {key:keyof VestingInputs;label:string;hint:string}[] = [{"key": "own", "label": "Own and other fully vested balance ($)", "hint": "Exclude the employer balances modeled below."}, {"key": "aBalance", "label": "Employer source A balance ($)", "hint": "For example, employer match, including earnings."}, {"key": "aNow", "label": "Source A vested now (%)", "hint": "Use the percentage for this source, not the total account."}, {"key": "aLater", "label": "Source A vested later (%)", "hint": "Confirmed percentage on the alternative departure date."}, {"key": "bBalance", "label": "Employer source B balance ($)", "hint": "For example, profit-sharing. Use zero if unused."}, {"key": "bNow", "label": "Source B vested now (%)", "hint": "Use 0 if there is no source B."}, {"key": "bLater", "label": "Source B vested later (%)", "hint": "Use 0 if there is no source B."}];
export default function VestingComparison() {
  const [input,setInput]=useState<VestingInputs>(vestingDefaults);
  const [active,setActive]=useState(false);
  const output=compareVesting(input), r=active?output.result:undefined;
  function activate(){ if(!active) trackEvent("guide_tool_started",{tool:"vesting-comparison"}); setActive(true); }
  return <section id="vesting-comparison" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">401(k) vesting comparison</p>
      <h2 className="mt-3 text-2xl font-semibold">Compare ownership at two confirmed vesting percentages.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use source balances from your plan statement, including investment gains or losses. Enter your own fully vested balance separately. For one employer source, use zero for the second balance; for more than two, calculate other sources separately. The later percentages must come from your plan administrator.</p>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}<input aria-label={f.label} aria-describedby={`vesting-comparison-${f.key}-hint`} type="text" inputMode="decimal" value={input[f.key]} onChange={e=>{const value=e.currentTarget.value;setInput(old=>({...old,[f.key]:value}));activate();}} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/><span id={`vesting-comparison-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button><button type="button" onClick={()=>{setInput(vestingDefaults);setActive(false);}} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{output.error}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{[["Total modeled account",money(r.total)],["Vested if leaving now",money(r.now)],["Potentially unvested now",money(r.unvestedNow)],["Vested at later percentages",money(r.later)],["Potentially unvested later",money(r.unvestedLater)],["Additional vested balance",money(r.gain)],["Source A vested now",money(r.aNow)],["Source B vested now",money(r.bNow)]].map(([label,value])=><div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          </>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Balances are held constant. This is not a distribution, tax, legal or investment recommendation. It does not predict the credited vesting date, future contributions, investment returns or forfeiture/restoration timing.</p>
    </div>
  </section>;
}
