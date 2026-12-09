/** Local downloads only. Object URLs are not telemetry and are revoked after the click. */
export function downloadText(text: string, filename: string, mime: string): boolean {
  let url: string | undefined;
  try {
    url = URL.createObjectURL(new Blob([text], { type: mime }));
    const a = document.createElement("a"); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    const captured = url; window.setTimeout(() => URL.revokeObjectURL(captured), 30_000);
    return true;
  } catch { if (url) URL.revokeObjectURL(url); return false; }
}
