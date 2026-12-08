import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="airline-24-hour-cancellation-rule-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-airline-24-hour-cancellation-rule-checker", "label": "Interactive tool"}, {"id": "detail-1", "label": "The 24-hour rule is not a universal ticket refund promise"}, {"id": "detail-2", "label": "Calculate elapsed time with offsets, not calendar dates"}, {"id": "detail-3", "label": "Act through the correct seller"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"The 24-hour rule is not a universal ticket refund promise"}>
      <p>{"U.S. DOT guidance requires an airline to offer a 24-hour penalty-free refund opportunity or a 24-hour reservation hold at the quoted price for covered tickets reserved at least seven days before scheduled departure. Airlines do not have to offer both. The rule does not require free ticket changes, and third-party travel agents are not subject to the same airline reservation requirement."}</p>
      <p>{"Check the actual seller and whether the airline provides the refund option for this paid booking or a free hold. If a reservation was held and later paid, do not assume the refund timer restarts. The calculator routes that case to the airline’s policy instead of deciding it."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Calculate elapsed time with offsets, not calendar dates"}>
      <p>{"Enter the booking, departure and proposed cancellation timestamps with the actual UTC offset at each event. The model compares absolute elapsed hours: seven days equals 168 hours, and the 24-hour reference deadline is booking plus 24 hours. A booking at 10 a.m. Eastern Standard Time corresponds to 15:00 UTC. The next day at 15:00 UTC marks the boundary."}</p>
      <p>{"The output deliberately treats the exact 24-hour boundary conservatively. Contact the airline immediately rather than waiting until that instant. The tool cannot verify when the airline receives your request, time-zone or daylight-saving information, schedule changes or legal exceptions."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Act through the correct seller"}>
      <p>{"Use the airline or agency cancellation process, preserve proof of the request time and check the applicable fare and hold terms. If the federal rule does not apply, the seller’s own cancellation policy may still provide options. Do not confuse this rule with separate rights when an airline cancels or significantly changes a flight."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Verify seller and reservation type.", "Use actual offsets at the time of each event.", "Request cancellation promptly and keep confirmation."]} />
    <KeyTakeaways id="takeaways" items={["The DOT airline rule depends on seller, booking path and advance purchase. Compare absolute timestamps and act promptly; do not assume a third-party booking or paid-after-hold case is covered.", "U.S. federal-rule screen, not a refund entitlement or deadline guarantee. Actual booking/receipt evidence and airline or agent policy control."]} />
    <Sources id="sources" sources={[{"title": "Refunds and 24-hour reservation rule", "publisher": "U.S. DOT", "href": "https://www.transportation.gov/individuals/aviation-consumer-protection/refunds"}, {"title": "Buying a ticket", "publisher": "U.S. DOT", "href": "https://www.transportation.gov/individuals/aviation-consumer-protection/buying-ticket"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
