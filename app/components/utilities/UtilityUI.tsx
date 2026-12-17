"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { trackToolAction } from "@/lib/analytics";
import { choose, display, label, message } from "@/lib/utilities/messages";
import { createReport, serializeReport } from "@/lib/utilities/reports";
import { downloadText } from "@/lib/utilities/download";
import type { Analysis, Locale, Progress } from "@/lib/utilities/types";
export const controlClass="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal";
export const buttonClass="min-h-11 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50";
export const primaryClass=`${buttonClass} bg-[var(--accent)] text-white`;
export function ToolCard({title,description,limits,locale="en",children}:{title:string;description:string;limits:string;locale?:Locale;children:ReactNode}){
 return <div data-nm-result-scope className="min-w-0 rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">{choose(locale,"Local workspace","Espacio de trabajo local")}</p>
  <h2 className="mt-3 text-2xl font-semibold [overflow-wrap:anywhere]">{title}</h2>
  <p className="mt-3 leading-7 text-[var(--muted)]">{description}</p>
  <p className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-sm leading-6">{choose(locale,"Your files and inputs stay in this browser. File content, names, sizes, findings and results are not sent to analytics.","Sus archivos y datos permanecen en este navegador. No se env\u00edan a anal\u00edtica contenidos, nombres, tama\u00f1os, hallazgos ni resultados.")}</p>
  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{limits}</p>
  <div className="mt-6 min-w-0 space-y-5">{children}</div>
 </div>;
}
export function TextField({label:caption,value,onChange,hint,numeric=false}:{label:string;value:string;onChange:(value:string)=>void;hint?:string;numeric?:boolean}){
 return <label className="block min-w-0 text-sm font-semibold">{caption}<input className={controlClass} aria-label={caption} inputMode={numeric?"decimal":"text"} type="text" value={value} onChange={e=>onChange(e.currentTarget.value)}/>{hint?<span className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{hint}</span>:null}</label>;
}
export function SelectField({label:caption,value,onChange,options}:{label:string;value:string;onChange:(value:string)=>void;options:readonly (readonly [string,string])[]}){
 return <label className="block min-w-0 text-sm font-semibold">{caption}<select className={controlClass} aria-label={caption} value={value} onChange={e=>onChange(e.currentTarget.value)}>{options.map(([value,text])=><option key={value} value={value}>{text}</option>)}</select></label>;
}
export function CheckField({label:caption,checked,onChange}:{label:string;checked:boolean;onChange:(value:boolean)=>void}){
 return <label className="flex min-h-11 items-start gap-3 text-sm leading-6"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={checked} onChange={e=>onChange(e.currentTarget.checked)}/><span>{caption}</span></label>;
}
export function FileSelect({label:caption,accept,onFile,disabled=false,inputKey=0}:{label:string;accept?:string;onFile:(file:File|null)=>void;disabled?:boolean;inputKey?:number}){
 return <label className="block min-w-0 text-sm font-semibold">{caption}<input key={inputKey} type="file" accept={accept} disabled={disabled} aria-label={caption} className={`${controlClass} text-sm file:mr-2 file:rounded-lg file:border-0 file:bg-[var(--background)] file:px-3 file:py-2 file:text-sm`} onChange={e=>onFile(e.currentTarget.files?.[0]??null)}/></label>;
}
export function JobStatus({busy,progress,error,cancelled,cancel,locale="en"}:{busy:boolean;progress:Progress|null;error:string;cancelled:boolean;cancel:()=>void;locale?:Locale}){
 const percent=progress&&progress.total>0?Math.min(100,Math.floor(progress.processed/progress.total*100)):0;
 return <div>
  <p role="status" className="text-sm font-semibold">{busy?choose(locale,"Processing locally","Procesando localmente")+` (${percent}%)`:cancelled?choose(locale,"Cancelled. No completed result was retained.","Cancelado. No se conserv\u00f3 ning\u00fan resultado completo."):""}</p>
  {busy?<div className="mt-2 flex flex-wrap items-center gap-3"><progress aria-label={choose(locale,"Processing progress","Progreso del procesamiento")} max={100} value={percent} className="h-3 min-w-0 flex-1"/><button type="button" className={buttonClass} onClick={cancel}>{choose(locale,"Cancel","Cancelar")}</button></div>:null}
  {error?<p role="alert" className="mt-3 rounded-xl border border-[var(--border)] p-4 text-sm leading-6"><strong>{error}</strong>{": "}{message(error,locale)}</p>:null}
 </div>;
}
export function ErrorNotice({code,locale="en"}:{code:string;locale?:Locale}){return code?<p role="alert" className="rounded-xl border border-[var(--border)] p-4 text-sm leading-6">{message(code,locale)}</p>:null;}
export function AnalysisResult({result,anchor,locale="en",children}:{result:Analysis;anchor:string;locale?:Locale;children?:ReactNode}){
 const [page,setPage]=useState(0),[privateEvidence,setPrivateEvidence]=useState(false),[exportError,setExportError]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[result]);
 const pageCount=Math.max(1,Math.ceil(result.diagnostics.length/25));
 const currentPage=Math.min(page,pageCount-1);
 const status=!result.complete?choose(locale,"Incomplete scan","An\u00e1lisis incompleto"):result.counts.error?choose(locale,"Errors to review","Errores para revisar"):result.counts.warning?choose(locale,"Review findings","Revise los hallazgos"):choose(locale,"No errors in supported checks","Sin errores en las comprobaciones compatibles");
 function exportReport(format:"json"|"csv"|"txt"){
  const report=createReport(result,locale,privateEvidence);
  const success=downloadText(serializeReport(report,format),`northward-meridian-${result.tool}-report.${format}`,format==="json"?"application/json;charset=utf-8":format==="csv"?"text/csv;charset=utf-8":"text/plain;charset=utf-8");
  setExportError(!success);if(success)trackToolAction("tool_export",anchor);
 }
 return <div className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" data-nm-result-scope data-nm-result={result.complete?"ready":undefined} data-analysis-complete={String(result.complete)}>
  <h3 ref={heading} tabIndex={-1} className="text-xl font-semibold outline-offset-4">{choose(locale,"Analysis results","Resultados del an\u00e1lisis")}</h3>
  <p role="status" className="font-semibold">{status}{". "}{choose(locale,`${result.counts.error} errors, ${result.counts.warning} warnings, ${result.counts.info} notes.`,`${result.counts.error} errores, ${result.counts.warning} advertencias, ${result.counts.info} notas.`)}</p>
  {!result.complete?<p className="text-sm leading-6">{choose(locale,"Only a partial scan is available. Do not treat the counts or preview as complete. The report is marked incomplete.","Solo hay un an\u00e1lisis parcial. Los recuentos y la vista previa no est\u00e1n completos. El informe se marca como incompleto.")}</p>:null}
  <dl className="grid min-w-0 grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:gap-3">{Object.entries(result.summary).map(([key,value])=><div key={key} data-metric={key} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-2 sm:p-3"><dt className="text-xs [overflow-wrap:anywhere] text-[var(--muted)] sm:text-sm">{label(key,locale)}</dt><dd className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{display(value,locale)}</dd></div>)}</dl>
  {children}
  {result.diagnostics.length?<div className="space-y-3"><h4 className="font-semibold">{choose(locale,"Diagnostics","Diagn\u00f3sticos")}</h4>
   {result.diagnostics.slice(currentPage*25,(currentPage+1)*25).map((d,index)=><div key={`${currentPage}-${index}`} data-diagnostic={d.code} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-sm leading-6 [overflow-wrap:anywhere]">
    <p className="font-semibold">{choose(locale,d.severity==="error"?"Error":d.severity==="warning"?"Warning":"Note",d.severity==="error"?"Error":d.severity==="warning"?"Advertencia":"Nota")}{" "}<code className="font-mono text-xs">{d.code}</code></p>
    <p>{message(d.code,locale)}</p>
    {d.location?<p className="mt-1 text-[var(--muted)]">{Object.entries(d.location).filter(([key])=>key!=="path").map(([key,value])=>`${choose(locale,key,({row:"registro/l\u00ednea",column:"columna",byteOffset:"byte",cue:"bloque"} as Record<string,string>)[key]??key)}: ${value}`).join(" / ")}</p>:null}
    {d.evidence||d.location?.path?<details className="mt-2"><summary className="cursor-pointer font-semibold">{choose(locale,"View local evidence","Ver evidencia local")}</summary>{d.location?.path?<p className="mt-2 whitespace-pre-wrap [overflow-wrap:anywhere]">{d.location.path}</p>:null}{Object.entries(d.evidence??{}).map(([key,value])=><p key={key} className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]"><span className="font-semibold">{key}{": "}</span>{display(value,locale)}</p>)}</details>:null}
   </div>)}
   <p className="text-sm">{choose(locale,`Showing page ${currentPage+1} of ${pageCount}; ${result.diagnostics.length} retained of ${result.diagnosticTotal} findings.`, `P\u00e1gina ${currentPage+1} de ${pageCount}; ${result.diagnostics.length} de ${result.diagnosticTotal} hallazgos conservados.`)}</p>
   {result.omittedDiagnostics>0?<p className="text-sm font-semibold">{choose(locale,"The first 200 diagnostics are retained. Total severity counts include later findings; neither display nor export contains their individual details.","Se conservan los primeros 200 diagn\u00f3sticos. Los totales incluyen hallazgos posteriores, pero sus detalles no aparecen ni se exportan.")}</p>:null}
   {pageCount>1?<div className="flex flex-wrap gap-2"><button type="button" className={buttonClass} disabled={currentPage===0} onClick={()=>setPage(Math.max(0,currentPage-1))}>{choose(locale,"Previous diagnostics","Diagn\u00f3sticos anteriores")}</button><button type="button" className={buttonClass} disabled={currentPage+1>=pageCount} onClick={()=>setPage(Math.min(pageCount-1,currentPage+1))}>{choose(locale,"Next diagnostics","Diagn\u00f3sticos siguientes")}</button></div>:null}
  </div>:null}
  <div className="space-y-3 border-t border-[var(--border)] pt-4"><h4 className="font-semibold">{choose(locale,"Download a local report","Descargar un informe local")}</h4><p className="text-sm leading-6">{choose(locale,"Reports include settings, summary counts and diagnostic codes. Raw previews, paths and evidence are excluded by default. Reports still contain analysis results; review them before sharing.","Los informes incluyen ajustes, recuentos y c\u00f3digos. Por defecto se excluyen vistas previas, rutas y evidencia. Los informes contienen resultados: rev\u00edselos antes de compartir.")}</p>
   <details className="rounded-xl border border-[var(--border)] bg-white p-3"><summary className="cursor-pointer font-semibold text-sm">{choose(locale,"Preview default redacted report","Vista previa del informe sin evidencia privada")}</summary><p className="mt-2 text-xs">{choose(locale,"Preview is always redacted, regardless of the download setting below. Review before sharing; counts and findings remain visible.","La vista previa siempre excluye evidencia privada, independientemente del ajuste de descarga. Revise los recuentos y hallazgos antes de compartir.")}</p><pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all text-xs">{serializeReport(createReport(result,locale,false,new Date(0)),"txt").split("\n").filter((_,i)=>i!==1).join("\n")}</pre></details>
   <CheckField label={choose(locale,"Include private evidence in the downloaded report (JSON also includes retained previews)","Incluir evidencia privada en el informe descargado (JSON tambi\u00e9n incluye vistas previas conservadas)")} checked={privateEvidence} onChange={setPrivateEvidence}/>
   <div className="flex flex-wrap gap-2">{(["json","csv","txt"] as const).map(format=><button key={format} type="button" className={buttonClass} onClick={()=>exportReport(format)}>{choose(locale,"Download ","Descargar ")+format.toUpperCase()}</button>)}</div>
   {exportError?<p role="alert" className="text-sm">{choose(locale,"The browser blocked the download. Allow local downloads and retry.","El navegador bloque\u00f3 la descarga. Permita descargas locales y repita.")}</p>:null}
  </div>
 </div>;
}
export function parseNumber(text:string):number{return text.trim()===""?NaN:Number(text);}
