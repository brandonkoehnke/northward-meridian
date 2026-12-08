import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import DeliveryScanChecker from "./DeliveryScanChecker";

const slug = "usps-awaiting-delivery-scan";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "USPS Awaiting Delivery Scan or Delivery Status Not Updated";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "delivery-scan-checker", "label": "Interactive tool"}, {"id": "meaning", "label": "What the status means"}, {"id": "timing", "label": "When to contact USPS"}, {"id": "different", "label": "Distinguish similar statuses"}, {"id": "prepare", "label": "Prepare a useful request"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <DeliveryScanChecker />
    <GuideSection id="meaning" eyebrow="What the status means" title="A missing delivery scan is not the same as a Delivered scan.">
      <p>USPS describes Awaiting Delivery Scan and Delivery Status Not Updated together: a delivery was not recorded by 9 p.m. local time on the date the item was out for delivery. USPS expects delivery on the following business day. That is an expectation, not confirmation of where the package is or a guarantee of the next delivery attempt.</p>
      <p>The status alone does not distinguish an unfinished route from a package that arrived without its final tracking update. It does not tell you whether the item is at the post office, in a parcel locker, on a vehicle or lost. Check the latest scan and physical receipt before choosing a next step.</p>
    </GuideSection>
    <GuideSection id="timing" eyebrow="When to contact USPS" title="Use the postal business-day threshold for this status.">
      <p>If more than one full postal business day has passed since this status appeared and the package has not arrived, USPS directs customers to submit a service request with their tracking number. Start the comparison from the Awaiting Delivery Scan or Delivery Status Not Updated event, not the shipment date or the earlier Out for Delivery scan.</p>
      <p>For example, if the status appears Tuesday evening and Wednesday is an ordinary postal business day, Wednesday is the next business day. If the item is still missing after more than one full postal business day has passed, use the request guidance. For a Saturday, Sunday, holiday or disrupted delivery schedule, do not assume that a calendar day is a full postal business day. Confirm the local schedule and official tracking guidance instead of using a universal 24-hour timer.</p>
      <p>Use the official contact path if the online service request is unavailable or tracking directs you elsewhere. An urgent or time-sensitive shipment, seller dispute deadline or special service may warrant contacting the sender or USPS earlier; the checker does not determine deadlines.</p>
    </GuideSection>
    <GuideSection id="different" eyebrow="Distinguish similar statuses" title="Do not apply the same action to every tracking message.">
      <p>Out for Delivery is an expected delivery that day, while Awaiting Delivery Scan means the expected final scan was not recorded. Delivered is a recorded delivery; use the missing-delivered-item guidance if you cannot find the package. No Access to Delivery Location is a different attempted-delivery condition. Available for Pickup explicitly directs you to pickup; Awaiting Delivery Scan by itself does not establish pickup eligibility.</p>
      <p>If your status changes, follow the latest instructions. Do not submit a missing-package request solely because tracking is stale if the recipient confirms receipt. A seller may still require proof of delivery or an updated scan.</p>
    </GuideSection>
    <GuideSection id="prepare" eyebrow="Prepare a useful request" title="Give USPS a specific status history, not a guess about the cause.">
      <p>Have the original tracking number, latest status and its displayed date, earlier Out for Delivery date, delivery address and confirmation of where you checked ready for the official request. Do not put those details into this checker or post them publicly. If someone else is the recipient, confirm actual receipt with them.</p>
      <p>Keep your request confirmation and communicate with the seller or sender. A service request is an inquiry; it is not an insurance claim or a Missing Mail search. Follow the separate USPS eligibility instructions and preserve any applicable filing or purchase deadlines.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Refresh tracking and confirm the actual latest status.", "Confirm whether the correct package has been received.", "Count postal business time from this status, accounting for local schedules.", "If eligible and still missing beyond the threshold, submit the service request.", "Keep records and contact the sender if appropriate."]} />
    <KeyTakeaways id="takeaways" items={["Awaiting Delivery Scan does not establish that a package is lost.", "The official guidance is more than one full postal business day without delivery.", "A different tracking status may require a different action.", "The checker never requests tracking numbers or addresses."]} />
    <Sources id="sources" sources={[{"title": "Tracking status help: Awaiting Delivery Scan and Delivery Status Not Updated", "publisher": "USPS", "href": "https://faq.usps.com/s/article/Where-is-my-package"}, {"title": "Contact USPS", "publisher": "USPS", "href": "https://www.usps.com/help/contact-us.htm"}, {"title": "Missing mail and lost packages", "publisher": "USPS", "href": "https://www.usps.com/help/missing-mail.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
