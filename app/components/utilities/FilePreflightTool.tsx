"use client";
import { useState, useSyncExternalStore } from "react";
import { trackToolAction } from "@/lib/analytics";
import { useUtilityJob } from "@/lib/utilities/useUtilityJob";
import { LIMITS } from "@/lib/utilities/limits";
import { preflightExample } from "@/lib/tool-ux-utilities";
import { exifDemoFile } from "@/lib/utilities/exif-demo";
import { CSV_DEFAULTS, type CsvOptions } from "@/lib/utilities/csv";
import { SUBTITLE_DEFAULTS, type SubtitleOptions } from "@/lib/utilities/subtitles";
import { choose } from "@/lib/utilities/messages";
import type { Encoding, Locale } from "@/lib/utilities/types";
import { ToolCard, FileSelect, SelectField, TextField, CheckField, JobStatus, AnalysisResult, primaryClass, buttonClass, parseNumber } from "./UtilityUI";
type Kind="csv"|"text"|"metadata"|"subtitles";
const titles:Record<Kind,[string,string]>={csv:["CSV import preflight","Revisi\u00f3n previa de importaci\u00f3n CSV"],text:["Text encoding and line endings","Codificaci\u00f3n y saltos de l\u00ednea"],metadata:["EXIF/GPS privacy inventory","Inventario de privacidad EXIF/GPS"],subtitles:["SRT / WebVTT preflight","Revisi\u00f3n de SRT / WebVTT"]};
const descriptions:Record<Kind,[string,string]>={
 csv:["Inspect an export before importing it. Data stays as strings: this tool does not fix, rewrite or execute cells.","Revise una exportaci\u00f3n antes de importarla. Los datos se conservan como texto: no se corrigen, reescriben ni ejecutan celdas."],
 text:["Check byte-order marks, strict UTF-8 validity, decoding assumptions and newline counts without changing the original.","Revise marcas de orden de bytes, validez UTF-8, supuestos de decodificaci\u00f3n y saltos de l\u00ednea sin modificar el original."],
 metadata:["Inspect supported location, date, device, identity and software fields without uploading the image or displaying a map.","Inspeccione campos compatibles de ubicaci\u00f3n, fecha, dispositivo, identidad y software sin subir la imagen ni mostrar un mapa."],
 subtitles:["Review supported timing syntax, cue order, overlaps and configurable reading-speed warnings. No player or compliance certification is implied.","Revise sintaxis temporal, orden, superposiciones y advertencias de velocidad de lectura. No se certifica compatibilidad ni cumplimiento."]
};
const limits:Record<Kind,[string,string]>={
 csv:["Up to 64 MiB, 1,000,000 records and 1,024 columns. Fields: 262,144 characters; records: 1,048,576. At most 200 diagnostics and a 5-row/20-column preview are retained. Duplicate candidates use a bounded 10,000-fingerprint index.","Hasta 64 MiB, 1.000.000 de registros y 1.024 columnas. Campos: 262.144 caracteres; registros: 1.048.576. Se conservan hasta 200 diagn\u00f3sticos y una vista de 5 filas/20 columnas. Los posibles duplicados usan un \u00edndice limitado a 10.000 huellas."],
 text:["Up to 128 MiB, read in 64 KiB chunks. UTF-8, UTF-16LE/BE and explicitly selected Windows-1252. No automatic legacy-encoding certainty, conversion or repair.","Hasta 128 MiB, le\u00eddos en bloques de 64 KiB. UTF-8, UTF-16LE/BE y Windows-1252 elegido expl\u00edcitamente. No se garantiza la detecci\u00f3n de codificaciones antiguas ni se convierte o repara el archivo."],
 metadata:["One JPEG, PNG, WebP or classic TIFF, up to 32 MiB. HEIC, RAW and BigTIFF are not supported. XMP, IPTC and MakerNotes are not decoded. No metadata removal or anonymity guarantee.","Un JPEG, PNG, WebP o TIFF cl\u00e1sico de hasta 32 MiB. HEIC, RAW y BigTIFF no son compatibles. No se decodifican XMP, IPTC ni MakerNotes. No se eliminan metadatos ni se garantiza el anonimato."],
 subtitles:["Up to 16 MiB, 100,000 cues and 131,072 characters per cue block. At most 200 diagnostics. STYLE/REGION semantics and full cue-markup conformance are not checked.","Hasta 16 MiB, 100.000 bloques y 131.072 caracteres por bloque. Hasta 200 diagn\u00f3sticos. No se verifican la sem\u00e1ntica STYLE/REGION ni todas las reglas de marcado."]
};
const maxBytes:Record<Kind,number>={csv:LIMITS.csvBytes,text:LIMITS.textBytes,metadata:LIMITS.imageBytes,subtitles:LIMITS.subtitleBytes};
const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function FilePreflightTool({kind,anchor,locale="en"}:{kind:Kind;anchor:string;locale?:Locale}){
 const hydrated=useSyncExternalStore(
  subscribeHydration,clientSnapshot,serverSnapshot
 );
 const job=useUtilityJob();
 const [file,setFile]=useState<File|null>(null),[inputKey,setInputKey]=useState(0),[sampleReady,setSampleReady]=useState(false);
 const defaults={...CSV_DEFAULTS,decimal:locale==="es"?"," as const:"." as const};
 const [csv,setCsv]=useState<CsvOptions>(defaults),[encoding,setEncoding]=useState<Encoding>("auto");
 const [format,setFormat]=useState<SubtitleOptions["format"]>("auto");
 const [thresholds,setThresholds]=useState({maxCps:"20",maxWpm:"180",maxLine:"42",minSeconds:"1",maxSeconds:"7"});
 const es=locale==="es";
 const encodings:readonly (readonly [string,string])[]=[["auto",choose(locale,"Auto (conservative)","Autom\u00e1tica (conservadora)")],["utf-8","UTF-8"],["utf-16le","UTF-16LE"],["utf-16be","UTF-16BE"],["windows-1252","Windows-1252"]];
 function selectFile(value:File|null){job.reset();setSampleReady(false);if(value&&value.size>maxBytes[kind]){setFile(null);job.reject("FILE_LIMIT");return;}setFile(value);}
 function run(){
  if(!file){job.reject("FILE_REQUIRED");return;}
  if(kind==="csv")job.start({kind,file,options:csv});
  else if(kind==="text")job.start({kind,file,encoding});
  else if(kind==="metadata")job.start({kind,file});
  else job.start({kind,file,options:{...SUBTITLE_DEFAULTS,format,...Object.fromEntries(Object.entries(thresholds).map(([key,value])=>[key,parseNumber(value)]))}});
 }
 function reset(){job.reset();setFile(null);setInputKey(n=>n+1);setSampleReady(false);setCsv(defaults);setEncoding("auto");setFormat("auto");setThresholds({maxCps:"20",maxWpm:"180",maxLine:"42",minSeconds:"1",maxSeconds:"7"});trackToolAction("tool_reset",anchor);}
 function sample(issues=false){
  job.reset();setInputKey(n=>n+1);setCsv(es&&kind==="csv"&&issues?{...defaults,delimiter:";"}:defaults);setEncoding("auto");setFormat("auto");setThresholds({maxCps:"20",maxWpm:"180",maxLine:"42",minSeconds:"1",maxSeconds:"7"});setFile(kind==="metadata"?exifDemoFile():preflightExample(kind,es,issues));setSampleReady(true);
 }
 const csvDetails=kind==="csv"&&job.result?.details?job.result.details as {headers:string[];preview:string[][]}:null;
 return <ToolCard locale={locale} title={titles[kind][es?1:0]} description={descriptions[kind][es?1:0]} limits={limits[kind][es?1:0]}>
  <fieldset disabled={!hydrated || job.busy} className="min-w-0 space-y-5">
   <FileSelect label={choose(locale,"Choose a local file","Seleccione un archivo local")} accept={kind==="metadata"?".jpg,.jpeg,.png,.webp,.tif,.tiff":kind==="csv"?".csv,.tsv,.txt":kind==="subtitles"?".srt,.vtt,.txt":undefined} inputKey={inputKey} onFile={selectFile}/>
   {file&&<p className="text-sm break-all">{sampleReady?choose(locale,"Active synthetic example: ","Ejemplo sintético activo: "):choose(locale,"Selected file: ","Archivo seleccionado: ")}{file.name}</p>}{sampleReady?<p className="text-sm" role="status">{choose(locale,"Example loaded in memory. The file picker above remains empty until you select your own file. Run the analysis below.","Ejemplo cargado en memoria. El selector permanece vacío hasta que elija su propio archivo. Ejecute el análisis a continuación.")}</p>:null}
   {kind==="metadata"?<p className="text-sm text-[var(--muted)]">{choose(locale,"The example is a synthetic image, not a real photograph. Its location, date and identity fields are illustrative.","El ejemplo es una imagen sintética, no una fotografía real. Sus campos de ubicación, fecha e identidad son ilustrativos.")}</p>:null}
   {kind==="csv"?<>
    <div className="grid min-w-0 gap-4 sm:grid-cols-2">
     <SelectField label={choose(locale,"Delimiter","Delimitador")} value={csv.delimiter} onChange={value=>{job.reset();setCsv(v=>({...v,delimiter:value as CsvOptions["delimiter"]}));}} options={[["auto",choose(locale,"Auto","Autom\u00e1tico")],[",",choose(locale,"Comma (,)","Coma (,)")],[";",choose(locale,"Semicolon (;)","Punto y coma (;)" )],["\t",choose(locale,"Tab","Tabulaci\u00f3n")],["|",choose(locale,"Pipe (|)","Barra vertical (|)")]]}/>
     <SelectField label={choose(locale,"Text encoding","Codificaci\u00f3n del texto")} value={csv.encoding} onChange={value=>{job.reset();setCsv(v=>({...v,encoding:value as Encoding}));}} options={encodings}/>
     <SelectField label={choose(locale,"Decimal convention for type warnings","Convenci\u00f3n decimal para avisos de tipo")} value={csv.decimal} onChange={value=>{job.reset();setCsv(v=>({...v,decimal:value as "."|","}));}} options={[[".",choose(locale,"Decimal point (12.50)","Punto decimal (12.50)")],[",",choose(locale,"Decimal comma (12,50)","Coma decimal (12,50)")]]}/>
    </div>
    <CheckField label={choose(locale,"First nonblank record contains column headers","El primer registro no vac\u00edo contiene las cabeceras")} checked={csv.header} onChange={value=>{job.reset();setCsv(v=>({...v,header:value}));}}/>
   </>:null}
   {kind==="text"?<SelectField label="Text encoding" value={encoding} options={encodings} onChange={value=>{job.reset();setEncoding(value as Encoding);}}/>:null}
   {kind==="subtitles"?<div className="grid gap-4 sm:grid-cols-2"><SelectField label="Subtitle format" value={format} options={[["auto","Auto"],["srt","SRT"],["vtt","WebVTT (UTF-8)"]]} onChange={value=>{job.reset();setFormat(value as SubtitleOptions["format"]);}}/>{([['maxCps','Maximum characters per second'],['maxWpm','Maximum words per minute'],['maxLine','Maximum characters per line'],['minSeconds','Minimum cue duration (seconds)'],['maxSeconds','Maximum cue duration (seconds)']] as const).map(([key,caption])=><TextField key={key} label={caption} numeric value={thresholds[key]} onChange={value=>{job.reset();setThresholds(v=>({...v,[key]:value}));}}/>)}</div>:null}
   <div className="flex flex-wrap gap-3"><button type="button" className={primaryClass} onClick={run}>{choose(locale,"Analyze file","Analizar archivo")}</button><button type="button" className={buttonClass} onClick={()=>sample()}>{choose(locale,"Load example","Cargar ejemplo")}</button>{kind!=="metadata"&&<button type="button" className={buttonClass} onClick={()=>sample(true)}>{choose(locale,"Load example with issues","Cargar ejemplo con problemas")}</button>}<button type="button" className={buttonClass} data-nm-action="reset" onClick={reset}>{choose(locale,"Reset","Restablecer")}</button></div>
  </fieldset>
  {es&&(kind==="csv"||kind==="metadata")&&<details className="rounded-xl border border-[var(--border)] p-3"><summary className="cursor-pointer font-semibold text-sm">Cómo interpretar el ejemplo</summary>{kind==="csv"?<p className="mt-2 text-sm leading-6">El ejemplo usa punto y coma como delimitador y coma decimal. Cargue el ejemplo con problemas para ver un registro con una columna adicional; ese ejemplo fija el delimitador en punto y coma para evitar una detección ambigua. Compare el resultado con las reglas de su importador; una advertencia no modifica el archivo. Los códigos técnicos del informe se conservan para facilitar su interpretación en otras herramientas.</p>:<p className="mt-2 text-sm leading-6">La imagen de ejemplo contiene coordenadas sintéticas de 12.5° y −34.5°. El análisis local permite ver la evidencia; la vista previa del informe excluye esa evidencia privada. No detectar una etiqueta GPS no garantiza que la imagen carezca de información identificable. Los códigos técnicos del informe se conservan para facilitar su interpretación en otras herramientas.</p>}</details>}
  <JobStatus {...job} locale={locale}/>
  {job.result?<AnalysisResult result={job.result} anchor={anchor} locale={locale}>
   <div className="rounded-xl border border-[var(--border)] bg-white p-3 text-sm leading-6"><h4 className="font-semibold">{choose(locale,"What to check next","Qué revisar a continuación")}</h4><p className="mt-1">{!job.result.complete?choose(locale,"Resolve the scan limit or read error and rerun before relying on the findings.","Resuelva el límite o error de lectura y repita el análisis antes de confiar en los hallazgos."):kind==="csv"?choose(locale,"Compare the delimiter, encoding and column counts with your destination importer. Preserve leading zeros and inspect inconsistent records in a copy.","Compare delimitador, codificación y columnas con el importador de destino. Conserve los ceros iniciales y revise los registros inconsistentes en una copia."):kind==="metadata"?choose(locale,"Review location and identity findings before sharing. Inspect a separately sanitized copy with a trusted metadata tool; this inventory does not remove metadata.","Revise ubicación e identidad antes de compartir. Inspeccione una copia saneada con una herramienta de metadatos fiable; este inventario no elimina metadatos."):kind==="text"?"Confirm the encoding expected by the receiving application. Resolve invalid byte sequences and mixed line endings on a copy, then recheck.":"Review overlapping cues and timing warnings in the target player. Make changes on a copy and run preflight again."}</p></div>
   {csvDetails?.preview?<details className="rounded-xl border border-[var(--border)] bg-white p-3"><summary className="cursor-pointer text-sm font-semibold">{choose(locale,"View local data preview (truncated; never exported by default)","Ver datos locales (vista limitada; no se exporta por defecto)")}</summary><div className="mt-3 space-y-3">{csvDetails.preview.map((row,index)=><div key={index} className="rounded-lg border border-[var(--border)] p-3"><p className="text-xs font-semibold">{choose(locale,"Preview row ","Fila de vista previa ")}{index+1}</p><dl className="mt-2 space-y-2">{row.map((cell,column)=><div key={column} className="min-w-0 text-sm [overflow-wrap:anywhere]"><dt className="font-semibold">{csvDetails.headers[column]||choose(locale,`Column ${column+1}`,`Columna ${column+1}`)}</dt><dd className="whitespace-pre-wrap">{cell}</dd></div>)}</dl></div>)}</div></details>:null}
  </AnalysisResult>:null}
 </ToolCard>;
}
