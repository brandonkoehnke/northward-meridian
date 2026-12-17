"use client";
import { useState, type InputHTMLAttributes } from "react";
import { trackToolAction } from "@/lib/analytics";
import { PATH_DEFAULTS, type PathOptions } from "@/lib/utilities/filenames";
import { LIMITS } from "@/lib/utilities/limits";
import { useUtilityJob } from "@/lib/utilities/useUtilityJob";
import { ToolCard, TextField, SelectField, JobStatus, AnalysisResult, controlClass, primaryClass, buttonClass, parseNumber } from "./UtilityUI";
const SAMPLE="Photos/holiday.JPG\nPhotos/HOLIDAY.jpg\nArchive/CON.txt\nNotes/draft.\ncaf\u00e9.jpg\ncafe\u0301.jpg";
const folderAttributes={webkitdirectory:"",directory:""} as InputHTMLAttributes<HTMLInputElement>;
export default function FilenameTool({anchor}:{anchor:string}){
 const job=useUtilityJob();const [paths,setPaths]=useState(SAMPLE),[destination,setDestination]=useState(PATH_DEFAULTS.destination),[budget,setBudget]=useState(String(PATH_DEFAULTS.pathBudget)),[profile,setProfile]=useState<PathOptions["profile"]>("portable"),[folderCount,setFolderCount]=useState(0),[inputKey,setInputKey]=useState(0);
 function reset(){job.reset();setPaths(SAMPLE);setDestination(PATH_DEFAULTS.destination);setBudget(String(PATH_DEFAULTS.pathBudget));setProfile("portable");setFolderCount(0);setInputKey(n=>n+1);trackToolAction("tool_reset",anchor);}
 const suggestions=job.result?.details?(job.result.details as {suggestions:{row:number;original:string;suggestion:string}[]}).suggestions:[];
 return <ToolCard title="Cross-platform filename preflight" description="Check relative file paths against common Windows portability rules, Unicode/case collisions and your own destination budget. File contents are never read." limits="Up to 10,000 paths and two million characters. Paths may not contain embedded line breaks in pasted mode. This is not a complete cloud-sync or filesystem certification; no files are renamed.">
  <fieldset disabled={job.busy} className="min-w-0 space-y-4">
   <label className="block text-sm font-semibold">Relative paths, one per line<textarea aria-label="Relative paths, one per line" className={`${controlClass} h-40 font-mono text-sm`} maxLength={LIMITS.pathTextCharacters} value={paths} onChange={e=>{job.reset();setPaths(e.currentTarget.value);setFolderCount(0);}}/></label>
   <label className="block min-w-0 text-sm font-semibold">Or select a folder<input key={inputKey} aria-label="Or select a folder" {...folderAttributes} type="file" multiple className={`${controlClass} text-sm`} onChange={e=>{
    job.reset();const files:FileList|null=e.currentTarget.files;if(!files?.length)return;
    if(files.length>LIMITS.pathCount){job.reject("PATH_LIMIT");return;}
    const names=Array.from(files,f=>f.webkitRelativePath||f.name);
    if(names.some(s=>/[\r\n]/.test(s))){job.reject("PATH_NEWLINE");return;}
    if(names.reduce((n,s)=>n+s.length+1,0)>LIMITS.pathTextCharacters){job.reject("PATH_LIMIT");return;}
    setPaths(names.join("\n"));setFolderCount(files.length);
   }}/></label>
   <p className="text-xs leading-5 text-[var(--muted)]">Folder selection availability varies by browser. Empty folders and hidden entries not supplied by the picker cannot be checked. Only relative paths are retained.</p>
   {folderCount>0?<p className="text-sm">{folderCount} selected file paths loaded.</p>:null}
   <div className="grid gap-4 sm:grid-cols-2"><TextField label="Destination prefix" value={destination} onChange={v=>{job.reset();setDestination(v);}}/><TextField label="Total path budget (UTF-16 units)" numeric value={budget} hint="259 is a conservative compatibility budget, not a universal Windows limit." onChange={v=>{job.reset();setBudget(v);}}/><SelectField label="Rule profile" value={profile} onChange={v=>{job.reset();setProfile(v as PathOptions["profile"]);}} options={[["portable","Windows rules plus UTF-8 component warning"],["windows","Windows/common Win32 naming rules"]]}/></div>
   <div className="flex flex-wrap gap-3"><button type="button" className={primaryClass} onClick={()=>job.start({kind:"filenames",paths,options:{destination,pathBudget:parseNumber(budget),profile}})}>Check paths</button><button type="button" className={buttonClass} onClick={()=>{job.reset();setPaths(SAMPLE);setDestination(PATH_DEFAULTS.destination);setBudget(String(PATH_DEFAULTS.pathBudget));setProfile("portable");setFolderCount(0);setInputKey(n=>n+1);}}>Load example paths</button><button type="button" className={buttonClass} data-nm-action="reset" onClick={reset}>Reset</button></div>
  </fieldset>
  <JobStatus {...job}/>
  {job.result?<AnalysisResult result={job.result} anchor={anchor}><p className="rounded-xl border border-[var(--border)] bg-white p-3 text-sm leading-6">Resolve reserved names and collisions first. Review any path-budget warnings against the actual destination, then recheck a copy of the list.</p>{suggestions.length?<details className="rounded-xl border border-[var(--border)] bg-white p-3"><summary className="cursor-pointer text-sm font-semibold">Review rename suggestions (not applied)</summary><p className="mt-2 text-sm leading-6">Suggestions replace obvious forbidden characters. They do not resolve every collision, long component or destination rule. Recheck an edited copy of the list.</p><div className="mt-3 space-y-3">{suggestions.map(s=><div key={s.row} className="text-sm [overflow-wrap:anywhere]"><p className="font-semibold">Path {s.row}</p><p>{s.original}</p><p className="mt-1">Suggested: {s.suggestion}</p></div>)}</div></details>:null}</AnalysisResult>:null}
 </ToolCard>;
}
