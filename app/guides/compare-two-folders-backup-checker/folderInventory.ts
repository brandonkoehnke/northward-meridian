export type Status = 'missing' | 'extra' | 'different' | 'pending' | 'match' | 'unreadable';
export type Row = { path: string; source?: File; backup?: File; status: Status };
export function inventory(files: File[]) {
  const map = new Map<string, File>();
  for (const file of files) {
    const path = file.webkitRelativePath.split('/').slice(1).join('/');
    if (!path || map.has(path)) throw new Error('Missing or repeated relative path. Select a folder again.');
    map.set(path, file);
  }
  return map;
}
export function compare(source: Map<string, File>, backup: Map<string, File>): Row[] {
  return Array.from(new Set([...source.keys(), ...backup.keys()])).sort().map(path => {
    const a = source.get(path), b = backup.get(path);
    return { path, source: a, backup: b, status: !a ? 'extra' : !b ? 'missing' : a.size !== b.size ? 'different' : 'pending' };
  });
}
