"use client";
import {useState,useSyncExternalStore,useId} from "react";
import {ToolNumberField,ToolInputGroup,ToolResult,ToolNotice,ToolMetric,ToolActions,ToolReset,ToolMethodology,ToolExample,ToolAssumptions,ToolCopy,ToolSummary,ToolPrivacy} from "@/app/components/tools/ToolUX";
import {TechTable} from "@/app/components/tools/TechnicalUX";
import {trackToolAction} from "@/lib/analytics";
import {calculate,defaults,fields,formatMetric,type Inputs,type Field} from "./model";
const subscribe=()=>()=>{};
const client=()=>true;
const server=()=>false;
const anchor="nm-dns-ttl-cache-expiry-calculator";
const formula="Remaining TTL = original TTL − cache age. Current cached answer remaining at change = max(0, remaining − staging delay). Conservative exposure = maximum remaining current/old cache and TTL of a fresh cache just before change.";
const example="With a one-hour original TTL and reduction to five minutes, wait a full original TTL before changing the record to exhaust older caches in the ordinary model. A resolver refreshing just before the change may still hold the old answer for the new five-minute TTL.";
const limits="Ordinary positive-answer TTL arithmetic, assuming TTL changes become visible at all authoritative servers immediately. Excludes stale-answer extensions, negative caching, resolver TTL caps, delegation, recursive cache layers, client caching and propagation delays. Not a guarantee of global convergence.";
const action="min-h-11 rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--accent)]";
function Entry({field,value,change,enabled}:{field:Field;value:string;change:(value:string)=>void;enabled:boolean}){
 const id=useId();
 if(field.kind==="number")return <ToolNumberField label={field.label} value={value} onChange={change} rules={field.rules} unit={field.unit} note={field.note||undefined}/>;
 const common={id,"aria-label":field.label,"aria-describedby":field.note?`${id}-note`:undefined,disabled:!enabled,value,className:"min-h-11 w-full min-w-0 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-[var(--accent)]"};
 return <div className={field.kind==="textarea"?"min-w-0 space-y-2 sm:col-span-2":"min-w-0 space-y-2"}>
  <label htmlFor={id} className="block text-sm font-semibold">{field.label}</label>
  {field.kind==="select"?<select {...common} onChange={e=>change(e.currentTarget.value)}>{field.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:field.kind==="textarea"?<textarea {...common} rows={6} maxLength={field.maxLength} spellCheck={false} onChange={e=>change(e.currentTarget.value)}/>:<input {...common} type="text" maxLength={field.maxLength} spellCheck={false} onChange={e=>change(e.currentTarget.value)}/>}
  {field.note&&<p id={`${id}-note`} className="text-xs leading-5 text-[var(--muted)]">{field.note}</p>}
 </div>;
}
export default function GuideTool(){
 const hydrated=useSyncExternalStore(subscribe,client,server);
 const [input,setInput]=useState<Inputs>(()=>({...defaults}));
 const [active,setActive]=useState(false);
 const [page,setPage]=useState(0);
 const output=active?calculate(input):null,result=output?.result??null;
 function change(key:string,value:string){setInput(previous=>({...previous,[key]:value}));setActive(true);setPage(0);}
 function reset(){if(active)trackToolAction("tool_reset",anchor);setInput({...defaults});setActive(false);setPage(0);}
 const summary=result?["DNS TTL and cache expiry simulator",...result.metrics.map(metric=>`${metric.label}: ${formatMetric(metric)}`),result.note??"",...(result.table?[result.table.title,result.table.headers.join(" | "),...result.table.rows.slice(0,20).map(row=>row.join(" | ")),...(result.table.rows.length>20?["Summary contains the first 20 rows; inspect all rows in the tool."]:[])]:[]),limits].filter(Boolean).join("\n"):"";
 const timeline=result?.timeline;const horizon=timeline?Math.max(1,...timeline.map(row=>row.end)):1;
 const table=result?.table,pages=table?Math.max(1,Math.ceil(table.rows.length/14)):1;
 const pageIndex=Math.min(page,pages-1);
 return <section id="nm-dns-ttl-cache-expiry-calculator" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
  <div className="min-w-0 space-y-5 rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
   <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Interactive tool</p>
   <h2 className="text-2xl font-semibold">{"DNS TTL and cache expiry simulator"}</h2>
   <p className="leading-7 text-[var(--muted)]">{"Compare remaining cached record lifetime, TTL reduction staging and old-answer exposure after a DNS record change. No live DNS requests."}</p>
   <p className="text-sm text-[var(--muted)]">Start with the example or replace its values. Results update as you edit. The calculation does not inspect your device or account.</p>
   <ToolInputGroup title="Scenario inputs">{fields.map(field=><Entry key={field.key} field={field} value={input[field.key]} change={value=>change(field.key,value)} enabled={hydrated}/>)}</ToolInputGroup>
   <ToolActions><button type="button" disabled={!hydrated} onClick={()=>{setActive(true);setPage(0);}} className="min-h-11 rounded-lg bg-[var(--accent)] px-5 py-2 font-semibold text-white disabled:opacity-50">Calculate results</button><ToolReset onReset={reset}/></ToolActions>
   <ToolResult ready={Boolean(result)}>
    {!active?<ToolNotice>Calculate the sample scenario or edit a field to begin.</ToolNotice>:!result?<p role="alert" className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">{output?.error??"Enter valid inputs."}</p>:<>
     <h3 className="text-xl font-semibold">Scenario results</h3>
     <p role="status" className="sr-only">Results updated.</p>
     <div className="grid min-w-0 gap-3 sm:grid-cols-2">{result.metrics.map((metric,i)=><div key={metric.label} data-metric={metric.label} className="min-w-0"><ToolMetric primary={i===0} label={metric.label} value={formatMetric(metric)}/></div>)}</div>
     {result.note&&<ToolNotice>{result.note}</ToolNotice>}
     {timeline&&<section className="min-w-0 space-y-3 rounded-xl border border-[var(--border)] p-4"><h3 className="font-semibold">Timeline from now</h3>{timeline.map(row=><div key={row.label} className="space-y-1"><p className="flex flex-wrap justify-between gap-1 text-sm"><span>{row.label}</span><strong>{row.start.toLocaleString("en-US")} to {row.end.toLocaleString("en-US")} s</strong></p><div aria-hidden="true" className="relative h-3 rounded bg-slate-100"><div className="absolute h-3 rounded bg-[var(--accent)]" style={{left:`${100*row.start/horizon}%`,width:`${100*(row.end-row.start)/horizon}%`}}/></div></div>)}<p className="text-xs text-[var(--muted)]">Common time scale: now to {horizon.toLocaleString("en-US")} seconds. The final endpoint is an ordinary TTL-model bound, not a global DNS guarantee.</p></section>}
     {table&&<div className="min-w-0 space-y-2"><TechTable title={table.title} headers={table.headers} rows={table.rows.slice(pageIndex*14,(pageIndex+1)*14)}/>{pages>1&&<div className="flex flex-wrap items-center gap-2"><button type="button" className={action} disabled={!hydrated||pageIndex===0} onClick={()=>setPage(pageIndex-1)}>Previous rows</button><span className="text-sm" role="status">Page {pageIndex+1} of {pages}</span><button type="button" className={action} disabled={!hydrated||pageIndex===pages-1} onClick={()=>setPage(pageIndex+1)}>Next rows</button></div>}</div>}
     <ToolActions><ToolCopy text={summary} anchor={anchor}/></ToolActions><ToolSummary text={summary}/>
    </>}
   </ToolResult>
   <ToolMethodology><p className="break-words">{formula}</p><ToolCopy text={hydrated?formula:""} kind="formula"/></ToolMethodology>
   <ToolExample>{example}</ToolExample><ToolAssumptions>{limits}</ToolAssumptions>
   <ToolPrivacy>Calculations run locally in your browser. Input values are not sent to the service or stored by this tool. Copy and print are explicit actions and may include private results.</ToolPrivacy>
  </div>
 </section>;
}
