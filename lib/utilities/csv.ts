import { Diagnostics } from "./diagnostics.ts";
import { LIMITS } from "./limits.ts";
import { scanText, detectEncoding, addTextDiagnostics } from "./text.ts";
import { UtilityError, type Analysis, type Encoding, type ProgressFn } from "./types.ts";
export type CsvOptions = { delimiter: "auto" | "," | ";" | "\t" | "|"; encoding: Encoding; header: boolean; decimal: "." | "," };
export const CSV_DEFAULTS: CsvOptions = { delimiter: "auto", encoding: "auto", header: true, decimal: "." };

/** Deliberately bounded RFC-4180-style dialect scanner; never coerces field values. */
export class CsvScanner {
  private state: "start" | "plain" | "quoted" | "after" = "start";
  private field = "";
  private row: string[] = [];
  private recordCharacters = 0;
  private skipLF = false;
  private touched = false;
  records = 0;
  private readonly delimiter: string;
  private readonly onRow: (row: string[], record: number) => void;
  private readonly onError: (code: string, record: number, column: number) => void;
  constructor(delimiter: string, onRow: (row: string[], record: number) => void,
    onError: (code: string, record: number, column: number) => void) {
    this.delimiter = delimiter; this.onRow = onRow; this.onError = onError;
    if (![",", ";", "\t", "|"].includes(delimiter)) throw new UtilityError("BAD_SETTINGS");
  }
  private append(c: string) { this.field += c; if (this.field.length > LIMITS.csvFieldCharacters) throw new UtilityError("CSV_FIELD_LIMIT"); }
  private endField() {
    if (this.row.length >= LIMITS.csvColumns) throw new UtilityError("CSV_COLUMN_LIMIT");
    this.row.push(this.field); this.field = ""; this.state = "start";
  }
  private endRow() {
    this.endField(); this.records++;
    if (this.records > LIMITS.csvRows) throw new UtilityError("CSV_ROW_LIMIT");
    this.onRow(this.row, this.records); this.row = []; this.recordCharacters = 0; this.touched = false;
  }
  push(text: string) {
    for (const c of text) {
      if (this.skipLF) { this.skipLF = false; if (c === "\n") continue; }
      this.touched = true;
      if (++this.recordCharacters > LIMITS.csvRecordCharacters) throw new UtilityError("CSV_RECORD_LIMIT");
      if (this.state === "quoted") { if (c === '"') this.state = "after"; else this.append(c); continue; }
      if (this.state === "after" && c === '"') { this.append('"'); this.state = "quoted"; continue; }
      if (c === this.delimiter) { this.endField(); continue; }
      if (c === "\n" || c === "\r") { this.endRow(); this.skipLF = c === "\r"; continue; }
      if (c === '"') {
        if (this.state === "start") this.state = "quoted";
        else { this.onError("CSV_QUOTE", this.records + 1, this.row.length + 1); this.append(c); }
        continue;
      }
      if (this.state === "after") { this.onError("CSV_AFTER_QUOTE", this.records + 1, this.row.length + 1); this.state = "plain"; }
      else if (this.state === "start") this.state = "plain";
      this.append(c);
    }
  }
  finish() {
    if (this.state === "quoted") this.onError("CSV_UNCLOSED_QUOTE", this.records + 1, this.row.length + 1);
    if (this.touched || this.row.length || this.field.length) this.endRow();
  }
}

/** Guess from complete sample records only. A user override is always available. */
export function guessDelimiter(sample: string): { delimiter: CsvOptions["delimiter"]; ambiguous: boolean } {
  const scores: { delimiter: CsvOptions["delimiter"]; score: number }[] = [];
  for (const delimiter of [",", ";", "\t", "|"] as const) {
    const widths: number[] = [];
    let errors = 0;
    const scanner = new CsvScanner(delimiter, row => { if (widths.length < 30) widths.push(row.length); }, () => { errors++; });
    try { scanner.push(sample); if (widths.length === 0) scanner.finish(); } catch { /* Bounded sample: no candidate earns a confident score. */ }
    const multi = widths.filter(n => n > 1);
    const frequencies = new Map<number, number>();
    for (const width of multi) frequencies.set(width, (frequencies.get(width) ?? 0) + 1);
    const mode = [...frequencies].sort((a,b) => b[1] - a[1] || b[0] - a[0])[0];
    const score = mode ? mode[1] / Math.max(widths.length, 1) * 100 + Math.min(mode[0], 20) - errors * 5 : 0;
    scores.push({ delimiter, score });
  }
  scores.sort((a,b) => b.score - a.score);
  return { delimiter: scores[0].score ? scores[0].delimiter : ",", ambiguous: scores[0].score === 0 || scores[0].score === scores[1].score };
}
function fingerprint(row: string[]): string {
  // A bounded candidate index, NOT a cryptographic identity or proof of duplication.
  let a = 2166136261, b = 0x9e3779b9;
  for (const c of JSON.stringify(row)) { const n = c.codePointAt(0)!; a = Math.imul(a ^ n, 16777619); b = Math.imul(b ^ n, 2246822519); }
  return `${a >>> 0}:${b >>> 0}`;
}
function cellType(value: string, decimal: "." | ","): string {
  if (!value.trim()) return "empty";
  const numeric = decimal === "," ? /^[+-]?\d+(?:,\d+)?(?:[eE][+-]?\d+)?$/ : /^[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
  if (numeric.test(value)) return "number";
  if (/^\d{4}-\d{2}-\d{2}(?:[ T].*)?$/.test(value)) return "date-like";
  return "text";
}
export async function analyzeCsv(file: Blob, supplied: Partial<CsvOptions> = {}, onProgress?: ProgressFn): Promise<Analysis> {
  const options = { ...CSV_DEFAULTS, ...supplied };
  if (!["auto", ",", ";", "\t", "|"].includes(options.delimiter) || ![".", ","].includes(options.decimal)) throw new UtilityError("BAD_SETTINGS");
  if (file.size > LIMITS.csvBytes) throw new UtilityError("FILE_LIMIT");
  const head = new Uint8Array(await file.slice(0, LIMITS.chunkBytes).arrayBuffer());
  const detected = detectEncoding(head, options.encoding);
  const sample = new TextDecoder(detected.encoding).decode(head);
  const guessed = guessDelimiter(sample);
  const delimiter = options.delimiter === "auto" ? guessed.delimiter : options.delimiter;
  const d = new Diagnostics();
  if (options.delimiter === "auto" && guessed.ambiguous) d.add("CSV_DELIMITER_GUESS", "warning");
  let columns = 0, dataRows = 0, recordCount = 0, duplicates = 0, blankRows = 0;
  const preview: string[][] = [], headers: string[] = [];
  const types: Set<string>[] = [];
  const seen = new Map<string, number>();
  const scanner = new CsvScanner(delimiter, (row, record) => {
    recordCount = record;
    if (row.length === 1 && row[0] === "") { blankRows++; d.add("CSV_BLANK_ROW", "info", { row: record }); return; }
    if (!columns) {
      columns = row.length;
      for (let i = 0; i < columns; i++) types.push(new Set());
      if (options.header) {
        const used = new Map<string, number>();
        row.forEach((value, index) => {
          headers.push(value.slice(0, LIMITS.previewCharacters));
          const key = value.trim().normalize("NFC");
          if (!key) d.add("CSV_BLANK_HEADER", "warning", { row: record, column: index + 1 });
          if (used.has(key)) d.add("CSV_DUPLICATE_HEADER", "warning", { row: record, column: index + 1 }, { firstColumn: used.get(key)! });
          else used.set(key, index + 1);
        });
        return;
      }
    }
    dataRows++;
    if (row.length !== columns) d.add("CSV_WIDTH", "error", { row: record }, { expected: columns, actual: row.length });
    if (preview.length < LIMITS.previewRows) preview.push(row.slice(0, LIMITS.previewColumns).map(v => v.slice(0, LIMITS.previewCharacters)));
    row.forEach((value, index) => {
      const location = { row: record, column: index + 1 };
      if (/^[\x00-\x20]*[=+@-]/.test(value)) d.add("CSV_FORMULA", "warning", location);
      if (/^[+-]?0\d+$/.test(value)) d.add("CSV_LEADING_ZERO", "warning", location);
      if (/^[+-]?\d+$/.test(value) && !Number.isSafeInteger(Number(value))) d.add("CSV_LONG_INTEGER", "warning", location);
      if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(value)) d.add("CSV_DATE_AMBIGUOUS", "info", location);
      if (index < types.length) types[index].add(cellType(value, options.decimal));
    });
    const key = fingerprint(row);
    if (seen.has(key)) { duplicates++; d.add("CSV_DUPLICATE_CANDIDATE", "warning", { row: record }, { firstRow: seen.get(key)! }); }
    else if (seen.size < LIMITS.duplicateCandidates) seen.set(key, record);
  }, (code, row, column) => d.add(code, "error", { row, column }));
  let scan;
  try {
    scan = await scanText(file, { encoding: options.encoding, maxBytes: LIMITS.csvBytes, strict: true, onText: text => scanner.push(text), onProgress });
    scanner.finish();
  } catch (error) {
    if (!(error instanceof UtilityError)) throw error;
    d.add(error.code, "error");
    return d.result("csv", { records: recordCount, dataRows, columns, delimiter, duplicateCandidates: duplicates }, options, false);
  }
  if (!columns) d.add("CSV_NO_RECORDS", "error");
  if (options.header && dataRows === 0) d.add("CSV_HEADER_ONLY", "warning");
  types.forEach((set, index) => { if ([...set].filter(t => t !== "empty").length > 1) d.add("CSV_MIXED_TYPES", "warning", { column: index + 1 }); });
  if (seen.size >= LIMITS.duplicateCandidates) d.add("CSV_DUPLICATE_LIMIT", "info");
  addTextDiagnostics(scan, d);
  return d.result("csv", { records: recordCount, dataRows, columns, delimiter, blankRows, duplicateCandidates: duplicates,
    encoding: scan.encoding, confidence: scan.confidence, bom: scan.bom, crlf: scan.crlf, lf: scan.lf, cr: scan.cr }, options, true,
    { headers: headers.slice(0, LIMITS.previewColumns), preview, columnTypes: types.map(t => [...t].sort()) });
}
