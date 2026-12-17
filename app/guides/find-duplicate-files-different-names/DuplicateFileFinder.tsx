"use client";
import { useState } from 'react';
import { downloadText } from "@/lib/utilities/download";
import { trackToolAction } from "@/lib/analytics";

import { duplicateExample, duplicateCounts } from "@/lib/tool-ux-utilities";
import { MAX_FILES, type SelectedFile } from '@/lib/fileTools/scan';
import { useFileScan } from '@/lib/fileTools/useFileScan';
import { primary, secondary, panel, eyebrow, formatBytes } from '@/lib/fileTools/ui';

export default function DuplicateFileFinder() {
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const scan = useFileScan();
  const result = scan.result?.type === 'duplicates' ? scan.result.result : null;
  function select(selected: FileList | null) {
    if (!selected?.length) return;
    scan.reset(); setPage(0); setError('');
    if (selected.length > MAX_FILES) { setFiles([]); setError('Select a smaller set: at most 20,000 accessible files per scan.'); return; }
    setFiles(Array.from(selected, (file, index) => ({ file, label: `${index + 1}. ${file.webkitRelativePath || file.name}` })));
  }
  function reset() { if(files.length||result||scan.busy||scan.notice||error){scan.reset(); setFiles([]); setPage(0); setError(''); trackToolAction("tool_reset","duplicate-finder");} }
  function report() {
    if (!result) return;
    const text = `SHA-256 duplicate review\nSelected files: ${result.selected}\nHashed: ${result.hashed}\nUnique size: ${result.uniqueSize}\nUnreadable candidates: ${result.errors.length}\nLogical extra bytes: ${result.extraBytes}\n${result.errors.length ? 'INCOMPLETE: some candidate files could not be read.\n' : ''}Matching size and SHA-256 are strong evidence of matching contents, not permission to delete. Selected accessible files only.\n\n${JSON.stringify({ groups: result.groups, unreadable: result.errors }, null, 2)}`;
    if (downloadText(text, "duplicate-file-report.txt", "text/plain")) trackToolAction("tool_export","duplicate-finder");
    else setError("Could not start the local download. Try again.");
  }
  return <section id="duplicate-finder" data-nm-result-scope className={panel}>
    <p className={eyebrow}>Duplicate File Finder</p>
    <h2 className="text-2xl font-semibold">Find matching file contents, even with different names.</h2>
    <p className="leading-7 text-[var(--muted)]">Choose a folder or a group of files. We compare equal-size candidates with SHA-256 in your browser. Files are not uploaded or changed by this tool.</p>
    <div className="flex flex-wrap gap-3">
      <label className={`${secondary} cursor-pointer focus-within:ring-2`}>Choose folder<input aria-label="Choose folder" type="file" multiple {...{ webkitdirectory: '' }} className="sr-only" onChange={e => { select(e.currentTarget.files); e.currentTarget.value = ''; }} /></label>
      <label className={`${secondary} cursor-pointer focus-within:ring-2`}>Choose files<input aria-label="Choose files" type="file" multiple className="sr-only" onChange={e => { select(e.currentTarget.files); e.currentTarget.value = ''; }} /></label>
      <button type="button" className={secondary} data-nm-action="reset" onClick={reset}>Reset</button>
    </div>
    <div className="rounded-lg border border-[var(--border)] p-3 space-y-2 text-sm"><button type="button" className={secondary} onClick={()=>{scan.reset();setPage(0);setError('');setFiles(duplicateExample());}}>Load synthetic example</button><p>Four tiny files: two identical three-byte files, one same-size different file, and one longer file. Expect one matching group and three logical extra bytes.</p></div><p className="text-sm" role="status">{files.length ? `${files.length.toLocaleString()} accessible files selected.` : 'No files selected.'} Selecting a new set replaces the previous selection.</p>
    {files.length > 0 && <details className="rounded-lg border border-[var(--border)] p-3"><summary className="cursor-pointer font-semibold">Selected files (first 20)</summary><ul className="mt-3 space-y-1 text-sm">{files.slice(0,20).map(item => <li key={item.label} className="break-all">{item.label} — {formatBytes(item.file.size)}</li>)}</ul></details>}
    <div className="flex flex-wrap gap-3"><button type="button" className={primary} disabled={scan.busy || files.length < 2} onClick={() => { setPage(0); scan.start({ mode: 'duplicates', files }); }}>Find duplicates</button>{scan.busy && <button type="button" className={secondary} data-nm-action="cancel" onClick={scan.cancel}>Cancel scan</button>}</div>
    {scan.busy && <div role="status" className="rounded-lg border border-[var(--border)] p-4"><p>Scanning equal-size candidates...</p>{scan.progress && <><p className="mt-2 text-sm">{scan.progress.done} of {scan.progress.totalFiles} candidates attempted · {formatBytes(scan.progress.bytes)} read</p><progress aria-label="Candidate files attempted" className="mt-2 w-full" max={Math.max(1,scan.progress.totalFiles)} value={scan.progress.done} /></>}</div>}
    {(error || scan.notice) && <p role="status" className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm">{error || scan.notice}</p>}
    {result && <div data-nm-result={!scan.busy&&result.errors.length===0?"ready":undefined} className="space-y-4">
      <div role="status" className="rounded-lg border border-[var(--border)] p-4"><h3 className="font-semibold">{result.errors.length ? 'Incomplete scan — some files could not be read' : 'Selected-file scan finished'}</h3><p className="mt-2">{result.groups.length} matching groups found. {result.hashed} of {result.candidates} equal-size candidates hashed; {result.uniqueSize} files had no same-size candidate.</p></div>
      <div className="grid gap-3 sm:grid-cols-3">{[['Matching groups',String(result.groups.length)],['Additional copies',String(result.groups.reduce((n,g)=>n+g.paths.length-1,0))],['Logical extra size',formatBytes(result.extraBytes)]].map(([label,value]) => <div key={label} className="rounded-lg border border-[var(--border)] p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>)}</div>
      {result.errors.length > 0 && <details className="rounded-lg border border-amber-400 bg-amber-50 p-3"><summary className="cursor-pointer font-semibold">{result.errors.length} unreadable candidate files (first 50)</summary><ul className="mt-3 space-y-1 text-sm">{result.errors.slice(0,50).map(path=><li key={path} className="break-all">{path}</li>)}</ul></details>}
      {!result.groups.length && <p>No matching groups found among the files successfully compared. This is not a scan of your entire device.</p>}
      {result.groups.slice(page*20,page*20+20).map((group,index)=><div key={page*20+index} className="rounded-lg border border-[var(--border)] p-4"><h3 className="font-semibold">Group {page*20+index+1} — {group.paths.length} files, {formatBytes(group.size)} each</h3><ul className="mt-2 space-y-1 text-sm">{group.paths.slice(0,100).map(path=><li key={path} className="break-all">{path}</li>)}</ul>{group.paths.length>100 && <p className="mt-2 text-sm">First 100 paths shown; download the report for all paths.</p>}</div>)}
      {result.groups.length>20 && <div className="flex flex-wrap items-center gap-3"><button type="button" className={secondary} disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><span className="text-sm">Page {page+1} of {Math.ceil(result.groups.length/20)}</span><button type="button" className={secondary} disabled={(page+1)*20>=result.groups.length} onClick={()=>setPage(p=>p+1)}>Next</button></div>}
      <button type="button" className={secondary} onClick={()=>{if(downloadText(duplicateCounts(result),"duplicate-summary.txt","text/plain"))trackToolAction("tool_export","duplicate-finder");else setError("Could not start the local download. Try again.");}}>Download counts-only summary</button><button type="button" className={secondary} onClick={report}>Download detailed report (includes private paths)</button>
      <p className="text-sm text-[var(--muted)]">The extra size is a logical estimate, not guaranteed disk savings. Different names can identify different album or backup contexts. Nothing is selected for deletion; inspect copies and their metadata before any cleanup.</p>
    </div>}
    <details className="border-t border-[var(--border)] pt-4 text-sm"><summary className="cursor-pointer font-semibold">Technical limits and privacy</summary><p className="mt-3">Maximum 20,000 accessible files. Uses same-size grouping and incremental SHA-256; no similarity detection, filesystem identity check or byte-by-byte final comparison. Make cloud-only files available offline and avoid changes during the scan. Browser access and device performance vary. The tool does not transmit paths, hashes or contents, but the website uses ordinary site analytics.</p></details>
  </section>;
}
