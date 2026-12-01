export const primary = 'rounded-lg bg-[var(--accent)] px-4 py-3 font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50';
export const secondary = 'rounded-lg border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold hover:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50';
export const field = 'mt-2 w-full min-w-0 rounded-lg border border-[var(--border)] bg-white px-3 py-3 font-normal focus-visible:outline-2 focus-visible:outline-[var(--accent)]';
export const panel = 'mx-auto max-w-4xl scroll-mt-24 space-y-5 rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-8';
export const eyebrow = 'text-xs font-semibold uppercase tracking-widest text-[var(--accent)]';
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes.toLocaleString()} B`;
  const units = ['KiB', 'MiB', 'GiB', 'TiB'];
  let value = bytes / 1024, unit = 0;
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
  return `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${units[unit]}`;
}
export function saveText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
