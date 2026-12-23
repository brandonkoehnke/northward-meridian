import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ac-single-three-phase-power-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-ac-single-three-phase-power-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use the correct RMS voltage"}, {"id": "detail-2", "label": "Set the displacement power factor"}, {"id": "detail-3", "label": "Infer current only when it is determined"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use the correct RMS voltage"}>
      <p className="[overflow-wrap:anywhere]">{"For a single-phase circuit, enter the RMS voltage across the load and its RMS current. For balanced three-phase, enter line-to-line RMS voltage and line current; the result is the total of all three phases, not per phase. A phase-to-neutral number used in the line-to-line formula would understate total power."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Set the displacement power factor"}>
      <p className="[overflow-wrap:anywhere]">{"Enter cos φ as a magnitude between zero and one and choose leading or lagging current. The sign of reactive power is positive for lagging and negative for leading; the real power of this passive load is nonnegative. At unity power factor reactive power vanishes."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Infer current only when it is determined"}>
      <p className="[overflow-wrap:anywhere]">{"Use real electrical input power, not motor shaft power, for the inverse mode. Divide by the voltage, circuit multiplier and positive power factor. A zero power factor cannot determine current from real power alone. Distorted waveforms and unbalanced loads require additional measurements."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"S = k V I; k = 1 for single-phase or √3 for balanced three-phase. P = S PF; Q = ±S√(1 − PF²); I = P/(k V PF) for PF > 0."}</p>
      <p className="[overflow-wrap:anywhere]">{"400 V line-to-line, 10 A and 0.8 lagging power factor give 6,928.203 VA, 5,542.563 W and 4,156.922 var."}</p>
      <p className="[overflow-wrap:anywhere]">{"Sinusoidal RMS passive load, balanced three-phase when selected, displacement power factor only. No harmonics, unbalance, shaft efficiency or electrical installation rating."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use the correct RMS voltage.", "Set the displacement power factor.", "Infer current only when it is determined."]} />
    <KeyTakeaways id="takeaways" items={["400 V line-to-line, 10 A and 0.8 lagging power factor give 6,928.203 VA, 5,542.563 W and 4,156.922 var.", "Sinusoidal RMS passive load, balanced three-phase when selected, displacement power factor only. No harmonics, unbalance, shaft efficiency or electrical installation rating."]} />
    <Sources id="sources" sources={[{"title": "Definition of reactive power and balanced power relations", "publisher": "Schneider Electric / Electrical Installation Guide", "href": "https://www.electrical-installation.org/enwiki/Definition_of_reactive_power"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
