import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="tire-diameter-speedometer-error-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-tire-diameter-speedometer-error-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read both size markings"},{"id":"detail-2","label":"Understand the sign"},{"id":"detail-3","label":"Verify the proposed size independently"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read both size markings"}>
      <p>{"The first number is section width, the second is sidewall height as a percentage of width, and the final number is wheel diameter in inches."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Understand the sign"}>
      <p>{"A larger nominal circumference produces more distance per wheel turn. Under the stated calibration assumption actual speed is higher than indicated."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Verify the proposed size independently"}>
      <p>{"Use measured rolling circumference and approved fitment, load and speed specifications. Nominal diameter alone does not establish clearance or legality."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Nominal diameter in mm = 25.4 × rim inches + 2 × width mm × aspect ratio/100. Circumference = π × diameter. If calibrated to the reference circumference, modeled actual speed = indicated speed × new/reference diameter."}</p>
      <p>{"A 265/65R18 nominal diameter is 801.7 mm. A 275/70R18 is 842.2 mm; at indicated 60 mph the nominal speed estimate is about 63.03 mph."}</p>
      <p>{"Nominal geometry only: real rolling circumference changes with load, inflation, construction and wear. No approval of tire/wheel fit, load or speed ratings, clearance, AWD compatibility, gearing, braking or speedometer calibration. Use manufacturer specifications."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read both size markings.","Understand the sign.","Verify the proposed size independently."]} />
    <KeyTakeaways id="takeaways" items={["A 265/65R18 nominal diameter is 801.7 mm. A 275/70R18 is 842.2 mm; at indicated 60 mph the nominal speed estimate is about 63.03 mph.","Nominal geometry only: real rolling circumference changes with load, inflation, construction and wear. No approval of tire/wheel fit, load or speed ratings, clearance, AWD compatibility, gearing, braking or speedometer calibration. Use manufacturer specifications."]} />
    <Sources id="sources" sources={[{"title":"Tire width, aspect ratio and rim diameter","publisher":"Michelin","href":"https://www.michelinman.com/auto/auto-tips-and-advice/tire-buying-guide/find-your-tire-size"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
