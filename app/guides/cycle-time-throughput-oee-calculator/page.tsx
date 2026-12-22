import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="cycle-time-throughput-oee-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-cycle-time-throughput-oee-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Establish the planned time boundary"},{"id":"detail-2","label":"Use an ideal, not average, cycle"},{"id":"detail-3","label":"Separate throughput and quality"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Establish the planned time boundary"}>
      <p>{"Exclude periods when production is not intended, then record all stops within planned production time. Use the same period for counts and run time."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use an ideal, not average, cycle"}>
      <p>{"Performance compares actual output to the ideal output possible during run time. If calculated performance exceeds 100%, check count units, time and ideal cycle rather than forcing a maximum."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate throughput and quality"}>
      <p>{"Use first-pass good units rather than reworked units counted as good later. Availability, performance and quality highlight different loss mechanisms. Undefined factors when no production occurred should not be reported as 100%."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Availability = run/planned; performance = total × ideal cycle seconds/(run × 60); quality = good/total. OEE = good × ideal cycle seconds/(planned × 60). Rate = count/planned hours. Undefined factors are reported when denominators are zero."}</p>
      <p>{"480 planned minutes, 420 running, 30 s ideal cycle, 800 total and 760 good units: availability 87.5%, performance 95.2381%, quality 95%, OEE 79.1667%."}</p>
      <p>{"Single process and consistent ideal cycle basis. No benchmark target, mixed-product averaging, staffing or capacity commitment. Reject inconsistent times/counts; do not cap performance above 100% to hide a bad ideal cycle."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Establish the planned time boundary.","Use an ideal, not average, cycle.","Separate throughput and quality."]} />
    <KeyTakeaways id="takeaways" items={["480 planned minutes, 420 running, 30 s ideal cycle, 800 total and 760 good units: availability 87.5%, performance 95.2381%, quality 95%, OEE 79.1667%.","Single process and consistent ideal cycle basis. No benchmark target, mixed-product averaging, staffing or capacity commitment. Reject inconsistent times/counts; do not cap performance above 100% to hide a bad ideal cycle."]} />
    <Sources id="sources" sources={[{"title":"Availability, performance, quality and OEE","publisher":"Vorne","href":"https://www.oee.com/calculating-oee/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
