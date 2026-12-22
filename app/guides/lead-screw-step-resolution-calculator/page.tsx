import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="lead-screw-step-resolution-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-lead-screw-step-resolution-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read the actual lead"},{"id":"detail-2","label":"Enter the reduction convention"},{"id":"detail-3","label":"Check command rate and real limitations"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the actual lead"}>
      <p>{"Multi-start screw lead can exceed pitch. Use the lead specified in the screw datasheet rather than assuming travel per revolution equals crest spacing."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Enter the reduction convention"}>
      <p>{"Two motor turns for one screw turn halves the travel per motor revolution. Microstep count multiplies command increments, not physical accuracy."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check command rate and real limitations"}>
      <p>{"Compare calculated pulse rate and RPM with documented controller limits; acceleration, lost steps, friction and backlash are not accounted for. Validate the mechanism separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Travel/motor rev = lead/reduction. Increments/mm = full steps × microsteps × reduction/lead. Motor RPM = 60 × linear speed × reduction/lead. Pulse frequency = speed × increments/mm."}</p>
      <p>{"A 5 mm lead, 2:1 reduction, 200 full steps and 16 microsteps yields 1,280 increments/mm, 0.78125 µm per increment, and 1,200 motor RPM at 50 mm/s."}</p>
      <p>{"Kinematic command resolution only, not positioning accuracy, achievable speed, torque, critical speed, buckling, load capacity or safe movement. Use verified motor/drive limits and machine documentation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the actual lead.","Enter the reduction convention.","Check command rate and real limitations."]} />
    <KeyTakeaways id="takeaways" items={["A 5 mm lead, 2:1 reduction, 200 full steps and 16 microsteps yields 1,280 increments/mm, 0.78125 µm per increment, and 1,200 motor RPM at 50 mm/s.","Kinematic command resolution only, not positioning accuracy, achievable speed, torque, critical speed, buckling, load capacity or safe movement. Use verified motor/drive limits and machine documentation."]} />
    <Sources id="sources" sources={[{"title":"Pitch and lead definitions","publisher":"Thomson","href":"https://www.thomsonlinear.com/en/support/tips/what-is-the-difference-between-pitch-and-lead-when-referring-to-a-screw"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
