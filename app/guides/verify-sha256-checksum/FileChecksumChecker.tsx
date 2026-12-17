"use client";
import { useState } from 'react';
import { trackToolAction } from "@/lib/analytics";

import { checksumExample, SAMPLE_SHA256 } from "@/lib/tool-ux-utilities";
import { checksumStatus } from '@/lib/fileTools/scan';
import { useFileScan } from '@/lib/fileTools/useFileScan';
import { primary, secondary, panel, eyebrow, field, formatBytes } from '@/lib/fileTools/ui';

export default function FileChecksumChecker() {
  const [file,setFile] = useState<File|null>(null);
  const [expected,setExpected] = useState('');
  const [copy,setCopy] = useState('');
  const scan=useFileScan();
  const hash=scan.result?.type==='checksum'?scan.result.hash:'';
  const status=hash?checksumStatus(hash,expected):null;
  function reset() { if(file||expected||hash||scan.busy||scan.notice){scan.reset(); setFile(null); setExpected(''); setCopy(''); trackToolAction("tool_reset","checksum-checker");} }
  async function copyHash() { try { await navigator.clipboard.writeText(hash); setCopy('Checksum copied.'); trackToolAction('tool_export','checksum-checker'); } catch { setCopy('Could not copy automatically. Select the checksum and copy it manually.'); } }
  return <section id="checksum-checker" data-nm-result-scope className={panel}>
    <p className={eyebrow}>File Checksum Checker</p><h2 className="text-2xl font-semibold">Calculate and compare a SHA-256 checksum.</h2>
    <p className="leading-7 text-[var(--muted)]">Choose the downloaded file. Optionally paste the trusted publisher&apos;s SHA-256 value for the exact release. Files are read locally in chunks, not uploaded or changed by this tool.</p>
    <div className="flex flex-wrap gap-3"><label className={`${secondary} cursor-pointer focus-within:ring-2`}>Choose file<input type="file" aria-label="Choose file to hash" className="sr-only" onChange={e=>{const selected=e.currentTarget.files?.[0];e.currentTarget.value='';if(selected){scan.reset();if(file)setExpected('');setFile(selected);setCopy('');}}}/></label><button type="button" className={secondary} data-nm-action="reset" onClick={reset}>Reset</button></div>
    <div className="rounded-lg border border-[var(--border)] p-3 text-sm space-y-2"><button type="button" className={secondary} onClick={()=>{scan.reset();setFile(checksumExample());setExpected(SAMPLE_SHA256);setCopy('');}}>Load synthetic example</button><p>Known-answer example: three ASCII bytes, abc, with no newline. Calculate SHA-256 to verify the reference; change one reference character to see a mismatch.</p></div><p className="break-all text-sm" role="status">{file?`${file.name} — ${formatBytes(file.size)}`:'No file selected.'}</p>
    <label className="block text-sm font-semibold">Expected SHA-256 (optional)<textarea className={`${field} font-mono`} rows={3} value={expected} onChange={e=>{setExpected(e.target.value);setCopy('');}} spellCheck={false} autoComplete="off" placeholder="Paste exactly 64 hexadecimal characters" /></label>
    <p className="text-sm text-[var(--muted)]">Use the 64-character digest only, not the filename, a whole checksum manifest, MD5 or SHA-1. Uppercase and lowercase are equivalent.</p>
    <div className="flex flex-wrap gap-3"><button type="button" className={primary} disabled={!file||scan.busy} onClick={()=>{if(file){setCopy('');scan.start({mode:'checksum',file});}}}>Calculate SHA-256</button>{scan.busy&&<button type="button" className={secondary} data-nm-action="cancel" onClick={scan.cancel}>Cancel scan</button>}</div>
    {scan.busy&&<div role="status" className="rounded-lg border border-[var(--border)] p-4"><p>Reading file...</p>{scan.progress&&<><p className="mt-2 text-sm">{formatBytes(scan.progress.bytes)} of {formatBytes(scan.progress.totalBytes)} read</p><progress aria-label="File bytes read" className="mt-2 w-full" max={Math.max(1,scan.progress.totalBytes)} value={scan.progress.bytes}/></>}</div>}
    {scan.notice&&<p role="status" className="rounded-lg border border-amber-400 bg-amber-50 p-3 text-sm">{scan.notice}</p>}
    {hash&&<div data-nm-result={!scan.busy&&/^[0-9a-f]{64}$/i.test(hash)?"ready":undefined} className="space-y-4"><div className="rounded-lg border border-[var(--border)] p-4"><h3 className="font-semibold">Calculated SHA-256</h3><p className="mt-3 break-all font-mono text-sm">{hash}</p><button type="button" className={`${secondary} mt-3`} onClick={()=>void copyHash()}>Copy checksum</button>{copy&&<p role="status" className="mt-2 text-sm">{copy}</p>}</div><div role="status" className={`rounded-lg border p-4 ${status==='mismatch'||status==='invalid'?'border-amber-400 bg-amber-50':'border-[var(--border)]'}`}><h3 className="font-semibold">{status==='match'?'Matches the supplied SHA-256':status==='mismatch'?'Checksum does not match':status==='invalid'?'Expected checksum is not valid SHA-256':'Checksum calculated — not yet compared'}</h3><p className="mt-2">{status==='match'?'The selected file matches the supplied digest. This does not establish publisher identity or that the file is safe to run.':status==='mismatch'?'Do not install or open the download based on this result. Confirm the exact version and architecture, then obtain a fresh copy from a trusted publisher.':status==='invalid'?'Paste just the 64 hexadecimal characters for this exact file.': 'Paste a trusted SHA-256 to compare it automatically without reading the file again.'}</p></div></div>}
    <details className="border-t border-[var(--border)] pt-4 text-sm"><summary className="cursor-pointer font-semibold">Technical limits and privacy</summary><p className="mt-3">SHA-256 only, incremental 4 MiB reads. Large-file performance depends on the browser and device. Make cloud-only files available offline and do not change the file while reading. The tool does not transmit paths, hashes, pasted checksums or contents; the website uses ordinary site analytics. Digital signatures and malware scanning are not performed.</p></details>
  </section>;
}
