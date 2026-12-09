"use client";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate, defaults, type Inputs } from "./model";

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "start", "label": "Application handoff or agency receipt date (YYYY-MM-DD)", "hint": "Use actual or planned date; if already received, choose agency receipt.", "kind": "date"}, {"key": "stage", "label": "Starting point", "hint": "Mailing to the agency is zero if already received.", "options": [{"value": "handoff", "label": "Application handoff / mailing"}, {"value": "receipt", "label": "Confirmed agency receipt"}]}, {"key": "asof", "label": "Comparison date (YYYY-MM-DD)", "hint": "", "kind": "date"}, {"key": "trip", "label": "International travel date (YYYY-MM-DD)", "hint": "", "kind": "date"}, {"key": "min", "label": "Current lower processing estimate (weeks)", "hint": "Example routine range checked Dec 8, 2026; verify current official page."}, {"key": "max", "label": "Current upper processing estimate (weeks)", "hint": ""}, {"key": "outMin", "label": "Outgoing mailing lower estimate (days)", "hint": ""}, {"key": "outMax", "label": "Outgoing mailing upper estimate (days)", "hint": ""}, {"key": "retMin", "label": "Return mailing lower estimate (days)", "hint": ""}, {"key": "retMax", "label": "Return mailing upper estimate (days)", "hint": ""}, {"key": "buffer", "label": "Desired arrival buffer before travel (days)", "hint": ""}];
const metrics=[["early", "Illustrative early arrival", "str", ""], ["late", "Illustrative later arrival", "str", ""], ["target", "Desired arrival by", "str", ""], ["bufferDays", "Travel buffer at later modeled arrival", "num", " days"], ["daysToTrip", "Calendar days to travel", "num", " days"], ["status", "Timing screen", "str", ""]] as const;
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
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-passport-arrival-before-trip-planner"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-passport-arrival-before-trip-planner");setInput(defaults);setActive(false);}
  return <section id="nm-passport-arrival-before-trip-planner" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"Passport Arrival Window Planner"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Compare a date range, not a promised delivery date."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Example values are editable. Replace them with confirmed information from your own situation.</p>

    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
      {f.options?<><select aria-label={f.label} aria-describedby={`nm-passport-arrival-before-trip-planner-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span className="mt-1 block text-xs font-normal leading-5 [overflow-wrap:anywhere]">Selected: {f.options.find(o=>o.value===input[f.key])?.label}</span></>:<input aria-label={f.label} aria-describedby={`nm-passport-arrival-before-trip-planner-${f.key}-hint`} type="text" inputMode={f.kind==="text"||f.kind==="date"?"text":"decimal"} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/>}
      <span id={`nm-passport-arrival-before-trip-planner-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluate example or inputs</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Enter valid inputs to continue."}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div></>}</div>
    <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{"U.S. passport illustrative dates, not an arrival guarantee or status lookup. Verify live ranges and eligibility; mailing, application issues and appointment availability vary."}</p>
  </div></section>;
}
