import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="propane-vs-electric-heating-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-propane-vs-electric-heating-cost","label":"Interactive tool"},{"id":"detail-1","label":"Compare delivered heat"},{"id":"detail-2","label":"Enter appliance performance"},{"id":"detail-3","label":"Include other costs outside this comparison"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare delivered heat"}>
      <p>{"A gallon of propane and a kWh are different physical units. Convert to the same useful heat quantity before comparing prices."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Enter appliance performance"}>
      <p>{"Use an appropriate delivered efficiency for the propane appliance and seasonal effective COP for the electric heat pump. Resistance is a separate baseline."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Include other costs outside this comparison"}>
      <p>{"Fuel deliveries, tank rental, demand charges, installation, maintenance and capacity can change the decision. The unit-cost comparison does not determine system feasibility."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Propane cost per delivered MMBtu = 1,000,000 × price per gallon / (Btu per gallon × efficiency). Electric resistance cost = 1,000,000/3,412 × price per kWh; heat pump divides that by COP."}</p>
      <p>{"At $2.50/gal, 91,452 Btu/gal and 90% efficiency, propane costs about $30.38 per delivered MMBtu. At $0.18/kWh, resistance costs $52.75 and a COP 3 heat pump costs $17.59."}</p>
      <p>{"Operating energy only, using EIA reference heat conversion and editable propane content. Actual fuel content, efficiency, seasonal COP, distribution losses and tariffs vary. Resistance assumes unity conversion at modeled delivery boundary; no sizing, purchase cost, gas service charge or equipment recommendation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare delivered heat.","Enter appliance performance.","Include other costs outside this comparison."]} />
    <KeyTakeaways id="takeaways" items={["At $2.50/gal, 91,452 Btu/gal and 90% efficiency, propane costs about $30.38 per delivered MMBtu. At $0.18/kWh, resistance costs $52.75 and a COP 3 heat pump costs $17.59.","Operating energy only, using EIA reference heat conversion and editable propane content. Actual fuel content, efficiency, seasonal COP, distribution losses and tariffs vary. Resistance assumes unity conversion at modeled delivery boundary; no sizing, purchase cost, gas service charge or equipment recommendation."]} />
    <Sources id="sources" sources={[{"title":"Energy unit conversion factors","publisher":"U.S. Energy Information Administration","href":"https://www.eia.gov/energyexplained/units-and-calculators/"},{"title":"Residential air-source heat pump efficiency","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-air-source-heat-pumps"},{"title":"Residential furnace efficiency and AFUE","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-furnaces"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
