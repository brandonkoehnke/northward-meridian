"use client";
/* Native blob-only image preview is intentional: it must never use a server image optimizer. */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { ToolPresets,ToolResultJump,ToolDecimalField } from '@/app/components/tools/ToolUX';
import { TechMetric,TechExplanation,techNum } from '@/app/components/tools/TechnicalUX';
import { photoTarget } from '@/lib/tool-ux-technical';
import { describePresetChanges } from '@/lib/tool-ux';
import { trackToolAction } from "@/lib/analytics";
import { useUtilityJob } from "@/lib/utilities/useUtilityJob";
import { planPhoto, PHOTO_DEFAULTS, type PhotoOptions } from "@/lib/utilities/photo";
import { LIMITS } from "@/lib/utilities/limits";
import type { Analysis } from "@/lib/utilities/types";
import { ToolCard, FileSelect, SelectField, JobStatus, AnalysisResult, ErrorNotice, primaryClass, buttonClass, parseNumber } from "./UtilityUI";
const defaults={pixelWidth:"6000",pixelHeight:"4000",printWidth:"10",printHeight:"8",targetPpi:"300",x:"50",y:"50"};
export default function PhotoTool({anchor}:{anchor:string}){
 const [notice,setNotice]=useState('');
 const fields=([['pixelWidth','Image width (pixels)'],['pixelHeight','Image height (pixels)'],['printWidth','Print width'],['printHeight','Print height'],['targetPpi','Your target PPI']] as const);
 const job=useUtilityJob();const [input,setInput]=useState(defaults),[unit,setUnit]=useState<PhotoOptions["unit"]>("in"),[mode,setMode]=useState<PhotoOptions["mode"]>("crop");
 const [result,setResult]=useState<Analysis|null>(null),[error,setError]=useState(""),[preview,setPreview]=useState<{url:string;width:number;height:number}|null>(null),[inputKey,setInputKey]=useState(0);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview.url);},[preview]);
 function change(key:keyof typeof defaults,value:string){setInput(v=>({...v,[key]:value}));setResult(null);setError("");setNotice("");}
 function options():PhotoOptions{return {...PHOTO_DEFAULTS,...Object.fromEntries(Object.entries(input).map(([k,v])=>[k,parseNumber(v)])),unit,mode};}
 let crop:Analysis|null=null;try{crop=planPhoto(options());}catch{/* Invalid intermediate edits do not produce a plan. */}
 const canPreview=preview&&parseNumber(input.pixelWidth)===preview.width&&parseNumber(input.pixelHeight)===preview.height;
 function run(){try{setResult(planPhoto(options()));setError("");}catch{setResult(null);setError("BAD_SETTINGS");}}
 function loadPreset(id:string){
  const next=id==='small'?{...defaults,pixelWidth:'1200',pixelHeight:'800'}:defaults;
  const changed=describePresetChanges(input,next,fields.map(([key,label])=>({key,label})));
  setNotice(changed+' Units and mode set to inches and fill crop; crop position centered. Local file selection cleared.');job.reset();setPreview(null);setInputKey(n=>n+1);setInput(next);setUnit('in');setMode('crop');setResult(null);setError('');
 }
 function reset(){setNotice('');job.reset();setInput(defaults);setUnit("in");setMode("crop");setPreview(null);setResult(null);setError("");setInputKey(n=>n+1);trackToolAction("tool_reset",anchor);}
 return <ToolCard title="Photo print and crop planner" description="Inspect an image locally or enter its pixel dimensions. Compare effective PPI, crop loss and borders at your intended print size." limits="Static JPEG, PNG or WebP up to 32 MiB, 24 megapixels and 16,384 pixels per side. Print dimensions: 0.001 to 1,000 in the selected unit. No resizing or image export. The density target is your choice, not a universal print-quality guarantee.">
  <ToolResultJump target={anchor+'-results'} preview={result?`${techNum(Number(result.summary.ppi))} PPI`:'Calculate a print plan'}/>
  <fieldset disabled={job.busy} className="min-w-0 space-y-4">
   <ToolPresets presets={[{id:'default',label:'6000 × 4000 example',description:'10 × 8 inch fill crop at a target of 300 PPI.'},{id:'small',label:'1200 × 800 example',description:'Same print size with fewer source pixels.'}]} onLoad={loadPreset} notice={notice}/>
   <FileSelect label="Load image dimensions and preview" accept=".jpg,.jpeg,.png,.webp" inputKey={inputKey} onFile={file=>{
    setPreview(null);setResult(null);setError("");job.reset();if(!file)return;if(file.size>LIMITS.imageBytes){job.reject("FILE_LIMIT");return;}
    job.start({kind:"photo-dimensions",file},r=>{
     const width=Number(r.summary.width),height=Number(r.summary.height);
     setInput(v=>({...v,pixelWidth:String(width),pixelHeight:String(height)}));
     setPreview({url:URL.createObjectURL(file),width,height});
    });
   }}/>
   <div className="grid gap-4 sm:grid-cols-2">{fields.map(([key,caption])=>{const n=parseNumber(input[key]);const pixels=key==='pixelWidth'||key==='pixelHeight';const valid=Number.isFinite(n)&&(pixels?Number.isInteger(n)&&n>=1&&n<=LIMITS.imageDimension:key==='targetPpi'?n>=1&&n<=2400:n>=.001&&n<=1000);const tooMany=pixels&&parseNumber(input.pixelWidth)*parseNumber(input.pixelHeight)>LIMITS.imagePixels;return <ToolDecimalField key={key} label={caption} value={input[key]} onChange={value=>change(key,value)} error={!valid?'Enter a value within the stated limits.':tooMany?'Combined pixel count exceeds 24 megapixels.':undefined}/>;})}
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
  <div id={anchor+'-results'} tabIndex={-1} className="space-y-4 scroll-mt-24 focus-visible:outline-2 focus-visible:outline-[var(--accent)]">{result?<AnalysisResult result={result} anchor={anchor}>
   <TechMetric label="Same-aspect print size at target density" value={`${techNum(photoTarget(options()).width)} × ${techNum(photoTarget(options()).height)} ${unit}`}/>
   <p className="text-sm">Scale the selected print aspect ratio uniformly to reach the target PPI, keeping the chosen fill or fit mode. In fit mode this includes the same relative borders. A theoretical size, not a printer recommendation or a guarantee of image quality.</p>
   {mode==='crop'&&<figure className="space-y-2 rounded-xl border border-[var(--border)] p-3"><h4 className="font-semibold">Crop geometry (schematic)</h4><svg aria-hidden="true" viewBox={`0 0 ${Number(input.pixelWidth)} ${Number(input.pixelHeight)}`} className="mx-auto max-h-60 w-full max-w-sm"><rect width={Number(input.pixelWidth)} height={Number(input.pixelHeight)} fill="#e2e8f0"/><rect x={Number(result.summary.cropX)} y={Number(result.summary.cropY)} width={Number(result.summary.cropWidth)} height={Number(result.summary.cropHeight)} fill="white" stroke="currentColor" strokeWidth={Math.max(Number(input.pixelWidth),Number(input.pixelHeight))/150}/></svg><figcaption className="text-sm">Retained rectangle: {techNum(Number(result.summary.cropWidth))} × {techNum(Number(result.summary.cropHeight))} pixels; {techNum(Number(result.summary.lostPercent))}% area removed. Schematic is not a file preview.</figcaption></figure>}
   <TechExplanation anchor={anchor} formula="Fill PPI = min(pixel width / print width in inches, pixel height / print height in inches); fit PPI = max of those ratios; scale factor = effective PPI / target PPI." substitution={`Effective PPI ${techNum(Number(result.summary.ppi))}; scale factor ${techNum(Number(result.summary.ppi)/Number(input.targetPpi),4)}.`} example="6000 × 4000 pixels on a 10 × 8 inch fill crop gives 500 PPI, retains 5000 × 4000 pixels and removes 16.67% of image area. At 300 PPI the same-aspect print is 16.67 × 13.33 inches." limits="Geometry only. No resampling, bleed, color management or print-quality guarantee. Confirm target density and crop with the print service." summary={`Effective PPI: ${techNum(Number(result.summary.ppi))}\nRetained pixels: ${techNum(Number(result.summary.cropWidth))} × ${techNum(Number(result.summary.cropHeight))}\nSame-aspect size at target: ${techNum(photoTarget(options()).width)} × ${techNum(photoTarget(options()).height)} ${unit}`}/>
  </AnalysisResult>:<p className="text-sm">Calculate a print plan to view results.</p>}</div>
 </ToolCard>;
}
