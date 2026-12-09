import type { Analysis, Diagnostic, Locale, Primitive } from "./types.ts";
export type Report = {
  schema: "northward-meridian.utility-report";
  version: 1;
  tool: string;
  generatedAt: string;
  locale: Locale;
  complete: boolean;
  sensitiveDetailsIncluded: boolean;
  summary: Record<string, Primitive>;
  settings: Record<string, Primitive>;
  counts: Analysis["counts"];
  diagnosticTotal: number;
  omittedDiagnostics: number;
  diagnostics: Diagnostic[];
  details?: unknown;
};
export function createReport(analysis: Analysis, locale: Locale = "en", includeDetails = false, now = new Date()): Report {
  // Paths, metadata values, free text and previews stay private by default. Numeric settings are intentional report content.
  const safeSettings = Object.fromEntries(Object.entries(analysis.settings).filter(([key]) => !["destination"].includes(key)));
  return { schema: "northward-meridian.utility-report", version: 1, tool: analysis.tool, generatedAt: now.toISOString(), locale,
    complete: analysis.complete, sensitiveDetailsIncluded: includeDetails, summary: { ...analysis.summary },
    settings: includeDetails ? { ...analysis.settings } : safeSettings, counts: { ...analysis.counts }, diagnosticTotal: analysis.diagnosticTotal,
    omittedDiagnostics: analysis.omittedDiagnostics,
    diagnostics: analysis.diagnostics.map(d => ({ code: d.code, severity: d.severity,
      ...(d.location ? { location: includeDetails ? { ...d.location } : Object.fromEntries(Object.entries(d.location).filter(([k]) => k !== "path")) } : {}),
      ...(includeDetails && d.evidence ? { evidence: { ...d.evidence } } : {}) })),
    ...(includeDetails && analysis.details !== undefined ? { details: analysis.details } : {}) };
}
export function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  // Quote escaping alone does NOT prevent spreadsheet-formula interpretation.
  if (/^[\s\x00-\x20]*[=+@-]/u.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
export function serializeReport(report: Report, format: "json" | "csv" | "txt"): string {
  if (format === "json") return JSON.stringify(report, null, 2) + "\n";
  if (format === "csv") {
    const rows: unknown[][] = [["record", "key", "value", "severity", "row", "column", "cue", "path", "evidence"]];
    rows.push(["report", "schema", report.schema], ["report", "version", report.version], ["report", "tool", report.tool],
      ["report", "generatedAt", report.generatedAt], ["report", "complete", report.complete], ["report", "sensitiveDetailsIncluded", report.sensitiveDetailsIncluded],
      ["report", "diagnosticTotal", report.diagnosticTotal], ["report", "omittedDiagnostics", report.omittedDiagnostics]);
    for (const [key,value] of Object.entries(report.summary)) rows.push(["summary", key, value]);
    for (const [key,value] of Object.entries(report.settings)) rows.push(["setting", key, value]);
    for (const d of report.diagnostics) rows.push(["diagnostic", d.code, "", d.severity, d.location?.row, d.location?.column, d.location?.cue, d.location?.path, d.evidence ? JSON.stringify(d.evidence) : ""]);
    return rows.map(row => Array.from({ length: 9 }, (_,i) => csvCell(row[i])).join(",")).join("\r\n") + "\r\n";
  }
  return [`Northward Meridian | ${report.tool} | report v${report.version}`, report.generatedAt,
    `Complete: ${report.complete}; sensitive details: ${report.sensitiveDetailsIncluded}`,
    ...Object.entries(report.summary).map(([key,value]) => `${key}: ${value}`),
    ...Object.entries(report.settings).map(([key,value]) => `Setting ${key}: ${value}`),
    `Diagnostics: ${report.diagnosticTotal}; omitted: ${report.omittedDiagnostics}`,
    ...report.diagnostics.map(d => `${d.severity.toUpperCase()} ${d.code}${d.location ? " " + JSON.stringify(d.location) : ""}${d.evidence ? " " + JSON.stringify(d.evidence) : ""}`),
    "This is a bounded preflight report, not a guarantee of compatibility, privacy or compliance.", ""].join("\n");
}
