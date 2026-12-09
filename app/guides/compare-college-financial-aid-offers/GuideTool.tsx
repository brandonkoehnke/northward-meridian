"use client";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate, defaults, type Inputs } from "./model";

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "costA", "label": "School A all-in annual attendance cost ($)", "hint": ""}, {"key": "giftA", "label": "School A first-year grants/scholarships ($)", "hint": ""}, {"key": "renewA", "label": "School A annual gift aid after first year ($)", "hint": ""}, {"key": "workA", "label": "School A offered work-study ($)", "hint": ""}, {"key": "loanA", "label": "School A offered first-year loans ($)", "hint": ""}, {"key": "costB", "label": "School B all-in annual attendance cost ($)", "hint": ""}, {"key": "giftB", "label": "School B first-year grants/scholarships ($)", "hint": ""}, {"key": "renewB", "label": "School B annual gift aid after first year ($)", "hint": ""}, {"key": "workB", "label": "School B offered work-study ($)", "hint": ""}, {"key": "loanB", "label": "School B offered first-year loans ($)", "hint": ""}, {"key": "years", "label": "Years of attendance", "hint": ""}, {"key": "growth", "label": "Illustrative annual cost increase (%)", "hint": ""}];
const metrics=[["netA", "School A first-year net price", "money", ""], ["netB", "School B first-year net price", "money", ""], ["gapA", "A first-year gap after listed loans (before work)", "money", ""], ["gapB", "B first-year gap after listed loans (before work)", "money", ""], ["workA", "A offered work-study (not guaranteed)", "money", ""], ["workB", "B offered work-study (not guaranteed)", "money", ""], ["totalA", "A modeled total net price", "money", ""], ["totalB", "B modeled total net price", "money", ""], ["diff", "A minus B modeled net price", "money", ""]] as const;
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
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-compare-college-financial-aid-offers"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-compare-college-financial-aid-offers");setInput(defaults);setActive(false);}
  return <section id="nm-compare-college-financial-aid-offers" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"College Award Letter Net Cost Comparator"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Normalize two real college award letters: separate gift aid, work-study and borrowing, and compare first-year and multi-year costs under explicit renewal assumptions."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Example values are editable. Replace them with confirmed information from your own situation.</p>

    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
      {f.options?<><select aria-label={f.label} aria-describedby={`nm-compare-college-financial-aid-offers-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span className="mt-1 block text-xs font-normal leading-5 [overflow-wrap:anywhere]">Selected: {f.options.find(o=>o.value===input[f.key])?.label}</span></>:<input aria-label={f.label} aria-describedby={`nm-compare-college-financial-aid-offers-${f.key}-hint`} type="text" inputMode={f.kind==="text"||f.kind==="date"?"text":"decimal"} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/>}
      <span id={`nm-compare-college-financial-aid-offers-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluate example or inputs</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Enter valid inputs to continue."}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div></>}</div>
    <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{"Educational comparison only; no FAFSA eligibility, tax, loan selection or aid award prediction. Do not enter identifying information."}</p>
  </div></section>;
}
