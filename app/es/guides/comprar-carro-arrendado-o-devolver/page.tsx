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
const slug="comprar-carro-arrendado-o-devolver";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-comprar-carro-arrendado-o-devolver", "label": "Herramienta"}, {"id": "detail-1", "label": "Solicita el precio de compra completo"}, {"id": "detail-2", "label": "Mantén el mismo horizonte"}, {"id": "detail-3", "label": "Revisa devolución y efectivo inicial"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Solicita el precio de compra completo"}>
      <p>{"El residual del contrato no siempre es el importe total de la transacción. Añade cargos e impuestos no incluidos."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Mantén el mismo horizonte"}>
      <p>{"Cuenta pagos, saldo pendiente, gastos de uso y valor al final del mismo plazo para ambos carros."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Revisa devolución y efectivo inicial"}>
      <p>{"Verifica cargos por desgaste, millas y disposición. Un menor costo neto puede exigir más efectivo de inmediato."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Costo neto futuro = efectivo inicial + pagos del préstamo + saldo al final del plazo + gastos de uso − valor de reventa. La alternativa de devolver incluye los cargos de devolución. Se usan tasas y plazos fijos."}</p>
      <p>{"Con las cotizaciones sintéticas del ejemplo, comprar cuesta $14,000 y devolver y reemplazar $15,600 durante el mismo plazo, una diferencia de $1,600."}</p>
      <p>{"No incluye pagos pasados del arrendamiento ni supone derechos de compra, exención de cargos, aprobación de crédito o valor de reventa garantizado. Usa las cifras reales del contrato y escenarios conservadores."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Solicita el precio de compra completo.", "Mantén el mismo horizonte.", "Revisa devolución y efectivo inicial."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Con las cotizaciones sintéticas del ejemplo, comprar cuesta $14,000 y devolver y reemplazar $15,600 durante el mismo plazo, una diferencia de $1,600.", "No incluye pagos pasados del arrendamiento ni supone derechos de compra, exención de cargos, aprobación de crédito o valor de reventa garantizado. Usa las cifras reales del contrato y escenarios conservadores."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Financing and leasing contract considerations (en inglés)", "publisher": "Federal Trade Commission", "href": "https://consumer.ftc.gov/articles/financing-or-leasing-car"}, {"title": "Compare auto loan offers and total costs (en inglés)", "publisher": "Consumer Financial Protection Bureau", "href": "https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
