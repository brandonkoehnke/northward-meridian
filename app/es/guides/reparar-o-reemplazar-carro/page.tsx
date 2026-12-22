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
const slug="reparar-o-reemplazar-carro";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-reparar-o-reemplazar-carro", "label": "Herramienta"}, {"id": "detail-1", "label": "Reúne una cotización de reparación"}, {"id": "detail-2", "label": "Compara dos escenarios futuros"}, {"id": "detail-3", "label": "Incluye financiación y reventa"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Reúne una cotización de reparación"}>
      <p>{"Distingue la reparación necesaria hoy de los gastos futuros que solo puedes estimar. No pospongas reparaciones de seguridad por un resultado financiero."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Compara dos escenarios futuros"}>
      <p>{"Introduce gastos adicionales menores y mayores para mostrar la sensibilidad; no son probabilidades ni garantías."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Incluye financiación y reventa"}>
      <p>{"Usa precios completos, valor de venta y préstamo cotizado. El saldo al final del mismo plazo es una obligación, aunque aún no se haya pagado."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Conservar = reparación actual + reparaciones futuras + gastos de uso − reventa final. Reemplazar = inicial + pagos + saldo pendiente + gastos de uso − venta del carro actual − reventa final del reemplazo."}</p>
      <p>{"En el ejemplo, conservar cuesta entre $8,500 y $11,500 y reemplazar $9,000. El resultado depende de los gastos futuros, por lo que conviene considerar ambos escenarios."}</p>
      <p>{"No diagnostica fallas, seguridad, confiabilidad, riesgo de avería ni precio futuro. Supone que el carro actual está libre de deuda y puede venderse por el valor introducido; si existe deuda, este modelo no reproduce el flujo completo. No incluye impuestos o costos no introducidos. Consulta un profesional para problemas de seguridad."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Reúne una cotización de reparación.", "Compara dos escenarios futuros.", "Incluye financiación y reventa."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["En el ejemplo, conservar cuesta entre $8,500 y $11,500 y reemplazar $9,000. El resultado depende de los gastos futuros, por lo que conviene considerar ambos escenarios.", "No diagnostica fallas, seguridad, confiabilidad, riesgo de avería ni precio futuro. Supone que el carro actual está libre de deuda y puede venderse por el valor introducido; si existe deuda, este modelo no reproduce el flujo completo. No incluye impuestos o costos no introducidos. Consulta un profesional para problemas de seguridad."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Financing and leasing contract considerations (en inglés)", "publisher": "Federal Trade Commission", "href": "https://consumer.ftc.gov/articles/financing-or-leasing-car"}, {"title": "Compare auto loan offers and total costs (en inglés)", "publisher": "Consumer Financial Protection Bureau", "href": "https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
