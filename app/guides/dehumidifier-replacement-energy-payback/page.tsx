import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="dehumidifier-replacement-energy-payback";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-dehumidifier-replacement-energy-payback", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use equal moisture removal when comparing ratings"}, {"id": "detail-2", "label": "Use measured energy where available"}, {"id": "detail-3", "label": "Compare the remaining life and other costs"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use equal moisture removal when comparing ratings"}>
      <p>{"ENERGY STAR defines integrated energy factor (IEF) as liters of water removed per kWh under standardized test conditions, including representative standby/off-mode consumption. A capacity rating in pints per day is not an efficiency rating. Convert a measured water collection to liters and compare both units at the same load."}</p>
      <p>{"For 10 L/day, 120 days and IEF values of 1.5 and 2.5, modeled use is 800 versus 480 kWh. At $0.25/kWh, annual savings are $80. A $240 net replacement cost has a three-year simple payback under these assumptions."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use measured energy where available"}>
      <p>{"Watts times hours divided by 1,000 estimates kWh. Use the actual operating hours for each candidate, not identical runtime unless the moisture removal is comparable. A plug-in energy meter over a representative cycle may be more informative; divide its kWh by the observed hours and use a consistent effective average. Do not combine the IEF and measured methods."}</p>
      <p>{"Capacity and performance in a cold basement can differ from a standard test. A smaller unit may run longer or not maintain the target humidity. Check equivalent capacity, drainage and operating conditions before trusting modeled savings."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare the remaining life and other costs"}>
      <p>{"Simple payback is purchase cost divided by positive annual savings. If savings are zero or negative, there is no energy-only payback. Consider repair, expected remaining service life and disposal. The tool does not predict actual life or humidity control."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Check both efficiency ratings or measure both scenarios.", "Confirm comparable moisture removal.", "Compare savings with remaining life and net cost."]} />
    <KeyTakeaways id="takeaways" items={["Compare energy for equal moisture removal or use measured energy in comparable conditions. Divide the net replacement cost by positive annual savings to estimate simple payback.", "Rated IEF is not a measured household result. Measured mode assumes comparable moisture removal. No rate escalation or repair prediction."]} />
    <Sources id="sources" sources={[{"title": "Dehumidifier key efficiency criteria and definitions", "publisher": "ENERGY STAR", "href": "https://www.energystar.gov/products/dehumidifiers/key_efficiency_criteria"}, {"title": "Dehumidifiers", "publisher": "ENERGY STAR", "href": "https://www.energystar.gov/products/dehumidifiers"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
