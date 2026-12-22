"use client";
import {useState,useSyncExternalStore,useId} from "react";
import {ToolNumberField,ToolInputGroup,ToolResult,ToolNotice,ToolMetric,ToolActions,ToolReset,ToolMethodology,ToolExample,ToolAssumptions,ToolCopy,ToolSummary,ToolPrivacy} from "@/app/components/tools/ToolUX";
import {TechTable} from "@/app/components/tools/TechnicalUX";
import {trackToolAction} from "@/lib/analytics";
import {calculate,defaults,fields,formatMetric,visibleField,type Inputs,type Field} from "./model";
const subscribe=()=>()=>{};
const client=()=>true;
const server=()=>false;
const anchor="nm-reparar-o-reemplazar-carro";
const formula="Conservar = reparación actual + reparaciones futuras + gastos de uso − reventa final. Reemplazar = inicial + pagos + saldo pendiente + gastos de uso − venta del carro actual − reventa final del reemplazo.";
const example="En el ejemplo, conservar cuesta entre $8,500 y $11,500 y reemplazar $9,000. El resultado depende de los gastos futuros, por lo que conviene considerar ambos escenarios.";
const limits="No diagnostica fallas, seguridad, confiabilidad, riesgo de avería ni precio futuro. Supone que el carro actual está libre de deuda y puede venderse por el valor introducido; si existe deuda, este modelo no reproduce el flujo completo. No incluye impuestos o costos no introducidos. Consulta un profesional para problemas de seguridad.";
const action="min-h-11 rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--accent)]";
function Entry({field,value,change,enabled}:{field:Field;value:string;change:(value:string)=>void;enabled:boolean}){
 const id=useId();
 if(field.kind==="number")return <ToolNumberField locale="es" label={field.label} value={value} onChange={change} rules={field.rules} unit={field.unit} note={field.note||undefined}/>;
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
 const summary=result?["¿Reparar o reemplazar mi carro? Calculadora de costos",...result.metrics.map(metric=>`${metric.label}: ${formatMetric(metric)}`),result.note??"",...(result.table?[result.table.title,result.table.headers.join(" | "),...result.table.rows.slice(0,20).map(row=>row.join(" | ")),...(result.table.rows.length>20?["El resumen incluye las primeras 20 filas; consulta todas las filas en la herramienta."]:[])]:[]),limits].filter(Boolean).join("\n"):"";
 const table=result?.table,pages=table?Math.max(1,Math.ceil(table.rows.length/14)):1;
 const pageIndex=Math.min(page,pages-1);
 return <section id="nm-reparar-o-reemplazar-carro" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
  <div className="min-w-0 space-y-5 rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
   <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">Herramienta interactiva</p>
   <h2 className="text-2xl font-semibold">{"¿Reparar o reemplazar mi carro? Calculadora de costos"}</h2>
   <p className="leading-7 text-[var(--muted)]">{"Compara conservar el carro con una reparación o comprar un reemplazo, usando costos de reparación, financiación y valor de reventa."}</p>
   <p className="text-sm text-[var(--muted)]">Empieza con el ejemplo ficticio o introduce tus cifras. Los resultados se actualizan al editar. Usa dólares estadounidenses (USD) y punto decimal sin separadores de miles.</p>
   <ToolInputGroup title="Datos del escenario">{fields.filter(field=>visibleField(field,input)).map(field=><Entry key={field.key} field={field} value={input[field.key]} change={value=>change(field.key,value)} enabled={hydrated}/>)}</ToolInputGroup>
   <ToolActions><button type="button" disabled={!hydrated} onClick={()=>{setActive(true);setPage(0);}} className="min-h-11 rounded-lg bg-[var(--accent)] px-5 py-2 font-semibold text-white disabled:opacity-50">Calcular resultados</button><ToolReset locale="es" onReset={reset}/></ToolActions>
   <ToolResult ready={Boolean(result)}>
    {!active?<ToolNotice>Calcula el ejemplo o modifica un dato para empezar.</ToolNotice>:!result?<p role="alert" className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-sm text-amber-950">{output?.error??"Introduce datos válidos."}</p>:<>
     <h3 className="text-xl font-semibold">Resultados del escenario</h3>
     <p role="status" className="sr-only">Resultados actualizados.</p>
     <div className="grid min-w-0 gap-3 sm:grid-cols-2">{result.metrics.map((metric,i)=><div key={metric.label} data-metric={metric.label} className="min-w-0"><ToolMetric primary={i===0} label={metric.label} value={formatMetric(metric)}/></div>)}</div>
     {result.note&&<ToolNotice>{result.note}</ToolNotice>}
     {table&&<div className="min-w-0 space-y-2"><TechTable locale="es" title={table.title} headers={table.headers} rows={table.rows.slice(pageIndex*14,(pageIndex+1)*14)}/>{pages>1&&<div className="flex flex-wrap items-center gap-2"><button type="button" className={action} disabled={!hydrated||pageIndex===0} onClick={()=>setPage(pageIndex-1)}>Filas anteriores</button><span className="text-sm" role="status">Página {pageIndex+1} de {pages}</span><button type="button" className={action} disabled={!hydrated||pageIndex===pages-1} onClick={()=>setPage(pageIndex+1)}>Filas siguientes</button></div>}</div>}
     <ToolActions><ToolCopy locale="es" text={summary} anchor={anchor}/></ToolActions><ToolSummary locale="es" text={summary}/>
    </>}
   </ToolResult>
   <ToolMethodology locale="es"><p className="break-words">{formula}</p><ToolCopy locale="es" text={hydrated?formula:""} kind="formula"/></ToolMethodology>
   <ToolExample locale="es">{example}</ToolExample><ToolAssumptions locale="es">{limits}</ToolAssumptions>
   <ToolPrivacy locale="es">Los cálculos se realizan en tu navegador. La herramienta no envía ni guarda los datos introducidos. Copiar o imprimir son acciones explícitas y pueden incluir resultados privados.</ToolPrivacy>
  </div>
 </section>;
}
