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
const slug="meta-fondo-emergencia-calculadora";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-meta-fondo-emergencia-calculadora", "label": "Herramienta"}, {"id": "detail-1", "label": "Identifica gastos esenciales"}, {"id": "detail-2", "label": "Considera ingresos fiables"}, {"id": "detail-3", "label": "Prueba varias metas"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Identifica gastos esenciales"}>
      <p>{"Incluye vivienda, comida, servicios, seguros y obligaciones que seguirían durante una interrupción. Evita contar un gasto dos veces."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Considera ingresos fiables"}>
      <p>{"No cuentes ingresos inciertos ni activos cuya venta pueda tardar. Modela una reserva puntual aparte de los gastos mensuales."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Prueba varias metas"}>
      <p>{"Compara un plazo menor y uno mayor según tu situación, sin tratar ninguna cifra como regla obligatoria."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Consumo neto mensual = máximo entre cero y gastos esenciales menos ingresos fiables. Meta = reserva puntual + meses × consumo neto. Faltante = máximo entre cero y meta menos efectivo disponible."}</p>
      <p>{"Con $3,000 de gastos mensuales, una reserva puntual de $2,000 y una meta de seis meses, necesitas $20,000. Si ya tienes $12,000 y ahorras $500 al mes, el faltante se cubre en 16 meses."}</p>
      <p>{"No prescribe un número universal de meses ni garantiza ingresos, acceso a beneficios o protección frente a todos los imprevistos. Solo usa efectivo realmente líquido y supuestos que puedas revisar; no incluye rendimiento, inflación o impuestos."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Identifica gastos esenciales.", "Considera ingresos fiables.", "Prueba varias metas."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Con $3,000 de gastos mensuales, una reserva puntual de $2,000 y una meta de seis meses, necesitas $20,000. Si ya tienes $12,000 y ahorras $500 al mes, el faltante se cubre en 16 meses.", "No prescribe un número universal de meses ni garantiza ingresos, acceso a beneficios o protección frente a todos los imprevistos. Solo usa efectivo realmente líquido y supuestos que puedas revisar; no incluye rendimiento, inflación o impuestos."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Building an emergency fund (en inglés)", "publisher": "Consumer Financial Protection Bureau", "href": "https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
