"use client";

import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { dockDefaults, getDockPlan, type DockInputs } from "./dockModel";

const fields = [
  { key: "os", label: "Operating system", options: [["windows", "Windows"], ["mac", "macOS"], ["other", "Other operating system"]] },
  { key: "symptom", label: "What happens with both external monitors?", options: [["missing", "Only one works or is detected"], ["mirrored", "Both show the same desktop"], ["neither", "Neither external monitor works"]] },
  { key: "architecture", label: "Technology used by this output pair", options: [["unknown", "Not sure"], ["mst", "Native DisplayPort MST"], ["thunderbolt", "Independent native Thunderbolt / USB4 paths"], ["displaylink", "DisplayLink USB graphics path"], ["splitter", "Simple video splitter"], ["other", "Other or hybrid, not verified"]] },
  { key: "individual", label: "Do both monitors and cables work individually?", options: [["unknown", "Not tested"], ["yes", "Yes, both work alone"], ["no", "No, at least one fails alone"]] },
  { key: "hostLimit", label: "Verified native external-display limit in this setup", options: [["unknown", "Not verified"], ["one", "One external display"], ["two", "Two or more external displays"]] },
  { key: "dockPair", label: "Does the dock manual support this exact output pair?", options: [["unknown", "Not verified"], ["yes", "Yes, two independent displays"], ["no", "No, not in this configuration"]] },
  { key: "software", label: "Required DisplayLink software and permissions ready?", options: [["unknown", "Not verified"], ["yes", "Yes"], ["no", "No"]] },
  { key: "lowerResolution", label: "Do both work at a lower supported display mode?", options: [["unknown", "Not tested"], ["yes", "Yes, both work"], ["no", "No, still only one works"]] },
] as const;

export default function DualMonitorChecker() {
  const [inputs, setInputs] = useState<DockInputs>(dockDefaults);
  const [active, setActive] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "error">("idle");
  const plan = getDockPlan(inputs);
  const visibleFields = fields.filter(f => f.key === "software" ? inputs.architecture === "displaylink" : f.key === "hostLimit" ? inputs.architecture !== "displaylink" : true);
  const summary = `Northward Meridian — Dual-monitor dock check\n${visibleFields.map(f => `${f.label}: ${f.options.find(([value]) => value === inputs[f.key])?.[1] ?? "Not verified"}`).join("\n")}\n${plan.headline}\n${plan.steps.map((s, index) => `${index + 1}. ${s}`).join("\n")}\nhttps://www.northwardmeridian.com/guides/usb-c-dock-only-one-monitor`;
  function update<K extends keyof DockInputs>(key: K, value: DockInputs[K]) {
    if (!active) trackEvent("dual_monitor_checker_started", { tool: "dual-monitor-checker" });
    setActive(true); setCopyState("idle"); setInputs(old => ({ ...old, [key]: value }));
  }
  async function copy() {
    try { await navigator.clipboard.writeText(summary); setCopyState("ok"); }
    catch { setCopyState("error"); }
  }
  return <section id="dual-monitor-checker" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Dual-monitor dock checker</p>
      <h2 className="mt-3 text-2xl font-semibold">Find the next thing to verify.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Select what you have verified, not what you assume from the port shape. This checklist does not detect your hardware or guarantee a compatible configuration.</p>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">{visibleFields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}<select className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal" value={inputs[f.key]} onChange={e => update(f.key, e.target.value as DockInputs[typeof f.key])}>{f.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>)}</div>
      <div aria-live="polite" className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5">
        <h3 className="text-xl font-semibold">{plan.headline}</h3>
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6">{plan.steps.map(s => <li key={s}>{s}</li>)}</ol>
        {inputs.symptom === "neither" ? <a href="/guides/usb-c-monitor-not-working" className="mt-3 inline-block font-semibold text-[var(--accent)] underline">Single-monitor connection checker</a> : null}
      </div>
      <label htmlFor="dock-summary" className="mt-6 block text-sm font-semibold">Summary to copy</label>
      <textarea id="dock-summary" rows={7} readOnly value={summary} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-sm" />
      <div className="mt-3 flex flex-wrap gap-3"><button type="button" onClick={copy} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Copy next steps</button><button type="button" onClick={() => { setInputs(dockDefaults); setActive(false); setCopyState("idle"); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
      <p aria-live="polite" className="mt-3 text-sm text-[var(--muted)]">{copyState === "ok" ? "Copied to clipboard." : copyState === "error" ? "Copy failed. Select and copy the summary manually." : "No serial numbers, device identifiers or personal information are needed."}</p>
    </div>
  </section>;
}
