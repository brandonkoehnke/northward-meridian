import Link from "next/link";
import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="usps-en-transito-llegando-tarde";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url, languages: {en: `${site}/guides/usps-in-transit-next-facility-arriving-late`, es: url}},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-usps-en-transito-llegando-tarde", "label": "Herramienta interactiva"}, {"id": "detail-1", "label": "Qué significa el aviso en inglés"}, {"id": "detail-2", "label": "Compare los plazos antes de reclamar"}, {"id": "detail-3", "label": "Use el trámite oficial"}, {"id": "checklist", "label": "Antes de decidir"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <div lang="es"><GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <div className="mx-auto max-w-4xl px-6 pt-6"><Link lang="en" className="text-sm font-semibold text-[var(--accent)] underline" href="/guides/usps-in-transit-next-facility-arriving-late">Read the English guide</Link></div>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Qué significa el aviso en inglés"}>
      <p>{"In Transit to Next Facility o Arriving Late puede indicar que USPS está procesando o transportando el envío. El aviso general no identifica la ubicación actual ni demuestra un nuevo registro físico. Busque el último evento en una instalación postal. USPS Awaiting Item describe otra situación."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Compare los plazos antes de reclamar"}>
      <p>{"La fecha estimada no siempre está garantizada. Consulte la clase de correo y los plazos de servicio oficiales. Si ya pasó la fecha prevista o el plazo de servicio aplicable, comuníquese con USPS y con quien envió el paquete. No suponga que un número fijo de días significa que el paquete se perdió."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Use el trámite oficial"}>
      <p>{"Si el rastreo ofrece un paso para solicitar una investigación, siga sus instrucciones. Conserve los recibos y los plazos de reclamación del vendedor. Una búsqueda de correo faltante y una reclamación tienen requisitos distintos. No comparta números de rastreo ni datos personales en sitios no verificados."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Revise el último evento en el sitio oficial.", "Compare la fecha prevista y el plazo de servicio.", "Use el trámite oficial si está disponible y avise al remitente."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Interprete In Transit o Arriving Late, compare el último registro físico y los plazos, y elija a quién contactar.", "No realiza rastreo en vivo ni garantiza entrega, reembolso o indemnización."]} />
    <Sources locale="es" id="sources" sources={[{"title": "USPS tracking status help (en inglés)", "publisher": "USPS", "href": "https://faq.usps.com/articles/FAQ/Where-is-my-package"}, {"title": "Delayed mail and packages (en inglés)", "publisher": "USPS", "href": "https://faq.usps.com/articles/Knowledge/Delayed-Mail-and-Packages"}, {"title": "Contacto en español", "publisher": "USPS", "href": "https://es.usps.com/help/contact-us.htm"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout></div>;
}
