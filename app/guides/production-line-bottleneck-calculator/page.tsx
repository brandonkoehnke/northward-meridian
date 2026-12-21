import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="production-line-bottleneck-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-production-line-bottleneck-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Map the process in order"},{"id":"detail-2","label":"Compare effective capacity, not just raw cycle time"},{"id":"detail-3","label":"Read ties and capacity headroom"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Map the process in order"}>
      <p>{"Each row is a stage that every unit visits once. If two identical stations work in parallel, their effective capacity adds. Use a common definition of one completed unit."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare effective capacity, not just raw cycle time"}>
      <p>{"A faster machine with lower availability can be the limiting stage. Use representative cycle and availability values for the same operating conditions."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Read ties and capacity headroom"}>
      <p>{"Several stages may have equal modeled capacity. Adding capacity elsewhere cannot improve this simplified series limit. Real buffers, variability and material supply can reduce achieved throughput."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Stage capacity = 3,600 / cycle seconds × parallel units × availability fraction. Serial line steady-state capacity = minimum stage capacity. Output over a window = capacity × hours; required rate = demand/hours."}</p>
      <p>{"Cutting at 108 units/h, two assembly stations at 96 units/h combined, and packing at 171 units/h yields a 96 units/h modeled bottleneck and 768 units over 8 hours."}</p>
      <p>{"Steady-state fluid estimate, not discrete-event simulation, dispatching, scheduling or guaranteed output. Availability is user-entered, not inferred; excludes blocking, starvation, setup, yield, buffers, product mix and ramp-up."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Map the process in order.","Compare effective capacity, not just raw cycle time.","Read ties and capacity headroom."]} />
    <KeyTakeaways id="takeaways" items={["Cutting at 108 units/h, two assembly stations at 96 units/h combined, and packing at 171 units/h yields a 96 units/h modeled bottleneck and 768 units over 8 hours.","Steady-state fluid estimate, not discrete-event simulation, dispatching, scheduling or guaranteed output. Availability is user-entered, not inferred; excludes blocking, starvation, setup, yield, buffers, product mix and ramp-up."]} />
    <Sources id="sources" sources={[{"title":"Availability, performance, quality and OEE","publisher":"Vorne","href":"https://www.oee.com/calculating-oee/"},{"title":"Cycle time definition and operational measurement","publisher":"Lean Enterprise Institute","href":"https://www.lean.org/lexicon-terms/cycle-time/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
