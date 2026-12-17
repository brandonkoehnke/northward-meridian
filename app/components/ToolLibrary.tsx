"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { emptyLibrary, LIBRARY_KEY, LIBRARY_CHANGE, parseLibrary, writeLibrary, type LibraryAction, type ToolLibrary } from "@/lib/tool-library";

export type LibraryLocale = "en" | "es";
export type LibraryEntry = { slug: string; href: string; locale: LibraryLocale; name: string };
const copy = {
  en: {save:"Save tool", saved:"Saved", failed:"Could not save your choice in this browser.", unavailable:"Browser storage is unavailable. Search and tools still work.", directory:"Find more tools", local:"Saved on this browser only."},
  es: {save:"Guardar herramienta", saved:"Guardada", failed:"No se pudo guardar su elección en este navegador.", unavailable:"El almacenamiento del navegador no está disponible. Puede buscar y usar las herramientas.", directory:"Buscar más herramientas", local:"Solo en este navegador."},
};
export const libraryButton = "min-h-11 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] disabled:opacity-60";
function subscribe(listener: () => void) {
  window.addEventListener(LIBRARY_CHANGE, listener);
  window.addEventListener("storage", listener);
  window.addEventListener("pageshow", listener);
  return () => { window.removeEventListener(LIBRARY_CHANGE, listener); window.removeEventListener("storage", listener); window.removeEventListener("pageshow", listener); };
}
function snapshot(): string | null {
  try { return window.localStorage.getItem(LIBRARY_KEY) ?? ""; } catch { return null; }
}
const serverSnapshot = (): undefined => undefined;
const Context = createContext<{state: ToolLibrary; available: boolean; unavailable: boolean; update: (action: LibraryAction) => boolean}>( {state: emptyLibrary(), available: false, unavailable: false, update: () => false} );
export function useToolLibrary() { return useContext(Context); }
function mutate(action: LibraryAction, known: ReadonlySet<string>): boolean {
  try {
    const ok = writeLibrary(window.localStorage, action, known);
    if (ok) window.dispatchEvent(new Event(LIBRARY_CHANGE));
    return ok;
  } catch { return false; }
}
export function ToolLibraryProvider({ inventory, children }: {inventory: readonly LibraryEntry[]; children: ReactNode}) {
  const known = useMemo(() => new Set(inventory.map(g => g.slug)), [inventory]);
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, snapshot, serverSnapshot);
  const state = useMemo(() => raw == null ? emptyLibrary() : parseLibrary(raw, known), [raw, known]);
  const pathname = usePathname();
  // Record only an actual registered route visit, never a prefetch, query, hash or input interaction.
  useEffect(() => {
    const tool = inventory.find(g => g.href === pathname);
    if (tool) mutate({type:"visit", slug:tool.slug}, known);
  }, [pathname, inventory, known]);
  return <Context.Provider value={{state, available: raw != null, unavailable: raw === null, update: action => mutate(action, known)}}>{children}</Context.Provider>;
}
export function FavoriteButton({ slug, name, language, onRemoved }: {slug: string; name: string; language: LibraryLocale; onRemoved?: () => void}) {
  const {state, available, update} = useToolLibrary();
  const [failed, setFailed] = useState(false);
  const text = copy[language], saved = state.favorites.includes(slug);
  return <div className="min-w-0"><button type="button" disabled={!available} aria-label={`${text.save}: ${name}`} aria-pressed={saved} onClick={() => { const ok = update({type:"favorite", slug}); setFailed(!ok); if (ok && saved) onRemoved?.(); }} className={`${libraryButton} ${saved ? "border-[var(--accent)] text-[var(--accent)]" : ""}`}><span aria-hidden="true">{saved ? "★" : "☆"}</span> {text.save}</button>{saved && <span aria-hidden="true" className="ml-2 text-xs font-medium text-[var(--accent)]">{text.saved}</span>}{failed && <p role="status" className="mt-1 text-xs">{text.failed}</p>}</div>;
}
export function ToolVisitControls({ inventory }: {inventory: readonly LibraryEntry[]}) {
  const pathname = usePathname();
  const entry = inventory.find(g => g.href === pathname);
  const {unavailable} = useToolLibrary();
  if (!entry) return null;
  const text = copy[entry.locale];
  return <div lang={entry.locale} data-nm-tool-library-guide className="border-b border-[var(--border)] bg-[var(--background)]"><div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-5 py-2 sm:px-6"><FavoriteButton key={entry.slug} slug={entry.slug} name={entry.name} language={entry.locale}/><span className="text-xs text-[var(--muted)]">{unavailable ? text.unavailable : text.local}</span><Link href={entry.locale === "es" ? "/es/herramientas" : "/tools"} prefetch={false} className="text-sm font-semibold text-[var(--accent)] underline">{text.directory}</Link></div></div>;
}
