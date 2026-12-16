import { localizedMetadata } from "@/lib/locale-metadata";

export const metadata = localizedMetadata("/es/terminos", "Términos de uso y limitaciones | Northward Meridian", "Información educativa, limitaciones, enlaces externos y derechos de autor de Northward Meridian.");

export default function SpanishTermsPage() {
  return (
    <main lang="es" className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <section className="mx-auto max-w-4xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">Términos de uso</p>
        <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-5xl">Términos y aviso de responsabilidad</h1>
        <p className="mt-8 text-xl leading-9 text-[var(--muted)]">Al utilizar Northward Meridian, usted acepta los siguientes términos.</p>
        <div className="mt-16 space-y-12">
          <section>
            <h2 className="text-2xl font-semibold">Información educativa</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Northward Meridian publica información educativa destinada a ayudar a los lectores a comprender mejor distintos temas y evaluar decisiones.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">No constituye asesoramiento profesional</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">La información publicada en Northward Meridian no debe considerarse asesoramiento financiero, legal, tributario, contable, de inversión ni profesional individualizado. Tome decisiones según sus propias circunstancias y, cuando corresponda, consulte a un profesional calificado.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Exactitud</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Northward Meridian procura proporcionar información precisa y actualizada. Sin embargo, las regulaciones, los precios, los productos, los beneficios y las políticas cambian con el tiempo. No se ofrece garantía de integridad, exactitud ni vigencia de la información.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Enlaces externos</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Northward Meridian puede enlazar a sitios web de terceros como referencia o por conveniencia. Northward Meridian no es responsable del contenido, las políticas ni las prácticas de los sitios externos.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Derechos de autor</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Salvo indicación en contrario, todo el contenido original publicado por Northward Meridian está protegido por derechos de autor. Se requiere permiso para reproducir o volver a publicar partes sustanciales del contenido.</p>
          </section>
          <section className="rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">Información importante</p>
            <p className="mt-8 text-lg leading-8">Northward Meridian proporciona información educativa para ayudar a los lectores a comprender opciones, evaluar ventajas y desventajas y tomar decisiones informadas.</p>
            <p className="mt-6 leading-8 text-[var(--muted)]">Nada de lo publicado en este sitio debe interpretarse como asesoramiento financiero, legal, tributario, contable o de inversión personalizado. Antes de tomar decisiones financieras importantes, considere consultar a un profesional calificado que conozca su situación específica.</p>
          </section>
        </div>
      </section>
    </main>
  );
}
