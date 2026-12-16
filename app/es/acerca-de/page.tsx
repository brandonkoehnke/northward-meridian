import Link from "next/link";
import { localizedMetadata } from "@/lib/locale-metadata";

export const metadata = localizedMetadata("/es/acerca-de", "Acerca de Northward Meridian: fundador y metodología", "Conozca al fundador Brandon Koehnke y cómo investigamos, desarrollamos y probamos nuestras herramientas de decisiones.");

export default function SpanishAboutPage() {
  return (
    <main lang="es" className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "AboutPage", url: "https://www.northwardmeridian.com/es/acerca-de", inLanguage: "es", about: { "@id": "https://www.northwardmeridian.com/#organization", "@type": "Organization", name: "Northward Meridian", founder: { "@id": "https://www.northwardmeridian.com/about#founder", "@type": "Person", name: "Brandon Koehnke" } } }) }} />
      <section className="mx-auto max-w-4xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">Acerca de Northward Meridian</p>
        <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-6xl">Ayudamos a las personas a tomar mejores decisiones.</h1>
        <p className="mt-8 text-xl leading-9 text-[var(--muted)]">Northward Meridian existe para ayudarle a entender decisiones complejas mediante orientación práctica, investigación cuidadosa y herramientas interactivas.</p>
        <div className="mt-20 space-y-12 text-lg leading-8">
          <section>
            <h2 className="text-2xl font-semibold tracking-tight">Nuestra filosofía</h2>
            <p className="mt-4">La mayoría de las personas no necesitan más información, sino mejores métodos para tomar decisiones. Northward Meridian se basa en esa idea.</p>
            <p className="mt-4">Cada guía busca responder una pregunta concreta, presentar las opciones con imparcialidad, explicar las ventajas y desventajas importantes y ofrecer una recomendación práctica respaldada por evidencia.</p>
          </section>
          <section id="founder" className="scroll-mt-24">
            <h2 className="text-2xl font-semibold tracking-tight">Conozca al fundador</h2>
            <p className="mt-4">Soy Brandon Koehnke, fundador de Northward Meridian. Tengo títulos universitarios en ingeniería mecánica e ingeniería eléctrica de Messiah University y una maestría en administración de empresas (MBA) en liderazgo organizacional de Eastern University. Mi experiencia profesional es en ingeniería de sistemas automatizados.</p>
            <p className="mt-4">Siempre me ha interesado entender cómo funcionan las cosas y encontrar mejores maneras de resolver problemas. Ya sea al resolver un problema técnico, comparar compras o tomar decisiones financieras, suelo investigar los detalles y hacer cálculos antes de decidir.</p>
            <p className="mt-4">Creé Northward Meridian para hacer esa información más accesible. Muchas herramientas surgieron de preguntas que yo mismo tenía o de problemas que pensé que podían resolverse con mayor facilidad.</p>
            <p className="mt-4">Mi objetivo es ofrecer recursos prácticos y directos que ayuden a tomar decisiones con mayor confianza.</p>
          </section>
          <section id="methodology" className="scroll-mt-24">
            <h2 className="text-2xl font-semibold tracking-tight">Nuestra metodología</h2>
            <p className="mt-4">Combinamos investigación cuidadosa, análisis estructurado y métodos prácticos para producir guías claras, equilibradas y útiles.</p>
            <p className="mt-4">Northward Meridian es el editor responsable. Damos prioridad a la documentación primaria cuando está disponible y desarrollamos herramientas basadas en modelos explícitos. Distinguimos las reglas documentadas, los supuestos ingresados por el usuario y las estimaciones. Al hacer cambios sustanciales, actualizamos la fecha de la guía y revisamos las fuentes y el comportamiento del modelo afectado.</p>
            <p className="mt-4">Procuramos que nuestras herramientas y guías sean precisas, fiables y estén respaldadas por fuentes creíbles. Probamos los cálculos con situaciones representativas y explicamos los supuestos y las limitaciones que pueden afectar los resultados.</p>
            <p className="mt-4">Como las circunstancias individuales varían, nuestras herramientas ayudan a tomar decisiones informadas, pero no garantizan resultados específicos. Verifique los detalles importantes con fuentes oficiales, contratos o documentación del fabricante.</p>
            <p className="mt-4">Nuestros recursos ofrecen información general y no sustituyen el asesoramiento financiero, legal o de ingeniería individualizado. Consulte nuestros <Link href="/es/terminos" className="font-semibold text-[var(--accent)] underline">términos de uso</Link> para obtener más información.</p>
            <p className="mt-4">Si encuentra un error, <Link href="/es/contacto" className="font-semibold text-[var(--accent)] underline">contáctenos</Link> con la guía y un ejemplo que no incluya información sensible. No envíe archivos privados ni datos personales de cuentas.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold tracking-tight">Qué encontrará aquí</h2>
            <ul className="mt-6 list-disc space-y-3 pl-6"><li>Guías para decisiones cotidianas y profesionales.</li><li>Métodos prácticos para evaluar ventajas y desventajas.</li><li>Calculadoras interactivas, herramientas de diagnóstico y de procesamiento de archivos.</li><li>Fuentes transparentes y análisis original.</li></ul>
          </section>
          <section>
            <h2 className="text-2xl font-semibold tracking-tight">Nuestro compromiso</h2>
            <p className="mt-4">Nos comprometemos a publicar guías que respeten su tiempo. Buscamos presentar recomendaciones desde el principio, explicar el razonamiento con claridad, reconocer la incertidumbre y ayudarle a avanzar con confianza.</p>
          </section>
        </div>
      </section>
    </main>
  );
}
