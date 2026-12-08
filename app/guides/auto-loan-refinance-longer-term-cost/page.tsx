import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import RefinanceComparison from "./RefinanceComparison";

const slug = "auto-loan-refinance-longer-term-cost";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Auto Refinance Longer Term — Remaining Cost and Exit Comparison";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "refinance-comparison", "label": "Interactive tool"}, {"id": "inputs", "label": "Collect comparable loan terms"}, {"id": "cost", "label": "Compare scheduled payments and interest"}, {"id": "exit", "label": "Consider an early sale or payoff"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <RefinanceComparison />
    <GuideSection id="inputs" eyebrow="Collect comparable loan terms" title="Use the unpaid principal and a current payoff quote.">
      <p>CFPB advises comparing loan amount, rates, term and total cost rather than only the monthly payment. This simplified model starts both loans with the same unpaid principal, assumes refinancing immediately at a payment boundary, and allows an incremental payoff or refinance fee either paid now or financed. Verify the actual payoff quote with the lender; daily accrued interest and fees can change it.</p>
      <p>Use the contractual nominal annual interest rate, not APR that includes fees. Enter any one-time costs only once. This assumes fixed rates and regular monthly amortization without balloon payments, skipped payments or extra principal.</p>
    </GuideSection>
    <GuideSection id="cost" eyebrow="Compare scheduled payments and interest" title="Extend the term only after quantifying the total cost.">
      <p>Monthly payment equals principal multiplied by the monthly interest rate divided by one minus the discount factor over the remaining months. With zero interest the payment is principal divided by months. Financed costs increase the new principal; cash fees increase cost immediately.</p>
      <p>A lower rate can still produce a higher lifetime cost if the term increases. Compare the original and new remaining payments, not the amount originally borrowed or interest already paid. The tool reports a signed difference rather than assuming every refinance saves money.</p>
    </GuideSection>
    <GuideSection id="exit" eyebrow="Consider an early sale or payoff" title="Compare both loans at the same point in time.">
      <p>If you plan to sell the car after 12 months, compare payments made during those months plus the remaining principal that would need to be paid off. Include upfront fees. Once a loan ends, its outstanding principal and future scheduled payments are zero. This is an undiscounted cash-flow comparison; vehicle sale proceeds common to both options cancel out.</p>
      <p>The result is not the lender’s actual payoff quote. Accrual conventions, prepayment charges, additional products and lien/title requirements may differ. Confirm the written terms and check whether refinancing affects GAP or other coverage.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Get the current principal and payoff quote.", "Confirm contractual rates and remaining terms.", "Separate financed and cash costs.", "Compare cost through your expected exit date."]} />
    <KeyTakeaways id="takeaways" items={["Lower payment is not equivalent to lower total cost.", "Compare both loans at the same horizon.", "Actual payoff amounts depend on lender terms."]} />
    <Sources id="sources" sources={[{"title": "How do I compare auto loan offers?", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}, {"title": "Auto refinance calculator and comparison considerations", "publisher": "Bankrate", "href": "https://www.bankrate.com/loans/auto-loans/refinance-calculator/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
