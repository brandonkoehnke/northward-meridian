export type Entry = { path: string; size: number; crc: number };
export type Inventory = { name: string; entries: Entry[] };
// Read only the ZIP central directory, including single-volume ZIP64.
function safe64(view: DataView, offset: number): number {
  const value = view.getBigUint64(offset, true);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("ZIP value exceeds safe integer range.");
  return Number(value);
}
export async function inspectZip(file: Blob): Promise<Entry[]> {
  const tailStart = Math.max(0, file.size - 65557);
  const tail = new DataView(await file.slice(tailStart).arrayBuffer());
  let end = -1;
  for (let i = tail.byteLength - 22; i >= 0; i--) {
    if (tail.getUint32(i, true) === 0x06054b50 && i + 22 + tail.getUint16(i + 20, true) === tail.byteLength) { end = i; break; }
  }
  if (end < 0) throw new Error("ZIP end record not found.");
  let count = tail.getUint16(end + 10, true), length = tail.getUint32(end + 12, true), offset = tail.getUint32(end + 16, true);
  if (tail.getUint16(end + 4, true) || tail.getUint16(end + 6, true)) throw new Error("Split-volume ZIP is not supported.");
  let boundary = tailStart + end;
  if (count === 65535 || length === 0xffffffff || offset === 0xffffffff || tail.getUint16(end + 8, true) === 65535) {
    if (boundary < 20) throw new Error("Missing ZIP64 locator.");
    const locator = new DataView(await file.slice(boundary - 20, boundary).arrayBuffer());
    if (locator.getUint32(0, true) !== 0x07064b50 || locator.getUint32(4, true) !== 0 || locator.getUint32(16, true) !== 1) throw new Error("Invalid or split-volume ZIP64 locator.");
    const pos = safe64(locator, 8);
    if (pos > boundary - 76) throw new Error("Invalid ZIP64 record offset.");
    const record = new DataView(await file.slice(pos, pos + 56).arrayBuffer());
    if (record.getUint32(0, true) !== 0x06064b50 || record.getUint32(16, true) || record.getUint32(20, true)) throw new Error("Invalid or split-volume ZIP64 record.");
    const recordSize = safe64(record, 4);
    if (recordSize < 44 || recordSize !== boundary - 20 - pos - 12) throw new Error("Invalid ZIP64 record size.");
    count = safe64(record, 32); length = safe64(record, 40); offset = safe64(record, 48);
    if (safe64(record, 24) !== count) throw new Error("Split-volume ZIP64 is not supported.");
    boundary = pos;
  } else if (tail.getUint16(end + 8, true) !== count) throw new Error("Split-volume ZIP is not supported.");
  if (count > 200000 || length > 32 * 1024 * 1024 || offset > boundary || length > boundary - offset) throw new Error("Directory exceeds the supported limit or is invalid.");
  const data = new DataView(await file.slice(offset, offset + length).arrayBuffer());
  const entries: Entry[] = [];
  let p = 0;
  for (let i = 0; i < count; i++) {
    if (p + 46 > length || data.getUint32(p, true) !== 0x02014b50) throw new Error("Invalid central directory.");
    const n = data.getUint16(p + 28, true), extra = data.getUint16(p + 30, true), comment = data.getUint16(p + 32, true);
    const next = p + 46 + n + extra + comment;
    if (next > length || data.getUint16(p + 34, true)) throw new Error("Unsupported directory entry.");
    let size = data.getUint32(p + 24, true);
    const crc = data.getUint32(p + 16, true);
    const compressed = data.getUint32(p + 20, true), localOffset = data.getUint32(p + 42, true);
    if (size === 0xffffffff || compressed === 0xffffffff || localOffset === 0xffffffff) {
      let q = p + 46 + n, found = false;
      const extraEnd = q + extra;
      while (q + 4 <= extraEnd) {
        const tag = data.getUint16(q, true), len = data.getUint16(q + 2, true);
        q += 4;
        if (q + len > extraEnd) throw new Error("Invalid ZIP extra field.");
        if (tag === 1) {
          let cursor = q;
          const read = () => { if (cursor + 8 > q + len) throw new Error("Incomplete ZIP64 entry."); const v = safe64(data, cursor); cursor += 8; return v; };
          if (size === 0xffffffff) size = read();
          if (compressed === 0xffffffff) read();
          if (localOffset === 0xffffffff) read();
          found = true; break;
        }
        q += len;
      }
      if (!found) throw new Error("Missing ZIP64 entry metadata.");
    }
    const bytes = new Uint8Array(data.buffer, p + 46, n);
    const path = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    if (!path.endsWith("/")) entries.push({ path, size, crc });
    p = next;
  }
  if (p !== length) throw new Error("Unexpected directory data.");
  return entries;
}
export function summarize(inventories: Inventory[]) {
  const paths = new Map<string, Entry[]>();
  const groups = new Map<string, Set<number>>();
  let media = 0, json = 0, total = 0;
  for (const inv of inventories) {
    const match = /^(takeout-.+)-(\d+)\.zip$/i.exec(inv.name);
    if (match) { const parts = groups.get(match[1]) ?? new Set<number>(); parts.add(Number(match[2])); groups.set(match[1], parts); }
    for (const entry of inv.entries) {
      total++;
      if (/\.json$/i.test(entry.path)) json++;
      if (/\.(jpg|jpeg|png|gif|webp|heic|heif|avif|tiff?|dng|raw|mp4|mov|avi|mkv|webm|m4v)$/i.test(entry.path)) media++;
      const key = entry.path.replace(/\\/g, "/").normalize("NFC").toLowerCase();
      const list = paths.get(key) ?? []; list.push(entry); paths.set(key, list);
    }
  }
  const overlaps = [...paths.values()].filter(list => list.length > 1);
  const conflicts = overlaps.filter(list => list.some(e => e.size !== list[0].size || e.crc !== list[0].crc || e.path !== list[0].path));
  const gaps: string[] = [];
  for (const [name, parts] of groups) {
    const sorted = [...parts].sort((a,b) => a-b); let previous = 0;
    for (const part of sorted) { if (part > previous + 1) gaps.push(`${name}: ${previous + 1 === part - 1 ? String(part - 1).padStart(3, "0") : `${String(previous + 1).padStart(3, "0")}–${String(part - 1).padStart(3, "0")}`}`); previous = part; }
  }
  return { total, media, json, overlaps: overlaps.length, conflicts: conflicts.length, examples: conflicts.slice(0, 20).map(list => list[0].path), gaps };
}
