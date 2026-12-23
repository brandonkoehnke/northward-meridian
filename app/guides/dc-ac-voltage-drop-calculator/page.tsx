import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="dc-ac-voltage-drop-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-dc-ac-voltage-drop-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Specify the circuit and impedance"}, {"id": "detail-2", "label": "Interpret the signed projection"}, {"id": "detail-3", "label": "Keep estimates within the model"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Specify the circuit and impedance"}>
      <p className="[overflow-wrap:anywhere]">{"Use one-way conductor length in metres, current magnitude and resistance per metre of one conductor at operating temperature. In AC modes enter per-metre inductive reactance and displacement power factor. For three-phase use line-to-line RMS voltage and line current. The DC and single-phase modes assume two equal conductors."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Interpret the signed projection"}>
      <p className="[overflow-wrap:anywhere]">{"The DC loop uses twice the one-way length. The AC estimate projects resistive and reactive drops onto the voltage direction; the multiplier is two for single-phase or √3 for balanced three-phase. Leading current reverses the reactive term and can produce a negative estimate (voltage rise)."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Keep estimates within the model"}>
      <p className="[overflow-wrap:anywhere]">{"The AC formula is a first-order estimate, not the full phasor magnitude relation. A change exceeding 10% triggers a review prompt, not a compliance limit. When the estimated receiving voltage would be nonpositive it is suppressed. Resistive loss uses two or three current-carrying conductors; ampacity and code requirements are separate."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"DC ΔV = 2 L I R′. AC ΔV ≈ k L I (R′ cos φ + X′ sin φ); k = 2 or √3. sin φ is negative for leading. Resistive loss = b L I² R′; b = 2 or 3."}</p>
      <p className="[overflow-wrap:anywhere]">{"24 V DC, 10 m one way, 5 A and 0.02 Ω/m per conductor give a 2 V drop, 22 V receiving estimate and 10 W conductor loss."}</p>
      <p className="[overflow-wrap:anywhere]">{"Known steady current, equal conductors, DC or balanced sinusoidal AC projection only. No ampacity, circuit protection, fault calculation, code approval or conductor selection."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Specify the circuit and impedance.", "Interpret the signed projection.", "Keep estimates within the model."]} />
    <KeyTakeaways id="takeaways" items={["24 V DC, 10 m one way, 5 A and 0.02 Ω/m per conductor give a 2 V drop, 22 V receiving estimate and 10 W conductor loss.", "Known steady current, equal conductors, DC or balanced sinusoidal AC projection only. No ampacity, circuit protection, fault calculation, code approval or conductor selection."]} />
    <Sources id="sources" sources={[{"title": "Voltage drop in steady load conditions", "publisher": "Schneider Electric / Electrical Installation Guide", "href": "https://www.electrical-installation.org/enwiki/Calculation_of_voltage_drop_in_steady_load_conditions"}, {"title": "Resistive power loss", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
