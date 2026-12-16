import Link from "next/link";
import { getGuidesByLocale } from "@/lib/guides";

const spanishGuides = getGuidesByLocale("es");
const spanishTools = spanishGuides.filter(guide => guide.tool);
const toolTypes = { calculator: "Calculadora", utility: "Herramienta", "decision-check": "Guía de decisión" } as const;

export default function SpanishDirectory({ tools = false }: { tools?: boolean }) {
  const entries = tools ? spanishTools : spanishGuides;
  return (
    <main lang="es" className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">{tools ? "Herramientas" : "Guías"}</p>
        <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">{tools ? "Herramientas y calculadoras gratuitas." : "Guías de decisiones en español."}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--muted)]">{tools ? "Compare costos, revise archivos y evalúe alternativas con herramientas interactivas. Cada herramienta incluye una explicación práctica." : "Entienda sus opciones, compare costos y evalúe decisiones cotidianas en Estados Unidos con nuestras guías independientes."}</p>
        <p className="mt-5 text-sm font-semibold">{entries.length} {tools ? "herramientas" : "guías de decisión"}</p>
        <p className="mt-3 text-sm text-[var(--muted)]">La biblioteca en español sigue creciendo. <Link href={tools ? "/tools" : "/guides"} lang="en" className="font-semibold text-[var(--accent)] underline">{tools ? "Tools in English" : "Guides in English"}</Link></p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {entries.map(guide => (
            <article key={guide.href} className="min-w-0 rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">{guide.category}{guide.tool ? ` · ${toolTypes[guide.tool.type]}` : ""}</p>
              <h2 className="mt-4 break-words text-2xl font-semibold tracking-tight">{tools && guide.tool ? guide.tool.name : guide.title}</h2>
              <p className="mt-4 leading-7 text-[var(--muted)]">{tools ? guide.tool?.description ?? guide.description : guide.description}</p>
              {tools && guide.tool ? (
                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
                  <Link href={`${guide.href}#${guide.tool.anchor}`} prefetch={false} data-nm-directory-entry="tools-es" className="font-semibold text-[var(--accent)] underline">Abrir herramienta →</Link>
                  <Link href={guide.href} prefetch={false} className="text-sm font-medium text-[var(--muted)] underline">Leer la guía</Link>
                </div>
              ) : (
                <Link href={guide.href} prefetch={false} data-nm-directory-entry="guides-es" className="mt-6 inline-block font-semibold text-[var(--accent)] underline">Leer la guía →</Link>
              )}
            </article>
          ))}
        </div>
        <p className="mt-12 border-t border-[var(--border)] pt-6 text-[var(--muted)]"><Link href={tools ? "/es/guias" : "/es/herramientas"} className="font-semibold text-[var(--accent)] underline">{tools ? "Explorar todas las guías" : "Explorar todas las herramientas"}</Link></p>
      </section>
    </main>
  );
}
