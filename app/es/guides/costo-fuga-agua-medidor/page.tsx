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
const slug="costo-fuga-agua-medidor";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-costo-fuga-agua-medidor", "label": "Herramienta"}, {"id": "detail-1", "label": "Identifica la unidad del medidor"}, {"id": "detail-2", "label": "Haz una prueba sin consumo conocido"}, {"id": "detail-3", "label": "Introduce solo cargos variables"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Identifica la unidad del medidor"}>
      <p>{"Confirma si muestra galones, pies cúbicos o centenas de pies cúbicos (CCF). Verifica el punto decimal y el multiplicador."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Haz una prueba sin consumo conocido"}>
      <p>{"La EPA describe una prueba de dos horas sin uso de agua. Refrigeradores, sistemas de riego o ablandadores pueden consumir agua sin que lo notes."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Introduce solo cargos variables"}>
      <p>{"Usa la unidad común de las tarifas de agua y alcantarillado. El costo real puede cambiar por bloques tarifarios, cargos fijos o ajustes."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Convierte la diferencia de lecturas a galones estadounidenses. Divide por horas para estimar galones/h. Proyecta volumen a 24 horas/día y multiplica por la tarifa variable en las unidades de facturación correspondientes."}</p>
      <p>{"Una diferencia de 4 galones en 2 horas equivale a 2 gal/h. A $12 por mil galones, la proyección de 30 días es $17.28 y la anual es $210.24."}</p>
      <p>{"No diagnostica fugas ni incorpora tarifas escalonadas, cargos fijos o ajustes del alcantarillado. La proyección supone caudal constante. Consulta la compañía de agua o un profesional si hay dudas; no manipules equipos que no te pertenecen."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Identifica la unidad del medidor.", "Haz una prueba sin consumo conocido.", "Introduce solo cargos variables."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Una diferencia de 4 galones en 2 horas equivale a 2 gal/h. A $12 por mil galones, la proyección de 30 días es $17.28 y la anual es $210.24.", "No diagnostica fugas ni incorpora tarifas escalonadas, cargos fijos o ajustes del alcantarillado. La proyección supone caudal constante. Consulta la compañía de agua o un profesional si hay dudas; no manipules equipos que no te pertenecen."]} />
    <Sources locale="es" id="sources" sources={[{"title": "WaterSense home maintenance and meter test (en inglés)", "publisher": "EPA", "href": "https://www.epa.gov/watersense/home-maintenance"}, {"title": "Fix a Leak Week (en inglés)", "publisher": "EPA", "href": "https://www.epa.gov/watersense/fix-leak-week"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
