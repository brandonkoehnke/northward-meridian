/** Browser-local discovery preferences. Only registered public tool slugs may be persisted. */
export const LIBRARY_KEY = 'nm:tool-library:v1';
export const LIBRARY_CHANGE = 'nm:tool-library-change';
export const RECENT_LIMIT = 12;
const FAVORITE_LIMIT = 200;
export type ToolLibrary = { version: 1; favorites: string[]; recentEnabled: boolean; recent: string[] };
export type LibraryAction = { type: 'favorite' | 'visit'; slug: string } | { type: 'recent-enabled'; enabled: boolean } | { type: 'clear-recent' | 'clear-favorites' };
export const emptyLibrary = (): ToolLibrary => ({ version: 1, favorites: [], recentEnabled: false, recent: [] });
function ids(value: unknown[], known: ReadonlySet<string>, limit: number): string[] {
  return [...new Set(value.filter((x): x is string => typeof x === 'string' && known.has(x)))].slice(0, limit);
}
export function parseLibrary(raw: string, known: ReadonlySet<string>): ToolLibrary {
  if (!raw || raw.length > 32768) return emptyLibrary();
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).sort().join(',') !== 'favorites,recent,recentEnabled,version' || v.version !== 1 || typeof v.recentEnabled !== 'boolean' || !Array.isArray(v.favorites) || !Array.isArray(v.recent)) return emptyLibrary();
    return {version: 1, favorites: ids(v.favorites, known, FAVORITE_LIMIT), recentEnabled: v.recentEnabled, recent: v.recentEnabled ? ids(v.recent, known, RECENT_LIMIT) : []};
  } catch { return emptyLibrary(); }
}
export function changeLibrary(state: ToolLibrary, action: LibraryAction, known: ReadonlySet<string>): ToolLibrary {
  // Sanitize even externally supplied state; no arbitrary route or input values survive.
  const current = parseLibrary(JSON.stringify(state), known);
  switch (action.type) {
    case 'favorite':
      if (!known.has(action.slug)) return current;
      return {...current, favorites: current.favorites.includes(action.slug) ? current.favorites.filter(s => s !== action.slug) : [...current.favorites, action.slug].slice(0, FAVORITE_LIMIT)};
    case 'visit':
      if (!current.recentEnabled || !known.has(action.slug)) return current;
      return {...current, recent: [action.slug, ...current.recent.filter(s => s !== action.slug)].slice(0, RECENT_LIMIT)};
    case 'recent-enabled': return {...current, recentEnabled: action.enabled, recent: action.enabled ? current.recent : []};
    case 'clear-recent': return {...current, recent: []};
    case 'clear-favorites': return {...current, favorites: []};
  }
}
export function writeLibrary(storage: Pick<Storage, 'getItem' | 'setItem'>, action: LibraryAction, known: ReadonlySet<string>): boolean {
  try {
    if ((action.type === 'favorite' || action.type === 'visit') && !known.has(action.slug)) return false;
    const current = parseLibrary(storage.getItem(LIBRARY_KEY) ?? '', known);
    if (action.type === 'favorite' && !current.favorites.includes(action.slug) && current.favorites.length >= FAVORITE_LIMIT) return false;
    const next = changeLibrary(current, action, known);
    // Visiting without opt-in must not create or repair storage.
    if (action.type === 'visit' && JSON.stringify(next) === JSON.stringify(current)) return true;
    const serialized = JSON.stringify(next);
    storage.setItem(LIBRARY_KEY, serialized);
    return storage.getItem(LIBRARY_KEY) === serialized;
  } catch { return false; }
}
export function normalizeToolSearch(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
export function matchesToolSearch(query: string, searchable: string): boolean {
  const text = normalizeToolSearch(searchable);
  return normalizeToolSearch(query).split(/\s+/).filter(Boolean).every(word => text.includes(word));
}
