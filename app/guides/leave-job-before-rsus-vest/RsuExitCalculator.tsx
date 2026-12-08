"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { calculateRsu, rsuDefaults, type RsuInputs } from "./rsuModel";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
const fields: { key: keyof RsuInputs; label: string; min: number; max: number; step: string; hint: string }[] = [
  { key: "units", label: "Additional RSUs that would vest by waiting", min: 0, max: 1000000, step: "0.01", hint: "Only units you would lose by leaving now but expect to vest by the later exit." },
  { key: "price", label: "Assumed value per share ($)", min: 0, max: 100000, step: "0.01", hint: "Use your own price assumption; no live quote or forecast." },
  { key: "days", label: "Days until the later departure", min: 1, max: 730, step: "1", hint: "Count actual calendar days until the later eligible last working day." },
  { key: "annualGain", label: "Annual cash compensation difference ($)", min: -10000000, max: 10000000, step: "0.01", hint: "New job minus current job, before tax; a decrease is negative." },
  { key: "earlyExtra", label: "Other one-time gross compensation if leaving now ($)", min: 0, max: 10000000, step: "0.01", hint: "Only amounts received or earned by the common comparison horizon, not speculative awards." },
  { key: "lateExtra", label: "Other one-time gross compensation if waiting ($)", min: 0, max: 10000000, step: "0.01", hint: "Exclude the RSUs counted above and recurring cash already included." },
  { key: "swing", label: "Share price sensitivity (%)", min: 0, max: 100, step: "1", hint: "Illustrative downside and upside around your assumed price, not probabilities." },
];

export default function RsuExitCalculator() {
  const [input, setInput] = useState<RsuInputs>(rsuDefaults);
  const [active, setActive] = useState(false);
  const result = calculateRsu(input);
  const r = active ? result.result : undefined;
  const metrics = r ? [
    ["Additional vest value", usd(r.base.vestValue)],
    ["Cash compensation forgone while waiting", usd(r.forgone)],
    ["Other compensation difference (wait minus now)", usd(r.extraDifference)],
    ["Net advantage of waiting", usd(r.base.advantage)],
    ["Break-even annual cash compensation difference", usd(r.breakEvenAnnual)],
    ["Break-even share price", r.breakEvenPrice === null ? "Not applicable" : usd(r.breakEvenPrice)],
  ] : [];
  function activate() { if (!active) trackEvent("rsu_exit_calculator_started", { tool: "rsu-exit-calculator" }); setActive(true); }
  return <section id="rsu-exit-calculator" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">RSU exit timing calculator</p>
      <h2 className="mt-3 text-2xl font-semibold">Compare leaving now with waiting for the vest.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use confirmed vesting terms for two possible departure dates. All figures are gross USD, before tax. The model compares incremental compensation across a common horizon that includes both departures.</p>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
          <input type="number" inputMode={f.step === "1" ? "numeric" : "decimal"} min={f.min} max={f.max} step={f.step} value={input[f.key]} onChange={e => { const value = e.currentTarget.value; activate(); setInput(old => ({ ...old, [f.key]: value })); }} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal" aria-label={f.label} aria-describedby={`rsu-hint-${f.key}`} />
          <span id={`rsu-hint-${f.key}`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span>
        </label>)}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button>
        <button type="button" onClick={() => { setInput(rsuDefaults); setActive(false); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button>
      </div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active ? <p>Enter your own figures or calculate the illustrative example.</p> : !r ? <p role="alert" className="font-semibold">{result.error}</p> : <>
          <h3 className="text-xl font-semibold">Gross compensation comparison</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([label, value]) => <div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          <p className="mt-4 leading-7">{r.base.advantage > 0 ? "Waiting has the higher modeled gross compensation." : r.base.advantage < 0 ? "Leaving now has the higher modeled gross compensation." : "The modeled gross compensation is equal."} A negative advantage favors leaving now. {r.priceThresholdReason}</p>
          <h4 className="mt-6 font-semibold">Share price sensitivity</h4>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">{([["Lower price", r.low], ["Assumed price", r.base], ["Higher price", r.high]] as const).map(([label, row]) => <div key={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-3"><p className="font-semibold">{label}</p><p className="mt-1 text-sm">Share price: {usd(row.price)}</p><p className="text-sm">Vest value: {usd(row.vestValue)}</p><p className="mt-1 text-sm font-semibold [overflow-wrap:anywhere]">Wait advantage: {usd(row.advantage)}</p></div>)}</div>
          <p className="mt-4 text-sm leading-6 text-[var(--muted)]">Scenario values are rounded for display; the model uses unrounded inputs. Assumes the new offer remains available, the incremental annual cash compensation stays constant and the entered vest and other compensation are earned as modeled. No share sale, tax, liquidity, future refresh grant or investment return is predicted.</p>
        </>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">No employer, stock ticker or account details are needed. The calculation runs in your browser. Confirm vesting and settlement rules with your plan administrator before making a decision.</p>
    </div>
  </section>;
}
