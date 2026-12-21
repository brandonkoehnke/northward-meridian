import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="resistance-heater-vs-heat-pump-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-resistance-heater-vs-heat-pump-cost","label":"Interactive tool"},{"id":"detail-1","label":"Estimate heat delivered, not equipment run hours"},{"id":"detail-2","label":"Use a seasonal COP for the actual operating conditions"},{"id":"detail-3","label":"Separate the project premium"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Estimate heat delivered, not equipment run hours"}>
      <p>{"Use equivalent full-load hours for an existing resistance load. Actual heat pump operating time can differ substantially."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use a seasonal COP for the actual operating conditions"}>
      <p>{"Manufacturer test conditions may not represent a cold season. Account for backup by its delivered heat fraction, not time fraction."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate the project premium"}>
      <p>{"Compare the additional installed cost against annual operating savings; no positive savings means no simple recovery of a positive premium."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Delivered heat = resistance kW × equivalent full-load hours. Heat pump input = delivered heat × ((1 − backup share)/COP + backup share). Operating break-even COP = (1 − backup share)/(resistance rate / heat pump rate − backup share), when positive and defined."}</p>
      <p>{"6,000 kWh of delivered heat at COP 3 and 20% resistance backup requires 2,800 kWh of electricity, saving $640/year at equal $0.20/kWh rates."}</p>
      <p>{"Equal delivered heat and resistance conversion assumed; no HVAC sizing, weather forecast, electrical installation or guaranteed seasonal performance. Rates are energy-weighted marginal rates. Excludes cooling benefits, maintenance, incentives and financing."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Estimate heat delivered, not equipment run hours.","Use a seasonal COP for the actual operating conditions.","Separate the project premium."]} />
    <KeyTakeaways id="takeaways" items={["6,000 kWh of delivered heat at COP 3 and 20% resistance backup requires 2,800 kWh of electricity, saving $640/year at equal $0.20/kWh rates.","Equal delivered heat and resistance conversion assumed; no HVAC sizing, weather forecast, electrical installation or guaranteed seasonal performance. Rates are energy-weighted marginal rates. Excludes cooling benefits, maintenance, incentives and financing."]} />
    <Sources id="sources" sources={[{"title":"Residential air-source heat pump efficiency and operating costs","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-air-source-heat-pumps"},{"title":"Energy units and conversions","publisher":"U.S. Energy Information Administration","href":"https://www.eia.gov/energyexplained/units-and-calculators/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
