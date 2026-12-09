/** Stable local-only contracts. Never pass any of these objects to analytics. */
export type Locale = "en" | "es";
export type Severity = "error" | "warning" | "info";
export type Primitive = string | number | boolean | null;
export type Diagnostic = {
  code: string;
  severity: Severity;
  location?: { row?: number; column?: number; byteOffset?: number; cue?: number; path?: string };
  evidence?: Record<string, Primitive>;
};
export type Analysis = {
  tool: string;
  summary: Record<string, Primitive>;
  settings: Record<string, Primitive>;
  diagnostics: Diagnostic[];
  counts: Record<Severity, number>;
  diagnosticTotal: number;
  omittedDiagnostics: number;
  complete: boolean;
  /** Deliberately excluded from reports unless the user opts in. */
  details?: unknown;
};
export type Progress = { processed: number; total: number; phase: "reading" | "checking" };
export type ProgressFn = (value: Progress) => void;
export type Encoding = "auto" | "utf-8" | "utf-16le" | "utf-16be" | "windows-1252";
export class UtilityError extends Error {
  readonly code: string;
  constructor(code: string) { super(code); this.name = "UtilityError"; this.code = code; }
}
