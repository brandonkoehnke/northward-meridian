import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="compound-gear-ratio-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-compound-gear-ratio-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Trace the power path"},{"id":"detail-2","label":"Keep ratio and direction distinct"},{"id":"detail-3","label":"Interpret torque cautiously"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Trace the power path"}>
      <p>{"A row represents a driver meshing with a driven gear, not simply a gear in a drawing. In a compound train, the driven gear and next driver share the same shaft."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Keep ratio and direction distinct"}>
      <p>{"A reduction greater than one reduces RPM. Each external mesh reverses direction; an even number preserves it. A single idler changes direction relationships but cancels in the ratio."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret torque cautiously"}>
      <p>{"A speed reduction multiplies torque only under the assumed transfer of power. Actual allowable torque is set by equipment ratings, load, lubrication and duty."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Reduction ratio = product(driven teeth/driver teeth). Speed = input RPM/ratio. For external meshes, direction reverses once per stage. Output torque = input torque × ratio × product(efficiencies)."}</p>
      <p>{"20:60 then 15:30 gives 6:1 reduction, 200 RPM from 1,200 RPM, same rotation direction, and 43.2 N·m modeled output from 10 N·m at 90% and 80% stage efficiency."}</p>
      <p>{"External fixed-axis compound gears only. Ideal kinematics plus entered efficiency; no planetary gears, mesh compatibility, bearing loads, stress, thermal or gearbox rating checks."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Trace the power path.","Keep ratio and direction distinct.","Interpret torque cautiously."]} />
    <KeyTakeaways id="takeaways" items={["20:60 then 15:30 gives 6:1 reduction, 200 RPM from 1,200 RPM, same rotation direction, and 43.2 N·m modeled output from 10 N·m at 90% and 80% stage efficiency.","External fixed-axis compound gears only. Ideal kinematics plus entered efficiency; no planetary gears, mesh compatibility, bearing loads, stress, thermal or gearbox rating checks."]} />
    <Sources id="sources" sources={[{"title":"Gear equations and compound ratios","publisher":"Precision Microdrives","href":"https://www.precisionmicrodrives.com/ab-024"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
