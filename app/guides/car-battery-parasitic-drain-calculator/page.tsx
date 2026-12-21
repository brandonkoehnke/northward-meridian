import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="car-battery-parasitic-drain-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-car-battery-parasitic-drain-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Measure the relevant average current"},{"id":"detail-2","label":"Choose a conservative capacity allowance"},{"id":"detail-3","label":"Interpret the result as a budget"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Measure the relevant average current"}>
      <p>{"Modern vehicle modules can wake intermittently. An instant reading may not represent average parked demand."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose a conservative capacity allowance"}>
      <p>{"Rated capacity and available starting reserve are not the same. Enter your own usable fraction rather than assuming full discharge is acceptable."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret the result as a budget"}>
      <p>{"A computed time is not a guarantee the vehicle will start. Suspected excessive drain or failing batteries require proper diagnosis."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Drain amperes = milliamps/1,000. Amp-hours removed = amperes × hours. Usable allowance = capacity × entered fraction. Time to allowance = usable Ah / amperes."}</p>
      <p>{"A 60 Ah battery with an entered 30% usable allowance has 18 Ah available. At 50 mA the allowance lasts 360 hours (15 days), and seven days remove 8.4 Ah."}</p>
      <p>{"Constant-current capacity budget, not a starting prediction. Battery age, temperature, charging state, module wakeups, self-discharge and rating conditions are not modeled. Use professional diagnostic and battery handling procedures; this tool does not provide wiring or live-test instructions."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Measure the relevant average current.","Choose a conservative capacity allowance.","Interpret the result as a budget."]} />
    <KeyTakeaways id="takeaways" items={["A 60 Ah battery with an entered 30% usable allowance has 18 Ah available. At 50 mA the allowance lasts 360 hours (15 days), and seven days remove 8.4 Ah.","Constant-current capacity budget, not a starting prediction. Battery age, temperature, charging state, module wakeups, self-discharge and rating conditions are not modeled. Use professional diagnostic and battery handling procedures; this tool does not provide wiring or live-test instructions."]} />
    <Sources id="sources" sources={[{"title":"Amp-hour definition and battery terminology","publisher":"Interstate Batteries","href":"https://www.interstatebatteries.com/support/glossary"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
