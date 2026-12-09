"use client";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate, defaults, type Inputs } from "./model";

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "eligible", "label": "Distribution type", "hint": "This tool excludes IRA payouts, Roth/after-tax amounts, RMDs, hardship and loan offsets.", "options": [{"value": "eligible", "label": "Confirmed eligible pre-tax plan distribution"}, {"value": "other", "label": "Other or unsure"}]}, {"key": "gross", "label": "Gross eligible amount ($)", "hint": ""}, {"key": "path", "label": "Payment path", "hint": "A check payable to the receiving plan can be a direct rollover.", "options": [{"value": "direct", "label": "Direct to receiving plan"}, {"value": "indirect", "label": "Paid to me"}]}, {"key": "actual", "label": "Actual net cash received ($)", "hint": "Paid-to-you path only; use the confirmed amount, including any higher withholding."}, {"key": "target", "label": "Desired rollover amount ($)", "hint": ""}, {"key": "days", "label": "Days since receipt (indirect only)", "hint": ""}];
const metrics=[["standard", "Modeled standard federal withholding", "money", ""], ["net", "Modeled net cash / directly transferred amount", "money", ""], ["withheld", "Gross minus actual cash", "money", ""], ["cash", "Other cash needed for target rollover", "money", ""], ["notRolled", "Gross amount outside intended rollover", "money", ""], ["deadline", "Usual rollover timing", "str", ""], ["status", "Next check", "str", ""]] as const;
const fmtNum=(x:number,digits:number)=>new Intl.NumberFormat("en-US",{maximumFractionDigits:digits}).format(Math.abs(x)<0.5*10**-digits?0:x);
const fmtMoney=(x:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Math.abs(x)<0.005?0:x);
function format(value:number|string|null,kind:string,suffix:string){
  if(value===null)return "No positive crossover";
  if(typeof value==="string")return value;
  return (kind==="money"||kind==="moneyOrStr"?fmtMoney(value):fmtNum(value,kind==="prec"?4:2))+suffix;
}
export default function GuideTool(){
  const [input,setInput]=useState<Inputs>(defaults),[active,setActive]=useState(false);

  const output=calculate(input),r=active?output.result:undefined;
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-401k-direct-indirect-rollover-withholding"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-401k-direct-indirect-rollover-withholding");setInput(defaults);setActive(false);}
  return <section id="nm-401k-direct-indirect-rollover-withholding" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"401(k) Rollover Cash Comparison"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Estimate withholding and replacement cash."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Example values are editable. Replace them with confirmed information from your own situation.</p>

    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
      {f.options?<><select aria-label={f.label} aria-describedby={`nm-401k-direct-indirect-rollover-withholding-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span className="mt-1 block text-xs font-normal leading-5 [overflow-wrap:anywhere]">Selected: {f.options.find(o=>o.value===input[f.key])?.label}</span></>:<input aria-label={f.label} aria-describedby={`nm-401k-direct-indirect-rollover-withholding-${f.key}-hint`} type="text" inputMode={f.kind==="text"||f.kind==="date"?"text":"decimal"} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/>}
      <span id={`nm-401k-direct-indirect-rollover-withholding-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluate example or inputs</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Enter valid inputs to continue."}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div></>}</div>
    <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{"Fully pre-tax eligible employer plan amounts only; no tax estimate, Roth conversion, IRA distribution or loan offset. Direct mode assumes the target is transferred directly; any separate payout needs its own analysis."}</p>
  </div></section>;
}
