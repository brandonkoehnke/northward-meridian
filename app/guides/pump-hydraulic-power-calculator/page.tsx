import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="pump-hydraulic-power-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-pump-hydraulic-power-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Describe the required duty point"}, {"id": "detail-2", "label": "Distinguish useful and input power"}, {"id": "detail-3", "label": "Do not extrapolate a duty point to equipment selection"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Describe the required duty point"}>
      <p className="[overflow-wrap:anywhere]">{"Use the fluid density and actual volumetric flow in m³/s. Total pump head includes the required pressure, elevation and velocity energy changes across the pump; if these are known as a total pressure equivalent, enter kPa instead. The relationship is pressure equivalent = density × gravity × head. A pressure gauge difference alone is equivalent only when velocity and elevation contributions cancel."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish useful and input power"}>
      <p className="[overflow-wrap:anywhere]">{"Hydraulic power is the rate of mechanical energy delivered to the fluid. Divide by the pump efficiency, entered as a percentage, to estimate shaft power. If motor efficiency is available at that same operating point, divide shaft power by motor efficiency to estimate electrical input assuming direct coupling. Neither calculation includes additional drive or transmission losses."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Do not extrapolate a duty point to equipment selection"}>
      <p className="[overflow-wrap:anywhere]">{"Pump and motor efficiencies vary with flow and load. This calculator assumes positive flow and positive total head at a specified duty point and rejects zero-flow and zero-head cases rather than predicting shutoff input power. A real selection requires system and pump curves, NPSH, operating limits and manufacturer data; the calculated mechanical horsepower is not a motor nameplate recommendation."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"P_h = ρgQH = Q Δp_equiv; P_shaft = P_h/η_pump; P_elec = P_shaft/η_motor (if separately entered). Convert efficiencies from percent to fractions; use g = 9.80665 m/s²."}</p>
      <p className="[overflow-wrap:anywhere]">{"With 0.01 m³/s flow and a 100 kPa total pressure-equivalent rise, hydraulic power is 1,000 W. At 80% pump efficiency, shaft power is 1,250 W. At 90% motor efficiency, electrical input is about 1,388.89 W."}</p>
      <p className="[overflow-wrap:anywhere]">{"Positive steady duty point and entered pump/motor efficiencies, direct coupling, no separate drive loss. No pump-curve or shutoff prediction, NPSH, cavitation, pressure rating or motor sizing."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Describe the required duty point.", "Distinguish useful and input power.", "Do not extrapolate a duty point to equipment selection."]} />
    <KeyTakeaways id="takeaways" items={["With 0.01 m³/s flow and a 100 kPa total pressure-equivalent rise, hydraulic power is 1,000 W. At 80% pump efficiency, shaft power is 1,250 W. At 90% motor efficiency, electrical input is about 1,388.89 W.", "Positive steady duty point and entered pump/motor efficiencies, direct coupling, no separate drive loss. No pump-curve or shutoff prediction, NPSH, cavitation, pressure rating or motor sizing."]} />
    <Sources id="sources" sources={[{"title": "Flow, head and power fundamentals", "publisher": "Grundfos", "href": "https://www.grundfos.com/solutions/learn/ecademy/all-courses/the-extended-basic-hydraulic-principles-course-/an-introduction-to-basic-hydraulic-fundamentals"}, {"title": "Hydraulic power and efficiency", "publisher": "Grundfos", "href": "https://www.grundfos.com/solutions/learn/research-and-insights/power-factor"}, {"title": "Input, shaft and hydraulic power distinctions", "publisher": "Grundfos", "href": "https://www.grundfos.com/solutions/learn/research-and-insights/induced-power"}, {"title": "Bernoulli’s equation", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/14-6-bernoullis-equation"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
