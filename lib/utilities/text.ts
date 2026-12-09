import { LIMITS } from "./limits.ts";
import { Diagnostics } from "./diagnostics.ts";
import { UtilityError, type Analysis, type Encoding, type ProgressFn } from "./types.ts";

export type TextScan = {
  encoding: Exclude<Encoding, "auto">;
  confidence: "BOM" | "explicit" | "UTF-8-compatible" | "heuristic" | "undetermined";
  bom: string;
  utf8Valid: boolean | null;
  invalidUtf8Sequences: number;
  firstInvalidByte: number | null;
  crlf: number; lf: number; cr: number;
  nul: number; controls: number; characters: number; bytes: number;
};

/** Incremental, strict UTF-8 validator, including overlong/surrogate/out-of-range rejection. */
export class Utf8Validator {
  remaining = 0;
  minimum = 0x80;
  maximum = 0xbf;
  invalid = 0;
  firstInvalid: number | null = null;
  offset = 0;
  private sequenceStart = 0;
  private fail(at: number) { this.invalid++; this.firstInvalid ??= at; }
  push(bytes: Uint8Array) {
    for (const b of bytes) {
      const at = this.offset++;
      if (this.remaining) {
        if (b >= this.minimum && b <= this.maximum) {
          this.remaining--; this.minimum = 0x80; this.maximum = 0xbf; continue;
        }
        this.fail(this.sequenceStart); this.remaining = 0;
      }
      if (b <= 0x7f) continue;
      this.sequenceStart = at;
      if (b >= 0xc2 && b <= 0xdf) { this.remaining = 1; this.minimum = 0x80; this.maximum = 0xbf; }
      else if (b >= 0xe0 && b <= 0xef) { this.remaining = 2; this.minimum = b === 0xe0 ? 0xa0 : 0x80; this.maximum = b === 0xed ? 0x9f : 0xbf; }
      else if (b >= 0xf0 && b <= 0xf4) { this.remaining = 3; this.minimum = b === 0xf0 ? 0x90 : 0x80; this.maximum = b === 0xf4 ? 0x8f : 0xbf; }
      else this.fail(at);
    }
  }
  finish() { if (this.remaining) { this.fail(this.sequenceStart); this.remaining = 0; } }
}

export class NewlineCounter {
  crlf = 0; lf = 0; cr = 0; nul = 0; controls = 0; characters = 0;
  private pendingCR = false;
  push(text: string) {
    for (const char of text) {
      this.characters++;
      if (this.pendingCR) {
        this.pendingCR = false;
        if (char === "\n") { this.crlf++; continue; }
        this.cr++;
      }
      if (char === "\r") this.pendingCR = true;
      else if (char === "\n") this.lf++;
      else if (char === "\0") this.nul++;
      else if ((char.charCodeAt(0) < 32 && char !== "\t") || char === "\x7f") this.controls++;
    }
  }
  finish() { if (this.pendingCR) { this.cr++; this.pendingCR = false; } }
}

export function detectEncoding(bytes: Uint8Array, requested: Encoding = "auto"): { encoding: TextScan["encoding"]; confidence: TextScan["confidence"]; bom: string; skip: number } {
  const [a,b,c,d] = bytes;
  if ((a === 0xff && b === 0xfe && c === 0 && d === 0) || (a === 0 && b === 0 && c === 0xfe && d === 0xff)) throw new UtilityError("UTF32_UNSUPPORTED");
  const mark = a === 0xef && b === 0xbb && c === 0xbf ? { encoding: "utf-8" as const, bom: "UTF-8", skip: 3 }
    : a === 0xff && b === 0xfe ? { encoding: "utf-16le" as const, bom: "UTF-16LE", skip: 2 }
    : a === 0xfe && b === 0xff ? { encoding: "utf-16be" as const, bom: "UTF-16BE", skip: 2 } : null;
  if (mark && requested !== "auto" && requested !== mark.encoding) throw new UtilityError("BOM_CONFLICT");
  if (mark) return { ...mark, confidence: "BOM" };
  if (requested !== "auto") return { encoding: requested, confidence: "explicit", bom: "none", skip: 0 };
  // Only a suggestion: arbitrary binary data may have the same alternating-NUL pattern.
  let even = 0, odd = 0;
  const pairs = Math.min(Math.floor(bytes.length / 2), 1024);
  for (let i = 0; i < pairs * 2; i += 2) { if (bytes[i] === 0) even++; if (bytes[i + 1] === 0) odd++; }
  if (pairs >= 4 && odd / pairs > 0.6 && even / pairs < 0.1) return { encoding: "utf-16le", confidence: "heuristic", bom: "none", skip: 0 };
  if (pairs >= 4 && even / pairs > 0.6 && odd / pairs < 0.1) return { encoding: "utf-16be", confidence: "heuristic", bom: "none", skip: 0 };
  return { encoding: "utf-8", confidence: "UTF-8-compatible", bom: "none", skip: 0 };
}

/** A Blob is read in bounded slices. UTF-8 validation and CR/LF state cross chunk boundaries. */
export async function scanText(file: Blob, options: {
  encoding?: Encoding; maxBytes?: number; strict?: boolean;
  onText?: (text: string) => void; onProgress?: ProgressFn; chunkBytes?: number;
} = {}): Promise<TextScan> {
  if (file.size === 0) throw new UtilityError("EMPTY_FILE");
  if (file.size > (options.maxBytes ?? LIMITS.textBytes)) throw new UtilityError("FILE_LIMIT");
  const head = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  const detected = detectEncoding(head, options.encoding);
  const decoder = new TextDecoder(detected.encoding, { fatal: detected.encoding !== "utf-8", ignoreBOM: true });
  const utf8 = new Utf8Validator();
  utf8.offset = detected.skip;
  const lines = new NewlineCounter();
  const chunk = Math.max(4, Math.min(options.chunkBytes ?? LIMITS.chunkBytes, LIMITS.chunkBytes));
  const consume = (text: string) => { lines.push(text); options.onText?.(text); };
  try {
    for (let offset = detected.skip; offset < file.size; offset += chunk) {
      const bytes = new Uint8Array(await file.slice(offset, offset + chunk).arrayBuffer());
      if (detected.encoding === "utf-8") utf8.push(bytes);
      if (options.strict && utf8.invalid) throw new UtilityError("INVALID_UTF8");
      consume(decoder.decode(bytes, { stream: true }));
      options.onProgress?.({ processed: Math.min(file.size, offset + bytes.length), total: file.size, phase: "reading" });
    }
    utf8.finish();
    if (options.strict && utf8.invalid) throw new UtilityError("INVALID_UTF8");
    consume(decoder.decode());
  } catch (error) {
    if (error instanceof UtilityError) throw error;
    throw new UtilityError("INVALID_ENCODING");
  }
  lines.finish();
  return { encoding: detected.encoding, confidence: detected.confidence === "UTF-8-compatible" && utf8.invalid ? "undetermined" : detected.confidence, bom: detected.bom,
    utf8Valid: detected.encoding === "utf-8" ? utf8.invalid === 0 : null, invalidUtf8Sequences: utf8.invalid,
    firstInvalidByte: utf8.firstInvalid, crlf: lines.crlf, lf: lines.lf, cr: lines.cr,
    nul: lines.nul, controls: lines.controls, characters: lines.characters, bytes: file.size };
}
export function addTextDiagnostics(scan: TextScan, diagnostics: Diagnostics) {
  if (scan.utf8Valid === false) diagnostics.add("INVALID_UTF8", "error", scan.firstInvalidByte === null ? undefined : { byteOffset: scan.firstInvalidByte });
  if ([scan.crlf, scan.lf, scan.cr].filter(n => n > 0).length > 1) diagnostics.add("MIXED_ENDINGS", "warning");
  if (scan.nul) diagnostics.add("NUL_TEXT", "warning", undefined, { count: scan.nul });
  if (scan.controls) diagnostics.add("CONTROL_TEXT", "warning", undefined, { count: scan.controls });
  if (scan.confidence === "heuristic") diagnostics.add("ENCODING_GUESS", "warning");
  else if (scan.confidence === "UTF-8-compatible") diagnostics.add("ENCODING_AMBIGUOUS", "info");
}
export async function analyzeText(file: Blob, encoding: Encoding = "auto", onProgress?: ProgressFn): Promise<Analysis> {
  const scan = await scanText(file, { encoding, onProgress });
  const d = new Diagnostics(); addTextDiagnostics(scan, d);
  return d.result("text", { ...scan }, { requestedEncoding: encoding });
}
