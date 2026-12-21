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
const slug="airport-parking-vs-rideshare-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-airport-parking-vs-rideshare-cost", "label": "Interactive tool"}, {"id": "detail-1", "label": "Count charged days"}, {"id": "detail-2", "label": "Quote both rides"}, {"id": "detail-3", "label": "Compare reliability separately"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count charged days"}>
      <p>{"Airports may charge by elapsed 24-hour blocks, calendar days or reservation periods. Use the quote for your exact arrival and exit times."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Quote both rides"}>
      <p>{"An early departure and late return may have different prices. Compare the total vehicle fare for your party, including tolls and tips not already included."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare reliability separately"}>
      <p>{"Consider shuttle intervals, pickup locations, luggage capacity and contingency plans. The lowest modeled dollar cost does not establish the best travel option."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Parking scenario = charged days × daily rate + reservation fees + round-trip miles × incremental cost per mile + tolls. Rideshare = both quotes + additional tips/fees. Equal daily parking rate = (rideshare total − non-parking driving cost) / charged days."}</p>
      <p>{"Seven $15 parking days plus $5 fixed fees, $20 driving cost and $8 tolls total $138. Two rides costing $75 and $80 plus $10 additional fees total $165."}</p>
      <p>{"Use actual charged days, including partial-day or reservation rules, rather than nights away. Use round-trip miles, all-in quotes for the same party and comparable reliability. No live rates, surge prediction, guaranteed arrival time or fixed vehicle ownership allocation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Count charged days.", "Quote both rides.", "Compare reliability separately."]} />
    <KeyTakeaways id="takeaways" items={["Seven $15 parking days plus $5 fixed fees, $20 driving cost and $8 tolls total $138. Two rides costing $75 and $80 plus $10 additional fees total $165.", "Use actual charged days, including partial-day or reservation rules, rather than nights away. Use round-trip miles, all-in quotes for the same party and comparable reliability. No live rates, surge prediction, guaranteed arrival time or fixed vehicle ownership allocation."]} />
    <Sources id="sources" sources={[{"title": "Airport ground transportation and airport parking: check the airport directly", "publisher": "Port Authority of New York and New Jersey", "href": "https://www.jfkairport.com/transportation/airport-parking"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
