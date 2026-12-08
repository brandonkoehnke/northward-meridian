"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { getNoAccessPlan, noAccessDefaults, type NoAccessInputs } from "./noAccessModel";

const url = "https://www.northwardmeridian.com/guides/usps-no-access-to-delivery-location";
const questions = [
  { key: "age", label: "How long since the latest No Access scan?", options: [["unknown", "Not sure"], ["within", "24 hours or less"], ["over", "More than 24 hours"]] },
  { key: "location", label: "Where is the package being delivered?", options: [["house", "House"], ["apartment", "Apartment or managed building"], ["business", "Business"], ["other", "Other delivery location"]] },
  { key: "obstruction", label: "Is there an obvious access obstruction?", options: [["no", "No"], ["yes", "Yes"], ["unknown", "Not sure"]] },
  { key: "retry", label: "Has another delivery attempt also failed?", options: [["unknown", "Not sure"], ["no", "No"], ["yes", "Yes"]] },
] as const;

export default function NoAccessChecker() {
  const [input, setInput] = useState<NoAccessInputs>(noAccessDefaults);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "error">("idle");
  const plan = getNoAccessPlan(input);
  const observations = questions.map(q => `${q.label} ${q.options.find(([value]) => value === input[q.key])?.[1] ?? "Not sure"}`).join("\n");
  const summary = `Northward Meridian — USPS No Access\n${observations}\nTime-sensitive: ${input.urgent ? "Yes" : "No"}\n${plan.headline}\n${plan.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n${url}`;
  function update<K extends keyof NoAccessInputs>(key: K, value: NoAccessInputs[K]) {
    if (!hasInteracted) trackEvent("usps_no_access_checker_started", { tool: "no-access-checker" });
    setHasInteracted(true); setInput(old => ({ ...old, [key]: value })); setCopyState("idle");
  }
  async function copy() {
    try { await navigator.clipboard.writeText(summary); setCopyState("ok"); }
    catch { setCopyState("error"); }
  }
  return <section id="no-access-checker" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm md:p-9">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">No-access next-step checker</p>
      <h2 className="mt-3 text-2xl font-semibold">What should you do about the failed delivery?</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use this if the latest USPS tracking status still says No Access to Delivery Location. No tracking lookup, address or access code is needed.</p>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {questions.map(q => <label key={q.key} className="block min-w-0 text-sm font-semibold">{q.label}
          <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" value={input[q.key]} onChange={e => update(q.key, e.target.value as NoAccessInputs[typeof q.key])}>
            {q.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>)}
        <label className="flex items-start gap-3 text-sm font-semibold sm:col-span-2"><input type="checkbox" className="mt-1" checked={input.urgent} onChange={e => update("urgent", e.target.checked)} />This package is time-sensitive.</label>
      </div>
      <div aria-live="polite" className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
        <h3 className="text-xl font-semibold">{plan.headline}</h3>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6">{plan.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
        <p className="mt-4 text-sm"><a className="font-semibold text-[var(--accent)] underline" href="https://faq.usps.com/articles/FAQ/Where-is-my-package">Official USPS tracking help</a>{" · "}<a className="font-semibold text-[var(--accent)] underline" href="https://www.usps.com/help/contact-us.htm">Contact USPS</a></p>
      </div>
      <label htmlFor="no-access-summary" className="mt-7 block text-sm font-semibold">Summary to copy</label>
      <textarea id="no-access-summary" readOnly value={summary} rows={7} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 text-sm" />
      <div className="mt-3 flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white hover:bg-[var(--accent-hover)]">Copy next steps</button>
        <button type="button" onClick={() => { setInput(noAccessDefaults); setHasInteracted(false); setCopyState("idle"); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button>
      </div>
      <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">{copyState === "ok" ? "Copied to clipboard." : copyState === "error" ? "Copy failed. Select and copy the summary manually." : "This tool does not ask for tracking numbers, addresses or gate codes."}</p>
    </div>
  </section>;
}
