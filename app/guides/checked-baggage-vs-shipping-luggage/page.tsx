import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="checked-baggage-vs-shipping-luggage";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-checked-baggage-vs-shipping-luggage", "label": "Interactive tool"}, {"id": "detail-1", "label": "Price the same baggage on the same itinerary"}, {"id": "detail-2", "label": "Compare total dollars and the time constraint separately"}, {"id": "detail-3", "label": "Verify the shipment is appropriate"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Price the same baggage on the same itinerary"}>
      <p>{"U.S. DOT advises checking airline baggage-fee and optional-service disclosures; overweight and oversized bags can incur additional charges and restrictions. Use the actual total for your ticket and itinerary, including confirmed status or card benefits. Do not multiply a single posted fee by every flight segment if the airline charges by journey instead."}</p>
      <p>{"For shipping, use packed dimensions and weight, actual origin/destination and the service quote. UPS explains that dimensional weight can exceed actual weight and that its divisor varies by rate type. Include packing, pickup, handling, destination receiving charges and return shipping if applicable, without double-counting charges included in the quote."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare total dollars and the time constraint separately"}>
      <p>{"A $45 outbound and $45 return checked bag costs $90. Shipping quotes of $35 each way plus $10 in separate costs total $80, saving $10 on the entered numbers. A lower price alone does not establish that the bag will be available when you need it."}</p>
      <p>{"Convert the carrier’s quoted latest transit estimate to calendar days using the handoff date, cutoff, weekends and holidays. Subtract it and a chosen additional buffer from the time available. The model checks outbound timing only; repeat the comparison for your return deadline or arrange confirmed return logistics."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Verify the shipment is appropriate"}>
      <p>{"Confirm the destination can accept and store luggage and that the carrier accepts the packed items. Check prohibited or regulated contents, including batteries, separately with the carrier and airline; do not assume the rules are identical. Keep passports, medication and essential items with you. This is a domestic quote comparison, not customs or carrier coverage guidance."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Get all-in airline and carrier quotes.", "Verify packed dimensions, receiving address and eligible contents.", "Confirm transit dates and a separate return plan."]} />
    <KeyTakeaways id="takeaways" items={["Compare all-in outbound and return quotes for the same luggage, then separately check the shipping schedule, restrictions and receiving arrangements.", "Domestic quote comparison only. No live rates, customs advice, carrier eligibility or guaranteed delivery. Confirm return timing and destination acceptance separately."]} />
    <Sources id="sources" sources={[{"title": "Buying a ticket and baggage fee information", "publisher": "U.S. DOT", "href": "https://www.transportation.gov/individuals/aviation-consumer-protection/buying-ticket"}, {"title": "Shipping dimensions and weight", "publisher": "UPS", "href": "https://www.ups.com/us/en/support/shipping-support/shipping-dimensions-weight"}, {"title": "Retail postage price calculator", "publisher": "USPS", "href": "https://postcalc.usps.com/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
