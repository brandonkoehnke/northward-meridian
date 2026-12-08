"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { compareSpeed, speedDefaults, type SpeedInputs } from "./speedModel";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
const num = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
const fields: { key: keyof SpeedInputs; label: string; min: number; max: number; step: string; hint: string }[] = [
  {key: "distance", label: "Steady-speed segment distance (mi)", min: 0.01, max: 10000, step: "0.01", hint: "Only miles where the different speed assumptions apply."},
  {key: "limit", label: "Applicable speed limit (mph)", min: 10, max: 85, step: "1", hint: "Use the lowest applicable maximum; this tool cannot verify local limits or conditions."},
  {key: "slower", label: "Lower speed (mph)", min: 10, max: 85, step: "0.1", hint: "Both scenarios must be safe and lawful, including applicable minimums."},
  {key: "faster", label: "Higher speed (mph)", min: 10, max: 85, step: "0.1", hint: "At or below the entered limit, never an instruction to speed."},
  {key: "mpgSlow", label: "Fuel economy at lower speed (US MPG)", min: 0.01, max: 300, step: "0.01", hint: "Estimate under comparable load, weather and terrain."},
  {key: "mpgFast", label: "Fuel economy at higher speed (US MPG)", min: 0.01, max: 300, step: "0.01", hint: "Do not assume a universal fuel economy curve."},
  {key: "price", label: "Fuel price ($/US gal)", min: 0, max: 100, step: "0.01", hint: "Use the same price in both cases."},
  {key: "otherMinutes", label: "Other travel time in both scenarios (min)", min: 0, max: 100000, step: "0.01", hint: "Equal stops, slower segments and delays; their fuel costs are excluded."}
];

export default function HighwaySpeedComparison() {
  const [input, setInput] = useState<SpeedInputs>(speedDefaults);
  const [active, setActive] = useState(false);
  const output = compareSpeed(input);
  const r = active ? output.result : undefined;
  const metrics = r ? [
    ["Lower-speed total time", `${num(r.slowMinutes)} min`],
    ["Higher-speed total time", `${num(r.fastMinutes)} min`],
    ["Theoretical minutes saved", `${num(r.minutesSaved)} min`],
    ["Lower-speed segment fuel cost", usd(r.slowFuel)],
    ["Higher-speed segment fuel cost", usd(r.fastFuel)],
    ["Extra segment fuel cost at higher speed", usd(r.extraFuel)],
    ["Extra fuel cost per hour saved", r.costPerHourSaved === null ? "Not applicable" : usd(r.costPerHourSaved)]
  ] : [];
  function activate() { if (!active) trackEvent("guide_tool_started", { tool: "highway-speed-comparison" }); setActive(true); }
  return <section id="highway-speed-comparison" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Highway speed comparison</p>
      <h2 className="mt-3 text-2xl font-semibold">Compare fuel and travel time at two permitted speeds.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Choose two safe legal speeds on the same steady-speed segment, with your own measured or estimated US MPG. Use the lower applicable posted limit and reduce speeds further for conditions.</p>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
          <input type="number" inputMode={f.step === "1" ? "numeric" : "decimal"} min={f.min} max={f.max} step={f.step} value={input[f.key]} onChange={e => { const value = e.currentTarget.value; activate(); setInput(old => ({ ...old, [f.key]: value })); }} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal" aria-label={f.label} aria-describedby={`highway-speed-comparison-hint-${f.key}`} />
          <span id={`highway-speed-comparison-hint-${f.key}`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span>
        </label>)}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button>
        <button type="button" onClick={() => { setInput(speedDefaults); setActive(false); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button>
      </div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active ? <p>Enter your own figures or calculate the illustrative example.</p> : !r ? <p role="alert" className="font-semibold">{output.error}</p> : <>
          <h3 className="text-xl font-semibold">Scenario results</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([label, value]) => <div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          <p className="mt-4 leading-7">Time savings assume constant speed for the entire segment. A negative extra fuel cost means the entered higher-speed MPG uses less fuel. Neither result is a driving recommendation; obey limits and conditions even if the modeled time or fuel difference seems favorable.</p>
        </>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Compare similar trips using recorded data only after parking. Actual speeds, traffic, weather, stops and MPG can change. Costs are fuel only on the selected segment, not total vehicle or route cost.</p>
    </div>
  </section>;
}
