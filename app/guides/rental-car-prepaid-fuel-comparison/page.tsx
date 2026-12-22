import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import { localeAlternates } from "@/lib/locales";
import GuideTool from "./GuideTool";
const slug="rental-car-prepaid-fuel-comparison";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-rental-car-prepaid-fuel-comparison", "label": "Interactive tool"}, {"id": "detail-1", "label": "Compare the final tank, not trip mileage"}, {"id": "detail-2", "label": "Use the all-in prepaid quote"}, {"id": "detail-3", "label": "Price the detour explicitly"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare the final tank, not trip mileage"}>
      <p>{"On a long trip, earlier fuel purchases do not disappear when you buy a prepaid final tank. Estimate the fuel you would otherwise replace immediately before returning."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the all-in prepaid quote"}>
      <p>{"Include taxes and mandatory refueling charges. If your contract refunds unused fuel, this no-refund comparison does not apply."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Price the detour explicitly"}>
      <p>{"Enter the time or distance cost of a convenient refill. Check return fuel rules, station hours and whether the rental company requires receipts."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Self-refill cost = final tank gallons consumed × local price + detour cost. Prepaid cost is the full quoted charge; return fuel cost = missing gallons × contract rate + applicable fee. A crossover is (prepaid price − detour cost) / local price if it lies within tank capacity."}</p>
      <p>{"With 10 gallons consumed, a $3.50 local price and a $5 detour cost, self-refilling costs $40 versus $48 prepaid. The return-charge example costs $100."}</p>
      <p>{"Compare a vehicle received full and the same final-tank usage under all options. Earlier refills are common and excluded. Assume no refund for unused prepaid fuel, no additional fees except those entered, and no return fee for a full tank. Verify the actual rental agreement; this is not a fuel policy determination."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare the final tank, not trip mileage.", "Use the all-in prepaid quote.", "Price the detour explicitly."]} />
    <KeyTakeaways id="takeaways" items={["With 10 gallons consumed, a $3.50 local price and a $5 detour cost, self-refilling costs $40 versus $48 prepaid. The return-charge example costs $100.", "Compare a vehicle received full and the same final-tank usage under all options. Earlier refills are common and excluded. Assume no refund for unused prepaid fuel, no additional fees except those entered, and no return fee for a full tank. Verify the actual rental agreement; this is not a fuel policy determination."]} />
    <Sources id="sources" sources={[{"title": "Rental car fees and fuel options", "publisher": "FTC", "href": "https://consumer.ftc.gov/articles/renting-car"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
