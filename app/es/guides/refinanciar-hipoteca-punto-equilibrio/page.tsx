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
const slug="refinanciar-hipoteca-punto-equilibrio";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-refinanciar-hipoteca-punto-equilibrio", "label": "Herramienta"}, {"id": "detail-1", "label": "Compara costos no recuperables"}, {"id": "detail-2", "label": "Mantén el mismo plazo de comparación"}, {"id": "detail-3", "label": "Verifica el punto de equilibrio"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Compara costos no recuperables"}>
      <p>{"Distingue cargos de cierre de depósitos o saldos que son recuperables. No cuentes la misma comisión como financiada y pagada en efectivo."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Mantén el mismo plazo de comparación"}>
      <p>{"Un pago menor al extender el plazo puede dejar más deuda pendiente. Compara intereses y saldos, no solo la cuota."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Verifica el punto de equilibrio"}>
      <p>{"El primer mes de cruce usa intereses acumulados y cargos. Si piensas vender antes, introduce un horizonte acorde."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Se amortizan dos préstamos de tasa fija con sus plazos respectivos. Ahorro = intereses del préstamo actual − intereses del nuevo − cargos no recuperables; los cargos financiados aumentan el principal. Se informa también el saldo pendiente."}</p>
      <p>{"Si los intereses actuales a cinco años son $55,770.92 y los refinanciados $36,930.86, con $5,000 de cargos, el ahorro estimado es $13,840.07. El saldo restante también debe compararse."}</p>
      <p>{"Usa tasas nominales y costos de cierre cotizados. Excluye impuestos, deducciones fiscales, penalidades no introducidas, tasas ajustables, cambios en escrow y costo de oportunidad. No implica aprobación o recomendación de crédito."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Compara costos no recuperables.", "Mantén el mismo plazo de comparación.", "Verifica el punto de equilibrio."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Si los intereses actuales a cinco años son $55,770.92 y los refinanciados $36,930.86, con $5,000 de cargos, el ahorro estimado es $13,840.07. El saldo restante también debe compararse.", "Usa tasas nominales y costos de cierre cotizados. Excluye impuestos, deducciones fiscales, penalidades no introducidas, tasas ajustables, cambios en escrow y costo de oportunidad. No implica aprobación o recomendación de crédito."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Compare loan estimates and borrowing costs (en inglés)", "publisher": "Consumer Financial Protection Bureau", "href": "https://www.consumerfinance.gov/owning-a-home/compare/compare-loan-estimates/"}, {"title": "Determine your down payment and cash to close (en inglés)", "publisher": "Consumer Financial Protection Bureau", "href": "https://www.consumerfinance.gov/owning-a-home/prepare/determine-your-down-payment/"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
