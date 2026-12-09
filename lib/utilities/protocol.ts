import type { Analysis, Encoding, Progress } from "./types.ts";
import type { CsvOptions } from "./csv.ts";
import type { PathOptions } from "./filenames.ts";
import type { SubtitleOptions } from "./subtitles.ts";
export type Job =
  | { kind: "csv"; file: Blob; options: CsvOptions }
  | { kind: "text"; file: Blob; encoding: Encoding }
  | { kind: "filenames"; paths: string | string[]; options: PathOptions }
  | { kind: "metadata" | "photo-dimensions"; file: Blob }
  | { kind: "subtitles"; file: Blob; options: SubtitleOptions };
export type Request = { id: number; job: Job };
export type Reply = { id: number; type: "progress"; progress: Progress }
  | { id: number; type: "result"; result: Analysis }
  | { id: number; type: "error"; code: string };
