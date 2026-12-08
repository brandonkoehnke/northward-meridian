import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import ListaCasillero from "./ListaCasillero";

const slug = "usps-paquete-casillero-sin-llave";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "USPS: paquete entregado en casillero sin llave";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url, languages: { en: `${site}/guides/usps-delivered-to-parcel-locker-no-key`, es: url } }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", locale: "es_US", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "es", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "lista-casillero-usps", label: "Lista de pasos" },
  { id: "significado", label: "Qué significa el estado" },
  { id: "revision", label: "Dónde buscar" },
  { id: "contacto", label: "Cuándo pedir ayuda" },
  { id: "mensaje", label: "Mensaje en inglés" },
  { id: "checklist", label: "Antes de contactar" },
  { id: "takeaways", label: "Puntos clave" },
  { id: "fuentes", label: "Fuentes" },
] as const;

export default function GuidePage() {
  return <div lang="es"><GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <div className="mx-auto max-w-4xl px-6 pt-6"><a lang="en" className="text-sm font-semibold text-[var(--accent)] underline" href="/guides/usps-delivered-to-parcel-locker-no-key">Read the English guide</a></div>
    <ListaCasillero />
    <GuideSection locale="es" id="significado" eyebrow="Interpretar el rastreo" title="Delivered to Parcel Locker no garantiza que tenga acceso.">
      <p>El estado en inglés indica una entrega registrada en un casillero de paquetes. En un conjunto de buzones comunitarios, USPS explica que la llave del casillero puede estar en su buzón individual y que la etiqueta de esa llave indica el compartimento correspondiente. Si el paquete está en un casillero electrónico o administrado por el edificio, el acceso puede depender de otro proveedor.</p>
      <p>Revise el estado directamente en <a className="font-semibold text-[var(--accent)] underline" href="https://es.usps.com/manage/">el portal de USPS en español</a>. No suponga que una notificación externa o un mensaje de texto es una instrucción válida de acceso. No introduzca códigos en enlaces que no pueda verificar.</p>
    </GuideSection>
    <GuideSection locale="es" id="revision" eyebrow="Primeros pasos" title="Busque una llave o instrucciones antes de informar que falta el paquete.">
      <div className="space-y-4"><InformationCard title="Buzón individual"><p>Revise si hay una llave etiquetada o un aviso. No intente abrir compartimentos ajenos ni fuerce una cerradura.</p></InformationCard>
        <InformationCard title="Edificio o sala de correo"><p>Consulte con la administración si gestiona el casillero o si recibió el paquete. Revise el aviso de entrega en caso de que haya instrucciones para un sistema electrónico.</p></InformationCard>
        <InformationCard title="Llave o código incorrectos"><p>Anote cuál es el problema, sin publicar el código. Contacte a quien administra el casillero y no deje la llave en un lugar inseguro.</p></InformationCard></div>
    </GuideSection>
    <GuideSection locale="es" id="contacto" eyebrow="Solicitudes de servicio" title="Distinga un problema de acceso de un paquete que aún no aparece.">
      <p>En la guía oficial <a className="font-semibold text-[var(--accent)] underline" href="https://faq.usps.com/s/article/Where-is-my-package">Where is my package? (en inglés)</a>, USPS indica revisar los lugares habituales y consultar a la administración en edificios de apartamentos. Si el envío elegible sigue sin aparecer y ha pasado más de un día hábil postal desde el registro Delivered, puede presentar una solicitud de servicio para su oficina postal local.</p>
      <p>Un día hábil postal no equivale necesariamente a 24 horas. Confirme el momento del registro y la situación de su oficina postal. Si la llave no funciona o el sistema del edificio bloquea el acceso, puede pedir ayuda al responsable de inmediato; no es necesario esperar para aclarar el problema de la cerradura.</p>
      <p>Use <a className="font-semibold text-[var(--accent)] underline" href="https://es.usps.com/help/contact-us.htm">los canales oficiales de contacto en español</a>. Si el contenido es urgente o existe un plazo de reclamación con el vendedor, contacte también al remitente sin esperar a que venza el plazo. Una solicitud de servicio no es lo mismo que un reclamo de seguro ni garantiza la recuperación.</p>
    </GuideSection>
    <GuideSection locale="es" id="mensaje" eyebrow="Preparación" title="Explique el problema exacto aunque no hable inglés.">
      <p>La herramienta genera un mensaje en inglés que describe la falta de llave, un código incorrecto o un casillero no identificado. Copie el texto y añada su número de rastreo y los datos de entrega solo cuando esté comunicándose por un canal oficial. No incluya contraseñas ni códigos de apertura.</p>
      <p>Si el estado es diferente de Delivered to Parcel Locker, siga la guía correspondiente de USPS. Puede consultar también <a className="font-semibold text-[var(--accent)] underline" href="/guides/usps-no-access-to-delivery-location">la guía en inglés sobre No Access to Delivery Location</a>; ese estado describe un intento de entrega sin acceso, no una entrega registrada.</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Revise el buzón individual y el aviso de entrega.", "Compruebe si USPS o la administración controla el casillero.", "Anote el problema y el momento del registro, sin compartir datos personales aquí.", "Use el canal oficial y consulte los plazos del remitente."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Una entrega registrada no garantiza que tenga una llave o código.", "No fuerce cerraduras ni abra compartimentos ajenos.", "Para un paquete elegible que sigue sin aparecer, el umbral indicado por USPS es más de un día hábil postal.", "El mensaje en inglés facilita explicar el problema; no envía ninguna solicitud."]} />
    <Sources locale="es" id="fuentes" sources={[
      { title: "Where is my package? — estados de rastreo (en inglés)", publisher: "USPS", href: "https://faq.usps.com/s/article/Where-is-my-package" },
      { title: "Comuníquese con nosotros", publisher: "USPS", href: "https://es.usps.com/help/contact-us.htm" },
      { title: "Recibir correo y paquetes", publisher: "USPS", href: "https://es.usps.com/manage/" },
    ]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout></div>;
}
