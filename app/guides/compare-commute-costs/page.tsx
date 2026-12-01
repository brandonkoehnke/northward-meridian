import type { Metadata } from "next";
import Link from "next/link";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import CommuteCostCalculator from "./CommuteCostCalculator";

const slug = "compare-commute-costs";
const guide = (() => {
  const found = getGuideBySlug(slug);
  if (!found) throw new Error(`Guide not found: ${slug}`);
  return found;
})();
const canonicalUrl = `https://www.northwardmeridian.com${guide.href}`;
const seoTitle = "Commute Cost Calculator – Compare Two Jobs or Routes";
const seoDescription = "Compare two commutes for annual fuel, tolls, parking, wear and travel time. See the extra salary needed to cover the cost with a free driving calculator.";
export const metadata: Metadata = {
  title: seoTitle,
  description: seoDescription,
  alternates: { canonical: canonicalUrl },
  openGraph: { type: "article", title: seoTitle, description: seoDescription, url: canonicalUrl, siteName: "Northward Meridian", publishedTime: "2026-12-01", modifiedTime: guide.lastModified },
  twitter: { card: "summary", title: seoTitle, description: seoDescription },
};
const structuredData = {
  "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: seoDescription,
  datePublished: "2026-12-01", dateModified: guide.lastModified, mainEntityOfPage: canonicalUrl,
  author: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com/about" },
  publisher: { "@type": "Organization", name: "Northward Meridian", url: "https://www.northwardmeridian.com" },
};
const sections = [{"id": "quick-answer", "label": "Quick answer"}, {"id": "commute-cost-calculator", "label": "Commute Cost Comparison Calculator"}, {"id": "method", "label": "How the estimate works"}, {"id": "costs", "label": "What to include"}, {"id": "salary", "label": "Translate to a job decision"}, {"id": "checklist", "label": "Checklist"}, {"id": "takeaways", "label": "Key takeaways"}] as const;

export default function GuidePage() {
  return (
    <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
      <GuideSection id="quick-answer" eyebrow="Quick Answer" title={"Compare annual cost and time, not just the daily drive."}>
        <p>A longer one-way drive can be cheaper overall if you commute less often or avoid expensive parking and tolls. Compare both routes using actual commuting days per year, measured fuel economy and realistic door-to-door travel times. The calculator separates spending, an optional mileage allowance and time.</p>
      </GuideSection>
      <CommuteCostCalculator />
      <GuideSection id="method" eyebrow="How the estimate works" title={"Count both directions and the days you actually drive."}>
        <p>Annual miles equal twice the one-way distance multiplied by annual commuting days. Annual fuel cost equals annual miles divided by US miles per gallon, multiplied by dollars per gallon. Add daily round-trip tolls and parking multiplied by commuting days, plus the mileage-related nonfuel allowance.</p>
        <p>For example, a change from 10 to 25 one-way miles at 240 office days adds 7,200 annual miles. At an assumed 30 MPG and $3.50 per gallon, extra fuel costs $840. A $0.10 per mile nonfuel allowance adds $720, for $1,560 in estimated extra annual cost before new tolls or parking.</p>
        <p>If the current trip takes 20 minutes each way and the proposed trip 40 minutes each way, the same schedule adds 160 hours a year. The calculator reports hours separately without treating them as income or an expense.</p>
      </GuideSection>
      <GuideSection id="costs" eyebrow="What to include" title={"Separate immediate spending, longer-term mileage costs and fixed ownership."}>
        <p>AAA’s driving-cost framework distinguishes fuel, maintenance, depreciation, financing, insurance and fees. Many of these do not change in proportion to an additional mile. Use your own estimate for mileage-related wear, tires, maintenance and depreciation; do not automatically add fixed loan payments or insurance if both choices use the same car.</p>
        <p>The optional nonfuel allowance is not a national mileage reimbursement rate. Do not enter a bundled all-in per-mile figure and then add fuel again. If changing jobs requires buying a second car or replacing your vehicle, compare that additional ownership expense separately.</p>
        <p>Use measured fuel economy for the routes, and a shared fuel price and mileage allowance for comparable gasoline vehicles. For transit, EV charging or different vehicle ownership decisions, a broader cost model is needed.</p>
      </GuideSection>
      <GuideSection id="salary" eyebrow="Translate to a job decision" title={"Use the salary equivalent as one part of the offer."}>
        <p>An extra $1,560 annual personal commuting expense requires more than $1,560 in gross salary if some incremental earnings are taxed. At an illustrative 25% marginal tax assumption, the gross equivalent is $1,560 divided by 0.75, or $2,080. This is a simplified conversion, not a tax calculation or a full compensation model.</p>
        <p>Time can matter more than fuel. The additional hours might reduce sleep, family time or schedule flexibility even when a raise covers the driving expense. Do not assume an hourly salary can be earned during each saved hour.</p>
        <p>Use the commute difference in our <Link className="font-semibold text-[var(--accent)] underline" href="/guides/how-much-raise-changing-jobs-worth-it">break-even raise calculator</Link> to consider benefits and switching costs. Do not count commuting twice. If you are comparing work-from-home arrangements, our <Link className="font-semibold text-[var(--accent)] underline" href="/guides/how-much-is-working-from-home-worth">remote-work value calculator</Link> also considers home expenses and flexibility.</p>
      </GuideSection>
      <DecisionChecklist id="checklist" title="Before taking the next step" items={["Estimate actual annual office days for both roles.", "Use round-trip daily tolls and parking, with one-way distance and time.", "Include only mileage-related costs that actually change.", "Compare hours separately and evaluate total compensation."]} />
      <KeyTakeaways id="takeaways" items={["Distance alone does not determine annual commuting costs.", "Fuel and daily fees differ from a mileage-related wear allowance.", "Gross salary equivalent is an assumption-based estimate.", "Time is not automatically monetized or included in the cost total."]} />
      <Sources sources={[{"title": "Your Driving Costs: vehicle ownership cost categories", "publisher": "AAA", "href": "https://www.aaa.com/autorepair/drivingcosts"}]} />
      <RelatedDecisions currentSlug={slug} />
    </GuideLayout>
  );
}
