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
const slug="costo-aire-acondicionado-ventana-vs-portatil";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-costo-aire-acondicionado-ventana-vs-portatil", "label": "Herramienta"}, {"id": "detail-1", "label": "Compara el servicio de enfriamiento"}, {"id": "detail-2", "label": "Introduce horas de funcionamiento reales"}, {"id": "detail-3", "label": "Incluye el costo de instalación"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Compara el servicio de enfriamiento"}>
      <p>{"La potencia máxima no equivale a la potencia media. Confirma capacidad, condiciones de la habitación y compatibilidad antes de comparar."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Introduce horas de funcionamiento reales"}>
      <p>{"El ciclo de trabajo y la instalación influyen en el consumo; no supongas que dos equipos funcionan el mismo número de horas."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Incluye el costo de instalación"}>
      <p>{"Usa cotizaciones completas de equipos apropiados, sin asumir que una unidad se puede instalar de forma segura en cualquier ventana."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Energía anual (kWh) = potencia media (W) × horas de uso / 1000. Costo total = precio instalado + energía anual × tarifa × años."}</p>
      <p>{"Un equipo de 650 W durante 600 horas/año consume 390 kWh. Uno portátil de 1,000 W durante 800 horas consume 800 kWh. Con los precios del ejemplo, el portátil cuesta $560 más a cinco años."}</p>
      <p>{"No dimensiona ni certifica la instalación o capacidad de refrigeración. Usa potencia media real y un servicio comparable; excluye mantenimiento, inflación y energía no incluida en la potencia indicada."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Compara el servicio de enfriamiento.", "Introduce horas de funcionamiento reales.", "Incluye el costo de instalación."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Un equipo de 650 W durante 600 horas/año consume 390 kWh. Uno portátil de 1,000 W durante 800 horas consume 800 kWh. Con los precios del ejemplo, el portátil cuesta $560 más a cinco años.", "No dimensiona ni certifica la instalación o capacidad de refrigeración. Usa potencia media real y un servicio comparable; excluye mantenimiento, inflación y energía no incluida en la potencia indicada."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Room air conditioner acquisition guidance (en inglés)", "publisher": "U.S. DOE", "href": "https://www.energy.gov/cmei/femp/purchasing-energy-efficient-room-air-conditioners"}, {"title": "Portable air conditioners (en inglés)", "publisher": "U.S. DOE", "href": "https://www.energy.gov/cmei/buildings/portable-air-conditioners"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
