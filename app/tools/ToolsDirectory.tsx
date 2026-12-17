"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { taskFilters } from "@/lib/tool-discovery";
import { matchesToolSearch, RECENT_LIMIT } from "@/lib/tool-library";
import { FavoriteButton, libraryButton, useToolLibrary, type LibraryLocale } from "@/app/components/ToolLibrary";

export type DirectoryTool = { slug: string; taskIds: string[]; name: string; category: string; description: string; searchText: string; href: string };
export type DirectoryGroup = { id: string; title: string; description: string; tools: DirectoryTool[] };
const topics = ["All topics", "Technology", "Personal Finance", "Career", "Automotive", "Home & Living", "Travel", "Engineering", "Education", "Other"];
function topicFor(category: string, language: LibraryLocale) {
  if (language === "es") return category;
  if (["Home", "Home & Living", "Household"].includes(category)) return "Home & Living";
  return topics.includes(category) ? category : "Other";
}
const spanishTasks: Record<string, string> = {"file-preflight":"Revisar archivos antes de importarlos o moverlos", "photo-media":"Revisar fotos y archivos multimedia", "backup-migration":"Revisar copias de seguridad o exportaciones", connectivity:"Resolver problemas de conexión y almacenamiento", delivery:"Entender el estado de una entrega", "job-change":"Comparar empleos y remuneración"};
const copy = {
  en: {search:"Search tools", placeholder:"Search tools, calculators, or topics...", topic:"Filter by topic", allTopics:"All topics", task:"Filter by task", allTasks:"All tasks", type:"Filter by tool type", allTypes:"All tool types", view:"Your tools", all:"All tools", favorites:"Saved tools", recent:"Recently visited tools", settings:"Local tool library settings", remember:"Remember recently visited tools", clearRecent:"Clear recent tools", clearFavorites:"Clear all saved tools", local:`Saved tools and up to ${RECENT_LIMIT} recent tool routes stay in this browser, across languages. History is off until enabled; it records guide visits, not tool results. Clearing or disabling history does not affect analytics or saved tools.`, taskNote:"Task filters are selected workflows, not an exhaustive topic list. Choose All tasks to see the full library.", clear:"Clear filters", empty:"No matching tools. Try a different search or clear the filters.", emptySaved:"No saved tools match in this language. Save tools from their cards or guide pages, or clear filters.", emptyRecent:"No recent tools match in this language. Enable history and visit a tool guide, or clear filters.", unavailable:"Browser storage is unavailable. Search and tools still work.", failed:"Could not save your choice in this browser.", open:"Open tool", read:"Read the guide", types:"Tool types", noScript:"Search, filters and the local library require JavaScript. All tool links are available below."},
  es: {search:"Buscar herramientas", placeholder:"Buscar herramientas, calculadoras o temas…", topic:"Filtrar por tema", allTopics:"Todos los temas", task:"Filtrar por tarea", allTasks:"Todas las tareas", type:"Filtrar por tipo", allTypes:"Todos los tipos", view:"Sus herramientas", all:"Todas las herramientas", favorites:"Herramientas guardadas", recent:"Herramientas visitadas recientemente", settings:"Ajustes de la biblioteca local", remember:"Recordar herramientas visitadas recientemente", clearRecent:"Borrar historial reciente", clearFavorites:"Borrar todas las herramientas guardadas", local:`Las herramientas guardadas y hasta ${RECENT_LIMIT} rutas recientes permanecen en este navegador, en ambos idiomas. El historial está desactivado hasta que lo habilite; registra visitas a guías, no resultados. Borrar o desactivar el historial no afecta la analítica ni las herramientas guardadas.`, taskNote:"Los filtros por tarea son selecciones de flujos de trabajo. Elija Todas las tareas para ver la biblioteca completa.", clear:"Borrar filtros", empty:"No hay herramientas que coincidan. Pruebe otra búsqueda o borre los filtros.", emptySaved:"No hay herramientas guardadas que coincidan en este idioma. Guarde herramientas desde sus tarjetas o guías, o borre los filtros.", emptyRecent:"No hay herramientas recientes que coincidan en este idioma. Habilite el historial y visite una guía, o borre los filtros.", unavailable:"El almacenamiento del navegador no está disponible. Puede buscar y usar las herramientas.", failed:"No se pudo guardar su elección en este navegador.", open:"Abrir herramienta", read:"Leer la guía", types:"Tipos de herramientas", noScript:"La búsqueda, los filtros y la biblioteca local requieren JavaScript. Los enlaces a todas las herramientas aparecen abajo."},
};
const field = "mt-2 block w-full min-w-0 rounded-lg border border-[var(--border)] bg-white px-3 py-3 font-normal focus-visible:outline-2 focus-visible:outline-[var(--accent)]";
const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function ToolsDirectory({ groups, language = "en" }: { groups: DirectoryGroup[]; language?: LibraryLocale }) {
  const hydrated = useSyncExternalStore(
    subscribeHydration, clientSnapshot, serverSnapshot
  );
  const text = copy[language];
  const {state, available, unavailable, update} = useToolLibrary();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("All topics");
  const [task, setTask] = useState("all");
  const [type, setType] = useState("all");
  const [view, setView] = useState("all");
  const [failed, setFailed] = useState(false);
  const viewControl = useRef<HTMLSelectElement>(null);
  const allTools = groups.flatMap(g => g.tools);
  const topicOptions = language === "en" ? topics.slice(1) : [...new Set(allTools.map(t => t.category))].sort((a,b) => a.localeCompare(b,"es"));
  const tasks = language === "en" ? taskFilters : taskFilters.filter(t => allTools.some(g => g.taskIds.includes(t.id)));
  const effectiveView = available ? view : "all";
  const filtered = groups.filter(g => type === "all" || g.id === type).map(group => ({...group, tools: group.tools.filter(tool => {
    const category = topicFor(tool.category, language);
    return (topic === "All topics" || category === topic) && (task === "all" || tool.taskIds.includes(task)) &&
      (effectiveView === "all" || (effectiveView === "favorites" ? state.favorites : state.recent).includes(tool.slug)) &&
      matchesToolSearch(query, [tool.name, tool.category, category, tool.description, tool.searchText, group.title].join(" "));
  })})).filter(group => group.tools.length > 0);
  const recentTools = effectiveView === "recent" ? filtered.flatMap(g => g.tools).sort((a,b) => state.recent.indexOf(a.slug) - state.recent.indexOf(b.slug)) : [];
  const visible = effectiveView === "recent" && recentTools.length ? [{id:"recent-tools",title:text.recent,description:"",tools:recentTools}] : filtered;
  const total = allTools.length, count = visible.reduce((sum, group) => sum + group.tools.length, 0);
  const active = query.length > 0 || topic !== "All topics" || task !== "all" || type !== "all" || view !== "all";
  const clear = () => { setQuery(""); setTopic("All topics"); setTask("all"); setType("all"); setView("all"); };
  return (
    <div data-nm-tool-directory={language}>
      <div data-nm-directory-filters className="mt-8 min-w-0 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-6">
        <noscript><p className="mb-4 text-sm">{text.noScript}</p></noscript>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block min-w-0 text-sm font-semibold lg:col-span-2">{text.search}
            <input disabled={!hydrated} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={text.placeholder} className={field} />
          </label>
          <label className="block min-w-0 text-sm font-semibold">{text.view}
            <select aria-label={text.view} ref={viewControl} value={effectiveView} disabled={!available} onChange={event => setView(event.target.value)} className={field}>
              <option value="all">{text.all}</option><option value="favorites">{text.favorites}</option><option value="recent">{text.recent}</option>
            </select>
          </label>
          <label className="block min-w-0 text-sm font-semibold">{text.topic}
            <select disabled={!hydrated} aria-label={text.topic} value={topic} onChange={event => setTopic(event.target.value)} className={field}>
              <option value="All topics">{text.allTopics}</option>{topicOptions.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="block min-w-0 text-sm font-semibold">{text.type}
            <select disabled={!hydrated} aria-label={text.type} value={type} onChange={event => setType(event.target.value)} className={field}>
              <option value="all">{text.allTypes}</option>{groups.map(group => <option key={group.id} value={group.id}>{group.title}</option>)}
            </select>
          </label>
          <label className="block min-w-0 text-sm font-semibold">{text.task}
            <select disabled={!hydrated} aria-label={text.task} value={task} onChange={event => setTask(event.target.value)} className={field}>
              <option value="all">{text.allTasks}</option>{tasks.map(item => <option key={item.id} value={item.id}>{language === "es" ? spanishTasks[item.id] : item.label}</option>)}
            </select>
          </label>
        </div>
        <p className="mt-3 text-xs text-[var(--muted)]">{text.taskNote}</p>
        <details className="mt-4 rounded-lg border border-[var(--border)] p-3" data-nm-library-settings>
          <summary className="cursor-pointer text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]">{text.settings}</summary>
          <p className="my-3 text-sm leading-6 text-[var(--muted)]">{text.local}</p>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={state.recentEnabled} disabled={!available} onChange={event => setFailed(!update({type:"recent-enabled",enabled:event.target.checked}))} />{text.remember}</label>
          <div className="mt-2 flex flex-wrap gap-2"><button type="button" disabled={!available} className={libraryButton} onClick={() => setFailed(!update({type:"clear-recent"}))}>{text.clearRecent}</button><button type="button" disabled={!available} className={libraryButton} onClick={() => setFailed(!update({type:"clear-favorites"}))}>{text.clearFavorites}</button></div>
        </details>
        {unavailable && <p role="status" className="mt-2 text-sm">{text.unavailable}</p>}{failed && <p role="status" className="mt-2 text-sm">{text.failed}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm text-[var(--muted)]">{language === "es" ? `Mostrando ${count} de ${total} herramientas` : `Showing ${count} of ${total} tools`}</p>
          {active && <button type="button" onClick={clear} className={libraryButton}>{text.clear}</button>}
        </div>
      </div>
      {count === 0 && <p className="mt-8 rounded-xl border border-[var(--border)] bg-white p-6">{effectiveView === "favorites" ? text.emptySaved : effectiveView === "recent" ? text.emptyRecent : text.empty}</p>}
      <nav aria-label={text.types} className="mt-8 flex flex-wrap gap-3">
        {visible.map(group => <a key={group.id} href={`#${group.id}`} className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold hover:text-[var(--accent)]">{group.title} ({group.tools.length})</a>)}
      </nav>
      {visible.map(group => (
        <section key={group.id} id={group.id} className="mt-12 scroll-mt-28" aria-labelledby={`${group.id}-heading`}>
          <h2 id={`${group.id}-heading`} className="text-2xl font-bold tracking-tight md:text-3xl">{group.title}</h2>
          {group.description && <p className="mt-3 text-[var(--muted)]">{group.description}</p>}
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.tools.map(guide => (
              <article key={guide.slug} className="flex min-w-0 flex-col rounded-2xl border border-[var(--border)] bg-white p-5 transition-colors hover:border-[var(--accent)] sm:p-6">
                <Link href={guide.href} prefetch={false} data-nm-directory-entry={`tools-${language}`} className="group flex flex-1 flex-col rounded focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">{guide.category}</p>
                  <h3 className="mt-3 break-words text-xl font-semibold tracking-tight">{guide.name}</h3>
                  <p className="mb-5 mt-3 flex-1 text-sm leading-7 text-[var(--muted)]">{guide.description}</p>
                  <span className="text-sm font-semibold text-[var(--accent)] group-hover:underline">{text.open} <span aria-hidden="true">→</span></span>
                </Link>
                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-3"><FavoriteButton slug={guide.slug} name={guide.name} language={language} onRemoved={effectiveView === "favorites" ? () => viewControl.current?.focus() : undefined}/>{language === "es" && <Link href={guide.href.split("#")[0]} prefetch={false} className="text-sm font-medium text-[var(--muted)] underline">{text.read}</Link>}</div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
