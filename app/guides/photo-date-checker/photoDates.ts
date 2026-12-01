export type DateField = { label: string; value: string };
export function readExif(buffer: ArrayBuffer): DateField[] {
  const v = new DataView(buffer);
  if (v.byteLength < 2 || v.getUint16(0) !== 0xffd8) throw new Error('Not a JPEG image.');
  const fields: DateField[] = [];
  let p = 2;
  while (p < v.byteLength) {
    if (v.getUint8(p++) !== 255) throw new Error('Invalid JPEG marker.');
    while (p < v.byteLength && v.getUint8(p) === 255) p++;
    const marker = v.getUint8(p++);
    if (marker === 0xda || marker === 0xd9) return fields;
    if (marker === 1 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const length = v.getUint16(p);
    if (length < 2 || p + length > v.byteLength) throw new Error('Truncated JPEG metadata.');
    if (marker === 0xe1 && length >= 8 && v.getUint32(p + 2) === 0x45786966 && v.getUint16(p + 6) === 0) {
      const t = new DataView(buffer, p + 8, length - 8);
      const order = t.getUint16(0);
      if (order !== 0x4949 && order !== 0x4d4d) throw new Error('Invalid EXIF byte order.');
      const le = order === 0x4949;
      if (t.getUint16(2, le) !== 42) throw new Error('Unsupported EXIF format.');
      const u16 = (o: number) => t.getUint16(o, le);
      const u32 = (o: number) => t.getUint32(o, le);
      let exif = 0;
      const visit = (offset: number, root: boolean) => {
        if (offset < 8) throw new Error('Invalid EXIF directory.');
        const n = u16(offset);
        if (offset + 2 + n * 12 + 4 > t.byteLength) throw new Error('Truncated EXIF directory.');
        for (let i = 0; i < n; i++) {
          const e = offset + 2 + i * 12, tag = u16(e), type = u16(e + 2), count = u32(e + 4);
          if (root && tag === 0x8769 && type === 4 && count === 1) exif = u32(e + 8);
          const label = root ? (tag === 0x132 ? 'EXIF modification date' : null) : ({ 36867: 'EXIF date taken', 36868: 'EXIF digitization date', 36880: 'EXIF modification offset', 36881: 'EXIF capture offset', 36882: 'EXIF digitization offset' } as Record<number, string>)[tag];
          if (!label || type !== 2 || count === 0 || count > 128) continue;
          const start = count <= 4 ? e + 8 : u32(e + 8);
          if (start + count > t.byteLength) throw new Error('Truncated EXIF value.');
          const value = new TextDecoder()
            .decode(new Uint8Array(t.buffer, t.byteOffset + start, count))
            .split("\0")[0]
            .trim(); if (value) fields.push({ label, value });
        }
      };
      visit(u32(4), true); if (exif) visit(exif, false);
    }
    p += length;
  }
  throw new Error('JPEG header ended before image data.');
}
export function readSidecar(text: string): DateField[] {
  const data: unknown = JSON.parse(text);
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Expected a Google Takeout JSON object.');
  const obj = data as Record<string, unknown>;
  const out: DateField[] = [];
  for (const [key, label] of [['photoTakenTime', 'Google Photos recorded date taken'], ['creationTime', 'Google Photos recorded creation time']]) {
    const entry = obj[key]; if (!entry || typeof entry !== 'object') continue;
    const raw = (entry as Record<string, unknown>).timestamp;
    if ((typeof raw !== 'string' && typeof raw !== 'number') || !/^-?\d+$/.test(String(raw))) continue;
    const date = new Date(Number(raw) * 1000);
    if (Number.isFinite(date.getTime())) out.push({ label, value: date.toISOString() });
  }
  if (typeof obj.title === 'string') out.push({ label: 'JSON title (check against photo)', value: obj.title });
  return out;
}
