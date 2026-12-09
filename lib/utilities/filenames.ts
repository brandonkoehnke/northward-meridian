import { Diagnostics } from "./diagnostics.ts";
import { LIMITS } from "./limits.ts";
import { UtilityError, type Analysis, type ProgressFn } from "./types.ts";
export type PathOptions = { destination: string; pathBudget: number; profile: "portable" | "windows" };
export const PATH_DEFAULTS: PathOptions = { destination: "C:\\Archive", pathBudget: 259, profile: "portable" };
const reserved = /^(?:con|prn|aux|nul|com[1-9\u00b9\u00b2\u00b3]|lpt[1-9\u00b9\u00b2\u00b3])(?:\.|$)/i;
export function collisionKey(path: string) { return path.replace(/\\/g, "/").split("/").map(s => s.normalize("NFC").replace(/[ .]+$/g, "").toLowerCase()).join("/"); }
export function suggestPath(path: string): string {
  return path.replace(/\\/g, "/").split("/").map(part => {
    let s = part.normalize("NFC").replace(/[<>:"|?*\x00-\x1f\x7f]/g, "_").replace(/[ .]+$/g, "");
    if (!s || s === "." || s === "..") s = "_";
    if (reserved.test(s)) s = "_" + s;
    // Do not pretend to truncate long Unicode paths safely or resolve destination collisions.
    return s;
  }).join("/");
}
export function analyzePaths(input: string | string[], supplied: Partial<PathOptions> = {}, onProgress?: ProgressFn): Analysis {
  const options = { ...PATH_DEFAULTS, ...supplied };
  if (!Number.isInteger(options.pathBudget) || options.pathBudget < 1 || options.pathBudget > 32767 || options.destination.length > 32767 || !["portable", "windows"].includes(options.profile)) throw new UtilityError("BAD_SETTINGS");
  if ((typeof input === "string" && input.length > LIMITS.pathTextCharacters) || (Array.isArray(input) && (input.length > LIMITS.pathCount || input.reduce((n,p) => n + p.length,0) > LIMITS.pathTextCharacters))) throw new UtilityError("PATH_LIMIT");
  const paths = typeof input === "string" ? input.split(/\r\n|\n|\r/).filter(s => s !== "") : input;
  if (!paths.length) throw new UtilityError("NO_PATHS");
  if (paths.length > LIMITS.pathCount) throw new UtilityError("PATH_LIMIT");
  const d = new Diagnostics();
  let collisions = 0;
  const keys = new Map<string, { original: string; row: number }>();
  const suggestions: { row: number; original: string; suggestion: string }[] = [];
  const encoder = new TextEncoder();
  const prefix = options.destination.replace(/[\\/]+$/, "");
  paths.forEach((path, index) => {
    const location = { row: index + 1, path };
    if (path.length > LIMITS.pathCharacters) { d.add("PATH_TOO_LONG", "error", location); return; }
    const normalized = path.replace(/\\/g, "/");
    if (/^(?:[a-z]:|\/)/i.test(normalized)) d.add("PATH_ABSOLUTE", "error", location);
    const parts = normalized.split("/");
    for (const part of parts) {
      if (!part || part === "." || part === "..") d.add("PATH_TRAVERSAL", "error", location);
      if (/[<>:"|?*\x00-\x1f\x7f]/.test(part)) d.add("PATH_CHARACTERS", "error", location);
      if (reserved.test(part.replace(/[ .]+$/g, ""))) d.add("PATH_RESERVED", "error", location);
      if (/[ .]$/.test(part)) d.add("PATH_TRAILING", "error", location);
      if (part.length > 255) d.add("PATH_COMPONENT_UTF16", "error", location, { units: part.length });
      if (options.profile === "portable" && encoder.encode(part).length > 255) d.add("PATH_COMPONENT_BYTES", "warning", location, { bytes: encoder.encode(part).length });
      if (part !== part.normalize("NFC")) d.add("PATH_NORMALIZATION", "info", location);
    }
    const total = (prefix ? prefix.length + 1 : 0) + normalized.length;
    if (total > options.pathBudget) d.add("PATH_BUDGET", "warning", location, { units: total, budget: options.pathBudget });
    const key = collisionKey(normalized);
    const prior = keys.get(key);
    if (prior) { collisions++; d.add(prior.original === path ? "PATH_DUPLICATE" : "PATH_COLLISION", "error", location, { firstRow: prior.row }); }
    else keys.set(key, { original: path, row: index + 1 });
    const suggestion = suggestPath(normalized);
    if (suggestion !== path && suggestions.length < LIMITS.diagnostics) suggestions.push({ row: index + 1, original: path, suggestion });
    if (index % 100 === 0) onProgress?.({ processed: index, total: paths.length, phase: "checking" });
  });
  for (const [key, entry] of keys) {
    const components = key.split("/");
    for (let n = 1; n < components.length; n++) if (keys.has(components.slice(0,n).join("/"))) {
      d.add("PATH_FILE_FOLDER", "error", { row: entry.row, path: entry.original }); break;
    }
  }
  onProgress?.({ processed: paths.length, total: paths.length, phase: "checking" });
  return d.result("filenames", { paths: paths.length, collidingPaths: collisions }, options, true, { suggestions });
}
