import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="appliance-running-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-appliance-running-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Choose watts or measured energy"},{"id":"detail-2","label":"Use a representative day or period"},{"id":"detail-3","label":"Use marginal rates"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose watts or measured energy"}>
      <p>{"A nameplate rating is not necessarily the average draw. A plug meter or submeter can capture actual cycling consumption when used appropriately."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use a representative day or period"}>
      <p>{"Distinguish active duty cycle from the scheduled hours. If a device uses power outside that window, measure a complete day or account for those hours."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Use marginal rates"}>
      <p>{"If electricity rates vary, estimate the fraction of energy rather than time consumed at each rate. Fixed charges that do not change are not savings."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Power mode: daily kWh = hours × (active W × duty + inactive W × (1 − duty))/1,000. Meter mode: daily kWh = observed kWh / observation days. Annual energy = daily × operating days. Tariff blend is weighted by kWh, not hours."}</p>
      <p>{"A 1,000 W appliance active half of a four-hour window uses 2 kWh/day. At 365 days and blended $0.18/kWh, annual cost is $131.40."}</p>
      <p>{"Constant daily use and entered tariffs; inactive draw outside scheduled hours is excluded. No demand charges, minimum bills, taxes or automatically inferred operating cycles. Measured mode is usually preferable for cycling loads."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose watts or measured energy.","Use a representative day or period.","Use marginal rates."]} />
    <KeyTakeaways id="takeaways" items={["A 1,000 W appliance active half of a four-hour window uses 2 kWh/day. At 365 days and blended $0.18/kWh, annual cost is $131.40.","Constant daily use and entered tariffs; inactive draw outside scheduled hours is excluded. No demand charges, minimum bills, taxes or automatically inferred operating cycles. Measured mode is usually preferable for cycling loads."]} />
    <Sources id="sources" sources={[{"title":"Estimating appliance and home electronic energy use","publisher":"Virginia Cooperative Extension","href":"https://www.pubs.ext.vt.edu/content/pubs_ext_vt_edu/en/2901/2901-9014/2901-9014.html"},{"title":"Energy unit conversion factors","publisher":"U.S. Energy Information Administration","href":"https://www.eia.gov/energyexplained/units-and-calculators/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
