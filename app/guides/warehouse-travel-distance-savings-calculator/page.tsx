import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="warehouse-travel-distance-savings-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-warehouse-travel-distance-savings-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Measure the entire task"},{"id":"detail-2","label":"Record handling separately"},{"id":"detail-3","label":"Translate time savings into a conditional value"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure the entire task"}>
      <p>{"Include loaded and unloaded legs as appropriate for a complete repeated trip. Use observed average travel speed over the measured path, not vehicle maximum speed."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Record handling separately"}>
      <p>{"Include non-travel load, unload, scan, wait and other time not already included in the travel measurement. Use a consistent boundary so no time is counted twice."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Translate time savings into a conditional value"}>
      <p>{"Saved hours may become capacity rather than payroll savings. Compare aggregate available hours to the modeled daily task workload; that does not prove any particular schedule or safe layout."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Seconds per trip = complete measured trip distance / observed average travel speed + non-travel seconds. Annual labor time = seconds × trips/day × days/3600. Equivalent labor value = time difference × entered labor rate. Ideal trip rate = 3600/seconds."}</p>
      <p>{"120 m versus 90 m at 1.5 m/s with 60 s handling gives 140 versus 120 seconds per trip. At 100 trips/day and 250 days/year, the modeled saving is 138.8889 labor-hours/year, equivalent to $4,166.6667 at $30/h."}</p>
      <p>{"Comparison of observed scenarios only. No routing optimization, vehicle speed recommendations, safe separation, congestion, fleet allocation, acceleration, facility redesign or staffing reduction guarantee. Labor value is not automatically cash savings."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure the entire task.","Record handling separately.","Translate time savings into a conditional value."]} />
    <KeyTakeaways id="takeaways" items={["120 m versus 90 m at 1.5 m/s with 60 s handling gives 140 versus 120 seconds per trip. At 100 trips/day and 250 days/year, the modeled saving is 138.8889 labor-hours/year, equivalent to $4,166.6667 at $30/h.","Comparison of observed scenarios only. No routing optimization, vehicle speed recommendations, safe separation, congestion, fleet allocation, acceleration, facility redesign or staffing reduction guarantee. Labor value is not automatically cash savings."]} />
    <Sources id="sources" sources={[{"title":"Availability, performance, quality and OEE","publisher":"Vorne","href":"https://www.oee.com/calculating-oee/"},{"title":"Powered industrial truck power sources and charging hazards","publisher":"OSHA","href":"https://www.osha.gov/etools/powered-industrial-trucks/types-fundamentals/power-sources"},{"title":"Cycle time definition and operational measurement","publisher":"Lean Enterprise Institute","href":"https://www.lean.org/lexicon-terms/cycle-time/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
