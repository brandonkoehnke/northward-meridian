"use client";
import {useState,useSyncExternalStore,useId} from "react";
import {ToolNumberField,ToolInputGroup,ToolResult,ToolNotice,ToolMetric,ToolActions,ToolReset,ToolMethodology,ToolExample,ToolAssumptions,ToolCopy,ToolSummary,ToolPrivacy} from "@/app/components/tools/ToolUX";
import {TechTable} from "@/app/components/tools/TechnicalUX";
import {trackToolAction} from "@/lib/analytics";
import {calculate,defaults,fields,formatMetric,visibleField,type Inputs,type Field,fmt,type Result} from "./model";
const subscribe=()=>()=>{};
const client=()=>true;
const server=()=>false;
const anchor="nm-sampling-aliasing-demonstrator";
const formula="Nyquist = fs/2. Signed fold = f modulo fs, shifted into [−fs/2, fs/2]; alias frequency is the magnitude. Sample at t = k/fs with phase included. A signed folded sine reproduces the discrete values.";
const example="A 700 Hz tone sampled at 1000 samples/s folds to 300 Hz (signed −300 Hz). A 30° phase makes the equal sample values visible without implying reconstruction of the original tone.";
const limits="Ideal uniform samples of one sine wave. Exact Nyquist frequency is phase-sensitive; do not assume it preserves all information. No anti-alias filter, aperture, jitter, quantization or real sensor prediction. Dense waveforms above 12× sample rate are listed rather than plotted.";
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
function ResponsePlot({plot}:{plot:NonNullable<Result["plot"]>}){
 const pts=plot.series.flatMap(series=>series.points),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
 const x=(v:number)=>58+300*(v-xmin)/(xmax-xmin||1),y=(v:number)=>178-145*(v-ymin)/(ymax-ymin||1);
 const styles=["#0d6570","#a25b10","#222222"];
 return <figure className="min-w-0 rounded-xl border border-[var(--border)] p-3"><figcaption className="font-semibold">{plot.title}</figcaption><svg role="img" aria-label={plot.title+"; numerical data in table below"} viewBox="0 0 400 224" className="mt-2 h-auto w-full"><path d="M58 20 V178 H358" fill="none" stroke="currentColor"/><text x="58" y="195" fontSize="11">{fmt(xmin)}</text><text x="358" y="195" textAnchor="end" fontSize="11">{fmt(xmax)}</text><text x="53" y="35" textAnchor="end" fontSize="10">{fmt(ymax)}</text><text x="53" y="179" textAnchor="end" fontSize="10">{fmt(ymin)}</text><text x="208" y="214" textAnchor="middle" fontSize="11">{plot.xLabel}</text><text x="58" y="12" fontSize="11">{plot.yLabel}</text>{plot.series.map((series,i)=>series.dots?<g key={series.name}>{series.points.map(([a,b],j)=><circle key={j} cx={x(a)} cy={y(b)} r="3" fill={styles[i%styles.length]}/>)}</g>:<polyline key={series.name} points={series.points.map(([a,b])=>`${x(a)},${y(b)}`).join(" ")} fill="none" stroke={styles[i%styles.length]} strokeWidth="2" strokeDasharray={i===1?"6 4":undefined}/>)}</svg><ul className="flex flex-wrap gap-3 text-xs">{plot.series.map((s,i)=><li key={s.name}><span aria-hidden="true" style={{color:styles[i%styles.length]}}>{s.dots?"●":i===1?"╌╌":"━━"}</span> {s.name}</li>)}</ul></figure>;
}
export default function GuideTool(){
 const hydrated=useSyncExternalStore(subscribe,client,server);
 const [input,setInput]=useState<Inputs>(()=>({...defaults}));
 const [active,setActive]=useState(false);
 const [page,setPage]=useState(0);
 const output=active?calculate(input):null,result=output?.result??null;
 function change(key:string,value:string){setInput(previous=>({...previous,[key]:value}));setActive(true);setPage(0);}
 function reset(){if(active)trackToolAction("tool_reset",anchor);setInput({...defaults});setActive(false);setPage(0);}
 const summary=result?["Sampling and Aliasing Calculator with Interactive Waveform",...result.metrics.map(metric=>`${metric.label}: ${formatMetric(metric)}`),result.note??"",...(result.table?[result.table.title,result.table.headers.join(" | "),...result.table.rows.slice(0,20).map(row=>row.join(" | ")),...(result.table.rows.length>20?["Summary contains the first 20 rows; inspect all rows in the tool."]:[])]:[]),limits].filter(Boolean).join("\n"):"";
 const table=result?.table,pages=table?Math.max(1,Math.ceil(table.rows.length/14)):1;
 const pageIndex=Math.min(page,pages-1);
 return <section id="nm-sampling-aliasing-demonstrator" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
  <div className="min-w-0 space-y-5 rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
   <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Interactive tool</p>
   <h2 className="text-2xl font-semibold">{"Sampling and Aliasing Calculator with Interactive Waveform"}</h2>
   <p className="leading-7 text-[var(--muted)]">{"Calculate Nyquist frequency and the folded alias of an ideal sine wave, then compare continuous signal and discrete sample positions."}</p>
   <p className="text-sm text-[var(--muted)]">Start with the example or replace its values. Results update as you edit. The calculation does not inspect your device or account.</p>
   <ToolInputGroup title="Scenario inputs">{fields.filter(field=>visibleField(field,input)).map(field=><Entry key={field.key} field={field} value={input[field.key]} change={value=>change(field.key,value)} enabled={hydrated}/>)}</ToolInputGroup>
   <ToolActions><button type="button" disabled={!hydrated} onClick={()=>{setActive(true);setPage(0);}} className="min-h-11 rounded-lg bg-[var(--accent)] px-5 py-2 font-semibold text-white disabled:opacity-50">Calculate results</button><ToolReset onReset={reset}/></ToolActions>
   <ToolResult ready={Boolean(result)}>
    {!active?<ToolNotice>Calculate the sample scenario or edit a field to begin.</ToolNotice>:!result?<p role="alert" className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">{output?.error??"Enter valid inputs."}</p>:<>
     <h3 className="text-xl font-semibold">Scenario results</h3>
     <p role="status" className="sr-only">Results updated.</p>
     <div className="grid min-w-0 gap-3 sm:grid-cols-2">{result.metrics.map((metric,i)=><div key={metric.label} data-metric={metric.label} className="min-w-0"><ToolMetric primary={i===0} label={metric.label} value={formatMetric(metric)}/></div>)}</div>
     {result.note&&<ToolNotice>{result.note}</ToolNotice>}
     {result.plot&&<ResponsePlot plot={result.plot}/>}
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
