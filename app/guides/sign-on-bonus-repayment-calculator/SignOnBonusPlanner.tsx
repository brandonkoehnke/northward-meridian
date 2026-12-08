"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { bonusDefaults, bonusTaxNote, calculateBonus, type BonusInputs } from "./bonusModel";

const dollars = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
const fields = [
  { key: "bonus", label: "Original gross sign-on bonus ($)", min: 0, max: 1000000000, step: "0.01" },
  { key: "commitment", label: "Commitment length (months)", min: 1, max: 120, step: "1" },
  { key: "completed", label: "Completed service at exit now (months)", min: 0, max: 120, step: "1" },
  { key: "future", label: "Completed service at later exit (months)", min: 0, max: 120, step: "1" },
  { key: "customNow", label: "Confirmed gross repayment now ($)", min: 0, max: 1000000000, step: "0.01" },
  { key: "customFuture", label: "Confirmed gross repayment at later exit ($)", min: 0, max: 1000000000, step: "0.01" },
  { key: "contribution", label: "New employer contribution toward repayment ($)", min: 0, max: 1000000000, step: "0.01" },
  { key: "monthlyGain", label: "Additional monthly compensation if you switch now ($)", min: -1000000000, max: 1000000000, step: "0.01" },
] as const;

export default function SignOnBonusPlanner() {
  const [input, setInput] = useState<BonusInputs>(bonusDefaults);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "error">("idle");
  const calculated = calculateBonus(input);
  const r = hasInteracted ? calculated.result : undefined;
  const tax = bonusTaxNote(input.taxTiming);
  const metrics = r ? [
    ["Estimated contractual repayment now", r.now], ["Original gross bonus retained", r.retained],
    ["Repayment at later exit", r.later], ["Repayment avoided by waiting", r.repaymentSavings],
    ["Remaining repayment after entered contribution", r.remainingAfterContribution],
    ["Compensation difference over the wait (new minus current)", r.forgoneGain], ["Advantage of waiting (negative favors leaving now)", r.waitAdvantage],
  ] as const : [];
  const summary = r ? `Northward Meridian — Sign-on bonus repayment estimate\n${metrics.map(([label, value]) => `${label}: ${dollars(value)}`).join("\n")}\nMonths waited: ${r.monthsWait}\nTiming comparison excludes the buyout contribution and taxes.\n${tax}\nhttps://www.northwardmeridian.com/guides/sign-on-bonus-repayment-calculator` : hasInteracted ? "Enter valid inputs to generate a summary." : "Enter your numbers to see the estimate.";
  function activate() { if (!hasInteracted) trackEvent("sign_on_bonus_planner_started", { tool: "sign-on-bonus-planner" }); setHasInteracted(true); }
  function update<K extends keyof BonusInputs>(key: K, value: BonusInputs[K]) { activate(); setInput(old => ({ ...old, [key]: value })); setCopyState("idle"); }
  async function copy() { try { await navigator.clipboard.writeText(summary); setCopyState("ok"); } catch { setCopyState("error"); } }
  return <section id="sign-on-bonus-planner" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm md:p-9">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Sign-on bonus clawback planner</p>
      <h2 className="mt-3 text-2xl font-semibold">Estimate repayment before choosing an exit date.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Replace the example figures with your written agreement. The model assumes the planned departure triggers repayment and uses gross dollars, not after-tax cash. It cannot establish enforceability.</p>
      <label className="mt-6 block text-sm font-semibold">Repayment schedule in your agreement
        <select value={input.method} onChange={e => update("method", e.target.value as BonusInputs["method"])} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal">
          <option value="cliff">Full amount until commitment ends (cliff)</option><option value="prorated">Equal reduction each completed month</option><option value="custom">Custom confirmed repayment amounts</option>
        </select>
      </label>
      <p className="mt-2 text-sm text-[var(--muted)]">Use custom amounts for uneven schedules or written waivers. Enter the commitment month if you already completed the period. Verify the exact anniversary, rounding, and separation rules with HR.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {fields.filter(f => input.method === "custom" || (f.key !== "customNow" && f.key !== "customFuture")).map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
          <input type="number" inputMode={f.step === "1" ? "numeric" : "decimal"} min={f.min} max={f.max} step={f.step} value={input[f.key]} onChange={e => update(f.key, e.target.value)} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" />
        </label>)}
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">Use the contribution expected to be available for repayment, not a promised gross bonus with unknown withholding. The waiting comparison assumes the same new offer is available later and excludes employer contributions, taxes, interest and fees.</p>
      <label className="mt-6 block text-sm font-semibold">When would repayment happen relative to the original payment?
        <select value={input.taxTiming} onChange={e => update("taxTiming", e.target.value as BonusInputs["taxTiming"])} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal"><option value="unknown">Not sure</option><option value="same">Same tax year</option><option value="later">Later tax year</option></select>
      </label>
      <div aria-live="polite" className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
        {!hasInteracted ? <><h3 className="text-xl font-semibold">Enter your numbers to see the estimate.</h3><p className="mt-2 text-sm text-[var(--muted)]">The prefilled values are illustrative, not your obligation.</p><button type="button" onClick={activate} className="mt-4 rounded-xl border border-[var(--border)] bg-white px-4 py-2 font-semibold">Calculate example</button></> : r ? <><p className="text-sm font-semibold uppercase tracking-wide text-[var(--accent)]">Contract estimate</p><div className="mt-4 grid gap-3 sm:grid-cols-2">
          {metrics.map(([label, value]) => <div key={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 break-words text-xl font-semibold tabular-nums">{dollars(value)}</p></div>)}
        </div><p className="mt-4 text-sm leading-6">Compare a {r.monthsWait}-month wait. {r.waitAdvantage > 0 ? "Waiting has a higher modeled gross value." : r.waitAdvantage < 0 ? "Leaving now has a higher modeled gross value." : "The two options have equal modeled gross value."} This does not account for job risk or tax treatment.</p>{r.monthsWait > 0 ? <p className="mt-2 text-sm leading-6">Break-even additional monthly compensation: <strong>{dollars(r.repaymentSavings / r.monthsWait)}</strong>. Above this signed threshold, leaving sooner has a higher modeled gross value.</p> : null}</> : <p className="font-semibold">{calculated.error}</p>}
        <p className="mt-4 border-t border-[var(--border)] pt-4 text-sm leading-6">{tax}</p>
      </div>
      <label htmlFor="bonus-summary" className="mt-7 block text-sm font-semibold">Summary to copy (includes your estimates)</label>
      <textarea id="bonus-summary" rows={7} readOnly value={summary} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 text-sm" />
      <div className="mt-3 flex flex-wrap gap-3"><button type="button" disabled={!r} onClick={copy} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white disabled:opacity-50">Copy estimate</button><button type="button" onClick={() => { setInput(bonusDefaults); setHasInteracted(false); setCopyState("idle"); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
      <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">{copyState === "ok" ? "Copied to clipboard." : copyState === "error" ? "Copy failed. Select and copy the summary manually." : "Calculations run in your browser. Do not enter employer names or contract text."}</p>
    </div>
  </section>;
}
