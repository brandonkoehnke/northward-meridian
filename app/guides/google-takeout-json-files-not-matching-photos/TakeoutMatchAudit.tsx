"use client";

import { useState } from "react";
import { downloadText } from "@/lib/utilities/download";
import { trackEvent, trackToolAction } from "@/lib/analytics";
import { auditMatches, fileKind, MAX_FILES, MAX_JSON_BYTES, MAX_TOTAL_JSON_BYTES, parseSidecar, type AuditEntry, type MatchStatus } from "./matchModel";

type Batch = { id: number; files: File[]; folder: boolean };
const labels: Record<MatchStatus, string> = { filename: "Filename and title candidates", title: "Title-only candidates", cross: "Cross-folder or selection candidates", ambiguous: "Ambiguous sidecars", conflict: "Filename/title conflicts", unmatched: "Unmatched sidecars", skipped: "Skipped or unrecognized JSON" };
const statuses = Object.keys(labels) as MatchStatus[];
const secondary = "rounded-xl border border-[var(--border)] bg-white px-4 py-3 font-semibold disabled:opacity-50";

export default function TakeoutMatchAudit() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [result, setResult] = useState<ReturnType<typeof auditMatches> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloadStatus, setDownloadStatus] = useState("");
  const [filter, setFilter] = useState<"all" | "media" | MatchStatus>("all");
  const count = batches.reduce((n, b) => n + b.files.length, 0);
  function add(files: File[], folder: boolean) {
    if (!files.length) return;
    if (count + files.length > MAX_FILES) { setError(`Selection not added. Limit: ${MAX_FILES.toLocaleString()} files per audit.`); return; }
    setBatches(old => [...old, { id: (old.at(-1)?.id ?? 0) + 1, files, folder }]);
    setResult(null); setFilter("all"); setError(""); setDownloadStatus("");
  }
  async function run() {
    if (busy || !count) return;
    trackEvent("takeout_match_audit_started", { tool: "takeout-match-audit" });
    setBusy(true); setResult(null); setFilter("all"); setError(""); setDownloadStatus("");
    try {
      const entries: AuditEntry[] = [];
      let totalBytes = 0;
      for (const batch of batches) {
        for (const [index, file] of batch.files.entries()) {
          const path = file.webkitRelativePath || file.name;
          const kind = fileKind(path);
          const entry: AuditEntry = { id: `${batch.id}:${index}`, batch: batch.id, path, kind };
          if (kind === "json") {
            if (file.size > MAX_JSON_BYTES) entry.problem = "JSON exceeds the 256 KiB per-file limit";
            else if (totalBytes + file.size > MAX_TOTAL_JSON_BYTES) entry.problem = "32 MiB JSON reading budget reached; audit smaller groups";
            else {
              totalBytes += file.size;
              try { Object.assign(entry, parseSidecar(await file.text())); }
              catch { entry.problem = "Could not read this file"; }
            }
          }
          entries.push(entry);
        }
      }
      setResult(auditMatches(entries));
    } catch { setError("The audit could not finish. Try a smaller selection. No files were changed."); }
    finally { setBusy(false); }
  }
  function download() {
    if (!result) return;
    const text = JSON.stringify({ note: "Candidate audit only; not a content or identity verification. Paths and filenames are included. Candidate lists limited to ten per sidecar; candidateCount records the full count.", ...result }, null, 2);
    setDownloadStatus("");
    if (downloadText(text, "takeout-sidecar-audit.json", "application/json")) trackToolAction("tool_export", "takeout-match-audit");
    else setDownloadStatus("Could not start the local download. Try again.");
  }
  const rows = result?.rows.filter(r => filter === "all" || r.status === filter) ?? [];
  return <section id="takeout-match-audit" data-nm-result-scope className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Takeout metadata match audit</p>
      <h2 className="mt-3 text-2xl font-semibold">Check photo and JSON pairing before changing files.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Choose extracted files from the same export. Add another extracted folder or selection if its metadata is in a different archive part. The tool reads filenames, relative paths when available, and limited JSON fields. It does not read media contents, write metadata, upload selected files or delete anything. The usage event does not include filenames, paths or JSON fields.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <label className={`${secondary} cursor-pointer focus-within:ring-2 ${busy ? "opacity-50" : ""}`}>Add extracted folder<input type="file" multiple {...{ webkitdirectory: "" }} disabled={busy} className="sr-only" onChange={e => { add(Array.from(e.currentTarget.files ?? []), true); e.currentTarget.value = ""; }} /></label>
        <label className={`${secondary} cursor-pointer focus-within:ring-2 ${busy ? "opacity-50" : ""}`}>Add files<input type="file" multiple disabled={busy} className="sr-only" onChange={e => { add(Array.from(e.currentTarget.files ?? []), false); e.currentTarget.value = ""; }} /></label>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">{count.toLocaleString()} selected files across {batches.length} selection(s). Limit: 5,000 files; up to 256 KiB per JSON and 32 MiB total JSON reads. Files in a loose selection have no directory evidence.</p>
      {batches.length > 0 ? <ul className="mt-3 space-y-2">{batches.map(b => <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] p-3 text-sm"><span className="min-w-0 [overflow-wrap:anywhere]">Selection {b.id}: {b.folder ? b.files[0]?.webkitRelativePath.split("/")[0] || "Folder" : "Loose files"} ({b.files.length})</span><button type="button" disabled={busy} className="font-semibold text-[var(--accent)] underline disabled:opacity-50" onClick={() => { setBatches(old => old.filter(x => x.id !== b.id)); setResult(null); setError(""); }} aria-label={`Remove selection ${b.id}`}>Remove</button></li>)}</ul> : null}
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" disabled={busy || count === 0} onClick={run} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white disabled:opacity-50">Run match audit</button><button type="button" disabled={busy} data-nm-action="reset" onClick={() => { if (count || result || error) { setBatches([]); setResult(null); setError(""); setFilter("all"); setDownloadStatus(""); trackToolAction("tool_reset", "takeout-match-audit"); } }} className={secondary}>Reset</button></div>
      {error ? <p role="alert" className="mt-4 text-sm font-semibold">{error}</p> : null}
      <div aria-live="polite" className="mt-4 text-sm font-semibold">{busy ? "Reading selected metadata…" : result ? "Audit complete. Review candidates before using them." : "No audit results yet."}</div>
      {result ? <div data-nm-result={!busy&&!error&&result.counts.skipped===0?"ready":undefined} className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5">
        <h3 className="text-xl font-semibold">Audit results</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{([["Media files", result.mediaCount], ...statuses.map(s => [labels[s], result.counts[s]] as const), ["Media without a unique candidate", result.withoutCandidate.length], ["Other files ignored", result.ignoredCount]] as const).map(([label, value]) => <div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-3"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums">{value.toLocaleString()}</p></div>)}</div>
        <p className="mt-4 text-sm leading-6">Candidates are not verified matches. A missing candidate does not prove missing metadata: the media might have embedded dates, use an unsupported filename or be in another export part. Skipped JSON may include album records or unreadable files. Do not discard anything based on this report.</p>
        <label className="mt-5 block min-w-0 text-sm font-semibold">Show results<select className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 font-normal" value={filter} onChange={e => setFilter(e.target.value as typeof filter)}><option value="all">All sidecars</option>{statuses.map(s => <option key={s} value={s}>{labels[s]}</option>)}<option value="media">Media without a unique candidate</option></select></label>
        <p className="mt-2 text-xs text-[var(--muted)]">Showing up to 100 entries; the download includes all rows and up to ten candidate paths per sidecar.</p>
        <ul className="mt-3 space-y-3 text-sm">{filter === "media" ? result.withoutCandidate.slice(0, 100).map(m => <li key={m.id} className="rounded-xl border border-[var(--border)] bg-white p-3 [overflow-wrap:anywhere]">Selection {m.batch}: {m.path}</li>) : rows.slice(0, 100).map(r => <li key={r.sidecar.id} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 [overflow-wrap:anywhere]"><p className="font-semibold">{labels[r.status]}</p><p className="mt-1">Selection {r.sidecar.batch}: {r.sidecar.path}</p><p className="mt-1 text-[var(--muted)]">{r.detail}</p>{r.candidates.length ? <ul className="mt-2 list-disc pl-5">{r.candidates.map(m => <li key={m.id}>Selection {m.batch}: {m.path}</li>)}</ul> : null}{r.candidateCount > r.candidates.length ? <p>{r.candidateCount} candidates in total</p> : null}</li>)}</ul>
        {(filter === "media" ? result.withoutCandidate.length === 0 : rows.length === 0) ? <p className="mt-3 text-sm">No entries in this view.</p> : null}
        <button type="button" onClick={download} className={`mt-5 ${secondary}`}>Download JSON audit</button><p role="status" className="mt-2 text-sm">{downloadStatus}</p><p className="mt-2 text-xs text-[var(--muted)]">The locally generated report includes your paths and filenames. Review it before sharing.</p>
      </div> : null}
    </div>
  </section>;
}
