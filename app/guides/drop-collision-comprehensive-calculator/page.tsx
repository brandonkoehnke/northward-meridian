import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="drop-collision-comprehensive-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-drop-collision-comprehensive-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Confirm the coverage requirement"},{"id":"detail-2","label":"Separate collision and comprehensive"},{"id":"detail-3","label":"Consider ability to absorb a loss"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Confirm the coverage requirement"}>
      <p>{"Check the financing or lease agreement and obtain an insurer quote for the specific coverage. Do not remove required coverage."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate collision and comprehensive"}>
      <p>{"The covered events and deductibles may differ. Run a separate scenario for each proposed removal; keep legally required coverage."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Consider ability to absorb a loss"}>
      <p>{"A no-claim scenario is not the same as a guaranteed outcome. Compare an entered covered loss and full vehicle loss against premium savings."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Illustrative insurer payment = max(0, min(entered loss, vehicle value) − deductible). Premium savings = annual reduction × years. Compare savings with the one modeled payment forgone."}</p>
      <p>{"A $5,000 loss with $1,000 deductible and adequate vehicle value implies a $4,000 illustrative payment. Three years of $400 premiums save $1,200, leaving a $2,800 shortfall in that claim scenario."}</p>
      <p>{"Not insurance advice, a claim settlement or a prediction of loss. One covered event, constant entered value and deductible; exclusions, limits, taxes, salvage, premiums and state rules may differ. Required coverage cannot be removed without satisfying the contract."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the coverage requirement.","Separate collision and comprehensive.","Consider ability to absorb a loss."]} />
    <KeyTakeaways id="takeaways" items={["A $5,000 loss with $1,000 deductible and adequate vehicle value implies a $4,000 illustrative payment. Three years of $400 premiums save $1,200, leaving a $2,800 shortfall in that claim scenario.","Not insurance advice, a claim settlement or a prediction of loss. One covered event, constant entered value and deductible; exclusions, limits, taxes, salvage, premiums and state rules may differ. Required coverage cannot be removed without satisfying the contract."]} />
    <Sources id="sources" sources={[{"title":"Auto insurance coverages and requirements","publisher":"California Department of Insurance","href":"https://www.insurance.ca.gov/01-consumers/105-type/95-guides/01-auto/auto101.cfm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
