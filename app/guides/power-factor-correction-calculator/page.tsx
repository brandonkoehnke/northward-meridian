import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="power-factor-correction-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-power-factor-correction-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use real input power and two lagging factors"}, {"id": "detail-2", "label": "Understand the optional ideal capacitor quantity"}, {"id": "detail-3", "label": "Distinguish var reduction from energy savings"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use real input power and two lagging factors"}>
      <p className="[overflow-wrap:anywhere]">{"The initial and target power factors must be positive and at most one. Select a target no lower than the initial value. The theoretical load real power is held fixed, and the compensating var magnitude equals the reduction in lagging reactive power."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Understand the optional ideal capacitor quantity"}>
      <p className="[overflow-wrap:anywhere]">{"For a sinusoidal ideal capacitor, reactive power magnitude is ωCV². A single-phase quantity uses the entered RMS voltage; a balanced wye branch uses line-to-line voltage divided by √3, and a balanced delta branch uses the full line-to-line voltage. Divide the total compensation among three equal branches for either three-phase model. These are equation comparisons, not wiring directions."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Distinguish var reduction from energy savings"}>
      <p className="[overflow-wrap:anywhere]">{"Less apparent power at fixed real power can reduce upstream current, but this does not establish a particular electricity bill saving or justify unity correction. Real installations require load variability, harmonics, resonance, switching transients, protection and applicable engineering review. Do not select or install a capacitor bank from this output."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Qc = P (tan φinitial − tan φtarget). Ideal Cbranch = |Qc|/(b × 2πf × Vbranch²), with Qc in var, b = 1 or 3. Three-phase Vbranch is VLL/√3 (wye) or VLL (delta)."}</p>
      <p className="[overflow-wrap:anywhere]">{"10 kW at 0.8 lagging improved to unity needs a theoretical 7.5 kvar compensation magnitude."}</p>
      <p className="[overflow-wrap:anywhere]">{"Fixed sinusoidal lagging load; optional ideal branch capacitance only. Not a recommendation for bank size, connection, energization, protection, resonance or installation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use real input power and two lagging factors.", "Understand the optional ideal capacitor quantity.", "Distinguish var reduction from energy savings."]} />
    <KeyTakeaways id="takeaways" items={["10 kW at 0.8 lagging improved to unity needs a theoretical 7.5 kvar compensation magnitude.", "Fixed sinusoidal lagging load; optional ideal branch capacitance only. Not a recommendation for bank size, connection, energization, protection, resonance or installation."]} />
    <Sources id="sources" sources={[{"title": "Theory of power factor improvement", "publisher": "Schneider Electric / Electrical Installation Guide", "href": "https://www.electrical-installation.org/enwiki/Theoretical_principles_to_improve_power_factor"}, {"title": "Definition of reactive power and balanced power relations", "publisher": "Schneider Electric / Electrical Installation Guide", "href": "https://www.electrical-installation.org/enwiki/Definition_of_reactive_power"}, {"title": "Capacitor and inductor AC reactance", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/15-2-simple-ac-circuits"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
