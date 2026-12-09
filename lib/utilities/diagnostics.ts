import { LIMITS } from "./limits.ts";
import type { Analysis, Diagnostic, Primitive, Severity } from "./types.ts";

export class Diagnostics {
  readonly items: Diagnostic[] = [];
  readonly counts: Record<Severity, number> = { error: 0, warning: 0, info: 0 };
  total = 0;
  add(code: string, severity: Severity, location?: Diagnostic["location"], evidence?: Diagnostic["evidence"]) {
    this.total++;
    this.counts[severity]++;
    if (this.items.length < LIMITS.diagnostics) this.items.push({ code, severity, ...(location ? { location } : {}), ...(evidence ? { evidence } : {}) });
  }
  result(tool: string, summary: Record<string, Primitive>, settings: Record<string, Primitive> = {}, complete = true, details?: unknown): Analysis {
    return { tool, summary, settings, diagnostics: this.items, counts: { ...this.counts }, diagnosticTotal: this.total,
      omittedDiagnostics: this.total - this.items.length, complete, ...(details === undefined ? {} : { details }) };
  }
}
