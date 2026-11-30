import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import PickupReadinessChecker from "./PickupReadinessChecker";

const slug = "usps-available-for-pickup-no-notice";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Guide not found: ${slug}`); return found; })();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "USPS Available for Pickup but No Notice? What to Do";
const seoDescription = "USPS says Available for Pickup but you got no notice? Check pickup location, ID requirements, hold deadlines, and when redelivery applies.";
export const metadata: Metadata = {
  title: seoTitle, description: seoDescription, alternates: { canonical: canonicalUrl },
  openGraph: { type: "article", title: seoTitle, description: seoDescription, url: canonicalUrl, siteName: "Northward Meridian", publishedTime: "2026-11-30", modifiedTime: guide.lastModified },
  twitter: { card: "summary", title: seoTitle, description: seoDescription },
};
const structuredData = {
  "@context": "https://schema.org", "@type": "Article", headline: guide.title,
  description: seoDescription, datePublished: "2026-11-30", dateModified: guide.lastModified,
  mainEntityOfPage: canonicalUrl,
  author: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com/about" },
  publisher: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com" },
};
const sections = [
  { id: "pickup-readiness-checker", label: "Pickup readiness checker" },
  { id: "find-location", label: "Find the pickup location" },
  { id: "bring", label: "What to bring" },
  { id: "redelivery", label: "Can USPS redeliver it?" },
  { id: "hold", label: "Pickup deadline" },
  { id: "checklist", label: "Before you go" },
  { id: "takeaways", label: "Key takeaways" },
] as const;

export default function USPSPickupGuide() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <div className="mx-auto max-w-4xl px-6 pt-9">
      <div className="rounded-2xl border border-[var(--border)] bg-white p-5">
        <p className="font-semibold">Quick answer: you may still be able to pick up your package without a paper notice.</p>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">If USPS tracking says Available for Pickup, confirm which Post Office is holding it and bring valid photo identification. USPS says to bring Form 3849 if available; not having the slip does not automatically rule out pickup. Check the specific service requirements before traveling.</p>
      </div>
    </div>
    <PickupReadinessChecker />
    <GuideSection id="find-location" eyebrow="Before Leaving Home" title="Find the actual holding Post Office.">
      <p>Do not assume the package is at the branch nearest your home. Check the tracking details for a pickup facility and hours. If the location is unclear, contact USPS or the delivering Post Office and ask which facility holds the item. Confirm it is ready before traveling, particularly when the tracking status has just changed.</p>
      <p>If you have no paper notice, keep the tracking number from your shipping confirmation handy. A tracking number can help USPS locate the item, but it does not replace identity or authorization requirements.</p>
    </GuideSection>
    <GuideSection id="bring" eyebrow="Pickup Requirements" title="Bring identification; a notice helps if you have one.">
      <div className="grid gap-4 md:grid-cols-2">
        <InformationCard title="Picking up your own package"><p>Bring current, acceptable photo identification. Bring Form 3849 if you received it, and have the tracking number available. The holding Post Office can explain any additional requirements for your item.</p></InformationCard>
        <InformationCard title="Sending someone else"><p>Do not assume another person can collect the item using only your tracking number. USPS may require written authorization, acceptable identification, and additional documentation depending on the mail service. Confirm with the holding Post Office first.</p></InformationCard>
      </div>
      <p>Signature-restricted, adult-signature, registered, and other special-service items may have additional pickup restrictions. Check the specific item rather than relying on a generic rule.</p>
    </GuideSection>
    <GuideSection id="redelivery" eyebrow="Tracking Status Matters" title="Available for Pickup is different from Notice Left.">
      <p>USPS treats <strong>Available for Pickup</strong> differently from <strong>Notice Left</strong>. When an item is Available for Pickup, USPS tracking guidance generally directs you to collect it from the designated facility rather than schedule ordinary redelivery. If you see Notice Left instead, the item may be eligible for a redelivery request.</p>
      <p><strong>No Access to Delivery Location</strong> is a third situation: USPS generally plans another delivery attempt on the next business day. Check for tracking updates rather than assuming the package is being held for pickup.</p>
      <p>Eligibility varies by mailpiece and service. Use the official USPS redelivery instructions, not a third-party form, before arranging anything.</p>
    </GuideSection>
    <GuideSection id="hold" eyebrow="Avoid a Return to Sender" title="Confirm the pickup deadline.">
      <p>USPS hold periods are not identical for every service. Some items have shorter deadlines or special handling requirements. Check the notice, tracking details, and holding Post Office for the actual deadline; do not assume the package will be kept indefinitely.</p>
      <p>If the item is urgent, the pickup location is unclear, or the deadline is approaching, contact USPS promptly. A missing notice should not prevent you from asking where the item is and what is required to retrieve it.</p>
      <p>If your tracking instead says <strong>Delivered to Parcel Locker</strong> but no key or code was provided, see our separate <a className="font-semibold text-[var(--accent)] underline" href="/guides/usps-delivered-to-parcel-locker-no-key">USPS parcel-locker access guide</a>. That is a different problem from a package awaiting pickup.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" title="Before Visiting the Post Office" items={[
      "Confirm the exact tracking status and pickup location.",
      "Verify the holding facility's hours and that the package is ready.",
      "Bring acceptable current photo identification and Form 3849 if available.",
      "Have your tracking number available without sharing it publicly.",
      "If someone else will collect it, verify authorization requirements in advance.",
      "Ask about the hold deadline and special-service restrictions.",
    ]} />
    <KeyTakeaways id="takeaways" items={[
      "A missing paper notice does not automatically mean you cannot collect a package marked Available for Pickup.",
      "Confirm the holding Post Office and bring valid photo identification.",
      "Available for Pickup, Notice Left, and No Access have different next steps.",
      "Redelivery and hold deadlines depend on the tracking status and mail service.",
      "The USPS parcel-locker missing-key problem is separate from pickup at a Post Office.",
    ]} />
    <Sources sources={[
      { title: "Where is my package? Tracking Status Help", publisher: "United States Postal Service", href: "https://faq.usps.com/articles/FAQ/Where-is-my-package" },
      { title: "USPS Redelivery — The Basics", publisher: "United States Postal Service", href: "https://faq.usps.com/s/article/Redelivery-The-Basics" },
      { title: "Acceptable Forms of Identification", publisher: "United States Postal Service", href: "https://faq.usps.com/s/article/Acceptable-Form-of-Identification" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
