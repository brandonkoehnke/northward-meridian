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
const slug="transferencia-saldo-tarjeta-punto-equilibrio";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-transferencia-saldo-tarjeta-punto-equilibrio", "label": "Herramienta"}, {"id": "detail-1", "label": "Lee las condiciones de la oferta"}, {"id": "detail-2", "label": "Mantén el mismo presupuesto"}, {"id": "detail-3", "label": "Calcula el pago para liquidar"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Lee las condiciones de la oferta"}>
      <p>{"Una tasa promocional baja no implica costo cero. Confirma comisión, fecha límite para transferir, duración, tasa posterior y condiciones."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Mantén el mismo presupuesto"}>
      <p>{"Compara ambas deudas con el mismo pago mensual. Una deuda puede seguir pendiente aunque termine la promoción."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Calcula el pago para liquidar"}>
      <p>{"El pago mostrado para cubrir la promoción usa las condiciones introducidas. Verifica el saldo y la fecha de corte en el estado de cuenta real."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Comisión = máximo entre la mínima y saldo × porcentaje (cero si no hay saldo). Simula interés mensual y pagos iguales; aplica la tasa posterior a partir del fin de la promoción. Compara comisiones e intereses, no solo pagos."}</p>
      <p>{"Transferir $6,000 con una comisión del 3% agrega $180. A 0% durante 12 meses, se necesitan $515/mes para pagar los $6,180 antes del vencimiento, sin compras nuevas."}</p>
      <p>{"Supone interés mensual fijo dentro de cada fase, comisión financiada, pagos al final del mes y no incluye interés diferido retroactivo, compras nuevas, cambios de tasa, cargos por mora o elegibilidad. El contrato determina las fechas y reglas reales."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Lee las condiciones de la oferta.", "Mantén el mismo presupuesto.", "Calcula el pago para liquidar."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Transferir $6,000 con una comisión del 3% agrega $180. A 0% durante 12 meses, se necesitan $515/mes para pagar los $6,180 antes del vencimiento, sin compras nuevas.", "Supone interés mensual fijo dentro de cada fase, comisión financiada, pagos al final del mes y no incluye interés diferido retroactivo, compras nuevas, cambios de tasa, cargos por mora o elegibilidad. El contrato determina las fechas y reglas reales."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Debt consolidation costs and alternatives (en inglés)", "publisher": "Consumer Financial Protection Bureau", "href": "https://www.consumerfinance.gov/ask-cfpb/what-do-i-need-to-know-if-im-thinking-about-consolidating-my-credit-card-debt-en-1861/"}, {"title": "Balance transfer fees, including zero-rate offers (en inglés)", "publisher": "Consumer Financial Protection Bureau", "href": "https://www.consumerfinance.gov/ask-cfpb/what-is-a-balance-transfer-fee-can-a-balance-transfer-fee-be-charged-on-a-zero-percent-interest-rate-offer-en-53/"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
