import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="air-purifier-annual-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-air-purifier-annual-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use comparable air cleaning service"},{"id":"detail-2","label":"Use actual operating power"},{"id":"detail-3","label":"Include consumables"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use comparable air cleaning service"}>
      <p>{"Compare airflow, noise and operating modes separately. A low-wattage device running less often is not necessarily delivering equivalent service."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use actual operating power"}>
      <p>{"A maximum nameplate is not the average consumption at your chosen setting. Use a meter or credible mode-specific rating."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Include consumables"}>
      <p>{"Include replacement filter sets and actual interval, including multiple filters if required. Annualized filter spending may differ from purchases in a particular year."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Annual kWh = watts × operating hours/day × 365 / 1000. Annualized filters = filter price × 12 / replacement interval in months. Horizon cost = purchase + years × (electricity + annualized filters)."}</p>
      <p>{"At 24 hours/day and $0.20/kWh, the 40 W example uses 350.4 kWh/year and costs $70.08 in electricity. Two $60 filters per year bring annual operating cost to $190.08."}</p>
      <p>{"Operating-cost comparison only, not air-quality efficacy, CADR, room sizing or health advice. Use comparable service, measured average power and actual filter intervals. Filter amounts are annualized, not exact purchase dates; no standby power unless included in entered average, inflation or discounting."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use comparable air cleaning service.","Use actual operating power.","Include consumables."]} />
    <KeyTakeaways id="takeaways" items={["At 24 hours/day and $0.20/kWh, the 40 W example uses 350.4 kWh/year and costs $70.08 in electricity. Two $60 filters per year bring annual operating cost to $190.08.","Operating-cost comparison only, not air-quality efficacy, CADR, room sizing or health advice. Use comparable service, measured average power and actual filter intervals. Filter amounts are annualized, not exact purchase dates; no standby power unless included in entered average, inflation or discounting."]} />
    <Sources id="sources" sources={[{"title":"Air cleaner energy use and product comparison","publisher":"ENERGY STAR","href":"https://www.energystar.gov/products/air_cleaners"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
