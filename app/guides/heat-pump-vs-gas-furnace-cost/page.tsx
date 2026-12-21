import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="heat-pump-vs-gas-furnace-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-heat-pump-vs-gas-furnace-cost","label":"Interactive tool"},{"id":"detail-1","label":"Compare equal delivered heat"},{"id":"detail-2","label":"Use COP under actual conditions"},{"id":"detail-3","label":"Use prices that change"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare equal delivered heat"}>
      <p>{"The input is heat delivered to the conditioned space, not gas input energy or electrical consumption. Use consistent system boundaries."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use COP under actual conditions"}>
      <p>{"COP is delivered heat divided by electrical input. Heat-weighted reciprocal COP captures two performance conditions; averaging COP arithmetically would distort energy use."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use prices that change"}>
      <p>{"A gas account fee is only avoided if service can be discontinued. Furnace electricity, heat pump backup, defrost and installation costs may need separate analysis."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Heat pump kWh = delivered Btu/3,412 × ((1 − cold share)/mild COP + cold share/cold COP). Gas therms = delivered Btu/100,000 / AFUE. Compare delivered-energy cost; break-even COP = electricity price × 100,000 × AFUE / (3,412 × gas price)."}</p>
      <p>{"For 60 MMBtu delivered heat, 60% at COP 3.5 and 40% at COP 2, heat pump consumption is about 6,531.6 kWh. At $0.20/kWh that is about $1,306; a 95% furnace at $1.50/therm costs about $947."}</p>
      <p>{"Illustrative operating-energy comparison only. Enter heat shares, not hours; COP varies by condition and system. Include auxiliary resistance as an appropriate effective COP or separate calculation. No capacity, duct, installation or equipment recommendation; no fixed fees except explicitly avoided service charge, and no furnace blower electricity."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare equal delivered heat.","Use COP under actual conditions.","Use prices that change."]} />
    <KeyTakeaways id="takeaways" items={["For 60 MMBtu delivered heat, 60% at COP 3.5 and 40% at COP 2, heat pump consumption is about 6,531.6 kWh. At $0.20/kWh that is about $1,306; a 95% furnace at $1.50/therm costs about $947.","Illustrative operating-energy comparison only. Enter heat shares, not hours; COP varies by condition and system. Include auxiliary resistance as an appropriate effective COP or separate calculation. No capacity, duct, installation or equipment recommendation; no fixed fees except explicitly avoided service charge, and no furnace blower electricity."]} />
    <Sources id="sources" sources={[{"title":"Residential air-source heat pump efficiency","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-air-source-heat-pumps"},{"title":"Residential furnace efficiency and AFUE","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/cmei/femp/purchasing-energy-efficient-residential-furnaces"},{"title":"Energy unit conversion factors","publisher":"U.S. Energy Information Administration","href":"https://www.eia.gov/energyexplained/units-and-calculators/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
