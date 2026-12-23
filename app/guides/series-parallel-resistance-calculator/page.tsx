import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="series-parallel-resistance-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-series-parallel-resistance-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter one group of resistances"}, {"id": "detail-2", "label": "Follow the circuit conservation rules"}, {"id": "detail-3", "label": "Interpret power and voltage together"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter one group of resistances"}>
      <p className="[overflow-wrap:anywhere]">{"Enter positive resistance values separated by commas or spaces, using one selected unit for every value. Both equivalents are reported for comparison; the selected connection controls the branch results. A mixed series-parallel network must be reduced in separate groups."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Follow the circuit conservation rules"}>
      <p className="[overflow-wrap:anywhere]">{"A series group has one common current, with voltage apportioned in proportion to resistance. In a parallel group, each resistor sees the applied voltage, and current splits inversely with resistance. A single resistor has the same equivalent in either mode."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret power and voltage together"}>
      <p className="[overflow-wrap:anywhere]">{"Sum the branch powers to check total source power for the ideal circuit. The modeled voltage/current is not evidence that any resistor, source or conductor can tolerate the operating point. Open and short circuits are excluded to keep the finite-resistance model well defined."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Rseries = ΣRi; Rparallel = 1 / Σ(1/Ri). Series: Ii = V/Rseries, Vi = Ii Ri. Parallel: Vi = V, Ii = V/Ri. Pi = Vi Ii."}</p>
      <p className="[overflow-wrap:anywhere]">{"100 Ω and 200 Ω yield 300 Ω in series or 66.666667 Ω in parallel. At 12 V the total currents are 0.04 A and 0.18 A respectively."}</p>
      <p className="[overflow-wrap:anywhere]">{"One ideal DC source and one pure series or parallel group of 1–50 positive resistors. No mixed-network solver, zero resistance, open circuits, source limits or safe rating."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter one group of resistances.", "Follow the circuit conservation rules.", "Interpret power and voltage together."]} />
    <KeyTakeaways id="takeaways" items={["100 Ω and 200 Ω yield 300 Ω in series or 66.666667 Ω in parallel. At 12 V the total currents are 0.04 A and 0.18 A respectively.", "One ideal DC source and one pure series or parallel group of 1–50 positive resistors. No mixed-network solver, zero resistance, open circuits, source limits or safe rating."]} />
    <Sources id="sources" sources={[{"title": "Series and parallel resistors", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel"}, {"title": "Resistive power", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
