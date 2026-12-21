import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="forklift-battery-charging-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-forklift-battery-charging-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use actual energy rather than nominal capacity"},{"id":"detail-2","label":"Measure the occupied time"},{"id":"detail-3","label":"Separate energy tariff from availability"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use actual energy rather than nominal capacity"}>
      <p>{"A battery’s rated capacity is not the energy restored at each session. Metered AC energy is preferable. Otherwise, enter the replenished energy and the corresponding measured or documented AC-to-battery efficiency."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Measure the occupied time"}>
      <p>{"Charging can taper and require connection or other handling time. Enter observed total occupancy rather than deriving a charge duration from nominal power. Aggregate available charger-hours do not ensure sessions can be scheduled."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate energy tariff from availability"}>
      <p>{"Estimate cost using the fraction of energy at each tariff. A cheap charging window may be too short for the required aggregate charger-hours. Consult equipment instructions, facility safety requirements and operational constraints separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"AC kWh/session = replenished battery kWh/efficiency, or metered AC kWh. Fleet sessions/day = trucks × sessions. Daily charger hours = sessions/day × observed duration. Occupancy = daily charger hours/(chargers × window). Annual cost = annual AC energy × weighted tariff."}</p>
      <p>{"Ten trucks each replenishing 20 kWh at 80% efficiency require 250 AC kWh/day. Four occupied hours each uses 40 charger-hours/day, equal to five chargers × eight hours. At 40% of energy on $0.20/kWh and 60% on $0.10/kWh for 250 days, annual energy cost is $8,750."}</p>
      <p>{"Aggregate energy and charger-time budget, not a charging schedule, state-of-charge simulation, equipment selection, battery compatibility, ventilation, charging instructions, worker safety or guaranteed fleet availability. Use approved equipment and site procedures."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use actual energy rather than nominal capacity.","Measure the occupied time.","Separate energy tariff from availability."]} />
    <KeyTakeaways id="takeaways" items={["Ten trucks each replenishing 20 kWh at 80% efficiency require 250 AC kWh/day. Four occupied hours each uses 40 charger-hours/day, equal to five chargers × eight hours. At 40% of energy on $0.20/kWh and 60% on $0.10/kWh for 250 days, annual energy cost is $8,750.","Aggregate energy and charger-time budget, not a charging schedule, state-of-charge simulation, equipment selection, battery compatibility, ventilation, charging instructions, worker safety or guaranteed fleet availability. Use approved equipment and site procedures."]} />
    <Sources id="sources" sources={[{"title":"Powered industrial truck power sources and charging hazards","publisher":"OSHA","href":"https://www.osha.gov/etools/powered-industrial-trucks/types-fundamentals/power-sources"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
