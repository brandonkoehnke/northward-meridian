"use client";

import { useState } from "react";
import {trackToolAction} from '@/lib/analytics';
import {ToolActions,ToolAssumptions,ToolCopy,ToolExample,ToolMethodology,ToolNumberField,ToolPresets,ToolPrivacy,ToolResult,ToolResultJump,ToolSummary} from '@/app/components/tools/ToolUX';
import {EnergyTable,energyRate} from '@/app/components/tools/EnergyUX';
import {describePresetChanges} from '@/lib/tool-ux';
import {auxSensitivity} from '@/lib/tool-ux-energy';
import { calculateAux, auxDefaults, type AuxInputs } from "./auxModel";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
const num = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
const fields: { key: keyof AuxInputs; label: string; min: number; max: number; step: string; hint: string }[] = [
  {key: "lowKw", label: "Lower stage total strip power (kW)", min: 0, max: 100, step: "0.1", hint: "For a single-stage system, enter its power here and use zero higher-stage hours."},
  {key: "lowHours", label: "Hours at lower stage only", min: 0, max: 8784, step: "0.01", hint: "Exclude hours already counted in the higher stage."},
  {key: "highKw", label: "Higher stage total strip power (kW)", min: 0, max: 100, step: "0.1", hint: "Total at higher stage, including the lower element if both are energized. For one stage enter the same power."},
  {key: "highHours", label: "Hours at higher stage", min: 0, max: 8784, step: "0.01", hint: "Only hours at this total power, not additive stage-call counters."},
  {key: "days", label: "Days in the period", min: 1, max: 366, step: "1", hint: "Combined hours cannot exceed the period."},
  {key: "price", label: "Marginal electricity price ($/kWh)", min: 0, max: 10, step: "0.001", hint: "Include variable supply and delivery charges; exclude unchanged fixed fees."},
  {key: "cop", label: "Assumed heat pump COP for equivalent heat", min: 0.01, max: 10, step: "0.01", hint: "Use a condition-specific delivered heat divided by electrical input; not seasonal HSPF or a measured value inferred by the tool."}
];

const anchor='aux-heat-cost';
const presets=[{id:'two',label:'Two-stage example',description:'5 kW for 20 hours plus 10 kW for 10 hours.',draft:auxDefaults},{id:'single',label:'Single-stage example',description:'5 kW for 40 hours, no higher-stage hours.',draft:{...auxDefaults,lowHours:'40',highKw:'5',highHours:'0'}}];
const formula='Strip energy = lower-stage kW × exclusive hours + higher-stage total kW × exclusive hours. Strip cost = energy × marginal electricity price. Hypothetical equivalent heat-pump input = strip energy ÷ assumed COP. Cost difference = strip cost − equivalent cost.';
export default function AuxHeatCost() {
  const [input, setInput] = useState<AuxInputs>(auxDefaults);
  const [active, setActive] = useState(false),[notice,setNotice]=useState('');
  const output = calculateAux(input);
  const r = active ? output.result : undefined;
  const metrics = r ? [
    ["Lower stage electricity", `${num(r.lowEnergy)} kWh`],
    ["Higher stage electricity", `${num(r.highEnergy)} kWh`],
    ["Total strip electricity", `${num(r.energy)} kWh`],
    ["Estimated strip cost", usd(r.cost)],
    ["Lower stage cost per hour", usd(r.lowHourly)],
    ["Higher stage cost per hour", usd(r.highHourly)],
    ["Equivalent heat pump electricity", `${num(r.equivalentEnergy)} kWh`],
    ["Equivalent heat pump cost", usd(r.equivalentCost)],
    ["Hypothetical cost difference", usd(r.difference)]
  ] : [];
  function activate() {setActive(true);}
  function load(id:string){const p=presets.find(p=>p.id===id);if(!p)return;setNotice(describePresetChanges(input,p.draft,fields));setInput(p.draft);setActive(true);}
  const summary=r?`Strip electricity: ${num(r.energy)} kWh\nEstimated strip cost: ${usd(r.cost)}\nHypothetical equivalent cost: ${usd(r.equivalentCost)}\nNot achievable-savings or equipment-control advice.`:'';
  return <section id="aux-heat-cost" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Auxiliary heat cost calculator</p>
      <h2 className="mt-3 text-2xl font-semibold">Estimate the cost of each electric resistance stage.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use total energized strip power for each stage, and nonoverlapping actual hours during one billing period. This applies only to electric resistance backup heat, not gas or oil.</p>
      <div className="mt-5 space-y-4"><ToolPresets presets={presets} onLoad={load} notice={notice}/><ToolResultJump target={`${anchor}-results`} preview={r?`Estimated strip cost: ${usd(r.cost)}`:'Enter values or run the example'}/></div>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><ToolNumberField key={f.key} label={f.label} value={input[f.key]} rules={{min:f.min,max:f.max,integer:f.key==='days'}} note={f.hint} customError={(f.key==='lowHours'||f.key==='highHours'||f.key==='days')&&Number(input.lowHours)+Number(input.highHours)>Number(input.days)*24?'Combined nonoverlapping hours must fit in the period.':f.key==='highKw'&&Number(input.highKw)<Number(input.lowKw)?'Stage powers must be in ascending order.':(f.key==='highKw'&&Number(input.highHours)>0&&Number(input.highKw)===0)||(f.key==='lowKw'&&Number(input.lowHours)>0&&Number(input.lowKw)===0)?'A stage with runtime must have positive power.':undefined} onChange={value=>{setInput(old=>({...old,[f.key]:value}));activate();setNotice('');}}/>)}</div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button>
        <button type="button" onClick={() => { if(active)trackToolAction('tool_reset',anchor);setInput(auxDefaults); setActive(false);setNotice(''); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button>
      </div>
      <div className="mt-7"><ToolResult id={`${anchor}-results`} ready={!!r}>
        {!active ? <p>Enter your own figures or calculate the illustrative example.</p> : !r ? <p role="alert" className="font-semibold">{output.error}</p> : <>
          <h3 className="text-xl font-semibold">Scenario results</h3><p role="status" className="text-sm">Estimated cost of resistance strips: {usd(r.cost)}.</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([label, value]) => <div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          <p className="mt-4 leading-7">The equivalent-heat comparison assumes resistance COP of 1 and the entered heat pump COP. It is not a prediction of achievable savings: the compressor may be unable to provide that heat at the current outdoor temperature or during defrost.</p>
          <EnergyTable title="Electricity-price sensitivity" note="Same stage power and runtime at each rate. Not an estimate of avoidable runtime." headers={['Price per kWh','Strip cost']} rows={auxSensitivity(input).map(row=>[energyRate(row.price),usd(row.cost)])}/><ToolSummary text={summary}/>
        </>}
      </ToolResult></div><div className="mt-4 space-y-4"><ToolActions>{r&&<ToolCopy text={summary} anchor={anchor}/>}</ToolActions><ToolAssumptions><p>Resistance COP is assumed to be 1. The entered compressor COP is conditional and does not establish available capacity or achievable savings. Do not disable backup heat or change equipment settings based on this estimate.</p></ToolAssumptions><ToolMethodology><p>{formula}</p>{r&&<p>{num(r.lowEnergy)} + {num(r.highEnergy)} = {num(r.energy)} kWh; at {energyRate(Number(input.price))}/kWh = {usd(r.cost)}.</p>}<ToolCopy text={formula} kind="formula"/></ToolMethodology><ToolExample>5 kW × 20 hours + 10 kW × 10 hours = 200 kWh, $40 at $0.20/kWh. At assumed COP 2.5, the equivalent energy is 80 kWh, costing $16; the $24 difference is hypothetical.</ToolExample><ToolPrivacy><p>Inputs remain in page memory. Copy only if you want the summary on the clipboard; analytics does not receive entered values.</p></ToolPrivacy></div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">This estimates electric strips only, excluding simultaneous compressor, blower and other loads, time-varying rates and demand charges. Do not disable auxiliary heat, change lockouts or open energized equipment based on the estimate.</p>
    </div>
  </section>;
}
