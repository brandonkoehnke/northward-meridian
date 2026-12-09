import { LIMITS } from "./limits.ts";
import { Diagnostics } from "./diagnostics.ts";
import { UtilityError, type Analysis, type ProgressFn } from "./types.ts";
export type MetadataField = { tag: string; category: "location" | "time" | "device" | "identity" | "workflow"; value: string };
export type ImageInspection = { format: "JPEG" | "PNG" | "WebP" | "TIFF"; width: number; height: number; orientation: number;
  animated: boolean; fields: MetadataField[]; gpsFound: boolean; otherMetadata: string[]; exifBlocks: number };
const tagNames: Record<number, [string, MetadataField["category"]]> = {
  0x010d: ["DocumentName", "identity"], 0x010e: ["ImageDescription", "identity"], 0x010f: ["Make", "device"], 0x0110: ["Model", "device"],
  0x0131: ["Software", "workflow"], 0x0132: ["DateTime", "time"], 0x013b: ["Artist", "identity"], 0x8298: ["Copyright", "identity"],
  0x9003: ["DateTimeOriginal", "time"], 0x9004: ["DateTimeDigitized", "time"], 0x9010: ["OffsetTime", "time"],
  0x9011: ["OffsetTimeOriginal", "time"], 0x9012: ["OffsetTimeDigitized", "time"], 0x9286: ["UserComment", "identity"],
  0xa420: ["ImageUniqueID", "device"], 0xa430: ["CameraOwnerName", "identity"], 0xa431: ["BodySerialNumber", "device"],
  0xa433: ["LensMake", "device"], 0xa434: ["LensModel", "device"], 0xa435: ["LensSerialNumber", "device"],
  0x9c9b: ["XPTitle", "identity"], 0x9c9d: ["XPAuthor", "identity"], 0x9c9e: ["XPKeywords", "identity"],
};
function range(v: DataView, offset: number, length: number) {
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset + length > v.byteLength) throw new UtilityError("IMAGE_TRUNCATED");
}
function ascii(bytes: Uint8Array) { return new TextDecoder("utf-8").decode(bytes).replace(/\0+$/, "").slice(0, 512); }
function segment(bytes: Uint8Array, start: number, length: number) {
  if (start < 0 || length < 0 || start + length > bytes.length) throw new UtilityError("IMAGE_TRUNCATED");
  return bytes.subarray(start, start + length);
}
function readTiff(bytes: Uint8Array, result: ImageInspection) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  range(v,0,8); const order = v.getUint16(0);
  if (order !== 0x4949 && order !== 0x4d4d) throw new UtilityError("EXIF_BYTE_ORDER");
  const le = order === 0x4949;
  if (v.getUint16(2,le) !== 42) throw new UtilityError("EXIF_UNSUPPORTED");
  const u16 = (o: number) => { range(v,o,2); return v.getUint16(o,le); };
  const u32 = (o: number) => { range(v,o,4); return v.getUint32(o,le); };
  const size: Record<number, number> = {1:1,2:1,3:2,4:4,5:8,6:1,7:1,8:2,9:4,10:8,11:4,12:8,13:4};
  const visited = new Set<number>(); let entries = 0;
  const gps = new Map<number, number[] | string>();
  const queue: { offset: number; kind: "root" | "exif" | "gps" }[] = [{ offset: u32(4), kind: "root" }];
  while (queue.length) {
    const item = queue.shift()!;
    if (!item.offset) continue;
    if (item.offset < 8 || visited.has(item.offset)) throw new UtilityError("EXIF_CYCLE");
    visited.add(item.offset);
    if (visited.size > LIMITS.imageMetadataDirectories) throw new UtilityError("EXIF_LIMIT");
    const count = u16(item.offset); entries += count;
    if (entries > LIMITS.imageMetadataEntries) throw new UtilityError("EXIF_LIMIT");
    range(v,item.offset + 2,count * 12 + 4);
    for (let i = 0; i < count; i++) {
      const e = item.offset + 2 + i * 12, tag = u16(e), type = u16(e + 2), n = u32(e + 4);
      if (!size[type]) { if (!result.otherMetadata.includes("unknown TIFF field type")) result.otherMetadata.push("unknown TIFF field type"); continue; }
      const length = size[type] * n, start = length <= 4 ? e + 8 : u32(e + 8);
      range(v,start,length);
      const numbers = () => {
        if (n > 64) throw new UtilityError("EXIF_LIMIT");
        return Array.from({ length: n }, (_,j) => {
          const at = start + j * size[type];
          if (type === 3) return u16(at);
          if (type === 4 || type === 13) return u32(at);
          if (type === 5) { const denominator = u32(at + 4); if (!denominator) throw new UtilityError("EXIF_RATIONAL"); return u32(at) / denominator; }
          if (type === 1) return v.getUint8(at);
          throw new UtilityError("EXIF_UNSUPPORTED");
        });
      };
      if ([0x8769,0x8825,0xa005,0x014a].includes(tag) && (type === 4 || type === 13)) {
        for (const offset of numbers()) queue.push({ offset, kind: tag === 0x8825 ? "gps" : "exif" });
        if (tag === 0x8825) result.gpsFound = true;
        continue;
      }
      if (item.kind === "gps") {
        result.gpsFound = true;
        if ([1,2,3,4,7,29].includes(tag)) {
          if (type === 2) gps.set(tag,ascii(segment(bytes,start,length)));
          else if ([1,3,4,5].includes(type)) gps.set(tag,numbers());
        }
        continue;
      }
      if (tag === 0x0112 && type === 3 && n === 1) { const orientation = u16(start); if (orientation >= 1 && orientation <= 8) result.orientation = orientation; }
      if (item.kind === "root" && [0x0100,0x0101].includes(tag) && [3,4].includes(type) && n === 1) {
        if (tag === 0x0100 && !result.width) result.width = numbers()[0];
        if (tag === 0x0101 && !result.height) result.height = numbers()[0];
      }
      if (tag === 0x927c && !result.otherMetadata.includes("MakerNote")) result.otherMetadata.push("MakerNote");
      const known = tagNames[tag];
      if (!known || !n) continue;
      let value = "";
      if (type === 2) value = ascii(segment(bytes,start,Math.min(length,4096)));
      else if ([0x9c9b,0x9c9d,0x9c9e].includes(tag) && type === 1) value = new TextDecoder("utf-16le").decode(segment(bytes,start,Math.min(length,1024))).replace(/\0+$/, "").slice(0,512);
      else if (tag === 0x9286 && type === 7) {
        const comment = segment(bytes,start,Math.min(length,4096));
        if (ascii(comment.subarray(0,8)).startsWith("ASCII")) value = ascii(comment.subarray(8));
        else { result.otherMetadata.push("encoded UserComment"); continue; }
      }
      if (value) result.fields.push({ tag: known[0], category: known[1], value });
      if (result.fields.length > 256) throw new UtilityError("EXIF_LIMIT");
    }
    const next = u32(item.offset + 2 + count * 12);
    if (next) queue.push({ offset: next, kind: item.kind });
  }
  if (result.gpsFound) {
    const lat = gps.get(2), lon = gps.get(4), latRef = gps.get(1), lonRef = gps.get(3);
    if (Array.isArray(lat) && Array.isArray(lon) && lat.length === 3 && lon.length === 3 && ["N","S"].includes(String(latRef)) && ["E","W"].includes(String(lonRef))) {
      const coordinate = (parts: number[], max: number) => {
        if (parts.some(n => !Number.isFinite(n) || n < 0) || parts[1] >= 60 || parts[2] >= 60) throw new UtilityError("EXIF_GPS_INVALID");
        const value = parts[0] + parts[1]/60 + parts[2]/3600;
        if (value > max) throw new UtilityError("EXIF_GPS_INVALID");
        return value;
      };
      const latitude = coordinate(lat,90) * (latRef === "S" ? -1 : 1), longitude = coordinate(lon,180) * (lonRef === "W" ? -1 : 1);
      result.fields.push({ tag: "GPSCoordinates", category: "location", value: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` });
    } else result.fields.push({ tag: "GPSDirectory", category: "location", value: "GPS directory present; coordinates incomplete or not decoded" });
    if (gps.has(29)) result.fields.push({ tag: "GPSDateStamp", category: "time", value: String(gps.get(29)).slice(0,512) });
    if (gps.has(7)) result.fields.push({ tag: "GPSTimeStamp", category: "time", value: String(gps.get(7)).slice(0,512) });
  }
}
/** Read-only metadata/header inspection. No pixels are decoded and no external URLs are followed. */
export function inspectImage(bytes: Uint8Array): ImageInspection {
  if (bytes.byteLength > LIMITS.imageBytes) throw new UtilityError("FILE_LIMIT");
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const result: ImageInspection = { format: "JPEG", width: 0, height: 0, orientation: 1, animated: false, fields: [], gpsFound: false, otherMetadata: [], exifBlocks: 0 };
  let segments = 0;
  const nextSegment = () => { if (++segments > 4096 || result.fields.length > 256) throw new UtilityError("EXIF_LIMIT"); };
  const exif = (data: Uint8Array) => { result.exifBlocks++; if (result.exifBlocks > 8) throw new UtilityError("EXIF_LIMIT"); readTiff(data,result); };
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2, ended = false, frameWidth = 0, frameHeight = 0;
    while (offset < bytes.length) {
      nextSegment();
      if (bytes[offset++] !== 0xff) throw new UtilityError("IMAGE_TRUNCATED");
      while (bytes[offset] === 0xff) offset++;
      range(v,offset,1); const marker = bytes[offset++];
      if (marker === 0xda || marker === 0xd9) { ended = true; break; }
      if (marker === 1 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      range(v,offset,2); const length = v.getUint16(offset);
      if (length < 2) throw new UtilityError("IMAGE_TRUNCATED");
      range(v,offset,length); const data = segment(bytes,offset+2,length-2);
      if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) {
        if (data.length < 6) throw new UtilityError("IMAGE_TRUNCATED");
        const height = data[1] * 256 + data[2], width = data[3] * 256 + data[4];
        if ((frameWidth && frameWidth !== width) || (frameHeight && frameHeight !== height)) throw new UtilityError("IMAGE_TRUNCATED");
        frameWidth = width; frameHeight = height; result.height = height; result.width = width;
      }
      if (marker === 0xe1) {
        const signature = ascii(data.subarray(0,35));
        if (signature.startsWith("Exif\0\0")) exif(data.subarray(6));
        else result.otherMetadata.push(signature.startsWith("http://ns.adobe.com/") ? "XMP" : "unrecognized APP1");
      }
      if (marker === 0xed) result.otherMetadata.push("IPTC/Photoshop APP13");
      if (marker === 0xfe) result.fields.push({ tag: "JPEGComment", category: "identity", value: ascii(data) });
      offset += length;
    }
    if (!ended) throw new UtilityError("IMAGE_TRUNCATED");
  } else if (bytes.length >= 8 && bytes[0] === 137 && ascii(bytes.subarray(1,8)) === "PNG\r\n\x1a\n") {
    result.format = "PNG"; let offset = 8, ended = false;
    while (offset < bytes.length) {
      nextSegment();
      range(v,offset,12); const length = v.getUint32(offset), type = ascii(bytes.subarray(offset+4,offset+8));
      range(v,offset+8,length+4);
      if (offset === 8 && (type !== "IHDR" || length !== 13)) throw new UtilityError("IMAGE_TRUNCATED");
      if (type === "acTL") result.animated = true;
      if (type === "IHDR") { if (result.width || length !== 13) throw new UtilityError("IMAGE_TRUNCATED"); result.width = v.getUint32(offset+8); result.height = v.getUint32(offset+12); }
      if (type === "eXIf") exif(segment(bytes,offset+8,length));
      if (["tEXt","iTXt","zTXt"].includes(type)) result.otherMetadata.push(`PNG ${type}`);
      offset += 12 + length;
      if (type === "IEND") { if (length !== 0) throw new UtilityError("IMAGE_TRUNCATED"); ended = true; if (offset < bytes.length) result.otherMetadata.push("trailing data"); break; }
    }
    if (!ended) throw new UtilityError("IMAGE_TRUNCATED");
  } else if (ascii(bytes.subarray(0,4)) === "RIFF" && ascii(bytes.subarray(8,12)) === "WEBP") {
    result.format = "WebP"; range(v,0,12); const end = v.getUint32(4,true)+8;
    if (end > bytes.length || end < 12) throw new UtilityError("IMAGE_TRUNCATED");
    if (end < bytes.length) result.otherMetadata.push("trailing data");
    let offset = 12;
    while (offset < end) {
      nextSegment();
      range(v,offset,8); const type = ascii(bytes.subarray(offset,offset+4)), length = v.getUint32(offset+4,true);
      if (offset+8+length > end) throw new UtilityError("IMAGE_TRUNCATED");
      const data = segment(bytes,offset+8,length);
      if (type === "EXIF") exif(ascii(data.subarray(0,6)).startsWith("Exif") ? data.subarray(6) : data);
      if (type === "XMP ") result.otherMetadata.push("XMP");
      if (type === "ANIM" || type === "ANMF") result.animated = true;
      if (type === "VP8X") {
        if (length < 10) throw new UtilityError("IMAGE_TRUNCATED");
        result.width = 1 + data[4] + (data[5]<<8) + (data[6]<<16); result.height = 1 + data[7] + (data[8]<<8) + (data[9]<<16);
      } else if (type === "VP8 ") {
        if (length < 10 || data[3] !== 0x9d || data[4] !== 1 || data[5] !== 0x2a) throw new UtilityError("IMAGE_TRUNCATED");
        const width = (data[6]+data[7]*256)&0x3fff, height = (data[8]+data[9]*256)&0x3fff;
        if ((result.width && result.width !== width) || (result.height && result.height !== height)) throw new UtilityError("IMAGE_TRUNCATED");
        result.width = width; result.height = height;
      } else if (type === "VP8L") {
        if (length < 5 || data[0] !== 0x2f) throw new UtilityError("IMAGE_TRUNCATED");
        const width = 1 + (data[1] | ((data[2]&0x3f)<<8)), height = 1 + ((data[2]>>6) | (data[3]<<2) | ((data[4]&15)<<10));
        if ((result.width && result.width !== width) || (result.height && result.height !== height)) throw new UtilityError("IMAGE_TRUNCATED");
        result.width = width; result.height = height;
      }
      offset += 8 + length + (length%2);
      if (offset > end) throw new UtilityError("IMAGE_TRUNCATED");
    }
  } else if ((bytes[0] === 0x49 && bytes[1] === 0x49) || (bytes[0] === 0x4d && bytes[1] === 0x4d)) {
    result.format = "TIFF"; exif(bytes);
  } else throw new UtilityError("IMAGE_UNSUPPORTED");
  result.otherMetadata = [...new Set(result.otherMetadata)];
  return result;
}
export function safePreviewDimensions(info: ImageInspection) {
  if (!info.width || !info.height || info.width > LIMITS.imageDimension || info.height > LIMITS.imageDimension || info.width * info.height > LIMITS.imagePixels) throw new UtilityError("PIXEL_LIMIT");
  if (info.animated) throw new UtilityError("PREVIEW_ANIMATED");
  if (info.format === "TIFF") throw new UtilityError("PREVIEW_UNSUPPORTED");
  return { width: info.orientation >= 5 ? info.height : info.width, height: info.orientation >= 5 ? info.width : info.height };
}
export async function analyzeMetadata(file: Blob, onProgress?: ProgressFn): Promise<Analysis> {
  if (!file.size) throw new UtilityError("EMPTY_FILE");
  if (file.size > LIMITS.imageBytes) throw new UtilityError("FILE_LIMIT");
  onProgress?.({ processed: 0, total: file.size, phase: "reading" });
  const info = inspectImage(new Uint8Array(await file.arrayBuffer()));
  const d = new Diagnostics();
  for (const field of info.fields) d.add(`META_${field.category.toUpperCase()}`, field.category === "workflow" ? "info" : "warning", undefined, { tag: field.tag, value: field.value });
  if (info.otherMetadata.length) d.add("META_UNPARSED", "warning", undefined, { blocks: info.otherMetadata.join(", ") });
  if (!info.fields.length) d.add("META_NONE_OBSERVED", "info");
  d.add("META_LIMITATION", "info");
  onProgress?.({ processed: file.size, total: file.size, phase: "checking" });
  return d.result("metadata", { format: info.format, width: info.width, height: info.height, orientation: info.orientation,
    fields: info.fields.length, gpsObserved: info.gpsFound, unparsedBlocks: info.otherMetadata.length, exifBlocks: info.exifBlocks }, {}, true, { fields: info.fields, unparsedBlocks: info.otherMetadata });
}
export async function analyzeImageDimensions(file: Blob, onProgress?: ProgressFn): Promise<Analysis> {
  if (!file.size) throw new UtilityError("EMPTY_FILE");
  if (file.size > LIMITS.imageBytes) throw new UtilityError("FILE_LIMIT");
  const info = inspectImage(new Uint8Array(await file.arrayBuffer()));
  const dimensions = safePreviewDimensions(info);
  onProgress?.({ processed: file.size, total: file.size, phase: "checking" });
  return new Diagnostics().result("photo-dimensions", { ...dimensions, format: info.format, orientation: info.orientation });
}
