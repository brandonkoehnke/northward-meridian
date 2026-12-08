"use client";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { evaluateScan, scanDefaults, type ScanInputs } from "./scanModel";
const fields: {key:keyof ScanInputs;label:string;options:[string,string][]}[] = [
  {key:"status",label:"Latest USPS tracking status",options:[["awaiting","Awaiting Delivery Scan"],["not-updated","Delivery Status Not Updated"],["other","A different status"]]},
  {key:"received",label:"Has the recipient received this package?",options:[["no","No"],["yes","Yes"],["unknown","Not confirmed"]]},
  {key:"elapsed",label:"Has more than one full postal business day passed since this status?",options:[["unknown","Not sure"],["recent","No, or exactly one full postal business day"],["late","Yes"]]},
];
export default function DeliveryScanChecker(){
  const [input,setInput]=useState<ScanInputs>(scanDefaults);
  const [active,setActive]=useState(false);
  const [copyState,setCopyState]=useState("idle");
  const r=evaluateScan(input);
  const summary=[r.title,...r.steps].join("\n");
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"delivery-scan-checker"});setActive(true);setCopyState("idle");}
  async function copy(){try{await navigator.clipboard.writeText(summary);setCopyState("ok");}catch{setCopyState("error");}}
  return <section id="delivery-scan-checker" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">USPS status checker</p>
      <h2 className="mt-3 text-2xl font-semibold">Decide whether to monitor tracking or contact USPS.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Check the latest status and whether the item has actually arrived. The elapsed-time answer is based on postal business days, not a fixed number of clock hours.</p>
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}<select aria-label={f.label} value={input[f.key]} onChange={e=>{const value=e.currentTarget.value;setInput(old=>({...old,[f.key]:value}));activate();}} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Check next steps</button><button type="button" onClick={()=>{setInput(scanDefaults);setActive(false);setCopyState("idle");}} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
      {active&&<div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite"><h3 className="text-xl font-semibold">{r.title}</h3><ol className="mt-4 list-decimal space-y-3 pl-5 leading-7">{r.steps.map(s=><li key={s}>{s}</li>)}</ol><p className="mt-4"><a href="https://www.usps.com/help/contact-us.htm" className="font-semibold text-[var(--accent)] underline">Official USPS contact options</a></p><label htmlFor="scan-summary" className="mt-5 block text-sm font-semibold">Next steps to copy</label><textarea id="scan-summary" readOnly value={summary} rows={6} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-sm"/><button type="button" onClick={copy} className="mt-3 rounded-xl border border-[var(--border)] bg-white px-4 py-3 font-semibold">Copy next steps</button><p role="status" className="mt-2 text-sm text-[var(--muted)]">{copyState==="ok"?"Copied to clipboard.":copyState==="error"?"Copy failed. Select the text and copy manually.":"No tracking number or personal address is requested."}</p></div>}
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">This is not a live tracking lookup, delivery guarantee or claim eligibility determination.</p>
    </div>
  </section>;
}
