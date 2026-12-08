import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import ListaAgente from "./ListaAgente";

const slug = "usps-entregado-a-agente-no-recibi-paquete";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "USPS Delivered to Agent: no recibí mi paquete";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url, languages: { en: `${site}/guides/usps-delivered-to-agent-no-package`, es: url } }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified, locale: "es_US" }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "es", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "lista-agente-usps", "label": "Herramienta interactiva"}, {"id": "significado", "label": "Interpretar el rastreo"}, {"id": "contacto", "label": "Contactar al posible receptor"}, {"id": "escalacion", "label": "Cuándo pedir ayuda"}, {"id": "mensaje", "label": "Mensaje en inglés"}, {"id": "checklist", "label": "Antes de decidir"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;

export default function GuidePage() {
  return <div lang="es"><GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <div className="mx-auto max-w-4xl px-6 pt-6"><a lang="en" className="text-sm font-semibold text-[var(--accent)] underline" href="/guides/usps-delivered-to-agent-no-package">Read the English guide</a></div>
    <ListaAgente />
    <GuideSection locale="es" id="significado" eyebrow="Interpretar el rastreo" title="El registro no identifica por sí solo a quien recibió el paquete.">
      <p>Delivered to Agent o Delivered to Agent for Final Delivery puede indicar que otra persona o servicio recibió el envío en el destino. No demuestra quién lo recibió, cuándo lo distribuirá ni si habrá otra entrega de USPS. Compruebe el último estado directamente en el portal oficial.</p>
      <p>En un edificio, residencia universitaria u oficina, consulte la sala de correo, recepción o administración. Si utilizó un servicio de reenvío, confirme su dirección de recepción y su proceso de entrega. En una casa, consulte a los integrantes del hogar y revise los lugares habituales de entrega.</p>
    </GuideSection>
    <GuideSection locale="es" id="contacto" eyebrow="Contactar al posible receptor" title="Pida confirmación del ingreso o de la recogida.">
      <p>Pregunte si tienen el paquete y cómo puede recogerlo. Comparta el número de rastreo solo por un canal privado y verificado. No publique direcciones, códigos de acceso ni datos del pedido.</p>
      <p>Si nadie confirma que lo tiene, comuníquese con la oficina postal que realiza la entrega. Si es urgente, pida ayuda antes; no espere un plazo arbitrario. Si aparece otro estado, siga las instrucciones para ese nuevo estado.</p>
    </GuideSection>
    <GuideSection locale="es" id="escalacion" eyebrow="Cuándo pedir ayuda" title="Use las instrucciones oficiales para paquetes entregados que no aparecen.">
      <p>La guía general de USPS indica revisar los lugares de entrega y consultar a la administración. Si un envío elegible marcado Delivered sigue sin aparecer después de más de un día hábil postal, puede presentar una solicitud de servicio. Este plazo general no garantiza cuándo un agente hará la entrega interna.</p>
      <p>La búsqueda de correo faltante es un trámite distinto, disponible desde siete días después de la fecha de envío si corresponde. Consulte la elegibilidad y los plazos del vendedor. Una solicitud no garantiza recuperación, reembolso ni indemnización.</p>
    </GuideSection>
    <GuideSection locale="es" id="mensaje" eyebrow="Mensaje en inglés" title="Explique el estado y solicite confirmación.">
      <p>La herramienta genera un texto breve en inglés para pedir ayuda. Agregue el número de rastreo solamente al enviarlo por un canal oficial o privado. Si el posible receptor confirma que tiene el paquete, pida las instrucciones de recogida.</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Revise el último estado de rastreo.", "Identifique a la persona o servicio que podría haber recibido el envío.", "Confirme si lo tienen y cómo recogerlo.", "Si sigue faltando, contacte a USPS y al remitente."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Delivered to Agent no identifica necesariamente al agente.", "Una solicitud de servicio no garantiza la recuperación.", "El mensaje en inglés no contiene datos personales."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Tracking status help", "publisher": "USPS", "href": "https://faq.usps.com/articles/FAQ/Where-is-my-package"}, {"title": "Comuníquese con USPS en español", "publisher": "USPS", "href": "https://es.usps.com/help/contact-us.htm"}, {"title": "Correo faltante", "publisher": "USPS", "href": "https://es.usps.com/help/missing-mail.htm"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout></div>;
}
