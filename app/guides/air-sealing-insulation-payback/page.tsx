import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="air-sealing-insulation-payback";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-air-sealing-insulation-payback","label":"Interactive tool"},{"id":"detail-1","label":"Identify the affected energy budget"},{"id":"detail-2","label":"Ask for separate and joint estimates"},{"id":"detail-3","label":"Evaluate building safety and comfort separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Identify the affected energy budget"}>
      <p>{"Use the portion of annual spending that these projects could change. Fixed costs and unrelated loads are not avoidable energy."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Ask for separate and joint estimates"}>
      <p>{"Air leakage and insulation interact; the savings of two isolated estimates may overlap. A combined estimate should account for interaction."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Evaluate building safety and comfort separately"}>
      <p>{"Air sealing can alter ventilation and combustion conditions. Moisture, ventilation, insulation suitability and safe work practices require qualified assessment."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"For each scope: simple payback = net cost / positive annual savings; horizon net savings = annual savings × years − net cost. Combined savings must be entered independently, not added from separate estimates."}</p>
      <p>{"At $1,200 cost and $180/year savings, air sealing pays back in about 6.67 years. A combined $4,300 quote with $450/year savings pays back in about 9.56 years, not the sum of standalone paybacks."}</p>
      <p>{"Energy-only screening using user-entered net quotes and estimates. No building envelope, R-value, moisture, ventilation, combustion safety or incentive eligibility model. Savings cannot exceed entered affected baseline spending. Obtain qualified building and ventilation assessment."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Identify the affected energy budget.","Ask for separate and joint estimates.","Evaluate building safety and comfort separately."]} />
    <KeyTakeaways id="takeaways" items={["At $1,200 cost and $180/year savings, air sealing pays back in about 6.67 years. A combined $4,300 quote with $450/year savings pays back in about 9.56 years, not the sum of standalone paybacks.","Energy-only screening using user-entered net quotes and estimates. No building envelope, R-value, moisture, ventilation, combustion safety or incentive eligibility model. Savings cannot exceed entered affected baseline spending. Obtain qualified building and ventilation assessment."]} />
    <Sources id="sources" sources={[{"title":"Tight air-sealed homes","publisher":"U.S. Department of Energy","href":"https://bsesc.energy.gov/energy-basics/tight-air-sealed-homes"},{"title":"Home energy usage assessment","publisher":"ENERGY STAR","href":"https://www.energystar.gov/campaign/home-energy-yardstick/how-it-works"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
