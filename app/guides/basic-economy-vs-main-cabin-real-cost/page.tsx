import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="basic-economy-vs-main-cabin-real-cost";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-basic-economy-vs-main-cabin-real-cost", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use two comparable quotes"}, {"id": "detail-2", "label": "Treat change exposure as a scenario"}, {"id": "detail-3", "label": "Read the fare conditions"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use two comparable quotes"}>
      <p>{"Enter the total fare per traveler for the same route, dates and cabin. Include taxes, and put the entire household’s incremental seat and bag charges into the extras fields. Count each direction where charged. Enter any applicable card or status benefit as a reduction of the fees, not a second reimbursement."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Treat change exposure as a scenario"}>
      <p>{"A change or cancellation could cost more than the fare premium. Enter the additional net loss beyond the original planned trip cost, after any reusable credit or refund. Compare one plausible changed-plan scenario. The expected-cost column adds that loss multiplied by your probability; it is not a prediction."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Read the fare conditions"}>
      <p>{"Some fares do not permit changes and others have restrictions on seat selection or refunds. The crossover is the probability where the two modeled expected costs are equal; outside 0–100% no crossover is shown. A lower price does not compensate for a restriction you cannot accept."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare the same itinerary and party.", "Read the actual bag, seat, change and credit terms.", "Use your own probability and confirm nonfinancial constraints."]} />
    <KeyTakeaways id="takeaways" items={["Compare the same itinerary using actual per-passenger fares, total ancillary fees, and the potential additional loss from a change or cancellation.", "No airline fee database, refund entitlement or travel prediction. Quote terms control."]} />
    <Sources id="sources" sources={[{"title": "Buying a ticket", "publisher": "U.S. DOT", "href": "https://www.transportation.gov/individuals/aviation-consumer-protection/buying-ticket"}, {"title": "Airline refunds", "publisher": "U.S. DOT", "href": "https://www.transportation.gov/individuals/aviation-consumer-protection/refunds"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
