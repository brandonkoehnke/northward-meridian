"use client";
/* Native blob-only image preview is intentional: it must never use a server image optimizer. */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { trackToolAction } from "@/lib/analytics";
import { useUtilityJob } from "@/lib/utilities/useUtilityJob";
import { planPhoto, PHOTO_DEFAULTS, type PhotoOptions } from "@/lib/utilities/photo";
import { LIMITS } from "@/lib/utilities/limits";
import type { Analysis } from "@/lib/utilities/types";
import { ToolCard, FileSelect, TextField, SelectField, JobStatus, AnalysisResult, ErrorNotice, primaryClass, buttonClass, parseNumber } from "./UtilityUI";
const defaults={pixelWidth:"6000",pixelHeight:"4000",printWidth:"10",printHeight:"8",targetPpi:"300",x:"50",y:"50"};
export default function PhotoTool({anchor}:{anchor:string}){
 const job=useUtilityJob();const [input,setInput]=useState(defaults),[unit,setUnit]=useState<PhotoOptions["unit"]>("in"),[mode,setMode]=useState<PhotoOptions["mode"]>("crop");
 const [result,setResult]=useState<Analysis|null>(null),[error,setError]=useState(""),[preview,setPreview]=useState<{url:string;width:number;height:number}|null>(null),[inputKey,setInputKey]=useState(0);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview.url);},[preview]);
 function change(key:keyof typeof defaults,value:string){setInput(v=>({...v,[key]:value}));setResult(null);setError("");}
 function options():PhotoOptions{return {...PHOTO_DEFAULTS,...Object.fromEntries(Object.entries(input).map(([k,v])=>[k,parseNumber(v)])),unit,mode};}
 let crop:Analysis|null=null;try{crop=planPhoto(options());}catch{/* Invalid intermediate edits do not produce a plan. */}
 const canPreview=preview&&parseNumber(input.pixelWidth)===preview.width&&parseNumber(input.pixelHeight)===preview.height;
 function run(){try{setResult(planPhoto(options()));setError("");}catch{setResult(null);setError("BAD_SETTINGS");}}
 function reset(){job.reset();setInput(defaults);setUnit("in");setMode("crop");setPreview(null);setResult(null);setError("");setInputKey(n=>n+1);trackToolAction("tool_reset",anchor);}
 return <ToolCard title="Photo print and crop planner" description="Inspect an image locally or enter its pixel dimensions. Compare effective PPI, crop loss and borders at your intended print size." limits="Static JPEG, PNG or WebP up to 32 MiB, 24 megapixels and 16,384 pixels per side. Print dimensions: 0.001 to 1,000 in the selected unit. No resizing or image export. The density target is your choice, not a universal print-quality guarantee.">
  <fieldset disabled={job.busy} className="min-w-0 space-y-4">
   <FileSelect label="Load image dimensions and preview" accept=".jpg,.jpeg,.png,.webp" inputKey={inputKey} onFile={file=>{
    setPreview(null);setResult(null);setError("");job.reset();if(!file)return;if(file.size>LIMITS.imageBytes){job.reject("FILE_LIMIT");return;}
    job.start({kind:"photo-dimensions",file},r=>{
     const width=Number(r.summary.width),height=Number(r.summary.height);
     setInput(v=>({...v,pixelWidth:String(width),pixelHeight:String(height)}));
     setPreview({url:URL.createObjectURL(file),width,height});
    });
   }}/>
   <div className="grid gap-4 sm:grid-cols-2">{([['pixelWidth','Image width (pixels)'],['pixelHeight','Image height (pixels)'],['printWidth','Print width'],['printHeight','Print height'],['targetPpi','Your target PPI']] as const).map(([key,caption])=><TextField key={key} numeric label={caption} value={input[key]} onChange={value=>change(key,value)}/>)}
    <SelectField label="Print dimension units" value={unit} onChange={v=>{setUnit(v as PhotoOptions["unit"]);setResult(null);}} options={[["in","Inches"],["cm","Centimetres"]]}/>
    <SelectField label="Print fit mode" value={mode} onChange={v=>{setMode(v as PhotoOptions["mode"]);setResult(null);}} options={[["crop","Fill print: crop image"],["border","Fit full image: leave borders"]]}/>
   </div>
   <p className="text-xs leading-5 text-[var(--muted)]">Changing units reinterprets the entered numbers; it does not convert them. Image dimensions from a file account for supported EXIF orientation.</p>
   {mode==="crop"?<div className="grid gap-4 sm:grid-cols-2">{([['x','Horizontal crop position (%)'],['y','Vertical crop position (%)']] as const).map(([key,caption])=><label key={key} className="text-sm font-semibold">{caption}<input type="range" min="0" max="100" step="1" aria-label={caption} className="mt-3 block min-h-6 w-full" value={input[key]} onChange={e=>change(key,e.currentTarget.value)}/><span className="block text-xs font-normal">{input[key]}%</span></label>)}</div>:null}
   <div className="flex flex-wrap gap-3"><button type="button" className={primaryClass} onClick={run}>Calculate print plan</button><button type="button" className={buttonClass} data-nm-action="reset" onClick={reset}>Reset</button></div>
  </fieldset>
  <JobStatus {...job}/><ErrorNotice code={error}/>
  {canPreview?<figure className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-3"><div className="relative mx-auto w-full max-w-lg overflow-hidden" style={{aspectRatio:`${preview.width}/${preview.height}`}}>
   <img alt="Local image preview; crop boundary overlays the original" src={preview.url} className="absolute inset-0 h-full w-full object-contain" onError={()=>{setPreview(null);setError("IMAGE_DECODE");}} onLoad={e=>{if(e.currentTarget.naturalWidth!==preview.width||e.currentTarget.naturalHeight!==preview.height){setPreview(null);setError("IMAGE_DECODE");}}}/>
   {crop&&mode==="crop"?<svg aria-label="Crop boundary" role="img" viewBox={`0 0 ${preview.width} ${preview.height}`} className="pointer-events-none absolute inset-0 h-full w-full"><rect x={Number(crop.summary.cropX)} y={Number(crop.summary.cropY)} width={Number(crop.summary.cropWidth)} height={Number(crop.summary.cropHeight)} fill="none" stroke="white" strokeWidth={Math.max(preview.width,preview.height)/150}/><rect x={Number(crop.summary.cropX)} y={Number(crop.summary.cropY)} width={Number(crop.summary.cropWidth)} height={Number(crop.summary.cropHeight)} fill="none" stroke="black" strokeWidth={Math.max(preview.width,preview.height)/300} strokeDasharray={`${Math.max(preview.width,preview.height)/40}`}/></svg>:null}
  </div><figcaption className="mt-2 text-sm leading-6">{mode==="crop"?"The outlined region fills the print. Adjust the sliders to move it; confirm the final crop with your printer.":"The full image is retained. The numerical plan below gives the borders on the selected print size."}</figcaption></figure>:null}
  {preview&&!canPreview?<p className="text-sm">Preview hidden because the entered dimensions differ from the loaded image. Reload the file to restore its dimensions.</p>:null}
  {result?<AnalysisResult result={result} anchor={anchor}/>:null}
 </ToolCard>;
}
