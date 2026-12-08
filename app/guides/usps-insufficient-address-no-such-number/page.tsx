import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import AddressReturnChecker from "./AddressReturnChecker";

const slug = "usps-insufficient-address-no-such-number";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "USPS Insufficient Address / No Such Number — What to Do";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "address-return-checker", "label": "Interactive tool"}, {"id": "meaning", "label": "Interpret the latest scan"}, {"id": "recipient", "label": "If you are the recipient"}, {"id": "sender", "label": "If you are the sender"}, {"id": "limits", "label": "What the checker cannot do"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <AddressReturnChecker />
    <GuideSection id="meaning" eyebrow="Interpret the latest scan" title="An address-related return is different from a failed access attempt.">
      <p>USPS groups Insufficient Address and No Such Number together: part of the address is incomplete, absent or incorrect, and the package is being returned to its sender. A missing apartment number, incorrect house number or mismatched postal address can cause an address issue, but the scan does not establish exactly what is wrong.</p>
      <p>Forwarded or Forwarded Processed can instead indicate a change-of-address request or routing through the wrong delivery office. Do not infer that the package was returned just because you see a forwarding status. No Access to Delivery Location is also a separate condition.</p>
    </GuideSection>
    <GuideSection id="recipient" eyebrow="If you are the recipient" title="Check the label information with the sender first.">
      <p>Compare the complete address used for the order with the correct deliverable address, including apartment or unit number. Ask the sender to confirm what was printed on the actual shipping label; the order confirmation may not be identical to the label. Do not share personal information with unverified texts or tracking sites.</p>
      <p>If tracking still shows the address exception and the package is urgent, contact USPS through its official channels promptly to ask what options are available. Do not assume a correction or hold is possible. If the item is already returned, coordinate a replacement, corrected shipment or refund with the sender under its policy.</p>
    </GuideSection>
    <GuideSection id="sender" eyebrow="If you are the sender" title="Verify the address before arranging a new shipment.">
      <p>Save the tracking history and confirm whether the parcel is still in transit or has been returned to you. When it arrives, check the original label against the recipient’s complete address before purchasing another label. Reshipping the returned item requires new postage. USPS guidance for these statuses directs senders to verify the complete delivery address on the returned item.</p>
      <p>If tracking stalls or the return does not arrive, use official USPS contact and missing-mail guidance as applicable. The separate missing-mail search is available beginning seven days after mailing, subject to eligibility. A tracking exception does not establish a refund entitlement.</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="What the checker cannot do" title="No address editing, interception or guarantee.">
      <p>This checker never asks for a tracking number or address. It separates the reported tracking status, your role and whether the return has arrived. Only USPS and the sender can verify the package’s actual location and options.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Refresh official tracking.", "Verify the complete address with the sender or recipient.", "Check whether the return has arrived before reshipping.", "Preserve seller and carrier deadlines."]} />
    <KeyTakeaways id="takeaways" items={["An address return is not the same as a forwarding scan.", "USPS does not promise that you can reverse a return.", "Confirm the actual label and coordinate with the sender."]} />
    <Sources id="sources" sources={[{"title": "Tracking status help", "publisher": "USPS", "href": "https://faq.usps.com/articles/FAQ/Where-is-my-package"}, {"title": "Undeliverable and misdelivered mail", "publisher": "USPS", "href": "https://faq.usps.com/articles/Knowledge/How-is-Undeliverable-and-Misdelivered-Mail-Handled"}, {"title": "Contact USPS", "publisher": "USPS", "href": "https://www.usps.com/help/contact-us.htm"}, {"title": "Find missing mail", "publisher": "USPS", "href": "https://www.usps.com/help/missing-mail.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
