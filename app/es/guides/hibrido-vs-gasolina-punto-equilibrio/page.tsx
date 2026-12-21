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
const slug="hibrido-vs-gasolina-punto-equilibrio";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-hibrido-vs-gasolina-punto-equilibrio", "label": "Herramienta"}, {"id": "detail-1", "label": "Separa ciudad y carretera"}, {"id": "detail-2", "label": "Incluye la diferencia real de precio"}, {"id": "detail-3", "label": "Interpreta el plazo de recuperación"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Separa ciudad y carretera"}>
      <p>{"No promedies aritméticamente las millas por galón. Estima galones por segmento y suma los consumos."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Incluye la diferencia real de precio"}>
      <p>{"Usa precios netos comparables de compra, no solo la diferencia de precio de lista. Introduce gastos anuales adicionales cuando se conozcan."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Interpreta el plazo de recuperación"}>
      <p>{"Si el ahorro anual no es positivo, un sobreprecio positivo no se recupera en este modelo. Considera también el horizonte de propiedad."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Galones anuales = millas urbanas / MPG urbano + millas de carretera / MPG de carretera. Ahorro neto anual = diferencia de galones × precio − gastos adicionales; recuperación = sobreprecio / ahorro positivo."}</p>
      <p>{"Si el carro de gasolina consume 500 galones al año y el híbrido 300, a $4/galón se ahorran $800 anuales antes de otros gastos. Un sobreprecio de $3,000 se recupera en 3.75 años en ese escenario."}</p>
      <p>{"Compara híbridos convencionales sin enchufe en un recorrido equivalente. No pronostica precios, reparaciones, valor de reventa, baterías, incentivos o financiación. Usa el rendimiento y cotizaciones reales."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Separa ciudad y carretera.", "Incluye la diferencia real de precio.", "Interpreta el plazo de recuperación."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Si el carro de gasolina consume 500 galones al año y el híbrido 300, a $4/galón se ahorran $800 anuales antes de otros gastos. Un sobreprecio de $3,000 se recupera en 3.75 años en ese escenario.", "Compara híbridos convencionales sin enchufe en un recorrido equivalente. No pronostica precios, reparaciones, valor de reventa, baterías, incentivos o financiación. Usa el rendimiento y cotizaciones reales."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Fuel economy and fuel consumption (en inglés)", "publisher": "EPA and U.S. Department of Energy", "href": "https://www.fueleconomy.gov/feg/findacar.shtml"}, {"title": "Electric vehicle fuel consumption label (en inglés)", "publisher": "EPA and U.S. Department of Energy", "href": "https://fueleconomy.gov/feg/label/learn-more-electric-label.shtml"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
