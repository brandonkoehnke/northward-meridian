import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="sensor-two-point-calibration-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-sensor-two-point-calibration-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Keep the two scales separate"},{"id":"detail-2","label":"Choose well separated calibration points"},{"id":"detail-3","label":"Check the interval and independent standards"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Keep the two scales separate"}>
      <p>{"The reference is the known standard value and the indication is the instrument output. The equation is fitted in that direction; correcting an indication requires the inverse."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose well separated calibration points"}>
      <p>{"Identical reference values or identical indications do not support an invertible line. Points that are too close make the inferred slope sensitive to measurement noise."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the interval and independent standards"}>
      <p>{"The calculator flags values outside the supplied interval. Even inside it, two observations do not establish linearity or uncertainty. Use additional check standards and the appropriate calibration procedure."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Model indication y = a + b×reference x; b = (y₂−y₁)/(x₂−x₁), a = y₁−b×x₁. Corrected reference = x₁+(y−y₁)/b. Forward indication = y₁+b×(x−x₁)."}</p>
      <p>{"Reference 0 reads 2 and reference 100 reads 102: slope 1, offset 2, and a new indication of 52 maps to reference 50."}</p>
      <p>{"Two-point mathematical line only. No traceable or accredited calibration, uncertainty, repeatability, linearity, drift, certificate or instrument adjustment recommendation. Use consistent reference and indication units and verified measurements."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Keep the two scales separate.","Choose well separated calibration points.","Check the interval and independent standards."]} />
    <KeyTakeaways id="takeaways" items={["Reference 0 reads 2 and reference 100 reads 102: slope 1, offset 2, and a new indication of 52 maps to reference 50.","Two-point mathematical line only. No traceable or accredited calibration, uncertainty, repeatability, linearity, drift, certificate or instrument adjustment recommendation. Use consistent reference and indication units and verified measurements."]} />
    <Sources id="sources" sources={[{"title":"Linear calibration and inverse correction","publisher":"NIST","href":"https://www.itl.nist.gov/div898/handbook/mpc/section3/mpc366.htm"},{"title":"Instrument checks for linear calibration","publisher":"NIST","href":"https://www.itl.nist.gov/div898/handbook/mpc/section3/mpc37.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
