export const MAX_FILES = 20000;
export type SelectedFile = { file: File; label: string };
export type DuplicateGroup = { size: number; paths: string[] };
export type DuplicateResult = {
  selected: number; candidates: number; hashed: number; uniqueSize: number;
  groups: DuplicateGroup[]; errors: string[]; extraBytes: number;
};
export type Progress = { bytes: number; totalBytes: number; done: number; totalFiles: number };
export type Request = { mode: 'duplicates'; files: SelectedFile[] } | { mode: 'checksum'; file: File };
export type Reply = { type: 'progress'; progress: Progress } | { type: 'duplicates'; result: DuplicateResult } | { type: 'checksum'; hash: string } | { type: 'error'; message: string };
export type HashFile = (file: File, onBytes: (bytes: number) => void) => Promise<string>;

export function normalizeExpected(value: string): string | null {
  const clean = value.trim();
  return /^[a-f0-9]{64}$/i.test(clean) ? clean.toLowerCase() : null;
}

export function checksumStatus(actual: string, expected: string) {
  if (!expected.trim()) return 'no-reference';
  const normalized = normalizeExpected(expected);
  if (!normalized) return 'invalid';
  return normalized === actual.toLowerCase() ? 'match' : 'mismatch';
}

export async function findDuplicates(files: SelectedFile[], hash: HashFile, progress: (p: Progress) => void): Promise<DuplicateResult> {
  if (files.length < 2 || files.length > MAX_FILES) throw new Error(`Select 2 to ${MAX_FILES.toLocaleString()} accessible files.`);
  const sizes = new Map<number, SelectedFile[]>();
  for (const item of files) {
    const group = sizes.get(item.file.size);
    if (group) group.push(item); else sizes.set(item.file.size, [item]);
  }
  const candidates = [...sizes.values()].filter(group => group.length > 1).flat();
  const totalBytes = candidates.reduce((sum, item) => sum + item.file.size, 0);
  const hashes = new Map<string, DuplicateGroup>();
  const errors: string[] = [];
  let hashed = 0, done = 0, bytes = 0;
  const update = () => progress({ bytes, totalBytes, done, totalFiles: candidates.length });
  update();
  for (const item of candidates) {
    try {
      const digest = await hash(item.file, count => { bytes += count; update(); });
      const key = `${item.file.size}:${digest}`;
      const group = hashes.get(key);
      if (group) group.paths.push(item.label);
      else hashes.set(key, { size: item.file.size, paths: [item.label] });
      hashed++;
    } catch { errors.push(item.label); }
    done++;
    update();
  }
  const groups = [...hashes.values()].filter(group => group.paths.length > 1)
    .sort((a, b) => (b.paths.length - 1) * b.size - (a.paths.length - 1) * a.size);
  const extraBytes = groups.reduce((sum, group) => sum + (group.paths.length - 1) * group.size, 0);
  return { selected: files.length, candidates: candidates.length, hashed, uniqueSize: files.length - candidates.length, groups, errors, extraBytes };
}
