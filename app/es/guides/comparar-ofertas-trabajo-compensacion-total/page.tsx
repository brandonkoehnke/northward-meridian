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
const slug="comparar-ofertas-trabajo-compensacion-total";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-comparar-ofertas-trabajo-compensacion-total", "label": "Herramienta"}, {"id": "detail-1", "label": "Separa efectivo y beneficios"}, {"id": "detail-2", "label": "Cuenta el tiempo real"}, {"id": "detail-3", "label": "Modela gastos y diferencias no monetarias"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Separa efectivo y beneficios"}>
      <p>{"Introduce el salario o pago horario y bonos previstos. Valora las contribuciones del empleador de forma razonable, sin tratarlas como efectivo inmediato."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Cuenta el tiempo real"}>
      <p>{"Usa días libres pagados incluidos en las semanas pagadas. Considera las horas de trabajo y el traslado de ida y vuelta."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Modela gastos y diferencias no monetarias"}>
      <p>{"Introduce costos de traslado y trabajo. Evalúa estabilidad, horario, crecimiento y condiciones de cada oferta por separado."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Pago base = salario anual o tarifa por hora × horas pagadas × semanas. Valor anual = pago base + bono + beneficios − gastos de trabajo. Horas reales excluyen días libres pagados; se suma el traslado por día trabajado."}</p>
      <p>{"En el ejemplo, A tiene un valor anual de $92,000 y B de $93,500; al incluir el traslado, el valor estimado por hora es aproximadamente $41.72 y $45.83 respectivamente."}</p>
      <p>{"Supone semanas de cinco días con horas uniformes. No calcula impuestos, horas extra, clasificación laboral, garantía de bonos ni elegibilidad de beneficios. No cuenta dos veces el valor del permiso pagado dentro de un salario anual."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Separa efectivo y beneficios.", "Cuenta el tiempo real.", "Modela gastos y diferencias no monetarias."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["En el ejemplo, A tiene un valor anual de $92,000 y B de $93,500; al incluir el traslado, el valor estimado por hora es aproximadamente $41.72 y $45.83 respectivamente.", "Supone semanas de cinco días con horas uniformes. No calcula impuestos, horas extra, clasificación laboral, garantía de bonos ni elegibilidad de beneficios. No cuenta dos veces el valor del permiso pagado dentro de un salario anual."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Employer Costs for Employee Compensation; wage and benefit categories (en inglés)", "publisher": "U.S. Bureau of Labor Statistics", "href": "https://www.bls.gov/ecec/home.htm"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
