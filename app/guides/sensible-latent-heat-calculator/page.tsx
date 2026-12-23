import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="sensible-latent-heat-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-sensible-latent-heat-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose one physical stage"}, {"id": "detail-2", "label": "Supply properties for the actual material"}, {"id": "detail-3", "label": "Distinguish thermal energy from input power"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose one physical stage"}>
      <p className="[overflow-wrap:anywhere]">{"Use sensible heat when a material changes temperature without changing phase. Enter mass, specific heat capacity and the signed difference between final and initial temperatures. A temperature difference of 1 °C equals 1 K; do not convert a difference by adding 273.15. Use latent heat at the stated transition conditions instead when the material changes phase."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Supply properties for the actual material"}>
      <p className="[overflow-wrap:anywhere]">{"Specific heat varies with temperature, phase and sometimes pressure; latent heat also depends on the material and phase-change conditions. The default water-like specific heat is illustrative, not a material property database. If your process heats ice, melts it and then heats water, calculate those stages separately with the appropriate properties and add the signed energies."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Distinguish thermal energy from input power"}>
      <p className="[overflow-wrap:anywhere]">{"Positive heat enters the material and negative heat leaves it. The optional time calculation divides the energy magnitude by useful thermal power in the required direction. Cooling uses removal power, not a negative electrical wattage. Account separately for heat lost to surroundings, containers, efficiency, and changing power over the process. No heating or cooling equipment is selected here."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Q = m c ΔT (sensible); Q = ±m L (latent, L in J/kg). For net useful thermal power P > 0, t = |Q|/P. Convert kJ/kg to J/kg by ×1000; 1 kWh = 3.6 MJ."}</p>
      <p className="[overflow-wrap:anywhere]">{"For 2 kg with c = 4,180 J/(kg·K) and ΔT = 10 K, the energy is 83,600 J (83.6 kJ). At 1,000 W net thermal power, the ideal duration is 83.6 s."}</p>
      <p className="[overflow-wrap:anywhere]">{"One uniform material, one stage, entered constant properties and net thermal power. No automatic phase detection, heat loss, container thermal mass, temperature-dependent property integration or equipment sizing."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose one physical stage.", "Supply properties for the actual material.", "Distinguish thermal energy from input power."]} />
    <KeyTakeaways id="takeaways" items={["For 2 kg with c = 4,180 J/(kg·K) and ΔT = 10 K, the energy is 83,600 J (83.6 kJ). At 1,000 W net thermal power, the ideal duration is 83.6 s.", "One uniform material, one stage, entered constant properties and net thermal power. No automatic phase detection, heat loss, container thermal mass, temperature-dependent property integration or equipment sizing."]} />
    <Sources id="sources" sources={[{"title": "Heat transfer and specific heat", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/1-4-heat-transfer-specific-heat-and-calorimetry"}, {"title": "Phase changes and latent heat", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/1-5-phase-changes"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
