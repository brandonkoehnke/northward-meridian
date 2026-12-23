import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="mechanical-power-torque-rpm-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-mechanical-power-torque-rpm-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use a consistent positive axis"}, {"id": "detail-2", "label": "Choose the missing quantity"}, {"id": "detail-3", "label": "Distinguish mechanical and electrical power"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use a consistent positive axis"}>
      <p className="[overflow-wrap:anywhere]">{"Choose a positive rotation direction and apply the same sign convention to torque and rpm. Positive product is positive mechanical work rate; negative product means opposite energy-transfer direction in this convention. It does not by itself identify braking or regeneration equipment."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose the missing quantity"}>
      <p className="[overflow-wrap:anywhere]">{"Solve power directly using P = Tω, or choose torque or speed as the unknown. At zero speed an inverse torque calculation has no unique solution, and at zero torque an inverse speed calculation has no unique solution. Forward zero power is valid."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Distinguish mechanical and electrical power"}>
      <p className="[overflow-wrap:anywhere]">{"Power is the shaft work rate, not motor input current, motor electrical power or a continuous rating. Mechanical horsepower uses 550 ft·lbf/s (approximately 745.699872 W), not metric or electric horsepower. Motor efficiency, gear losses and duty are separate calculations."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"ω = 2π n/60; P = T ω; T = P/ω; n = 60 P/(2π T). Mechanical hp = P/(550 × 0.3048 × 4.4482216152605)."}</p>
      <p className="[overflow-wrap:anywhere]">{"Torque 10 N·m at 3,000 rpm produces 3,141.592654 W or approximately 4.212945 mechanical hp."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ideal instantaneous mechanical shaft power, same-axis signs, no speed-dependent torque limit, motor rating, drivetrain efficiency or electrical consumption implied."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use a consistent positive axis.", "Choose the missing quantity.", "Distinguish mechanical and electrical power."]} />
    <KeyTakeaways id="takeaways" items={["Torque 10 N·m at 3,000 rpm produces 3,141.592654 W or approximately 4.212945 mechanical hp.", "Ideal instantaneous mechanical shaft power, same-axis signs, no speed-dependent torque limit, motor rating, drivetrain efficiency or electrical consumption implied."]} />
    <Sources id="sources" sources={[{"title": "Work and power for rotational motion", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/10-8-work-and-power-for-rotational-motion"}, {"title": "Mechanical horsepower conversion", "publisher": "NIST", "href": "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
