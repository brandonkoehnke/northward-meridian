import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="induction-vs-gas-cooking-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-induction-vs-gas-cooking-cost","label":"Interactive tool"},{"id":"detail-1","label":"Compare the same meals"},{"id":"detail-2","label":"Include conversion expenses"},{"id":"detail-3","label":"Account for the gas service separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare the same meals"}>
      <p>{"Use measurements or credible comparable estimates for the same cooking task and quantities. Do not multiply measured input energy by an efficiency factor again."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Include conversion expenses"}>
      <p>{"Add the cookware and electrical work included in a qualified installation quote; avoid duplicating costs already in the appliance quote."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Account for the gas service separately"}>
      <p>{"A fixed service charge is avoided only if the account can be closed without affecting other gas appliances."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Annual sessions = weekly sessions × 52. Annual cost = sessions × entered fuel per session × marginal tariff, plus avoidable gas service cost for gas. Total cost = installed quote + annual costs × years."}</p>
      <p>{"Seven sessions per week at 0.7 kWh or 0.05 therm each cost $50.96/year for induction at $0.20/kWh versus $29.12/year for gas at $1.60/therm, before any avoidable fixed charge."}</p>
      <p>{"Comparable cooking tasks, constant prices and measured or user-estimated input energy only. No air-quality, cookware safety, installation, ventilation or electrical assessment. No universal efficiency assumptions or health claims."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare the same meals.","Include conversion expenses.","Account for the gas service separately."]} />
    <KeyTakeaways id="takeaways" items={["Seven sessions per week at 0.7 kWh or 0.05 therm each cost $50.96/year for induction at $0.20/kWh versus $29.12/year for gas at $1.60/therm, before any avoidable fixed charge.","Comparable cooking tasks, constant prices and measured or user-estimated input energy only. No air-quality, cookware safety, installation, ventilation or electrical assessment. No universal efficiency assumptions or health claims."]} />
    <Sources id="sources" sources={[{"title":"Electric cooking products and induction considerations","publisher":"ENERGY STAR","href":"https://www.energystar.gov/products/electric_cooking_products"},{"title":"Energy units and conversions","publisher":"U.S. Energy Information Administration","href":"https://www.eia.gov/energyexplained/units-and-calculators/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
