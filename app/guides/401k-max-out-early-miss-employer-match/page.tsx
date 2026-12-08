import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import MatchTimingComparison from "./MatchTimingComparison";

const slug = "401k-max-out-early-miss-employer-match";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "401(k) Max Out Early — Employer Match and True-Up Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "match-timing-comparison", "label": "Interactive tool"}, {"id": "plan", "label": "Check the plan rules"}, {"id": "math", "label": "Compare equal employee deferrals"}, {"id": "interpret", "label": "Interpret the difference"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <MatchTimingComparison />
    <GuideSection id="plan" eyebrow="Check the plan rules" title="An annual deferral target does not determine the matching period.">
      <p>Some plans calculate matches each pay period; others use annual eligible pay and contributions, with a later reconciliation where appropriate. Betterment describes the difference between per-period and annualized matching. Ask your plan administrator whether it provides a true-up, how eligible pay is defined, and whether employment or other eligibility conditions apply.</p>
      <p>The IRS distinguishes the employee deferral limit from the overall annual additions limit. Enter your permitted remaining annual deferral target yourself, after accounting for relevant plans and limitations. This model assumes a complete year of equal eligible paychecks, a one-tier match, no other deferrals and no bonus pay. It is not a statutory limit calculator.</p>
    </GuideSection>
    <GuideSection id="math" eyebrow="Compare equal employee deferrals" title="Hold the annual deferral target fixed.">
      <p>The example uses $100,000 eligible annual pay, 20 identical paychecks, a $20,000 deferral target and a dollar-for-dollar match on the first 5% of each paycheck. The first schedule contributes $2,000 per paycheck until it reaches $20,000 after 10 checks. Those checks earn $250 each, or $2,500 total. The evenly spread schedule contributes $1,000 on all 20 and earns $5,000.</p>
      <p>For each pay period, multiply the smaller of the modeled contribution and the match-eligible portion of pay by the match rate. In the annualized scenario, apply the same formula to total annual eligible pay and total contributions. The hypothetical true-up equals any positive annualized-match difference.</p>
    </GuideSection>
    <GuideSection id="interpret" eyebrow="Interpret the difference" title="Do not assume the employer will pay the hypothetical gap.">
      <p>Even with a true-up provision, plan rules may determine when or whether it is paid. Vesting is a separate question: an earned employer contribution may not yet be fully owned. A change in compensation, a bonus or an unpaid pay period can change results. Payroll rounding and actual allowed deferral percentages also matter.</p>
      <p>If you contribute less than the match-eligible amount annually, spreading contributions cannot create a match beyond the formula. This tool compares timing only, not expected investment return, tax savings or contribution affordability.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the match formula and matching period.", "Check annual deferral room and eligible pay.", "Confirm true-up eligibility and timing in writing.", "Compare your actual payroll records."]} />
    <KeyTakeaways id="takeaways" items={["Per-paycheck matching can create a timing gap.", "True-up values are hypothetical, not promised.", "Do not infer vesting or tax limits from this estimate."]} />
    <Sources id="sources" sources={[{"title": "True-ups: what are they and how are they determined?", "publisher": "Betterment at Work", "href": "https://www.betterment.com/work/resources/true-ups"}, {"title": "401(k) and profit-sharing plan contribution limits", "publisher": "IRS", "href": "https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
