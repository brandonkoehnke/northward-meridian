import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";

const slug = "does-a-heat-pump-dryer-need-a-drain";
const guide = (() => {
  const found = getGuideBySlug(slug);
  if (!found) throw new Error(`Guide not found: ${slug}`);
  return found;
})();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "Does a Heat Pump Dryer Need a Drain? Tank vs. Hose";
const seoDescription = "Can you use a heat-pump dryer without a permanent drain? Compare condensate tanks and drain hoses, and learn what to check in the model's manual.";
export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: { type: "article", title: seoTitle, description: seoDescription, url: canonicalUrl, siteName: "Northward Meridian", publishedTime: "2026-11-30", modifiedTime: guide.lastModified },
  twitter: { card: "summary", title: seoTitle, description: seoDescription },
};
const structuredData = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: guide.title,
  description: seoDescription,
  datePublished: "2026-11-30",
  dateModified: guide.lastModified,
  mainEntityOfPage: canonicalUrl,
  author: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com/about" },
  publisher: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com" },
};
const sections = [
  { id: "quick-answer", label: "Quick answer" },
  { id: "tank-or-hose", label: "Tank versus hose" },
  { id: "verify-model", label: "Check your exact model" },
  { id: "examples", label: "Manufacturer examples" },
  { id: "before-buying", label: "Before you buy" },
  { id: "takeaways", label: "Key takeaways" },
] as const;

export default function HeatPumpDryerDrainGuide() {
  return (
    <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
      <GuideSection id="quick-answer" eyebrow="Quick Answer" title="Often no permanent drain is needed—but check the exact dryer.">
        <p>Many standalone heat-pump dryers collect condensed water in a removable tank that you empty by hand. Other models connect a hose to an approved drain, and some support either arrangement. A dryer described as <strong>ventless</strong> does not necessarily mean it can operate without a water-drain connection.</p>
        <p>If your laundry space has no floor drain or standpipe, look for explicit manufacturer instructions for <strong>condensate-container or water-tank operation</strong>. Do not assume that a removable-looking container is usable on every model or configuration.</p>
      </GuideSection>
      <GuideSection id="tank-or-hose" eyebrow="Compare Your Options" title="Where does the water go?">
        <div className="grid gap-4 md:grid-cols-2">
          <InformationCard title="Removable condensate tank"><p>The dryer stores water removed from clothing in a container. You empty it as instructed, often after a load or when the machine alerts you. This may avoid adding a permanent drain, but requires routine attention.</p></InformationCard>
          <InformationCard title="Direct drain hose"><p>The dryer sends condensate to a manufacturer-approved drain connection. You generally avoid emptying a tank, but must confirm hose routing, allowable height, connection requirements, and the specific installation instructions.</p></InformationCard>
        </div>
        <p>Neither option eliminates the need to meet the dryer&apos;s electrical, clearance, ventilation-around-the-appliance, and other installation requirements. A drain hose is for condensate; it is not an exhaust vent.</p>
      </GuideSection>
      <GuideSection id="verify-model" eyebrow="Check Before Ordering" title="Use the installation manual, not a generic product label.">
        <p>Find the complete model number, including any suffix or regional designation. Open the matching installation or operating manual from the manufacturer. Search for <strong>condensation container</strong>, <strong>water tank</strong>, <strong>drain hose</strong>, and <strong>condensate drainage</strong>.</p>
        <p>Confirm whether the tank is an approved operating mode, whether any hose or plug must be repositioned to enable it, and how the dryer signals a full container. Some machines ship set up for direct drainage even when the manual documents another configuration. Do not disconnect or cap a hose based on another model&apos;s instructions.</p>
        <p>If the manual and a retailer listing disagree, ask the manufacturer to confirm the exact model and approved configuration in writing before buying. If the manual documents only external drainage, plan for that requirement rather than improvising a bucket or unsupported connection.</p>
      </GuideSection>
      <GuideSection id="examples" eyebrow="Manufacturer Examples" title="Different models can have different drainage arrangements.">
        <p>ENERGY STAR describes heat-pump dryers that collect water in a tank and models that can use a drain connection. This is a general explanation, not confirmation that any particular appliance supports both.</p>
        <p>Bosch documentation for certain models, including the WQB245B0UC, describes a condensation-container arrangement when connection to the wastewater system is unavailable. LG also provides model-dependent instructions for switching between direct drainage and a water container. These examples illustrate why the <em>exact manual</em> matters; they are not universal conversion instructions.</p>
        <p>For a broader financial decision, see NM&apos;s <Link href="/guides/is-a-heat-pump-dryer-worth-it" className="font-semibold text-[var(--accent)] underline">heat-pump dryer cost and payback guide</Link>. Drain compatibility and energy payback are separate questions.</p>
      </GuideSection>
      <DecisionChecklist id="before-buying" title="Before Buying a Heat-Pump Dryer Without a Drain" items={[
        "Record the full model number and find its matching manufacturer manual.",
        "Confirm that a removable condensate tank is an approved operating mode.",
        "Check whether the dryer ships in tank mode or requires a documented configuration change.",
        "Confirm tank-emptying frequency and how the full-tank alert works.",
        "If using a hose, check the approved drain type, routing, and height limits.",
        "Check electrical supply, clearances, and other installation requirements separately.",
        "Resolve any retailer/manual discrepancy with the manufacturer before ordering.",
      ]} />
      <KeyTakeaways id="takeaways" items={[
        "Many heat-pump dryers can use a removable water tank without a permanent drain, but not all models can.",
        "Ventless describes the exhaust arrangement, not whether condensate needs a drain.",
        "The exact model's installation manual determines the approved tank and hose options.",
        "Avoid improvised drain arrangements; verify the full installation requirements before buying.",
      ]} />
      <Sources sources={[
        { title: "Heat Pump Clothes Dryers", publisher: "ENERGY STAR", href: "https://www.energystar.gov/products/clothes_dryers/heat-pump-dryer" },
        { title: "Dryer Water Drainage: Switching Drainage Methods", publisher: "LG Support", href: "https://www.lg.com/us/support/help-library/lg-dryer-water-drainage-i-want-to-switch-the-dryer-water-drainage-method--20154629490571" },
        { title: "Emptying the Water Tank — Compact Heat Pump Dryer", publisher: "Whirlpool Product Help", href: "https://producthelp.whirlpool.com/Laundry/Dryers/Compact_Heat_Pump_Dryer/Cleaning_and_Maintenance/Emptying_the_Water_Tank_-_Compact_Heat_Pump_Dryer" },
      { title: "WQB245B0UC User Manual and Installation Instructions", publisher: "Bosch", href: "https://media3.bsh-group.com/Documents/9001927698_A.pdf" },
      ]} />
      <RelatedDecisions currentSlug={slug} />
    </GuideLayout>
  );
}
