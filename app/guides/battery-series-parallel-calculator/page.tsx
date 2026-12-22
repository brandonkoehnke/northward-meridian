import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="battery-series-parallel-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-battery-series-parallel-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Separate series count from parallel count"}, {"id": "detail-2", "label": "Convert nominal capacity to energy"}, {"id": "detail-3", "label": "Treat runtime as an ideal comparison"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Separate series count from parallel count"}>
      <p className="[overflow-wrap:anywhere]">{"Use the nominal voltage and amp-hour capacity of an identical hypothetical cell and positive whole-number series and parallel counts. Series count multiplies voltage, parallel count multiplies capacity, and the product of counts is the total cell count. This is arithmetic for a stated configuration, not a construction guide."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Convert nominal capacity to energy"}>
      <p className="[overflow-wrap:anywhere]">{"Multiply the pack nominal voltage by nominal amp-hours to obtain watt-hours. A 4S2P description denotes four series positions and two parallel equivalents per position; it does not specify a physical arrangement, connection order or protection design."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat runtime as an ideal comparison"}>
      <p className="[overflow-wrap:anywhere]">{"For constant load power divide watt-hours by watts; for constant pack current divide amp-hours by amperes. Real available energy depends on discharge limits, temperature, state of health and conversion losses. Do not infer allowable current or safe charge voltage from the arithmetic. Use certified battery systems and manufacturer documentation."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Vpack = Ns Vcell; Ahpack = Np Ahcell; Whpack = Vpack Ahpack; ideal hours = Wh/W or Ah/A for the stated constant load."}</p>
      <p className="[overflow-wrap:anywhere]">{"4S2P identical 3.6 V, 2.5 Ah hypothetical cells give 14.4 V nominal, 5 Ah and 72 Wh; 12 W would give 6 ideal hours."}</p>
      <p className="[overflow-wrap:anywhere]">{"Nominal identical-cell arithmetic only; no cell mixing, current rating, physical assembly, wiring, charging, BMS or pack safety design."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Separate series count from parallel count.", "Convert nominal capacity to energy.", "Treat runtime as an ideal comparison."]} />
    <KeyTakeaways id="takeaways" items={["4S2P identical 3.6 V, 2.5 Ah hypothetical cells give 14.4 V nominal, 5 Ah and 72 Wh; 12 W would give 6 ideal hours.", "Nominal identical-cell arithmetic only; no cell mixing, current rating, physical assembly, wiring, charging, BMS or pack safety design."]} />
    <Sources id="sources" sources={[{"title": "Series and parallel battery configuration arithmetic", "publisher": "Battery University", "href": "https://www.batteryuniversity.com/article/bu-302-series-and-parallel-battery-configurations"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
