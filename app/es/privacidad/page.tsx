import Link from "next/link";
import AnalyticsPreference from "@/app/components/AnalyticsPreference";
import { localizedMetadata } from "@/lib/locale-metadata";

export const metadata = localizedMetadata("/es/privacidad", "Política de privacidad | Northward Meridian", "Conozca cómo Northward Meridian maneja la analítica opcional, los datos locales y las preferencias de privacidad.");

export default function SpanishPrivacyPage() {
  return (
    <main lang="es" className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <section className="mx-auto max-w-4xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">Política de privacidad</p>
        <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-5xl">Su privacidad es importante.</h1>
        <p className="mt-8 text-xl leading-9 text-[var(--muted)]">Northward Meridian se compromete a respetar su privacidad y a ser transparente sobre la información que recopilamos.</p>
        <p className="mt-4 text-sm text-[var(--muted)]">Última actualización: 17 de diciembre de 2026.</p>
        <div className="mt-16 space-y-12">
          <section>
            <h2 className="text-2xl font-semibold">Información que recopilamos</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Si acepta la analítica opcional, Northward Meridian puede recopilar información de uso, como visitas a páginas, tipo de navegador, información del dispositivo y región geográfica general, mediante Google Analytics. La analítica puede usar cookies u otros identificadores; esta información no es necesariamente anónima. La utilizamos para comprender qué guías y herramientas son útiles.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Herramientas interactivas y analítica</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Nuestros eventos personalizados de guías registran acciones predefinidas (por ejemplo, iniciar una herramienta, mostrar un resultado, copiar o exportar un resultado correctamente, restablecer o seguir una guía relacionada) y el identificador público de la guía, el idioma y el tipo de herramienta. No incluyen cifras financieras ingresadas, respuestas seleccionadas, resultados calculados, nombres de archivos, rutas, contenido de archivos ni contenido del portapapeles. Las herramientas de archivos locales procesan los archivos seleccionados en el navegador. La analítica no necesita esos archivos para medir el uso. Visitar una guía o ver un resultado no demuestra que se haya resuelto un problema.</p>
            <p className="mt-4 leading-8 text-[var(--muted)]">Google Analytics también procesa datos habituales de uso de la web conforme a la <a className="font-semibold text-[var(--accent)] underline" href="https://policies.google.com/privacy?hl=es" rel="noopener noreferrer" target="_blank">política de privacidad de Google</a>. Puede utilizar los controles de privacidad del navegador o el <a className="font-semibold text-[var(--accent)] underline" href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer" target="_blank">complemento de inhabilitación de Google Analytics</a> para limitar la recopilación. Las implementaciones locales y de vista previa no cargan la etiqueta de analítica de producción. Las vistas de página y los eventos de guías controlados por el sitio usan rutas públicas conocidas sin parámetros de consulta ni fragmentos; el proveedor tiene sus propios procesos y configuraciones. Los enlaces de ejemplo solo contienen identificadores públicos fijos, no sus datos introducidos. Los parámetros no reconocidos bloquean la analítica controlada por el sitio en ese documento.</p>
            <p className="mt-4 leading-8 text-[var(--muted)]">La analítica opcional está desactivada de forma predeterminada. La etiqueta de Google no se carga hasta que acepte la analítica en este navegador y la configuración del sitio lo permita. El consentimiento para el almacenamiento publicitario, los datos de usuarios con fines publicitarios y la personalización de anuncios permanece denegado. Puede rechazar la analítica sin perder acceso a ninguna guía ni herramienta. Las preferencias se guardan en el almacenamiento local del navegador y no constituyen una cuenta ni un registro de consentimiento en nuestro servidor.</p>
            <div id="analytics-preferences" className="scroll-mt-28"><AnalyticsPreference language="es" /></div>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Biblioteca local de herramientas</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Al guardar una herramienta, almacenamos su identificador público en este navegador. El historial reciente está desactivado por defecto; si lo habilita, el navegador recuerda hasta 12 guías de herramientas visitadas recientemente en ambos idiomas. Esta función no guarda búsquedas, datos introducidos, resultados, nombres de archivos ni sus contenidos. La biblioteca no envía estas preferencias a la analítica ni a nuestro servidor. Puede borrar las herramientas guardadas o el historial, o desactivar el historial, en los ajustes de la <Link href="/es/herramientas" className="font-semibold text-[var(--accent)] underline">biblioteca de herramientas</Link>. Es independiente del consentimiento de analítica y de la medición habitual de visitas.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Cookies</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Northward Meridian utiliza el almacenamiento local del navegador para recordar las preferencias de analítica opcional y algunos ajustes de las herramientas. Si acepta la analítica, Google puede establecer cookies de analítica. Retirar el consentimiento detiene la medición futura controlada por el sitio, pero no elimina los datos previamente recopilados ni necesariamente borra las cookies existentes; puede eliminarlas mediante los controles del navegador.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Publicidad</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Northward Meridian puede mostrar publicidad en el futuro. Los socios publicitarios pueden utilizar cookies o tecnologías similares para mostrar y medir anuncios de acuerdo con sus propias políticas de privacidad.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Correo electrónico</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Si se comunica con Northward Meridian por correo electrónico, su mensaje y sus datos de contacto se utilizarán únicamente para responder a su consulta.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Servicios de terceros</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Northward Meridian puede utilizar servicios de terceros, como proveedores de analítica, publicidad, alojamiento o correo electrónico. Estos servicios pueden procesar información conforme a sus propias políticas de privacidad.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Actualizaciones de la política</h2>
            <p className="mt-4 leading-8 text-[var(--muted)]">Esta política de privacidad puede actualizarse periódicamente. Los cambios se reflejarán en esta página.</p>
            <p className="mt-4 leading-8 text-[var(--muted)]">Si tiene preguntas sobre esta política, <Link href="/es/contacto" className="font-semibold text-[var(--accent)] underline">contáctenos</Link>.</p>
          </section>
        </div>
      </section>
    </main>
  );
}
