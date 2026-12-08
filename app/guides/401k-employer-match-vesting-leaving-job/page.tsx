import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import VestingComparison from "./VestingComparison";

const slug = "401k-employer-match-vesting-leaving-job";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "401(k) Employer Match Vesting Calculator — Leaving a Job";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [{"id": "vesting-comparison", "label": "Interactive tool"}, {"id": "ownership", "label": "What you own"}, {"id": "sourcesplit", "label": "Separate the contribution sources"}, {"id": "date", "label": "Verify the vesting date"}, {"id": "example", "label": "Worked comparison"}, {"id": "decision", "label": "Use the number in a departure decision"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <VestingComparison />
    <GuideSection id="ownership" eyebrow="What you own" title="Your own deferrals are not subject to the employer match vesting schedule.">
      <p>The IRS defines vesting as ownership of retirement benefits. Your employee elective deferrals are fully vested; the Department of Labor also describes the earnings on your own contributions as vested. Employer contributions may be subject to a schedule specified by the plan. Some employer sources are fully vested immediately; other sources can require credited service.</p>
      <p>Your displayed total account value and vested account value can differ. Neither figure is necessarily the cash you can take home after a distribution. This guide compares ownership under a fixed-balance model, not withdrawal, rollover, tax or investment decisions.</p>
    </GuideSection>
    <GuideSection id="sourcesplit" eyebrow="Separate the contribution sources" title="Do not apply one vesting percentage to the entire account.">
      <p>Look for source balances in the detailed plan statement or ask the administrator for the employer match and profit-sharing balances, including their investment gains and losses. If you already have a vested-dollar figure per source, verify the corresponding percentage or ask for an estimate directly. Do not enter lifetime contributed dollars or apply a percentage to a balance that is already reported as vested.</p>
      <p>Enter your fully vested employee and other separately vested money in the first field. Enter up to two additional employer source balances and their current and later percentages. For example, a match may be 40% vested while a separate employer contribution is 25% vested. For more sources, split the analysis and avoid double-counting the employee balance.</p>
    </GuideSection>
    <GuideSection id="date" eyebrow="Verify the vesting date" title="A year of vesting service may not equal a calendar year since hiring.">
      <p>IRS examples show cliff and graduated vesting schedules, but the plan can be more generous and different employer sources may follow different rules. Some plans count hours within a specified computation period; others use elapsed time or other plan-defined service rules. Do not assume that staying to the anniversary date guarantees the next tier.</p>
      <p>Ask the plan administrator for written confirmation of your current percentage, the credited service requirement, and the percentage you would have on the exact alternative separation date. Clarify what happens to pending match, year-end contributions, forfeiture and restoration provisions. The calculator deliberately does not infer a date or choose a statutory schedule.</p>
    </GuideSection>
    <GuideSection id="example" eyebrow="Worked comparison" title="A higher vested percentage can change the ownership of an existing balance.">
      <p>Suppose you have $25,000 of fully vested money, a $12,000 employer match at 40% vested and a $6,000 second employer source at 25%. You own $25,000 + $4,800 + $1,500 = $31,300 of the $43,000 modeled account today. The difference is $11,700 potentially unvested.</p>
      <p>If the confirmed later percentages are 60% and 50%, holding the balances unchanged gives $25,000 + $7,200 + $3,000 = $35,200 vested. The additional vested amount is $3,900. This isolates ownership of existing balances, not a prediction of the later statement. The dollar amount could change with market movement or contributions.</p>
    </GuideSection>
    <GuideSection id="decision" eyebrow="Use the number in a departure decision" title="Compare retirement ownership separately from current pay and benefits.">
      <p>If you are weighing a new offer, the additional vested amount is one potential benefit of a later date. Consider missed compensation, healthcare changes, start-date flexibility and any retirement match at the new employer separately. A vested retirement account balance is not equivalent to immediate after-tax cash, and this calculator does not net those amounts together.</p>
      <p>If the plan documents or administrator estimates disagree with this simplified calculation, rely on the plan-specific information and seek qualified advice for any legal, tax or investment decision.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Get source-specific balances including earnings.", "Confirm current and alternative-date vesting percentages in writing.", "Do not enter employer money twice or assume anniversary-based vesting.", "Compare the fixed-balance results with the administrator’s estimate.", "Evaluate compensation, taxes and distribution choices separately."]} />
    <KeyTakeaways id="takeaways" items={["Employee contributions and their earnings are fully vested.", "Employer contribution sources may vest differently.", "Use confirmed percentages rather than guessing the credited service date.", "The later balance is hypothetical; no market growth or future match is modeled."]} />
    <Sources id="sources" sources={[{"title": "Retirement topics: Vesting", "publisher": "Internal Revenue Service", "href": "https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-vesting"}, {"title": "What You Should Know About Your Retirement Plan", "publisher": "U.S. Department of Labor", "href": "https://www.dol.gov/agencies/ebsa/about-ebsa/our-activities/resource-center/publications/what-you-should-know-about-your-retirement-plan"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
