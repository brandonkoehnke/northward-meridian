"use client";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { compareCharging, chargingDefaults, type ChargingInputs } from "./chargingModel";
const dollars=(n:number,digits=2)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:digits,maximumFractionDigits:digits}).format(Math.abs(n)<0.5*10**(-digits)?0:n);
const decimal=(n:number)=>new Intl.NumberFormat("en-US",{maximumFractionDigits:2}).format(n);
const fields: {key:keyof ChargingInputs;label:string;hint:string}[] = [{"key": "energy", "label": "Billed energy (kWh)", "hint": "Same station-metered kWh for both options."}, {"key": "rateKwh", "label": "Energy-priced rate ($/kWh)", "hint": "Use your actual effective rate including known applicable variable taxes."}, {"key": "feeKwh", "label": "Energy-priced additional fees ($)", "hint": "Total session, parking, idle and other incremental fixed charges."}, {"key": "rateMin", "label": "Time-priced rate ($/minute)", "hint": "Divide hourly pricing by 60, or use the exact decimal rate."}, {"key": "feeMin", "label": "Time-priced additional fees ($)", "hint": "Separate fixed charges for this station."}, {"key": "averageKw", "label": "Average billable charging power (kW)", "hint": "Include any billable waiting time in the average; not the peak kW."}];
export default function ChargingTariffComparison() {
  const [input,setInput]=useState<ChargingInputs>(chargingDefaults);
  const [active,setActive]=useState(false);
  const output=compareCharging(input), r=active?output.result:undefined;
  function activate(){ if(!active) trackEvent("guide_tool_started",{tool:"charging-tariff-comparison"}); setActive(true); }
  return <section id="charging-tariff-comparison" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">EV charging tariff comparison</p>
      <h2 className="mt-3 text-2xl font-semibold">Compare the same billed energy under two pricing structures.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use the station price or an actual receipt, not advertised maximum power. Average billed kW = billed kWh divided by billable charging hours. Enter separate all-in additional fees for each station; do not count those fees again in the rate.</p>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}<input aria-label={f.label} aria-describedby={`charging-tariff-comparison-${f.key}-hint`} type="text" inputMode="decimal" value={input[f.key]} onChange={e=>{const value=e.currentTarget.value;setInput(old=>({...old,[f.key]:value}));activate();}} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/><span id={`charging-tariff-comparison-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button><button type="button" onClick={()=>{setInput(chargingDefaults);setActive(false);}} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{output.error}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{[["Estimated billable time",decimal(r.minutes)+" min"],["Energy-priced total",dollars(r.energyCost)],["Time-priced total",dollars(r.timeCost)],["Energy-priced effective cost",dollars(r.effectiveEnergy,3)+"/kWh"],["Time-priced effective cost",dollars(r.effectiveTime,3)+"/kWh"],["Energy minus time-priced cost",dollars(r.difference)],["Break-even billable time",r.breakMinutes===null?"No finite positive crossover":decimal(r.breakMinutes)+" min"],["Break-even average power",r.breakKw===null?"No finite positive crossover":decimal(r.breakKw)+" kW"]].map(([label,value])=><div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          <p className="mt-4 leading-7" data-tariff-note>{r.breakNote}</p><p className="mt-2 leading-7">{Math.abs(r.difference)<0.005?"The modeled difference is less than half a cent before bill rounding.":r.difference>0?"The time-priced option costs less under the entered assumptions.":"The energy-priced option costs less under the entered assumptions."}</p></>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Rates and extra charges are held constant for the modeled session. Enter fees from the posted tariff; tiered prices, billing increments, taxes not entered, congestion, membership fees and changing idle or parking charges can alter the actual total.</p>
    </div>
  </section>;
}
