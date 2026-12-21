import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="thread-pitch-tpi-converter";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-thread-pitch-tpi-converter","label":"Interactive tool"},{"id":"detail-1","label":"Measure more than one interval"},{"id":"detail-2","label":"Choose the convention on the drawing"},{"id":"detail-3","label":"Separate lead from pitch"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure more than one interval"}>
      <p>{"Measure between crest centers along the screw axis. Divide the span by the number of spaces, not the number of crests. A longer measured span reduces the effect of reading resolution."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose the convention on the drawing"}>
      <p>{"Metric pitch is the spacing in mm; inch TPI is a reciprocal measurement. Close values can belong to incompatible thread systems."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate lead from pitch"}>
      <p>{"For a multi-start screw, one complete revolution advances by the combined lead of all starts. Verify the actual start count before using it in a motion calculation."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Pitch mm = 25.4/TPI or measured span/intervals. TPI = 25.4/pitch mm. Lead = pitch × starts."}</p>
      <p>{"20 TPI gives a 1.27 mm pitch; with two starts, axial travel is 2.54 mm per revolution."}</p>
      <p>{"Conversion only. Pitch agreement cannot establish thread form, major/pitch diameter, hand, tolerance class or mating compatibility. Confirm against a thread gauge and the applicable specification."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure more than one interval.","Choose the convention on the drawing.","Separate lead from pitch."]} />
    <KeyTakeaways id="takeaways" items={["20 TPI gives a 1.27 mm pitch; with two starts, axial travel is 2.54 mm per revolution.","Conversion only. Pitch agreement cannot establish thread form, major/pitch diameter, hand, tolerance class or mating compatibility. Confirm against a thread gauge and the applicable specification."]} />
    <Sources id="sources" sources={[{"title":"Pitch and lead definitions","publisher":"Thomson","href":"https://www.thomsonlinear.com/en/support/tips/what-is-the-difference-between-pitch-and-lead-when-referring-to-a-screw"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
