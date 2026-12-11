"use client";
import { useState } from "react";
import { inspectZip, summarize, type Inventory } from "./archiveInventory";

export default function TakeoutArchiveChecker() {
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof summarize> | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [duplicates, setDuplicates] = useState<string[]>([]);
  const [scanned, setScanned] = useState(0);
  async function scan(files: File[]) {
    setSelected(files.map(file => file.name));
    setBusy(true); setResult(null); setErrors([]); setDuplicates([]); setScanned(0);
    const inventories: Inventory[] = [], failures: string[] = [], repeated: string[] = [];
    const names = new Set<string>();
    try {
      if (files.length > 100) { setErrors(["Select at most 100 archives per scan."]); return; }
      let total = 0;
      for (const file of files) {
        if (names.has(file.name)) repeated.push(file.name);
        names.add(file.name);
        try {
          const entries = await inspectZip(file);
          if (total + entries.length > 200000) { failures.push(`${file.name}: combined entry limit exceeded.`); break; }
          total += entries.length; inventories.push({ name: file.name, entries });
        } catch (error) { failures.push(`${file.name}: ${error instanceof Error ? error.message : "Unable to read ZIP."}`); }
      }
      setScanned(inventories.length); setErrors(failures); setDuplicates(repeated);
      if (inventories.length) setResult(summarize(inventories));
    } finally { setBusy(false); }
  }
  return <section id="archive-checker" data-nm-result-scope className="rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-8 space-y-5">
    <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Takeout Archive Checker</p>
    <h2 className="text-2xl font-semibold">Check your ZIP inventories before combining them.</h2>
    <p>Select all ZIP files from the same Google Takeout export. Check for potentially missing archive parts and files that could overwrite one another. Your files stay on your device.</p>
    <label className="inline-flex cursor-pointer rounded-lg bg-[var(--accent)] px-5 py-3 font-semibold text-white focus-within:ring-2 focus-within:ring-[var(--accent)]" htmlFor="takeout-files">
      {busy ? "Scanning…" : "Select ZIP files"}
      <input id="takeout-files" type="file" accept=".zip" multiple disabled={busy} className="sr-only" onChange={e => { const files = Array.from(e.currentTarget.files ?? []); e.currentTarget.value = ""; if (files.length) void scan(files); }} />
    </label>
    {selected.length > 0 && <details className="text-sm"><summary className="cursor-pointer font-semibold">{selected.length} selected {selected.length === 1 ? "archive" : "archives"}</summary><ul className="mt-2 list-disc pl-5 break-all">{selected.map((name, i) => <li key={i}>{name}</li>)}</ul></details>}
    <div aria-live="polite" className="space-y-3">
      {busy && <p>Reading archive directories…</p>}
      {errors.length > 0 && <div><strong>Incomplete scan — do not treat results as clearance to merge.</strong><ul className="list-disc pl-5 break-all">{errors.map((error,i) => <li key={i}>{error}</li>)}</ul></div>}
      {duplicates.length > 0 && <p className="break-all">Repeated archive names (not proof of identical files): {duplicates.join(", ")}</p>}
      {result && <div data-nm-result={!busy&&errors.length===0&&selected.length>0&&scanned===selected.length?"ready":undefined} className="rounded-xl border border-[var(--border)] p-4 space-y-3">
        <h3 className="font-semibold">Scan results</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[["Archives scanned", scanned], ["File entries", result.total], ["Recognized media", result.media], ["JSON entries", result.json], ["Shared paths", result.overlaps], ["Potential conflicts", result.conflicts]].map(([label, value]) => <div key={label} className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3"><p className="text-sm text-[var(--muted)]">{label}</p><p className="text-2xl font-semibold">{value.toLocaleString()}</p></div>)}
        </div>
        <p className="font-semibold">{result.conflicts ? "Potential overwrite conflicts found — keep the files separate." : "No potential conflicts detected by this scan."}</p>
        <p>{result.gaps.length ? `Possible missing numbered parts: ${result.gaps.join("; ")}` : "No numbering gaps detected in recognized archive names."} The final part count is unknown.</p>
        {result.examples.length > 0 && <p className="text-sm font-semibold">Example conflicting paths (up to 20)</p>}
        {result.examples.length > 0 && <ul className="list-disc pl-5 break-all">{result.examples.map(path => <li key={path}>{path}</li>)}</ul>}
        <p className="text-sm text-[var(--muted)]">Files sharing a destination path may conflict. Matching file sizes and stored checksums (CRC) do not prove identical content. This scan does not verify compressed data, detect every filesystem conflict, pair metadata, or establish export completeness. Keep archives and extract separately.</p>
      </div>}
    </div>
    <details className="text-sm text-[var(--muted)]"><summary className="cursor-pointer font-semibold">Technical limits and privacy</summary><p className="mt-2">Reads ZIP directory records only, including supported single-volume ZIP64 archives. No extraction, uploads or file changes. Split-volume ZIPs and unsupported filename encodings may fail. Limits: 100 archives, 32 MiB directory per archive, 200,000 file entries per scan. A scan cannot establish backup completeness.</p></details>
  </section>;
}
