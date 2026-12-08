import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="usps-shipping-partner-awaiting-item";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-usps-shipping-partner-awaiting-item", "label": "Interactive tool"}, {"id": "detail-1", "label": "Distinguish a partner scan from a USPS acceptance scan"}, {"id": "detail-2", "label": "Use the delivery promise, not an arbitrary countdown"}, {"id": "detail-3", "label": "What to ask for"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Distinguish a partner scan from a USPS acceptance scan"}>
      <p>{"USPS tracking help explains that a shipping partner scan with USPS Awaiting Item means the postal service has not yet received the parcel. A partner may be moving it between facilities before the final-mile handoff. A label-created event alone does not establish possession by any carrier."}</p>
      <p>{"Look at the latest event on official tracking, not an older notification copied from the seller. An acceptance or other later USPS event changes which organization can investigate. A scan is a reported event, not a live location."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the delivery promise, not an arbitrary countdown"}>
      <p>{"A package may spend several days in a shipping partner network. USPS does not promise a universal handoff interval. If the seller’s delivery window has passed, ask the seller to verify shipment and handoff with the partner; preserve the order’s dispute or refund deadlines."}</p>
      <p>{"If USPS has recorded possession, use its status-specific help and contact the seller when the item is overdue. The seven-day mailing threshold for an eligible missing-mail search is separate from a partner scan; do not assume that any search or claim is available immediately."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"What to ask for"}>
      <p>{"Ask the seller to confirm the last physical scan, the identity of the shipping partner, the expected handoff and the next step if the promised arrival date has passed. Do not send tracking numbers to unverified messages or pay unexpected redelivery fees."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Check the latest scan on USPS.com.", "Compare the promised delivery window.", "Contact the seller or the carrier appropriate to the latest event."]} />
    <KeyTakeaways id="takeaways" items={["A shipping-partner or label-only awaiting-item scan is not a confirmed USPS acceptance. Use the latest event and the seller’s promised delivery window to choose who to contact.", "No live tracking, estimated arrival or refund entitlement. Days since the scan are context, not an escalation threshold."]} />
    <Sources id="sources" sources={[{"title": "Tracking status help", "publisher": "USPS", "href": "https://faq.usps.com/articles/FAQ/Where-is-my-package"}, {"title": "Contact USPS", "publisher": "USPS", "href": "https://www.usps.com/help/contact-us.htm"}, {"title": "Missing mail", "publisher": "USPS", "href": "https://www.usps.com/help/missing-mail.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
