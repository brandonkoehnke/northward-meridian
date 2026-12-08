import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="power-bank-wh-airplane-carry-on-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-power-bank-wh-airplane-carry-on-checker", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use the battery rating, not the USB port rating"}, {"id": "detail-2", "label": "Check the U.S. baseline and the operating carrier"}, {"id": "detail-3", "label": "Condition and documentation matter"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use the battery rating, not the USB port rating"}>
      <p>{"FAA guidance uses watt-hours per lithium-ion battery. If rated Wh is printed, use that figure. Otherwise multiply the nominal battery voltage by rated amp-hours; divide milliamp-hours by 1,000 first. A 20,000 mAh rating paired with 3.7 V is 74 Wh. USB output voltage such as 5 V or 20 V is not necessarily the nominal cell or pack voltage used for the battery capacity rating."}</p>
      <p>{"If the label is missing or ambiguous, ask the manufacturer and airline to verify the actual rating. Do not open the pack, modify labels, assume chemistry or try to circumvent limits. This checker is for ordinary personal-use rechargeable lithium-ion spare power banks only."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Check the U.S. baseline and the operating carrier"}>
      <p>{"FAA PackSafe guidance puts ordinary rechargeable lithium-ion spares at up to 100 Wh under the basic category; over 100 through 160 Wh requires airline approval, with no more than two larger spares per person under the FAA baseline. Above 160 Wh is outside this passenger spare-battery allowance. Compare each battery individually, not only the total capacity."}</p>
      <p>{"Power banks and other spare lithium-ion batteries must be carried on, protected from damage and short circuit. If a carry-on is gate-checked, remove the power banks first. Airlines, connecting carriers, international authorities and in-flight-use policies may impose stricter Wh or quantity rules. Check each operating carrier before travel."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Condition and documentation matter"}>
      <p>{"Do not pack a damaged, swollen, recalled or unidentified battery; consult the carrier and official guidance. A number within a Wh category does not establish permission to travel, charge in flight or carry a particular quantity. Keep ratings identifiable and confirm the carrier’s current restrictions."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the battery label or manufacturer rating.", "Check each operating airline and route restrictions.", "Carry spares in cabin baggage and protect terminals."]} />
    <KeyTakeaways id="takeaways" items={["Use the rated Wh on the label, or matched nominal volts and amp-hours. Spare power banks are carry-on only; check carrier and route-specific restrictions and battery condition.", "U.S. FAA baseline for personal-use lithium-ion spare power banks only. No airline approval, international rule or device condition determination."]} />
    <Sources id="sources" sources={[{"title": "Airline passengers and batteries", "publisher": "FAA PackSafe", "href": "https://www.faa.gov/hazmat/packsafe/airline-passengers-and-batteries"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
