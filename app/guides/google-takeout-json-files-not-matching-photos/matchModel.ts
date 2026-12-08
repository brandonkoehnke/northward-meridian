export const MAX_FILES = 5000;
export const MAX_JSON_BYTES = 256 * 1024;
export const MAX_TOTAL_JSON_BYTES = 32 * 1024 * 1024;

export type AuditEntry = { id: string; batch: number; path: string; kind: "media" | "json" | "other"; title?: string; problem?: string };
export type MatchStatus = "filename" | "title" | "cross" | "ambiguous" | "conflict" | "unmatched" | "skipped";
export type MatchRow = { sidecar: AuditEntry; status: MatchStatus; candidateCount: number; candidates: AuditEntry[]; detail: string };

const mediaExt = /\.(?:jpe?g|png|heic|heif|gif|webp|avif|bmp|tiff?|dng|raw|arw|cr2|cr3|nef|raf|rw2|orf|mp4|mov|m4v|avi|mkv|webm|3gp|mts|mpg|mpeg|wmv|mp)$/i;
export const basename = (path: string) => path.split('/').at(-1) ?? path;
const unindexedName = (name: string) => name.replace(/\(\d+\)(?=\.[^.]+$)/, '');
const directory = (path: string) => path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
export function fileKind(path: string): AuditEntry['kind'] {
  return /\.json$/i.test(path) ? "json" : mediaExt.test(path) ? "media" : "other";
}

// A photo/video metadata record must include a filename-like title and a time field.
// This excludes album-level JSON and does not treat a timestamp as verified truth.
export function parseSidecar(text: string): { title?: string; problem?: string } {
  try {
    const data: unknown = JSON.parse(text.replace(/^\uFEFF/, ''));
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return { problem: "Not a recognized photo/video metadata object" };
    const obj = data as Record<string, unknown>;
    const title = obj.title;
    const hasTimestamp = (value: unknown) => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
      const t = (value as Record<string, unknown>).timestamp;
      return (typeof t === 'string' && /^-?\d+$/.test(t) && Number.isFinite(Number(t))) || (typeof t === 'number' && Number.isFinite(t));
    };
    if (typeof title !== 'string' || !title || title.includes('/') || !mediaExt.test(title) || (!hasTimestamp(obj.photoTakenTime) && !hasTimestamp(obj.creationTime))) return { problem: "No recognized media title and timestamp; may be album or other JSON" };
    return { title };
  } catch { return { problem: "Invalid or unreadable JSON" }; }
}

// Observed Takeout names, not a documented contract. Keep exact case and suffixes.
export function mediaNameFromSidecar(name: string): { name: string; indexedBase?: string } | null {
  const newer = name.match(/^(.*)\.supplemental-metadata(?:\((\d+)\))?\.json$/i);
  if (newer && mediaExt.test(newer[1])) {
    const base = newer[1];
    if (!newer[2]) {
      const unindexed = unindexedName(base);
      return unindexed === base ? { name: base } : { name: base, indexedBase: unindexed };
    }
    const dot = base.lastIndexOf('.');
    return { name: `${base.slice(0, dot)}(${newer[2]})${base.slice(dot)}`, indexedBase: base };
  }
  const legacy = name.replace(/\.json$/i, '');
  const indexed = legacy.match(/^(.*)\((\d+)\)$/);
  if (indexed && mediaExt.test(indexed[1])) {
    const dot = indexed[1].lastIndexOf('.');
    return { name: `${indexed[1].slice(0, dot)}(${indexed[2]})${indexed[1].slice(dot)}`, indexedBase: indexed[1] };
  }
  if (!mediaExt.test(legacy)) return null;
  const base = unindexedName(legacy);
  return base === legacy ? { name: legacy } : { name: legacy, indexedBase: base };
}

export function auditMatches(entries: AuditEntry[]) {
  const media = entries.filter(e => e.kind === "media");
  const byName = new Map<string, AuditEntry[]>();
  const byFolder = new Map<string, AuditEntry[]>();
  const byFamily = new Map<string, AuditEntry[]>();
  const byFolderFamily = new Map<string, AuditEntry[]>();
  const folderKey = (e: AuditEntry, name: string) => JSON.stringify([e.batch, directory(e.path), name]);
  for (const m of media) {
    const name = basename(m.path);
    const folder = folderKey(m, name);
    if (!byName.has(name)) byName.set(name, []);
    if (!byFolder.has(folder)) byFolder.set(folder, []);
    byName.get(name)!.push(m);
    byFolder.get(folder)!.push(m);
    const family = unindexedName(name), familyFolder = folderKey(m, family);
    if (!byFamily.has(family)) byFamily.set(family, []);
    if (!byFolderFamily.has(familyFolder)) byFolderFamily.set(familyFolder, []);
    byFamily.get(family)!.push(m);
    byFolderFamily.get(familyFolder)!.push(m);
  }
  const locate = (s: AuditEntry, name: string) => {
    const same = byFolder.get(folderKey(s, name)) ?? [];
    return { list: same.length ? same : (byName.get(name) ?? []), same: same.length > 0 };
  };
  const allCandidates = new Map<string, AuditEntry[]>();
  function row(sidecar: AuditEntry, status: MatchStatus, detail: string, list: AuditEntry[] = []): MatchRow {
    allCandidates.set(sidecar.id, list);
    return { sidecar, status, candidateCount: list.length, candidates: list.slice(0, 10), detail };
  }
  const rows = entries.filter(e => e.kind === "json").map(s => {
    if (s.problem || !s.title) return row(s, "skipped", s.problem ?? "No recognized media title");
    const mapped = mediaNameFromSidecar(basename(s.path));
    if (mapped && s.title !== mapped.name && s.title !== mapped.indexedBase) {
      const choices = new Map([...locate(s, mapped.name).list, ...locate(s, s.title).list].map(m => [m.id, m]));
      return row(s, "conflict", "Filename pattern and JSON title disagree; review manually.", [...choices.values()]);
    }
    // An unindexed title alone does not distinguish numbered duplicate variants.
    if (!mapped && unindexedName(s.title) === s.title) {
      const local = byFolderFamily.get(folderKey(s, s.title)) ?? [];
      const family = local.length ? local : (byFamily.get(s.title) ?? []);
      if (family.length > 1 || (family.length === 1 && basename(family[0].path) !== s.title)) {
        return row(s, "ambiguous", "An unindexed JSON title does not identify a unique numbered media variant.", family);
      }
    }
    const found = locate(s, mapped?.name ?? s.title);
    if (found.list.length > 1) return row(s, "ambiguous", "Multiple possible media files; no unique pairing.", found.list);
    if (!found.list.length) return row(s, "unmatched", "No matching media name in the selected files. Check other parts or renamed media.");
    if (!found.same) return row(s, "cross", "Unique name in a different selected folder or batch; verify export provenance before using it.", found.list);
    return row(s, mapped ? "filename" : "title", mapped ? "Same-folder or loose-selection filename pattern and JSON title agree; candidate only." : "Same-folder or loose-selection title candidate; sidecar naming is not recognized. Review manually.", found.list);
  });
  // A candidate shared with ANY other sidecar (including ambiguous or conflicting
  // rows) is not a unique pairing. Never pick a winner. Count the complete lists,
  // not the ten candidates shown in the report.
  const claims = new Map<string, number>();
  for (const candidates of allCandidates.values()) for (const m of candidates) claims.set(m.id, (claims.get(m.id) ?? 0) + 1);
  for (const r of rows) if (["filename", "title", "cross"].includes(r.status) && (claims.get(r.candidates[0].id) ?? 0) > 1) {
    r.status = "ambiguous"; r.detail = "More than one sidecar points to this media file; no unique pairing.";
  }
  const counts: Record<MatchStatus, number> = { filename: 0, title: 0, cross: 0, ambiguous: 0, conflict: 0, unmatched: 0, skipped: 0 };
  const paired = new Set<string>();
  for (const r of rows) {
    counts[r.status]++;
    if (["filename", "title", "cross"].includes(r.status)) paired.add(r.candidates[0].id);
  }
  const withoutCandidate = media.filter(m => !paired.has(m.id));
  return { rows, counts, mediaCount: media.length, withoutCandidate, ignoredCount: entries.filter(e => e.kind === "other").length };
}
