import { localizedMetadata } from "@/lib/locale-metadata";

export const metadata = localizedMetadata("/es/contacto", "Contacto | Northward Meridian", "Envíe preguntas, correcciones, sugerencias o comentarios a Northward Meridian.");

export default function SpanishContactPage() {
  return (
    <main lang="es" className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <section className="mx-auto max-w-4xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">Contacto</p>
        <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-5xl">Nos gustaría conocer su opinión.</h1>
        <p className="mt-8 text-xl leading-9 text-[var(--muted)]">Sus preguntas, correcciones, sugerencias y comentarios son bienvenidos.</p>
        <div className="mt-16 rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-10">
          <h2 className="text-2xl font-semibold">Correo electrónico</h2>
          <p className="mt-4 text-lg"><a className="break-all text-[var(--accent)] underline" href="mailto:hello@northwardmeridian.com">hello@northwardmeridian.com</a></p>
          <p className="mt-8 leading-8 text-[var(--muted)]">Si encuentra un error en una guía o tiene una sugerencia para un tema futuro, nos gustaría saberlo. No envíe archivos privados ni datos personales de cuentas.</p>
        </div>
      </section>
    </main>
  );
}
