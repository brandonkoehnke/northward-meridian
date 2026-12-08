import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import AgentDeliveryChecker from "./AgentDeliveryChecker";

const slug = "usps-delivered-to-agent-no-package";
const guide = (() => {
  const found = getGuideBySlug(slug);
  if (!found) throw new Error(`Guide not found: ${slug}`);
  return found;
})();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "USPS Delivered to Agent for Final Delivery but No Package?";
const seoDescription = "USPS says Delivered to Agent, but your package is missing? Identify who may have accepted it, what to check, and when to contact USPS with a free checker.";
export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  alternates: { canonical: canonicalUrl, languages: { en: canonicalUrl, es: "https://www.northwardmeridian.com/es/guides/usps-entregado-a-agente-no-recibi-paquete" } },
  openGraph: { type: "article", title: seoTitle, description: seoDescription, url: canonicalUrl, siteName: "Northward Meridian", publishedTime: "2026-12-01", modifiedTime: guide.lastModified },
  twitter: { card: "summary", title: seoTitle, description: seoDescription },
};
const structuredData = {
  "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: seoDescription,
  datePublished: "2026-12-01", dateModified: guide.lastModified, mainEntityOfPage: canonicalUrl,
  author: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com/about" },
  publisher: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com" },
};
const sections = [{"id": "quick-answer", "label": "Quick answer"}, {"id": "agent-delivery-checker", "label": "Agent Delivery Checker"}, {"id": "meaning", "label": "Understand the scan"}, {"id": "contact", "label": "Who to contact"}, {"id": "escalate", "label": "Escalation"}, {"id": "checklist", "label": "Checklist"}, {"id": "takeaways", "label": "Key takeaways"}] as const;

export default function GuidePage() {
  return (
    <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
      <div className="mx-auto max-w-4xl px-6 pt-6"><Link lang="es" className="text-sm font-semibold text-[var(--accent)] underline" href="/es/guides/usps-entregado-a-agente-no-recibi-paquete">Leer en español</Link></div>
      <GuideSection id="quick-answer" eyebrow="Quick Answer" title={"A delivered-to-agent scan does not tell you who has your parcel."}>
        <p>USPS tracking can record a delivery to an agent instead of a handoff to you personally. That may involve a receiving service, building mailroom or another person at the destination. The scan by itself does not prove who accepted the item or when you can collect it. Confirm the actual receiving arrangement before deciding who to contact.</p>
      </GuideSection>
      <AgentDeliveryChecker />
      <GuideSection id="meaning" eyebrow="Understand the scan" title={"Check the destination and receiving arrangement."}>
        <p>A delivery scan can occur before a building or forwarding service distributes a package internally. For a managed address, ask the mailroom or front desk to look up the parcel by the tracking number through its private intake process. If you used a package-forwarding service, confirm the destination address and the service’s next delivery step.</p>
        <p>If you live in a house without a designated receiving agent, check with household members and normal protected delivery locations. Ask USPS about the recorded scan rather than assuming that a particular neighbor or postal employee has the package.</p>
        <p>Do not confuse this status with a parcel-locker delivery or an item awaiting Post Office pickup. If tracking specifically says parcel locker, see our <Link className="font-semibold text-[var(--accent)] underline" href="/guides/usps-delivered-to-parcel-locker-no-key">missing locker key guide</Link>. If it says Available for Pickup, use our <Link className="font-semibold text-[var(--accent)] underline" href="/guides/usps-available-for-pickup-no-notice">pickup without notice guide</Link>.</p>
      </GuideSection>
      <GuideSection id="contact" eyebrow="Who to contact" title={"Confirm receipt rather than assuming another delivery attempt."}>
        <p>Ask the expected receiving party whether it has the package, when its intake was recorded, and where you should collect it. If it denies receipt, contact the delivering Post Office and explain the discrepancy. The tracking scan alone does not establish whether another USPS delivery attempt will occur.</p>
        <p>Keep the tracking number, scan date and time, order confirmation and communications. Share them privately with the receiving party, USPS or the seller as needed. Do not post personal addresses, pickup codes or tracking numbers on public forums.</p>
        <p>If the item is urgent, contact the delivering Post Office promptly and notify the sender as appropriate. Do not assume that a delay is harmless or that the package is necessarily lost.</p>
      </GuideSection>
      <GuideSection id="escalate" eyebrow="Escalation" title={"Use the official missing-delivery process if it remains unresolved."}>
        <p>USPS general delivered-package guidance recommends checking likely locations and building management first. If more than one postal business day has passed since a Delivered scan and the item remains missing, USPS provides a service-request route for eligible items. This is general delivered-package guidance, not a guarantee of a specific agent handoff time.</p>
        <p>If the issue remains unresolved, review the official Find Missing Mail page. USPS currently allows a Missing Mail search request starting seven days from the mailing date, not seven days after the Delivered scan. Review eligibility and follow the instructions. A search request is not the same as an insurance claim or a refund. The sender may need to participate.</p>
        <p>Contact the seller or sender in time to preserve applicable order, claim or purchase-protection deadlines. Do not wait for an arbitrary number of days if the relevant provider has given you a shorter deadline.</p>
      </GuideSection>
      <DecisionChecklist id="checklist" title="Before taking the next step" items={["Confirm the exact latest tracking status and address.", "Check the expected receiving party or protected locations.", "Save private tracking and order records.", "Contact the delivering Post Office or submit an eligible service request if unresolved."]} />
      <KeyTakeaways id="takeaways" items={["An agent scan is not proof of receipt by you personally.", "Mailroom or forwarding intake can be separate from USPS delivery.", "Use the official delivered-package escalation process.", "Notify the sender if the package remains missing."]} />
      <Sources sources={[{"title": "Where is my package? Tracking Status Help", "publisher": "USPS", "href": "https://faq.usps.com/articles/FAQ/Where-is-my-package"}, {"title": "Find Missing Mail", "publisher": "USPS", "href": "https://www.usps.com/help/missing-mail.htm"}]} />
      <RelatedDecisions currentSlug={slug} />
    </GuideLayout>
  );
}
