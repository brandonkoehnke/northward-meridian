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
const slug="mejorar-router-o-plan-internet";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"es_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"es",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-mejorar-router-o-plan-internet", "label": "Herramienta"}, {"id": "detail-1", "label": "Mide por cable y por Wi-Fi"}, {"id": "detail-2", "label": "Compara con la demanda simultánea"}, {"id": "detail-3", "label": "Calcula los costos en el mismo plazo"}, {"id": "method", "label": "Metodología del cálculo"}, {"id": "checklist", "label": "Lista de revisión"}, {"id": "takeaways", "label": "Puntos clave"}, {"id": "sources", "label": "Fuentes"}] as const;
export default function GuidePage(){
  return <GuideLayout locale="es" category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection locale="es" id="detail-1" eyebrow="Paso 1" title={"Mide por cable y por Wi-Fi"}>
      <p>{"Prueba en condiciones similares, con equipos y servidores adecuados. El resultado puede variar por hora, habitación o carga de red."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-2" eyebrow="Paso 2" title={"Compara con la demanda simultánea"}>
      <p>{"Suma las necesidades razonables de usuarios activos. La velocidad anunciada no equivale a velocidad garantizada en cada dispositivo."}</p>
    </GuideSection>
    <GuideSection locale="es" id="detail-3" eyebrow="Paso 3" title={"Calcula los costos en el mismo plazo"}>
      <p>{"Compara el costo de un equipo compatible con el incremento mensual del servicio. Si ambas mediciones satisfacen la demanda, revisa otros problemas antes de pagar más."}</p>
    </GuideSection>
    <GuideSection locale="es" id="method" eyebrow="Ejemplo resuelto" title="Metodología del cálculo">
      <p>{"Margen = velocidad medida − demanda simultánea. Compara medición por cable y por Wi-Fi en condiciones comparables. Costo adicional del plan = diferencia mensual × meses; el router se modela como gasto único."}</p>
      <p>{"Con 280 Mbps por cable, 80 Mbps por Wi-Fi y 150 Mbps de demanda, conviene investigar la vía Wi-Fi primero; un router de $180 se compara con $480 de costo adicional del plan en el plazo del ejemplo."}</p>
      <p>{"No identifica un dispositivo defectuoso, no garantiza rendimiento y no modela latencia, subida, interferencia, cargos de instalación o compatibilidad. Usa varias mediciones comparables y verifica con el proveedor y fabricante."}</p>
    </GuideSection>
    <DecisionChecklist locale="es" id="checklist" items={["Mide por cable y por Wi-Fi.", "Compara con la demanda simultánea.", "Calcula los costos en el mismo plazo."]} />
    <KeyTakeaways locale="es" id="takeaways" items={["Con 280 Mbps por cable, 80 Mbps por Wi-Fi y 150 Mbps de demanda, conviene investigar la vía Wi-Fi primero; un router de $180 se compara con $480 de costo adicional del plan en el plazo del ejemplo.", "No identifica un dispositivo defectuoso, no garantiza rendimiento y no modela latencia, subida, interferencia, cargos de instalación o compatibilidad. Usa varias mediciones comparables y verifica con el proveedor y fabricante."]} />
    <Sources locale="es" id="sources" sources={[{"title": "Validate and test wireless throughput (en inglés)", "publisher": "Cisco", "href": "https://www.cisco.com/c/en/us/support/docs/wireless-mobility/wireless-lan-wlan/212892-802-11ac-wireless-throughput-testing-and.html"}, {"title": "47 CFR 8.1: Broadband service transparency and labels (en inglés)", "publisher": "Cornell Legal Information Institute (CFR text)", "href": "https://www.law.cornell.edu/cfr/text/47/8.1"}]} />
    <RelatedDecisions locale="es" currentSlug={slug} />
  </GuideLayout>;
}
