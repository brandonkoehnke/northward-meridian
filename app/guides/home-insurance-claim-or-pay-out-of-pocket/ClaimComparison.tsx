"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { calculateClaim, claimDefaults, type ClaimInputs } from "./claimModel";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
const fields: { key: keyof ClaimInputs; label: string; min: number; max: number; step: string; hint: string }[] = [
  {key: "repair", label: "Total repair cost ($)", min: 0.01, max: 10000000, step: "0.01", hint: "Use the full repair estimate, not just the covered portion."},
  {key: "eligible", label: "Estimated eligible repair amount before deductible ($)", min: 0, max: 10000000, step: "0.01", hint: "Enter an assumed allowance after exclusions, depreciation and applicable limits, before the deductible. Confirm the calculation order with your insurer."},
  {key: "deductible", label: "Applicable deductible ($)", min: 0, max: 10000000, step: "0.01", hint: "Convert a percentage deductible to the correct dollar amount using your policy."},
  {key: "annualExtra", label: "Hypothetical additional annual premium and lost discounts ($)", min: 0, max: 10000000, step: "0.01", hint: "A scenario you choose, not a forecast. Use zero for no assumed change."},
  {key: "years", label: "Years of assumed extra cost", min: 1, max: 20, step: "1", hint: "A chosen comparison period, not a claims-record retention rule."}
];

export default function ClaimComparison() {
  const [input, setInput] = useState<ClaimInputs>(claimDefaults);
  const [active, setActive] = useState(false);
  const output = calculateClaim(input);
  const r = active ? output.result : undefined;
  const metrics = r ? [
    ["Modeled claim payment", usd(r.payout)],
    ["Repair cost after modeled payment", usd(r.repairWithClaim)],
    ["Hypothetical extra premium total", usd(r.extra)],
    ["Total claim scenario cost", usd(r.claimScenario)],
    ["Net financial advantage of claim scenario", usd(r.net)],
    ["Break-even extra annual cost", usd(r.threshold)]
  ] : [];
  function activate() { if (!active) trackEvent("guide_tool_started", { tool: "claim-comparison" }); setActive(true); }
  return <section id="claim-comparison" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Small claim comparison</p>
      <h2 className="mt-3 text-2xl font-semibold">Compare paying yourself with a hypothetical claim.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">For a single, known property repair in the United States. Enter your own eligible loss estimate and hypothetical extra premium or lost discounts. Do not use this tool to delay required reporting.</p>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
          <input type="number" inputMode={f.step === "1" ? "numeric" : "decimal"} min={f.min} max={f.max} step={f.step} value={input[f.key]} onChange={e => { const value = e.currentTarget.value; activate(); setInput(old => ({ ...old, [f.key]: value })); }} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal" aria-label={f.label} aria-describedby={`claim-comparison-hint-${f.key}`} />
          <span id={`claim-comparison-hint-${f.key}`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span>
        </label>)}
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Calculate comparison</button>
        <button type="button" onClick={() => { setInput(claimDefaults); setActive(false); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button>
      </div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active ? <p>Enter your own figures or calculate the illustrative example.</p> : !r ? <p role="alert" className="font-semibold">{output.error}</p> : <>
          <h3 className="text-xl font-semibold">Scenario results</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([label, value]) => <div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          <p className="mt-4 leading-7">{r.net > 0 ? "The modeled claim scenario costs less on these assumptions." : r.net < 0 ? "The modeled self-pay scenario costs less on these assumptions." : "The modeled costs are equal."} This is not a recommendation to file or withhold a report. Coverage, actual payment, future premiums, claim history and renewal are not determined here.</p>
        </>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">The entered annual extra cost is constant for the selected period; the comparison is undiscounted and excludes other losses, temporary housing, liability and payment timing. Severe, uncertain or ongoing damage requires prompt professional assistance and policy-compliant notification.</p>
    </div>
  </section>;
}
