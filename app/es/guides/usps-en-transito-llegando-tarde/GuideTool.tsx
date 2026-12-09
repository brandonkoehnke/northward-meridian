"use client";
import { useState } from "react";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { calculate as evaluate, defaults, type Inputs } from "@/app/guides/usps-in-transit-next-facility-arriving-late/model";
import { translate } from "./model";
function calculate(input:Inputs){const out=evaluate(input);return out.result?{result:translate(out.result)}:{error:"Revise todos los valores y selecciones; los días deben ser un número entero entre 0 y 365."};}

type Field={key:keyof Inputs;label:string;hint:string;kind?:string;options?:{value:string;label:string}[]};
const fields:Field[]=[{"key": "status", "label": "Último estado de USPS", "options": [{"value": "late", "label": "En tránsito / llegando tarde"}, {"value": "moving", "label": "Llegó o salió de una instalación USPS"}, {"value": "partner", "label": "USPS espera el paquete / sin aceptación"}, {"value": "other", "label": "Otro estado"}], "hint": ""}, {"key": "days", "label": "Días desde el último registro físico de USPS", "hint": "Use el último registro de una instalación, no un aviso automático."}, {"key": "due", "label": "Plazo de entrega previsto", "options": [{"value": "past", "label": "Ya pasó"}, {"value": "within", "label": "Aún no vence"}, {"value": "unknown", "label": "No se conoce"}], "hint": ""}, {"key": "standard", "label": "Plazo de servicio de la clase de correo", "options": [{"value": "past", "label": "Verificado: excedido"}, {"value": "within", "label": "Verificado: dentro del plazo"}, {"value": "unknown", "label": "Sin verificar"}], "hint": ""}, {"key": "research", "label": "¿El rastreo oficial ofrece un paso de investigación?", "options": [{"value": "yes", "label": "Sí"}, {"value": "no", "label": "No"}, {"value": "unknown", "label": "Sin revisar"}], "hint": ""}];
const metrics=[["state", "Interpretación del rastreo", "str", ""], ["next", "Próximo paso sugerido", "str", ""], ["days", "Días desde el registro físico", "num", " días"]] as const;
const fmtNum=(x:number,digits:number)=>new Intl.NumberFormat("es-US",{maximumFractionDigits:digits}).format(Math.abs(x)<0.5*10**-digits?0:x);
const fmtMoney=(x:number)=>new Intl.NumberFormat("es-US",{style:"currency",currency:"USD"}).format(Math.abs(x)<0.005?0:x);
function format(value:number|string|null,kind:string,suffix:string){
  if(value===null)return "No positive crossover";
  if(typeof value==="string")return value;
  return (kind==="money"||kind==="moneyOrStr"?fmtMoney(value):fmtNum(value,kind==="prec"?4:2))+suffix;
}
export default function GuideTool(){
  const [input,setInput]=useState<Inputs>(defaults),[active,setActive]=useState(false);

  const output=calculate(input),r=active?output.result:undefined;
  function activate(){if(!active)trackEvent("guide_tool_started",{tool:"nm-usps-en-transito-llegando-tarde"});setActive(true);}
  function change(key:keyof Inputs,value:string){setInput(old=>({...old,[key]:value}));activate();}
  function reset(){if(active)trackToolAction("tool_reset", "nm-usps-en-transito-llegando-tarde");setInput(defaults);setActive(false);}
  return <section id="nm-usps-en-transito-llegando-tarde" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10"><div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">{"Guía interactiva de demora en tránsito"}</p>
    <h2 className="mt-3 text-2xl font-semibold">{"Interprete In Transit o Arriving Late, compare el último registro físico y los plazos, y elija a quién contactar."}</h2>
    <p className="mt-3 leading-7 text-[var(--muted)]">Los valores iniciales son un ejemplo editable. Use los datos de su situación.</p>

    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f=><label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}
      {f.options?<><select aria-label={f.label} aria-describedby={`nm-usps-en-transito-llegando-tarde-${f.key}-hint`} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal">{f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select><span className="mt-1 block text-xs font-normal leading-5 [overflow-wrap:anywhere]">Selección: {f.options.find(o=>o.value===input[f.key])?.label}</span></>:<input aria-label={f.label} aria-describedby={`nm-usps-en-transito-llegando-tarde-${f.key}-hint`} type="text" inputMode={f.kind==="text"||f.kind==="date"?"text":"decimal"} value={input[f.key]} onChange={e=>change(f.key,e.currentTarget.value)} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal"/>}
      <span id={`nm-usps-en-transito-llegando-tarde-${f.key}-hint`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
    <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Evaluar ejemplo o valores</button><button type="button" data-nm-action="reset" onClick={reset} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Restablecer</button></div>
    <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite" data-nm-result-scope data-nm-result={r ? "ready" : undefined}>{!active?<p>Introduzca sus valores o evalúe el ejemplo.</p>:!r?<p role="alert" className="font-semibold">{"error" in output ? output.error : "Introduzca valores válidos."}</p>:<><h3 className="text-xl font-semibold">Resultados del escenario</h3><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{metrics.map(([key,label,kind,suffix])=><div key={key} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{format(r[key],kind,suffix)}</p></div>)}</div></>}</div>
    <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{"No realiza rastreo en vivo ni garantiza entrega, reembolso o indemnización."}</p>
  </div></section>;
}
