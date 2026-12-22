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
const slug="comparar-plan-salud-hdhp-ppo";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-comparar-plan-salud-hdhp-ppo", "label": "Herramienta"}, {"id": "detail-1", "label": "Usa el resumen de beneficios y cobertura"}, {"id": "detail-2", "label": "Compara escenarios de cargos permitidos"}, {"id": "detail-3", "label": "Distingue costo bruto y aporte"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Usa el resumen de beneficios y cobertura"}>
      <p>{"Introduce las primas anuales y los límites que se aplican a las mismas personas y servicios. El máximo de bolsillo no es un límite de todos los gastos posibles."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Compara escenarios de cargos permitidos"}>
      <p>{"Usa los importes permitidos por el plan, no necesariamente los cargos facturados por el proveedor. Prueba un año de bajo uso y uno de mayor uso."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Distingue costo bruto y aporte"}>
      <p>{"Introduce solo los aportes del empleador que conservarías o podrías usar en el escenario. El aporte no elimina la necesidad de poder pagar gastos de bolsillo."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Gasto del afiliado = mínimo entre máximo de bolsillo y deducible aplicable + coaseguro sobre cargos superiores al deducible. Costo bruto = prima + gasto del afiliado; costo económico neto = bruto − aporte utilizable del empleador."}</p>
      <p>{"Con $5,000 en cargos cubiertos, ambas cotizaciones del ejemplo tienen $4,600 de costo bruto. Un aporte utilizable del empleador de $750 reduce el costo económico del HDHP a $3,850."}</p>
      <p>{"Modelo simplificado de cargos permitidos, cubiertos y dentro de la red. No reproduce copagos, deducibles familiares acumulados, servicios excluidos, reglas de recetas, gastos fuera de red, impuestos o elegibilidad HSA. Un HDHP puede tener una red PPO; se comparan dos cotizaciones concretas, no categorías excluyentes. Consulta el resumen de beneficios y cobertura."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Usa el resumen de beneficios y cobertura.", "Compara escenarios de cargos permitidos.", "Distingue costo bruto y aporte."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Con $5,000 en cargos cubiertos, ambas cotizaciones del ejemplo tienen $4,600 de costo bruto. Un aporte utilizable del empleador de $750 reduce el costo económico del HDHP a $3,850.", "Modelo simplificado de cargos permitidos, cubiertos y dentro de la red. No reproduce copagos, deducibles familiares acumulados, servicios excluidos, reglas de recetas, gastos fuera de red, impuestos o elegibilidad HSA. Un HDHP puede tener una red PPO; se comparan dos cotizaciones concretas, no categorías excluyentes. Consulta el resumen de beneficios y cobertura."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Your total costs for health care (en inglés)", "publisher": "HealthCare.gov", "href": "https://www.healthcare.gov/choose-a-plan/your-total-costs/"}, {"title": "Summary of Benefits and Coverage (en inglés)", "publisher": "HealthCare.gov", "href": "https://www.healthcare.gov/health-care-law-protections/summary-of-benefits-and-coverage/"}, {"title": "Health savings accounts and other tax-favored health plans, Publication 969 (en inglés)", "publisher": "Internal Revenue Service", "href": "https://www.irs.gov/publications/p969"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
