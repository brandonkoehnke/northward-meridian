import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="gas-vs-electric-water-heater-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-gas-vs-electric-water-heater-cost","label":"Interactive tool"},{"id":"detail-1","label":"Use comparable hot-water service"},{"id":"detail-2","label":"Use the correct price unit"},{"id":"detail-3","label":"Separate avoidable fixed charges"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use comparable hot-water service"}>
      <p>{"Normalize to the same household demand and temperature rise, or compare consumption estimates from comparable test conditions."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the correct price unit"}>
      <p>{"Enter natural gas dollars per therm, not per cubic foot; use delivered electricity price per kWh."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate avoidable fixed charges"}>
      <p>{"Only count a gas-account charge if the switch actually eliminates that charge; other gas appliances may keep the account open."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Gas therms = delivered MMBtu × 10 / effective gas ratio; electric kWh = delivered MMBtu × 1,000,000 / 3,412 / effective electric ratio. In consumption mode use entered annual inputs directly. Add avoidable gas charges and installed quotes."}</p>
      <p>{"At 30 MMBtu/year, gas ratio 0.65 and electricity ratio 0.95, annual gas use is about 461.54 therms and electric use about 9,255 kWh. Multiply each by its own tariff."}</p>
      <p>{"Comparable hot-water service required. Effective ratios include relevant system losses; UEF test values need not equal your actual usage ratio. Electric ratio may exceed one for heat pump units. No sizing, combustion, venting, installation, incentive or maintenance assessment."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use comparable hot-water service.","Use the correct price unit.","Separate avoidable fixed charges."]} />
    <KeyTakeaways id="takeaways" items={["At 30 MMBtu/year, gas ratio 0.65 and electricity ratio 0.95, annual gas use is about 461.54 therms and electric use about 9,255 kWh. Multiply each by its own tariff.","Comparable hot-water service required. Effective ratios include relevant system losses; UEF test values need not equal your actual usage ratio. Electric ratio may exceed one for heat pump units. No sizing, combustion, venting, installation, incentive or maintenance assessment."]} />
    <Sources id="sources" sources={[{"title":"Residential water heater energy use and efficiency","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-water-heaters"},{"title":"Energy units and conversions","publisher":"U.S. Energy Information Administration","href":"https://www.eia.gov/energyexplained/units-and-calculators/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
