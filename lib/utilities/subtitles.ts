import { LIMITS } from "./limits.ts";
import { Diagnostics } from "./diagnostics.ts";
import { scanText, addTextDiagnostics } from "./text.ts";
import { UtilityError, type Analysis, type ProgressFn } from "./types.ts";
export type SubtitleOptions = { format: "auto" | "srt" | "vtt"; maxCps: number; maxWpm: number; maxLine: number; minSeconds: number; maxSeconds: number };
export const SUBTITLE_DEFAULTS: SubtitleOptions = { format: "auto", maxCps: 20, maxWpm: 180, maxLine: 42, minSeconds: 1, maxSeconds: 7 };
export function timestampMs(input: string, format: "srt" | "vtt"): number | null {
  const re = format === "srt" ? /^(\d{2,}):(\d{2}):(\d{2}),(\d{3})$/ : /^(?:(\d{2,}):)?(\d{2}):(\d{2})\.(\d{3})$/;
  const m = input.match(re); if (!m) return null;
  const hours = Number(m[1] ?? 0), minutes = Number(m[2]), seconds = Number(m[3]), milliseconds = Number(m[4]);
  if (minutes > 59 || seconds > 59) return null;
  const value = ((hours*60+minutes)*60+seconds)*1000+milliseconds;
  return Number.isSafeInteger(value) ? value : null;
}
function visibleText(line: string): string {
  // Used only for estimates; markup is NEVER rendered as HTML.
  return line.replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|nbsp|lrm|rlm);/g,(_,entity: string)=>({amp:"&",lt:"<",gt:">",nbsp:" ",lrm:"",rlm:""})[entity] ?? "");
}
function validSettings(settings: string): boolean {
  const seen = new Set<string>();
  const percent = (value: string) => /^\d+(?:\.\d+)?%$/.test(value) && Number(value.slice(0,-1)) <= 100;
  return settings.trim().split(/\s+/).filter(Boolean).every(token => {
    const split = token.indexOf(":"); if (split < 1) return false;
    const key = token.slice(0,split), value = token.slice(split+1); if (seen.has(key)) return false; seen.add(key);
    if (key === "vertical") return ["rl","lr"].includes(value);
    if (key === "align") return ["start","center","end","left","right"].includes(value);
    if (key === "size") return percent(value);
    if (key === "region") return !!value;
    if (key === "line") { const [n,a,...extra] = value.split(","); return !extra.length && (n === "auto" || /^-?\d+$/.test(n) || percent(n)) && (!a || ["start","center","end"].includes(a)); }
    if (key === "position") { const [n,a,...extra] = value.split(","); return !extra.length && percent(n) && (!a || ["line-left","center","line-right","auto"].includes(a)); }
    return false;
  });
}
export async function analyzeSubtitles(file: Blob, supplied: Partial<SubtitleOptions> = {}, onProgress?: ProgressFn): Promise<Analysis> {
  const o = { ...SUBTITLE_DEFAULTS, ...supplied };
  if (!["auto","srt","vtt"].includes(o.format) || [o.maxCps,o.maxWpm,o.maxLine,o.minSeconds,o.maxSeconds].some(n => !Number.isFinite(n)) ||
    o.maxCps < 1 || o.maxCps > 1000 || o.maxWpm < 1 || o.maxWpm > 5000 || !Number.isInteger(o.maxLine) || o.maxLine < 1 || o.maxLine > 10000 ||
    o.minSeconds < 0 || o.maxSeconds <= 0 || o.maxSeconds > 3600 || o.minSeconds > o.maxSeconds) throw new UtilityError("BAD_SETTINGS");
  const d = new Diagnostics(); let format: "srt" | "vtt" = o.format === "vtt" ? "vtt" : "srt";
  let firstBlock = true, cues = 0, validCues = 0, totalDurationMs = 0, maxCps = 0, maxWpm = 0, previousStart = -1, maxEnd = -1, lastNumber = 0;
  let buffer = "", block: string[] = [], blockSize = 0, lineNumber = 0, blockStart = 1;
  const cuePreview: { cue: number; startMs: number; endMs: number; cps: number; wpm: number }[] = [];
  const processBlock = () => {
    if (!block.length) return;
    const lines = block; block = []; blockSize = 0;
    if (firstBlock) {
      firstBlock = false;
      if (o.format === "auto") format = /^WEBVTT(?:[ \t]|$)/.test(lines[0]) ? "vtt" : "srt";
      if (format === "vtt") {
        if (!/^WEBVTT(?:[ \t].*)?$/.test(lines[0]) || lines[0].includes("-->")) d.add("VTT_HEADER", "error", { row: blockStart });
        if (lines.slice(1).some(line => line.includes("-->"))) d.add("VTT_HEADER_GAP", "error", { row: blockStart });
        return;
      }
    }
    if (format === "vtt" && /^NOTE(?:[ \t]|$)/.test(lines[0])) return;
    if (format === "vtt" && ["STYLE","REGION"].includes(lines[0])) {
      if (cues > 0) d.add("VTT_BLOCK_ORDER", "error", { row: blockStart });
      d.add("VTT_STYLE_UNCHECKED", "info", { row: blockStart }); return;
    }
    cues++;
    if (cues > LIMITS.subtitleCues) throw new UtilityError("SUBTITLE_LIMIT");
    const location = { cue: cues, row: blockStart };
    let timeIndex = 0;
    if (format === "srt") {
      if (/^\d+$/.test(lines[0])) {
        const n = Number(lines[0]); if (!Number.isSafeInteger(n) || n !== lastNumber+1) d.add("SRT_NUMBER", "warning", location);
        lastNumber = n; timeIndex = 1;
      } else d.add("SRT_NUMBER", "warning", location);
    } else if (!lines[0].includes("-->")) timeIndex = 1;
    const timing = lines[timeIndex]?.match(/^(\S+)[ \t]+-->[ \t]+(\S+)(?:[ \t]+(.*))?$/);
    if (!timing) { d.add("SUBTITLE_TIMING", "error", location); return; }
    const start = timestampMs(timing[1],format), end = timestampMs(timing[2],format);
    if (start === null || end === null) { d.add("SUBTITLE_TIMESTAMP", "error", location); return; }
    if (end <= start) { d.add("SUBTITLE_DURATION", "error", location); return; }
    if (timing[3] && (format === "srt" || !validSettings(timing[3]))) d.add("VTT_SETTINGS", "warning", location);
    if (start < previousStart) d.add("SUBTITLE_ORDER", "error", location);
    if (start < maxEnd) d.add("SUBTITLE_OVERLAP", "warning", location);
    previousStart = start; maxEnd = Math.max(maxEnd,end); totalDurationMs = Math.max(totalDurationMs,end); validCues++;
    const payload = lines.slice(timeIndex+1);
    if (!payload.length || payload.every(line=>!line.trim())) d.add("SUBTITLE_EMPTY", "warning", location);
    if (payload.some(line=>line.includes("-->"))) d.add("SUBTITLE_MISSING_GAP", "error", location);
    const plain = payload.map(visibleText), text = plain.join(" ").trim();
    const seconds = (end-start)/1000, cps = Array.from(text).length/seconds, wpm = (text ? text.split(/\s+/u).length : 0)*60/seconds;
    maxCps = Math.max(maxCps,cps); maxWpm = Math.max(maxWpm,wpm);
    if (cps > o.maxCps) d.add("SUBTITLE_CPS", "warning", location);
    if (wpm > o.maxWpm) d.add("SUBTITLE_WPM", "warning", location);
    if (plain.some(line=>Array.from(line).length>o.maxLine)) d.add("SUBTITLE_LINE", "warning", location);
    if (seconds < o.minSeconds || seconds > o.maxSeconds) d.add("SUBTITLE_LENGTH", "warning", location);
    if (cuePreview.length < 100) cuePreview.push({cue:cues,startMs:start,endMs:end,cps,wpm});
  };
  const line = (text: string) => {
    lineNumber++;
    if (!text.trim()) { processBlock(); blockStart = lineNumber+1; return; }
    block.push(text); blockSize += text.length;
    if (blockSize > LIMITS.subtitleBlockCharacters) throw new UtilityError("SUBTITLE_BLOCK_LIMIT");
  };
  // Normalize CR and CRLF incrementally without mistaking chunk boundaries for empty lines.
  let pendingCR = false;
  const feed = (text: string) => {
    for (const c of text) {
      if (pendingCR) { pendingCR = false; if (c === "\n") continue; }
      if (c === "\r" || c === "\n") { line(buffer); buffer = ""; pendingCR = c === "\r"; }
      else { buffer += c; if (buffer.length > LIMITS.subtitleBlockCharacters) throw new UtilityError("SUBTITLE_BLOCK_LIMIT"); }
    }
  };
  try {
    const scan = await scanText(file,{maxBytes:LIMITS.subtitleBytes,strict:true,encoding:o.format === "vtt" ? "utf-8" : "auto",onText:feed,onProgress});
    if (buffer) line(buffer); processBlock();
    addTextDiagnostics(scan,d);
    if (format === "vtt" && scan.encoding !== "utf-8") d.add("VTT_UTF8", "error");
  } catch (error) {
    if (!(error instanceof UtilityError)) throw error;
    d.add(error.code,"error"); return d.result("subtitles",{format,cues,validCues},o,false);
  }
  if (!cues) d.add("SUBTITLE_NO_CUES","error");
  return d.result("subtitles",{format,cues,validCues,totalDurationMs,maxCps,maxWpm},o,true,{cuePreview});
}
