"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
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

export default function AuxHeatCost() {
  const [input, setInput] = useState<AuxInputs>(auxDefaults);
  const [active, setActive] = useState(false);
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
  function activate() { if (!active) trackEvent("guide_tool_started", { tool: "aux-heat-cost" }); setActive(true); }
  return <section id="aux-heat-cost" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Auxiliary heat cost calculator</p>
      <h2 className="mt-3 text-2xl font-semibold">Estimate the cost of each electric resistance stage.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use total energized strip power for each stage, and nonoverlapping actual hours during one billing period. This applies only to electric resistance backup heat, not gas or oil.</p>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
          <input type="number" inputMode={f.step === "1" ? "numeric" : "decimal"} min={f.min} max={f.max} step={f.step} value={input[f.key]} onChange={e => { const value = e.currentTarget.value; activate(); setInput(old => ({ ...old, [f.key]: value })); }} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal" aria-label={f.label} aria-describedby={`aux-heat-cost-hint-${f.key}`} />
          <span id={`aux-heat-cost-hint-${f.key}`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span>
        </label>)}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button>
        <button type="button" onClick={() => { setInput(auxDefaults); setActive(false); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button>
      </div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active ? <p>Enter your own figures or calculate the illustrative example.</p> : !r ? <p role="alert" className="font-semibold">{output.error}</p> : <>
          <h3 className="text-xl font-semibold">Scenario results</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([label, value]) => <div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          <p className="mt-4 leading-7">The equivalent-heat comparison assumes resistance COP of 1 and the entered heat pump COP. It is not a prediction of achievable savings: the compressor may be unable to provide that heat at the current outdoor temperature or during defrost.</p>
        </>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">This estimates electric strips only, excluding simultaneous compressor, blower and other loads, time-varying rates and demand charges. Do not disable auxiliary heat, change lockouts or open energized equipment based on the estimate.</p>
    </div>
  </section>;
}
