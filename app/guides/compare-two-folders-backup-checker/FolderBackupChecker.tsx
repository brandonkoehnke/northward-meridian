"use client";
import { useState, useRef, useEffect } from 'react';
import { downloadText } from "@/lib/utilities/download";
import { trackToolAction } from "@/lib/analytics";

import { compare, inventory, type Row, type Status } from './folderInventory';
const labels: Record<Status, string> = { missing: 'Missing at expected backup path', extra: 'Extra in backup', different: 'Different contents or size', pending: 'Same path and size — contents not verified', match: 'Content match — SHA-256', unreadable: 'Could not verify' };
const button = 'rounded-lg bg-[var(--accent)] px-4 py-3 font-semibold text-white disabled:opacity-50';
const secondary = "rounded-lg border border-[var(--border)] px-4 py-2 font-semibold hover:bg-gray-50 disabled:opacity-50";
const field = "w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2";
export default function FolderBackupChecker() {
  const [source, setSource] = useState<File[]>([]), [backup, setBackup] = useState<File[]>([]);
  const [rows, setRows] = useState<Row[] | null>(null), [busy, setBusy] = useState(false), [note, setNote] = useState(''), [bytes, setBytes] = useState(0), [filter, setFilter] = useState('attention'), [query, setQuery] = useState(''), [page, setPage] = useState(0);
  const [inventoryReady, setInventoryReady] = useState(false);
  const worker = useRef<Worker | null>(null), run = useRef(0);
  useEffect(() => () => { worker.current?.terminate(); run.current++; }, []);
  function stop() { run.current++; worker.current?.terminate(); worker.current = null; setBusy(false); }
  function invalidate() { stop(); setInventoryReady(false); setRows(null); setNote(''); setBytes(0); setPage(0); }
  function choose(files: File[], original: boolean) { invalidate(); if (original) setSource(files); else setBackup(files); }
  function quick() { invalidate(); try { if (!source.length || !backup.length) throw new Error('Select two nonempty folders. Empty or inaccessible folders cannot be verified.'); if (source.length + backup.length > 100000) throw new Error('Limit: 100,000 accessible files across both folders. Compare smaller subfolders.'); setRows(compare(inventory(source), inventory(backup))); setInventoryReady(true); } catch (e) { setNote(e instanceof Error ? e.message : 'Comparison failed.'); } }
  async function verify() {
    if (!rows) return;
    const id = ++run.current; setInventoryReady(false); setBusy(true); setBytes(0); setNote('');
    const next = rows.map(r => ({ ...r, status: r.source && r.backup && r.source.size === r.backup.size ? 'pending' as const : r.status })); setRows(next.slice());
    try {
      const w = new Worker(new URL('./hash.worker.ts', import.meta.url)); worker.current = w;
      for (const row of next) {
        if (id !== run.current) return;
        if (row.status !== 'pending') continue;
        const status = await new Promise<Status>(resolve => { w.onmessage = e => { if (id !== run.current) return; if (typeof e.data.bytes === 'number') setBytes(n => n + e.data.bytes); else resolve(e.data.status); }; w.onerror = () => resolve('unreadable'); w.postMessage({ a: row.source, b: row.backup }); });
        if (id !== run.current) return; row.status = status; setRows(next.map(r => ({ ...r }))); setPage(0);
      }
      setInventoryReady(next.every(r => r.status !== 'unreadable' && r.status !== 'pending')); setNote('Content pass finished. Review unreadable and differing files before relying on the copy.');
    } catch { if (id === run.current) setNote('Verification incomplete. Remaining pairs are not verified.'); }
    finally { if (id === run.current) stop(); }
  }
  const counts = Object.fromEntries(Object.keys(labels).map(k => [k, rows?.filter(r => r.status === k).length ?? 0]));
  const visible = (rows ?? []).filter(r => (filter === 'all' || (filter === 'attention' ? ['missing','different','unreadable'].includes(r.status) : r.status === filter)) && r.path.toLowerCase().includes(query.toLowerCase()));
  const interpretation = `${counts.missing} missing at expected backup paths; ${counts.different} different; ${counts.pending} awaiting content verification; ${counts.match} content matches; ${counts.unreadable} could not be verified. ${counts.extra} additional backup files.`;
  const summary = (note.startsWith("Cancelled") || note.startsWith("Verification incomplete") ? "Verification incomplete\n" : "") + Object.entries(labels).map(([k,v]) => `${v}: ${counts[k]}`).join('\n') + '\nSelected accessible files only; not proof of backup completeness.';
  return <section id="folder-checker" data-nm-result-scope className="space-y-5 rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-8">
    <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Folder Backup Checker</p><h2 className="text-2xl font-semibold">Compare your original folder and backup.</h2>
    <p>Choose two folders after copying finishes. This tool reads accessible files locally and does not change them. Make cloud-only files available offline first.</p>
    <div className="grid gap-4 sm:grid-cols-2">{[true,false].map(original => { const files = original ? source : backup; return <div key={String(original)} className="space-y-2 rounded-lg border border-[var(--border)] p-4"><h3 className="font-semibold">{original ? 'Original folder' : 'Backup folder'}</h3><label className="block cursor-pointer rounded-lg border border-[var(--border)] p-3 focus-within:ring-2">Choose {original ? 'original' : 'backup'} folder<input type="file" multiple {...{webkitdirectory: ''}} className="sr-only" onChange={e => { const f = Array.from(e.currentTarget.files ?? []); e.currentTarget.value = ''; choose(f, original); }}/></label><p className="break-all text-sm">{files.length ? `${files[0].webkitRelativePath.split('/')[0]} — ${files.length.toLocaleString()} accessible files` : 'No folder selected'}</p></div>; })}</div>
    <p className="text-sm">Choose distinct folders with equivalent contents. This browser selection cannot establish folder identity, independent storage, or detect empty directories.</p>
    <div className="flex flex-wrap gap-3"><button className={button} disabled={busy || !source.length || !backup.length} onClick={quick}>Compare folders</button><button className={secondary} onClick={() => { invalidate(); setSource(backup); setBackup(source); }}>Swap folders</button><button className={secondary} data-nm-action="reset" onClick={() => { if(source.length||backup.length||rows||busy||note){invalidate(); setSource([]); setBackup([]); trackToolAction("tool_reset","folder-checker");} }}>Reset</button></div>
    {rows && <><div data-nm-result={inventoryReady&&!busy?"ready":undefined} className="rounded-lg border border-[var(--border)] p-4" role="status"><h3 className="font-semibold">{busy ? "Verification in progress" : "Comparison summary"}</h3><p className="mt-2">{interpretation}</p></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{Object.entries(labels).map(([k,v]) => <div key={k} className={`rounded-lg border p-3 ${counts[k] > 0 && ["missing", "different", "unreadable"].includes(k) ? "border-amber-400 bg-amber-50" : "border-[var(--border)]"}`}><p className="text-sm">{v}</p><p className="text-2xl font-semibold">{counts[k].toLocaleString()}</p></div>)}</div><p>{counts.pending > 0 ? "Inventory matches do not prove matching bytes. Verify equal-size pairs using SHA-256 for stronger evidence." : "Review differences and any unreadable files. Matching selected files does not establish backup completeness."}</p><div className="flex flex-wrap gap-3"><button className={button} disabled={busy || !rows.some(r => r.status === "pending" || r.status === "unreadable")} onClick={() => void verify()}>Verify file contents</button>{busy && <button className={secondary} data-nm-action="cancel" onClick={() => { setInventoryReady(false); stop(); setNote('Cancelled — verification incomplete. Unfinished pairs remain unverified.'); }}>Cancel</button>}</div>{busy && <p role="status">Reading files: {(bytes / 1048576).toFixed(1)} MiB processed</p>}
    <div className="flex flex-wrap gap-3"><label className="min-w-0 flex-1 text-sm font-semibold">Filter<select className={field} value={filter} onChange={e => { setFilter(e.target.value); setPage(0); }}><option value="attention">Needs attention</option><option value="all">All files</option>{Object.entries(labels).map(([k,v]) => <option key={k} value={k}>{v}</option>)}</select></label><label className="min-w-0 flex-1 text-sm font-semibold">Search paths<input className={field} value={query} onChange={e => {setQuery(e.target.value);setPage(0);}} /></label></div><ul className="space-y-2">{visible.slice(page*50,page*50+50).map(r => <li key={r.path} className="break-all rounded border border-[var(--border)] p-2"><strong>{labels[r.status]}</strong><p>{r.path}</p></li>)}</ul><p>{visible.length} {visible.length === 1 ? "result" : "results"}</p>{visible.length > 50 && <div className="flex items-center gap-3"><button className={secondary} disabled={page===0} onClick={() => setPage(p=>p-1)}>Previous</button><span>Page {page+1} of {Math.ceil(visible.length/50)}</span><button className={secondary} disabled={(page+1)*50>=visible.length} onClick={() => setPage(p=>p+1)}>Next</button></div>}
    <div className="flex flex-wrap gap-4"><button className={secondary} disabled={busy} onClick={async () => { try { await navigator.clipboard.writeText(summary); setNote('Counts copied.'); trackToolAction('tool_export','folder-checker'); } catch { setNote('Clipboard unavailable.'); } }}>Copy summary</button><button className={secondary} disabled={busy} onClick={() => { const text = summary+'\n'+JSON.stringify(rows.map(r=>({path:r.path,status:labels[r.status],sourceBytes:r.source?.size,backupBytes:r.backup?.size})),null,2); if(downloadText(text,'folder-comparison.txt','text/plain')) trackToolAction('tool_export','folder-checker'); else setNote('Could not start the local download. Try again.'); }}>Download detailed report (includes private paths)</button></div></>}
    <p role="status">{note}</p><p className="text-sm text-[var(--muted)]">Exact relative paths only; renamed files, permissions, empty folders and historical completeness are not checked. Do not delete originals based on this report. Avoid editing files during comparison.</p>
  </section>;
}
