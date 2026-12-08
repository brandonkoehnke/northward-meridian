import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import ClaimComparison from "./ClaimComparison";

const slug = "home-insurance-claim-or-pay-out-of-pocket";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Home Insurance Claim or Pay Out of Pocket? Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "claim-comparison", label: "Interactive tool" },
  { id: "first", label: "Reporting and damage" },
  { id: "payment", label: "Estimate the eligible amount" },
  { id: "comparison", label: "Compare hypothetical costs" },
  { id: "decision", label: "Questions to verify" },
  { id: "checklist", label: "Decision checklist" },
  { id: "takeaways", label: "Key takeaways" },
  { id: "sources", label: "Sources" },
] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <ClaimComparison />
    <GuideSection id="first" eyebrow="Before the math" title="A reporting deadline is not an economic threshold.">
      <p>This comparison is intended for a small, known, single property repair. If there is major damage, possible hidden damage, an ongoing leak, a safety concern, injury, liability or a need for temporary housing, the decision is broader than a repair estimate. Protect people first, prevent further damage when safe, document the loss and follow the policy&apos;s notice and cooperation requirements promptly.</p>
      <p>The <a className="font-semibold text-[var(--accent)] underline" href="https://content.naic.org/article/what-you-need-know-when-filing-homeowners-claim">National Association of Insurance Commissioners (NAIC)</a> notes that paying for minor repairs may make sense, and emphasizes timely notice when filing. State and policy rules differ. Do not use a calculator as a reason to withhold a required report or wait until a deadline.</p>
    </GuideSection>
    <GuideSection id="payment" eyebrow="Policy details" title="The repair quote and insurance allowance may differ.">
      <p>Ask how the applicable deductible, limits, exclusions and depreciation are applied. Replacement cost and actual cash value are different settlement bases. An insurer may calculate an initial payment and later amounts after documented repairs. A percentage deductible can be based on an insured value rather than the repair cost; use the actual dollar amount that applies.</p>
      <p>For this simplified single-loss model, enter the assumed eligible amount before a single deductible, after other reductions. The tool estimates the payment as the greater of zero and that allowance minus the deductible. If your policy applies multiple limits or deductibles differently, use the insurer&apos;s actual calculation instead. It does not decide whether water damage, wear, flood, a roof loss or any other event is covered.</p>
      <p>Read the <a className="font-semibold text-[var(--accent)] underline" href="https://content.naic.org/article/whats-difference-between-actual-cash-value-coverage-and-replacement-cost-coverage">NAIC explanation of replacement cost and actual cash value</a> before entering a number.</p>
    </GuideSection>
    <GuideSection id="comparison" eyebrow="Break-even model" title="Do not assume a claim raises premiums by a fixed percentage.">
      <p>A future premium or discount change depends on state rules, the insurer, claim type and history, underwriting, renewal decisions and other factors. The calculator deliberately provides no default forecast. The example amounts are illustrative; enter zero and several plausible additional-cost scenarios to see sensitivity.</p>
      <p>Self-pay cost = total repair. Claim scenario cost = total repair − modeled claim payment + annual extra cost × years. Net advantage of the claim scenario = modeled payment − total hypothetical extra cost. Break-even extra annual cost = payment ÷ years. The comparison is nominal and undiscounted, and does not represent a guaranteed financial outcome.</p>
      <div className="space-y-4"><InformationCard title="Example: a $3,500 repair"><p>If $3,000 is eligible before a $2,000 deductible, the modeled payment is $1,000. A hypothetical $250 annual cost for three years totals $750. The claim scenario costs $3,250 versus $3,500 self-pay, a $250 difference.</p></InformationCard>
        <InformationCard title="Example: a higher extra-cost scenario"><p>At $400 per year for three years, the same payment is offset by $1,200. The modeled claim scenario costs $3,700, or $200 more than self-pay. The annual break-even cost is about $333.33.</p></InformationCard>
        <InformationCard title="Example: repair below the deductible"><p>If only $1,200 is eligible and the deductible is $2,000, the model produces a zero payment. That does not remove reporting obligations or settle whether other covered damage exists.</p></InformationCard></div>
    </GuideSection>
    <GuideSection id="decision" eyebrow="Practical decision" title="Consider cash flow, uncertainty and the consequences that the model excludes.">
      <p>A repair you cannot safely fund, uncertain damage or additional losses may call for a different decision. Ask your insurer or agent how inquiries and claims are recorded and how your policy handles notice, deductibles, depreciation, supplements and renewals. A state insurance department can explain applicable protections. Do not assume asking a question will always remain off a claims record.</p>
      <p>Compare multiple contractor estimates where appropriate, retain documentation and follow insurer instructions before permanent repair. If the issue involves a service line, see <a className="font-semibold text-[var(--accent)] underline" href="/guides/is-service-line-coverage-worth-it">service line coverage</a> for a separate discussion of that coverage. Do not treat an optional endorsement as proof that a particular loss will be paid.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm that the damage is minor and isolated; address safety and ongoing damage first.", "Review notice duties, exclusions, limits and the applicable deductible.", "Document the loss and obtain a reasonable repair estimate.", "Test multiple hypothetical extra-cost scenarios rather than a predicted premium increase.", "Ask about claim handling, records, timing and state rules before making the decision."]} />
    <KeyTakeaways id="takeaways" items={["Repair cost minus deductible is not always the actual payment.", "The break-even annual cost is the modeled payment divided by the selected years.", "Do not delay required reporting or assume a future premium change.", "The calculator excludes major loss, liability, additional living expense and claim/renewal uncertainty."]} />
    <Sources id="sources" sources={[
      { title: "What you need to know when filing a homeowners claim", publisher: "NAIC", href: "https://content.naic.org/article/what-you-need-know-when-filing-homeowners-claim" },
      { title: "Actual cash value versus replacement cost", publisher: "NAIC", href: "https://content.naic.org/article/whats-difference-between-actual-cash-value-coverage-and-replacement-cost-coverage" },
      { title: "Settling a homeowners insurance claim", publisher: "NAIC", href: "https://content.naic.org/article/what-you-should-know-about-settling-homeowners-insurance-claim" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
