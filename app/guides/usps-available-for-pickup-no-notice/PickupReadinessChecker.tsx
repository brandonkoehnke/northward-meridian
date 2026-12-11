"use client";
import { trackToolAction } from "@/lib/analytics";


import { useState } from "react";

type Status = "pickup" | "notice" | "access" | "unknown";
type Choice = "yes" | "no" | "unknown";
const url = "https://www.northwardmeridian.com/guides/usps-available-for-pickup-no-notice";

export function getPickupSteps(status: Status, tracking: Choice, location: Choice, collector: "self" | "other", ready: Choice) {
  const steps: string[] = [];
  if (status === "access") {
    steps.push("A No Access status is not the same as Available for Pickup. USPS normally attempts delivery again on the next business day; monitor tracking and contact USPS if it does not update.");
  } else if (status === "notice") {
    steps.push("A Notice Left status may allow redelivery or pickup, depending on the mailpiece. Check the USPS redelivery page using your tracking information or notice details.");
  } else if (status === "pickup") {
    steps.push("Available for Pickup means USPS indicates the item is being held for collection. Do not assume ordinary redelivery can be scheduled for this status.");
    if (ready !== "yes") steps.push("Confirm the item is ready for collection and check the hold deadline before visiting.");
    if (location !== "yes") steps.push("Confirm the exact pickup Post Office using tracking details or by contacting USPS; do not assume it is the closest branch.");
    if (collector === "self") steps.push("Bring valid, current photo identification and Form 3849 if you have it. If no notice was left, ask the Post Office what other tracking information it needs.");
    else steps.push("If someone else will collect it, confirm the required written authorization and identification with the holding Post Office before they travel. Rules may vary by mail service.");
  } else {
    steps.push("First confirm the exact USPS tracking status: Available for Pickup, Notice Left, and No Access require different next steps.");
  }
  if (tracking !== "yes") steps.push("Locate your tracking number in the sender's shipping confirmation or ask the sender; do not enter it into this checker.");
  steps.push("Check the official USPS tracking and pickup instructions. For time-sensitive or unusual items, contact the holding Post Office directly.");
  return steps;
}

export default function PickupReadinessChecker() {
  const [status, setStatus] = useState<Status>("pickup");
  const [tracking, setTracking] = useState<Choice>("yes");
  const [location, setLocation] = useState<Choice>("unknown");
  const [collector, setCollector] = useState<"self" | "other">("self");
  const [ready, setReady] = useState<Choice>("unknown");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const steps = getPickupSteps(status, tracking, location, collector, ready);
  const summary = `Northward Meridian — USPS pickup readiness\nStatus: ${status}\nTracking number available: ${tracking}\nPickup location confirmed: ${location}\nCollector: ${collector}\nReady for pickup: ${ready}\nNext steps:\n${steps.map((step, i) => `${i + 1}. ${step}`).join("\n")}\n${url}`;
  async function copySummary() {
    try { await navigator.clipboard.writeText(summary); setCopied(true); setCopyError(false); trackToolAction("tool_export", "pickup-readiness-checker"); }
    catch { setCopied(false); setCopyError(true); }
  }
  const change = () => { setCopied(false); setCopyError(false); };
  return (
    <section id="pickup-readiness-checker" data-nm-result-scope className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
      <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm md:p-9">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Pickup readiness checker</p>
        <h2 className="mt-3 text-2xl font-semibold">What should you do next?</h2>
        <p className="mt-3 text-[var(--muted)]">Choose what you know. This tool cannot look up packages, guarantee pickup, or determine special-service requirements.</p>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold">What does USPS tracking say?
            <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" value={status} onChange={e=>{setStatus(e.target.value as Status);change();}}>
              <option value="pickup">Available for Pickup</option><option value="notice">Notice Left</option><option value="access">No Access to Delivery Location</option><option value="unknown">Not sure</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">Do you have the tracking number?
            <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" value={tracking} onChange={e=>{setTracking(e.target.value as Choice);change();}}><option value="yes">Yes</option><option value="no">No</option><option value="unknown">Not sure</option></select>
          </label>
          <label className="block text-sm font-semibold">Do you know which Post Office has it?
            <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" value={location} onChange={e=>{setLocation(e.target.value as Choice);change();}}><option value="unknown">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select>
          </label>
          <label className="block text-sm font-semibold">Who will collect the package?
            <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" value={collector} onChange={e=>{setCollector(e.target.value as "self" | "other");change();}}><option value="self">I will</option><option value="other">Someone else</option></select>
          </label>
          <label className="block text-sm font-semibold">Is it confirmed ready for collection?
            <select className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 font-normal" value={ready} onChange={e=>{setReady(e.target.value as Choice);change();}}><option value="unknown">Not sure</option><option value="yes">Yes</option><option value="no">No</option></select>
          </label>
        </div>
        <div data-nm-result="ready" className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
          <h3 className="font-semibold">Your next steps</h3>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6">{steps.map((step,i)=><li key={i}>{step}</li>)}</ol>
        </div>
        <label htmlFor="pickup-summary" className="mt-7 block text-sm font-semibold">Summary to copy</label>
        <textarea id="pickup-summary" readOnly value={summary} rows={7} className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white p-3 text-sm" />
        <button type="button" onClick={copySummary} className="mt-3 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white hover:bg-[var(--accent-hover)]">Copy next steps</button>
        <p aria-live="polite" className="mt-2 text-sm text-[var(--muted)]">{copied ? "Copied to clipboard." : copyError ? "Copy failed. Select and copy the summary above manually." : "No tracking number, address, or personal information is collected."}</p>
      </div>
    </section>
  );
}
