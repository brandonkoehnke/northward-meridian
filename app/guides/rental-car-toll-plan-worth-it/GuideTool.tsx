"use client";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate, defaults, type Inputs } from "./model";

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "rentalDays", "label": "Charged rental days", "hint": ""}, {"key": "tollDays", "label": "Expected days with toll use", "hint": ""}, {"key": "unlimited", "label": "Inclusive plan charge per rental day ($)", "hint": ""}, {"key": "includedExtra", "label": "Tolls or fees not included in inclusive plan ($)", "hint": ""}, {"key": "useFee", "label": "Pay-per-use service fee per chargeable day ($)", "hint": ""}, {"key": "mode", "label": "Service fee charged on", "options": [{"value": "use", "label": "Toll-use days"}, {"value": "all", "label": "All rental days once any toll used"}], "hint": ""}, {"key": "cap", "label": "Maximum total service fee ($; 0 = no cap)", "hint": ""}, {"key": "tolls", "label": "Expected actual tolls with rental service ($)", "hint": ""}, {"key": "personal", "label": "Expected tolls plus fees with own payment ($)", "hint": ""}, {"key": "allowed", "label": "Own payment authorized and compatible?", "options": [{"value": "yes", "label": "Confirmed"}, {"value": "no", "label": "No"}, {"value": "unknown", "label": "Not confirmed"}], "hint": ""}];
const metrics=[["inclusive", "Inclusive plan total", "money", ""], ["usage", "Pay-per-use total", "money", ""], ["service", "Pay-per-use service fees", "money", ""], ["personalCost", "Entered own payment total", "money", ""], ["status", "Lowest modeled authorized option", "str", ""]] as const;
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
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-rental-car-toll-plan-worth-it"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-rental-car-toll-plan-worth-it");setInput(defaults);setActive(false);}
  return <section id="nm-rental-car-toll-plan-worth-it" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"Rental Car Toll Plan Comparison"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Compare an all-inclusive toll quote, pay-per-use service charges and an authorized personal payment option for your actual rental."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Example values are editable. Replace them with confirmed information from your own situation.</p>

    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
      {f.options?<><select aria-label={f.label} aria-describedby={`nm-rental-car-toll-plan-worth-it-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span className="mt-1 block text-xs font-normal leading-5 [overflow-wrap:anywhere]">Selected: {f.options.find(o=>o.value===input[f.key])?.label}</span></>:<input aria-label={f.label} aria-describedby={`nm-rental-car-toll-plan-worth-it-${f.key}-hint`} type="text" inputMode={f.kind==="text"||f.kind==="date"?"text":"decimal"} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/>}
      <span id={`nm-rental-car-toll-plan-worth-it-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluate example or inputs</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Enter valid inputs to continue."}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div></>}</div>
    <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{"No rental-provider fee database or route calculation. Quotes, contract and toll authority control."}</p>
  </div></section>;
}
