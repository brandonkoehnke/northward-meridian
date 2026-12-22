import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import { localeAlternates } from "@/lib/locales";
import GuideTool from "./GuideTool";
const slug="aumento-pago-hipoteca-deficit-escrow";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-aumento-pago-hipoteca-deficit-escrow", "label": "Herramienta"}, {"id": "detail-1", "label": "Distingue el déficit del aumento permanente"}, {"id": "detail-2", "label": "Usa las cifras del estado de cuenta"}, {"id": "detail-3", "label": "Reconcilia el pago real"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Distingue el déficit del aumento permanente"}>
      <p>{"El déficit es una cantidad a cubrir; los impuestos o el seguro más altos pueden aumentar el aporte regular incluso después de pagarlo."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Usa las cifras del estado de cuenta"}>
      <p>{"Introduce el plazo indicado por el administrador. Evita contar el déficit otra vez como un gasto anual o ajuste permanente."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Reconcilia el pago real"}>
      <p>{"Una diferencia distinta de cero indica que faltan componentes o supuestos; no demuestra un error legal del administrador."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Aporte permanente = desembolsos anuales / 12 + otros ajustes mensuales. Pago temporal = déficit / meses de amortización. Pago total = capital e intereses + aporte permanente + pago temporal."}</p>
      <p>{"Con $1,200 de capital e intereses, $5,400 de desembolsos anuales y un déficit de $1,200 a 12 meses, el pago estimado es $1,750; después del déficit, $1,650 si nada más cambia."}</p>
      <p>{"Solo concilia cantidades del estado de cuenta. No reconstruye el colchón de escrow, faltantes por mora, fechas de desembolso, cambios de tasa ajustable ni derechos legales. Consulta al administrador hipotecario si hay diferencias."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Distingue el déficit del aumento permanente.", "Usa las cifras del estado de cuenta.", "Reconcilia el pago real."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Con $1,200 de capital e intereses, $5,400 de desembolsos anuales y un déficit de $1,200 a 12 meses, el pago estimado es $1,750; después del déficit, $1,650 si nada más cambia.", "Solo concilia cantidades del estado de cuenta. No reconstruye el colchón de escrow, faltantes por mora, fechas de desembolso, cambios de tasa ajustable ni derechos legales. Consulta al administrador hipotecario si hay diferencias."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Mortgage servicing FAQs — escrow shortages (en inglés)", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/compliance/compliance-resources/mortgage-resources/mortserv/mortgage-servicing-faqs/"}, {"title": "Escrow accounts, Regulation X (en inglés)", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/rules-policy/regulations/1024/17/"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
