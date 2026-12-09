"use client";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate, defaults, type Inputs } from "./model";

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "bytes", "label": "Total file bytes", "hint": "Exact bytes; decimal GB = 1,000,000,000 bytes."}, {"key": "mbps", "label": "Measured upload speed (Mbps)", "hint": ""}, {"key": "share", "label": "Bandwidth dedicated to backup (%)", "hint": ""}, {"key": "overhead", "label": "Extra transmitted bytes (%)", "hint": "Use zero if speed is already measured as useful payload."}, {"key": "hours", "label": "Backup hours per day", "hint": ""}, {"key": "cap", "label": "Service cap (Mbps, 0 = none)", "hint": ""}];
const metrics=[["speed", "Modeled wire speed", "num", " Mbps"], ["active", "Continuous upload time", "num", " h"], ["days", "Equivalent daily upload windows", "num", " days"], ["windows", "Whole daily windows needed", "num", ""], ["daily", "Payload per full daily window", "num", " GB"], ["slower", "Days at 20% lower effective speed", "num", " days"], ["faster", "Days at 20% higher effective speed", "num", " days"]] as const;
const fmtNum=(x:number,digits:number)=>new Intl.NumberFormat("en-US",{maximumFractionDigits:digits}).format(Math.abs(x)<0.5*10**-digits?0:x);
const fmtMoney=(x:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(Math.abs(x)<0.005?0:x);
function format(value:number|string|null,kind:string,suffix:string){
  if(value===null)return "No positive crossover";
  if(typeof value==="string")return value;
  return (kind==="money"||kind==="moneyOrStr"?fmtMoney(value):fmtNum(value,kind==="prec"?4:2))+suffix;
}
export default function GuideTool(){
  const [input,setInput]=useState<Inputs>(defaults),[active,setActive]=useState(false);
  const [notice,setNotice]=useState("");
  const output=calculate(input),r=active?output.result:undefined;
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-cloud-backup-upload-time-calculator"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));if(key==="bytes")setNotice("");activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-cloud-backup-upload-time-calculator");setInput(defaults);setActive(false);setNotice("");}
  return <section id="nm-cloud-backup-upload-time-calculator" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"Cloud Backup Upload Planner"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Estimate transfer time and calendar days."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Example values are editable. Replace them with confirmed information from your own situation.</p>
    <label className="mt-5 block min-w-0 text-sm font-semibold">Select local files (sizes only)<input type="file" multiple aria-label="Select local files (sizes only)" onChange={e=>{const files=Array.from(e.currentTarget.files??[]);e.currentTarget.value="";if(!files.length)return;const bytes=files.reduce((sum,file)=>sum+file.size,0);if(files.length>5000||!Number.isSafeInteger(bytes)||bytes>1e15){setInput(old=>({...old,bytes:""}));setNotice("Selection exceeds the 5,000-file or byte limit. Enter a total manually.");activate();return;}setInput(old=>({...old,bytes:String(bytes)}));setNotice(`${files.length} selected files; sizes only.`);activate();}} className="mt-2 block w-full min-w-0 text-sm"/><span className="mt-2 block text-xs font-normal leading-5 text-[var(--muted)]">Only file size metadata is used locally. No file contents or names are uploaded.</span></label>
    {notice&&<p role="status" className="mt-2 text-sm [overflow-wrap:anywhere]">{notice}</p>}
    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
      {f.options?<><select aria-label={f.label} aria-describedby={`nm-cloud-backup-upload-time-calculator-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span className="mt-1 block text-xs font-normal leading-5 [overflow-wrap:anywhere]">Selected: {f.options.find(o=>o.value===input[f.key])?.label}</span></>:<input aria-label={f.label} aria-describedby={`nm-cloud-backup-upload-time-calculator-${f.key}-hint`} type="text" inputMode={f.kind==="text"||f.kind==="date"?"text":"decimal"} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/>}
      <span id={`nm-cloud-backup-upload-time-calculator-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluate example or inputs</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Enter your values or run the example.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Enter valid inputs to continue."}</p>:<><h3 className="text-xl font-semibold">Scenario results</h3><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div></>}</div>
    <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{"Constant effective throughput, no interruptions beyond the daily window, no verification or provider processing. Sensitivity changes effective throughput, not your subscription."}</p>
  </div></section>;
}
