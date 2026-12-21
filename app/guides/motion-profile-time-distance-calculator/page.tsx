import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="motion-profile-time-distance-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-motion-profile-time-distance-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Understand the transition"},{"id":"detail-2","label":"Read the area under velocity"},{"id":"detail-3","label":"Separate command from execution"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Understand the transition"}>
      <p>{"A move that is too short to reach the velocity limit uses a triangular speed profile. At the boundary, the cruise duration is zero. A longer move includes a constant-speed segment."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Read the area under velocity"}>
      <p>{"The distance is the sum of the two triangular ramp areas and the cruise rectangle. The plotted velocity is an ideal setpoint; the phase table reports the same motion quantities in numbers."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate command from execution"}>
      <p>{"Actual motion may be constrained by jerk, torque, feedback, load, position limits or controller sampling. Use validated controller and equipment data rather than the theoretical result for any machine design or safety decision."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"For symmetric acceleration a and distance d, peak speed = min(v_limit, sqrt(a×d)). Ramp time = peak/a. Ramp distance = peak²/(2a). Cruise distance = max(0,d−2×ramp distance). Total time = 2×ramp time + cruise distance/peak."}</p>
      <p>{"1,000 mm at 500 mm/s and 1,000 mm/s² requires two 0.5 s ramps and 1.5 s cruise, for 2.5 s total."}</p>
      <p>{"Ideal commanded rest-to-rest profile, no jerk limit, controller discretization, dynamics, actual stopping distance, safety speed, collision avoidance or machine feasibility assessment. Do not use to size protective fields or safety functions."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Understand the transition.","Read the area under velocity.","Separate command from execution."]} />
    <KeyTakeaways id="takeaways" items={["1,000 mm at 500 mm/s and 1,000 mm/s² requires two 0.5 s ramps and 1.5 s cruise, for 2.5 s total.","Ideal commanded rest-to-rest profile, no jerk limit, controller discretization, dynamics, actual stopping distance, safety speed, collision avoidance or machine feasibility assessment. Do not use to size protective fields or safety functions."]} />
    <Sources id="sources" sources={[{"title":"Trapezoidal profile constraints","publisher":"WPILib","href":"https://docs.wpilib.org/en/latest/docs/software/advanced-controls/controllers/trapezoidal-profiles.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
