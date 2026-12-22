"use client";
import {useState,useSyncExternalStore,useId} from "react";
import {ToolNumberField,ToolInputGroup,ToolResult,ToolNotice,ToolMetric,ToolActions,ToolReset,ToolMethodology,ToolExample,ToolAssumptions,ToolCopy,ToolSummary,ToolPrivacy} from "@/app/components/tools/ToolUX";
import {TechTable} from "@/app/components/tools/TechnicalUX";
import {trackToolAction} from "@/lib/analytics";
import {calculate,defaults,fields,formatMetric,visibleField,type Inputs,type Field,type Result} from "./model";
const subscribe=()=>()=>{};
const client=()=>true;
const server=()=>false;
const anchor="nm-series-rlc-impedance-resonance-calculator";
const formula="XL = 2πfL; XC = 1/(2πfC); Z = √(R² + (XL − XC)²); φ = atan2(XL − XC,R); f₀ = 1/(2π√(LC)); Q = 2πf₀L/R.";
const example="10 mH and 1 µF give ideal resonance at 1,591.549431 Hz. With 10 Ω series resistance the minimum ideal impedance is 10 Ω.";
const limits="Ideal linear series RLC, positive series resistance and positive frequency, steady sinusoidal source only. No saturation, parasitics, component voltage rating, mains or safe-frequency design.";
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
function ImpedancePlot({plot}:{plot:NonNullable<Result["plot"]>}){
 const points=plot.series[0].points,logs=points.map(p=>Math.log10(p[1])),lo=Math.min(...logs),hi=Math.max(...logs),range=hi-lo;
 const x=(j:number)=>36+288*j/(points.length-1),y=(z:number)=>range>1e-12?28+110*(hi-Math.log10(z))/range:83;
 return <figure className="min-w-0 rounded-xl border border-[var(--border)] p-3"><figcaption className="font-semibold">Ideal impedance near resonance</figcaption><p className="text-xs text-[var(--muted)]">Both axes logarithmic; actual frequencies and impedances are in the table.</p><svg role="img" aria-label="Impedance versus frequency on logarithmic axes; numeric sweep in table" viewBox="0 0 360 180" className="mt-2 h-auto w-full"><path d="M36 20 V145 H324" stroke="currentColor" fill="none"/><path d="M180 20 V145" stroke="currentColor" strokeDasharray="4 4" fill="none"/><polyline points={points.map(([,z],j)=>`${x(j)},${y(z)}`).join(" ")} stroke="#0d6570" strokeWidth="3" fill="none"/><text x="36" y="165" fontSize="11">0.01 f₀</text><text x="180" y="165" textAnchor="middle" fontSize="11">f₀</text><text x="324" y="165" textAnchor="end" fontSize="11">100 f₀</text></svg></figure>;
}
export default function GuideTool(){
 const hydrated=useSyncExternalStore(subscribe,client,server);
 const [input,setInput]=useState<Inputs>(()=>({...defaults}));
 const [active,setActive]=useState(false);
 const [page,setPage]=useState(0);
 const output=active?calculate(input):null,result=output?.result??null;
 function change(key:string,value:string){setInput(previous=>({...previous,[key]:value}));setActive(true);setPage(0);}
 function reset(){if(active)trackToolAction("tool_reset",anchor);setInput({...defaults});setActive(false);setPage(0);}
 const summary=result?["Series RLC Impedance and Resonance Calculator",...fields.filter(field=>visibleField(field,input)).map(field=>`${field.label}: ${field.kind==="select"?field.options.find(o=>o.value===input[field.key])?.label:input[field.key]}${field.kind==="number"&&field.unit?" "+field.unit:""}`),...result.metrics.map(metric=>`${metric.label}: ${formatMetric(metric)}`),result.note??"",...(result.table?[result.table.title,result.table.headers.join(" | "),...result.table.rows.slice(0,20).map(row=>row.join(" | ")),...(result.table.rows.length>20?["Summary contains the first 20 rows; inspect all rows in the tool."]:[])]:[]),limits].filter(Boolean).join("\n"):"";
 const table=result?.table,pages=table?Math.max(1,Math.ceil(table.rows.length/14)):1;
 const pageIndex=Math.min(page,pages-1);
 return <section id="nm-series-rlc-impedance-resonance-calculator" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
  <div className="min-w-0 space-y-5 rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
   <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Interactive tool</p>
   <h2 className="text-2xl font-semibold">{"Series RLC Impedance and Resonance Calculator"}</h2>
   <p className="leading-7 text-[var(--muted)]">{"Evaluate ideal series RLC impedance, reactance, phase, current and resonance with an impedance sweep and chart."}</p>
   <p className="text-sm text-[var(--muted)]">Start with the example or replace its values. Results update as you edit. Keep units and calculation conventions consistent.</p>
   <ToolNotice>{"Ideal linear series RLC, positive series resistance and positive frequency, steady sinusoidal source only. No saturation, parasitics, component voltage rating, mains or safe-frequency design."}</ToolNotice>
   <ToolInputGroup title="Scenario inputs">{fields.filter(field=>visibleField(field,input)).map(field=><Entry key={field.key} field={field} value={input[field.key]} change={value=>change(field.key,value)} enabled={hydrated}/>)}</ToolInputGroup>
   <ToolActions><button type="button" disabled={!hydrated} onClick={()=>{setActive(true);setPage(0);}} className="min-h-11 rounded-lg bg-[var(--accent)] px-5 py-2 font-semibold text-white disabled:opacity-50">Calculate results</button><ToolReset onReset={reset}/></ToolActions>
   <ToolResult ready={Boolean(result)}>
    {!active?<ToolNotice>Calculate the sample scenario or edit a field to begin.</ToolNotice>:!result?<p role="alert" className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">{output?.error??"Enter valid inputs."}</p>:<>
     <h3 className="text-xl font-semibold">Scenario results</h3>
     <p role="status" className="sr-only">Results updated.</p>
     <div className="grid min-w-0 gap-3 sm:grid-cols-2">{result.metrics.map((metric,i)=><div key={metric.label} data-metric={metric.label} className="min-w-0 [overflow-wrap:anywhere]"><ToolMetric primary={i===0} label={metric.label} value={formatMetric(metric)}/></div>)}</div>
     {result.note&&<ToolNotice>{result.note}</ToolNotice>}
     {result.plot&&<ImpedancePlot plot={result.plot}/>}
     {table&&<div className="min-w-0 space-y-2"><TechTable title={table.title} headers={table.headers} rows={table.rows.slice(pageIndex*14,(pageIndex+1)*14)}/>{pages>1&&<div className="flex flex-wrap items-center gap-2"><button type="button" className={action} disabled={!hydrated||pageIndex===0} onClick={()=>setPage(pageIndex-1)}>Previous rows</button><span className="text-sm" role="status">Page {pageIndex+1} of {pages}</span><button type="button" className={action} disabled={!hydrated||pageIndex===pages-1} onClick={()=>setPage(pageIndex+1)}>Next rows</button></div>}</div>}
     <ToolActions><ToolCopy text={summary} anchor={anchor}/></ToolActions><ToolSummary text={summary}/>
    </>}
   </ToolResult>
   <ToolMethodology><p className="[overflow-wrap:anywhere]">{formula}</p><ToolCopy text={hydrated?formula:""} kind="formula"/></ToolMethodology>
   <ToolExample>{example}</ToolExample><ToolAssumptions>{limits}</ToolAssumptions>
   <ToolPrivacy>Calculations run locally in your browser. Input values are not sent to the service or stored by this tool. Copy and print are explicit actions and may include private results.</ToolPrivacy>
  </div>
 </section>;
}
