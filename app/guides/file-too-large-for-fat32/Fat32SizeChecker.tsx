"use client";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { FAT32_MAX_BYTES, checkSize, sizeDefaults, summarizeSizes, type SizeInputs } from "./sizeModel";
const fmt = (n: number) => new Intl.NumberFormat("en-US").format(n);
const bytes = (n: number) => `${fmt(n)} ${n === 1 ? "byte" : "bytes"}`;
const fields: { key: keyof SizeInputs; label: string; hint: string }[] = [
  { key: "largest", label: "Largest individual file (bytes)", hint: "Use the exact Size value, not rounded GB or Size on disk." },
  { key: "total", label: "Total selected file bytes", hint: "Sum of file sizes, including the largest file. For one file, enter the same number." },
  { key: "free", label: "Destination free space (bytes, optional)", hint: "Actual available bytes on the destination volume, not its advertised capacity." },
];
export default function Fat32SizeChecker() {
  const [input, setInput] = useState<SizeInputs>(sizeDefaults);
  const [selection, setSelection] = useState("");
  const [active, setActive] = useState(false);
  const output = checkSize(input);
  const r = active ? output.result : undefined;
  function activate() { if (!active) trackEvent("guide_tool_started", { tool: "fat32-size-checker" }); setActive(true); }
  return <section id="fat32-size-checker" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-10">
    <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-sm sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">FAT32 file size checker</p>
      <h2 className="mt-3 text-2xl font-semibold">Check file size and free space separately.</h2>
      <p className="mt-3 leading-7 text-[var(--muted)]">Use exact byte counts or select up to 5,000 files to obtain the largest and total file sizes. Confirm the destination really uses FAT32. The browser cannot detect the destination file system or available space.</p>
      <label className="mt-6 block min-w-0 text-sm font-semibold">Select files for size screening
        <input type="file" multiple aria-label="Select files for size screening" onChange={e => { const files = Array.from(e.currentTarget.files ?? []); e.currentTarget.value = ""; if (!files.length) return; const summary = summarizeSizes(files.map(f => f.size)); if (!summary) { setSelection("Selection cannot be summarized. Use 1–5,000 files with representable sizes; previous inputs unchanged."); return; } setInput(old => ({ ...old, largest: String(summary.largest), total: String(summary.total) })); setSelection(`${summary.count} selected files; ${summary.oversized} exceed the FAT32 per-file limit.`); activate(); }} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-sm font-normal" />
      </label>
      <p role="status" className="mt-2 break-words text-sm text-[var(--muted)]">{selection || "Only file size metadata is used; no file content is read or uploaded by this checker."}</p>
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">{fields.map(f => <label key={f.key} className="block min-w-0 text-sm font-semibold">{f.label}<input type="text" inputMode="numeric" aria-label={f.label} aria-describedby={`fat32-hint-${f.key}`} value={input[f.key]} onChange={e => { const value = e.currentTarget.value; setSelection(""); activate(); setInput(old => ({ ...old, [f.key]: value })); }} className="mt-2 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-white p-3 text-base font-normal" /><span id={`fat32-hint-${f.key}`} className="mt-1 block text-xs font-normal leading-5 text-[var(--muted)]">{f.hint}</span></label>)}</div>
      <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={activate} className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-white">Check sizes</button><button type="button" onClick={() => { setInput(sizeDefaults); setSelection(""); setActive(false); }} className="rounded-xl border border-[var(--border)] px-5 py-3 font-semibold">Reset</button></div>
      <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5" aria-live="polite">
        {!active ? <p>Enter the sizes or run the example.</p> : !r ? <p role="alert" className="font-semibold">{output.error}</p> : <><h3 className="text-xl font-semibold">{r.overLimit ? "At least one file exceeds the FAT32 limit" : "Largest file fits the FAT32 per-file limit"}</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">{[["FAT32 per-file maximum", bytes(FAT32_MAX_BYTES)], ["Largest individual file", bytes(r.largest)], ["Bytes above per-file limit", bytes(r.overBy)], ["Total file bytes", bytes(r.total)], ["Raw space shortfall", r.spaceShort === null ? "Unknown" : bytes(r.spaceShort)]].map(([label,value]) => <div key={label} data-metric={label} className="min-w-0 rounded-xl border border-[var(--border)] bg-white p-4"><p className="text-sm text-[var(--muted)]">{label}</p><p className="mt-1 text-lg font-semibold [overflow-wrap:anywhere]">{value}</p></div>)}</div>
          <p className="mt-4 leading-7" data-space-result>{r.spaceShort === null ? "Free space was not entered." : r.spaceShort > 0 ? "The destination also lacks enough raw free bytes." : "Raw file bytes fit within the entered free space, but allocation and file-system overhead may still prevent copying."}</p>
          <p className="mt-3 leading-7">{r.overLimit ? "Consider a different compatible destination or a supported split-file workflow. Do not reformat your only copy of the data." : "A size check cannot rule out permissions, media errors, name/path limits or device restrictions."}</p></>}
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">No files are modified, split or formatted. Verify device compatibility and make a verified backup before changing any file system.</p>
    </div>
  </section>;
}
