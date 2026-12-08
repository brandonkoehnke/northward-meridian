import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import GuidedEntry from "@/app/components/article/GuidedEntry";
import { InformationCard, FormulaCard, ExampleCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import QuestionsToAsk from "@/app/components/article/QuestionsToAsk";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import SignOnBonusPlanner from "./SignOnBonusPlanner";

const slug = "sign-on-bonus-repayment-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-02";
const seoTitle = "Sign-On Bonus Repayment Calculator: What If You Quit?";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "sign-on-bonus-planner", label: "Clawback planner" }, { id: "agreement", label: "Read your agreement" }, { id: "schedules", label: "Full or prorated repayment" }, { id: "taxes", label: "Gross, net and taxes" }, { id: "timing", label: "Leave now or wait" }, { id: "examples", label: "Worked examples" }, { id: "checklist", label: "Decision checklist" }, { id: "questions", label: "Questions for HR" }, { id: "takeaways", label: "Key takeaways" }, { id: "sources", label: "Sources" },
] as const;
const scenarios = [
  { id: "repay", title: "I want to estimate what I may owe.", summary: "Model the repayment schedule in your written agreement.", guidance: "Enter the gross bonus and the service months at each exit date; do not assume proration unless the agreement provides it.", destinationId: "sign-on-bonus-planner", destinationLabel: "Sign-on bonus planner" },
  { id: "tax", title: "I received less than the amount I am being asked to repay.", summary: "Separate contractual repayment from withholding and tax recovery.", guidance: "Find the original pay statement and repayment year. Ask payroll for the written calculation.", destinationId: "taxes", destinationLabel: "Gross, net and taxes" },
  { id: "wait", title: "I could stay until the repayment period ends.", summary: "Compare the avoided repayment with the compensation you would give up.", guidance: "Only compare an offer you realistically expect to remain available.", destinationId: "timing", destinationLabel: "Leave now or wait" },
] as const;

export default function SignOnBonusGuide() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData} guidedEntry={<GuidedEntry scenarios={scenarios} />}>
    <SignOnBonusPlanner />
    <GuideSection id="agreement" eyebrow="Contract first" title="The amount depends on the signed bonus terms.">
      <p>A sign-on bonus may be conditional on remaining employed for a specified period. Whether repayment is triggered depends on the terms, the reason for leaving and applicable law. Resigning voluntarily may be treated differently from a layoff or termination.</p>
      <p>Find the original offer, bonus agreement, policy and payment records. Identify the amount actually paid, the date the commitment starts, the last date that triggers repayment, and whether the terms provide a waiver or reduction. Ask HR for a written amount for your planned final working day.</p>
      <p>This guide models a bonus already paid, not an unpaid future installment or every kind of employment debt. It is U.S.-oriented educational information, not a legal determination or tax advice. Consult a qualified professional if the obligation or deduction from final wages is disputed.</p>
    </GuideSection>
    <GuideSection id="schedules" eyebrow="Repayment mechanics" title="A full clawback and a monthly prorated clawback can differ substantially.">
      <div className="grid gap-4 md:grid-cols-2">
        <InformationCard title="Full repayment until a date (cliff)"><p>Under this example schedule, all of the bonus remains subject to repayment until the commitment is completed. One day or month near the threshold can matter. Check the exact contractual date.</p></InformationCard>
        <InformationCard title="Equal monthly proration"><p>Each completed service month reduces the modeled obligation by an equal amount. Your contract may instead use days, quarters, anniversaries, or a different schedule. Use the custom mode for confirmed amounts that do not fit either example.</p></InformationCard>
      </div>
      <FormulaCard title="How the model works" lines={["Full repayment: original gross bonus before the commitment ends; zero when it is completed.", "Monthly proration: original gross bonus × (commitment months − completed months) ÷ commitment months.", "Gross bonus retained: original bonus − estimated repayment.", "Remaining repayment after contribution: repayment − confirmed usable contribution, with a minimum of zero."]} />
      <p>Do not round up partially completed months unless the agreement allows it. The model excludes interest, fees, legal disputes, other repayment obligations and payroll adjustments. A custom repayment cannot exceed the original gross bonus in this model.</p>
    </GuideSection>
    <GuideSection id="taxes" eyebrow="U.S. tax considerations" title="The cash you received may not equal the repayment demand.">
      <p>Bonuses are generally included in U.S. taxable wages. The amount deposited into your account can be smaller than the gross amount because of withholding. That difference does not establish how much your employer is entitled to recover.</p>
      <p>IRS Publication 525 discusses repayments of income, including amounts paid in advance for future services. Same-year repayments may reduce income reported for that year, depending on the facts and payroll treatment. Ask payroll what amount it expects you to send and how any corrections will be processed.</p>
      <p>Prior-year wage repayments are treated differently under IRS employer reporting guidance: federal income-tax withholding generally is not corrected through the prior-year payroll adjustment. A deduction or credit in the repayment year may be available if the facts and requirements are met. For repayments over $3,000, claim-of-right treatment may be relevant, but the amount alone does not establish eligibility. Smaller nonbusiness wage repayments may have limited federal income-tax relief. Social Security and Medicare corrections have separate rules.</p>
      <p>Retain the original pay statement, repayment confirmation and any corrected wage forms. Confirm the appropriate treatment with payroll and a tax professional; do not assume a refund, a particular amount of tax recovery, or that the prior-year return should be amended for ordinary income tax. The planner does not estimate tax recovery.</p>
    </GuideSection>
    <GuideSection id="timing" eyebrow="Compare the exit dates" title="Avoiding repayment is not always the most valuable option.">
      <p>Compare the repayment you could avoid by staying with the additional compensation you would earn by switching sooner. A new employer contribution can reduce the amount you must fund today, but check whether it is available when the old employer requires payment and whether it creates a new repayment obligation.</p>
      <FormulaCard title="Timing comparison before taxes" lines={["Repayment savings = estimated repayment now − estimated repayment at later exit.", "Compensation forgone = additional monthly compensation at new job × months waited.", "Modeled advantage of waiting = repayment savings − compensation forgone.", "A positive result favors waiting on these assumptions; a negative result favors leaving sooner."]} />
      <p>The comparison assumes the offer remains available and the compensation difference is constant during the wait. It excludes contributions, taxes, changes in benefits not included in the monthly amount, and the value of career opportunity. Consider the full offer using the <a className="font-semibold text-[var(--accent)] underline" href="/guides/how-much-raise-changing-jobs-worth-it">break-even raise calculator</a>. If you also received tuition assistance, review its <a className="font-semibold text-[var(--accent)] underline" href="/guides/leave-job-repay-tuition-reimbursement">separate repayment terms</a>.</p>
    </GuideSection>
    <GuideSection id="examples" eyebrow="Illustrative examples" title="Small changes in timing can have different effects.">
      <div className="space-y-5">
        <ExampleCard label="Example 1" title="$10,000 cliff at 12 months" facts={["Exit at 11 completed months: $10,000 estimated repayment.", "Exit at 12 completed months: $0 estimated repayment.", "Extra compensation from switching sooner: $2,000 per month."]} result="Waiting one month avoids $10,000 and forgoes $2,000. Under the simplified model, waiting has an $8,000 advantage before taxes and other factors." />
        <ExampleCard label="Example 2" title="$12,000 bonus, monthly proration" facts={["12-month commitment; 7 months completed.", "Estimated repayment now: $12,000 × 5/12 = $5,000.", "A confirmed $2,000 usable contribution would leave $3,000 to fund."]} result="Waiting five more months avoids $5,000 of repayment. Compare that amount with five months of additional compensation, assuming the offer remains available." />
      </div>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the agreement and confirm the departure event triggers repayment.", "Confirm the exact commitment start and end dates, repayment schedule and gross amount.", "Ask payroll for the amount due and tax-reporting treatment in writing.", "Compare at least two realistic exit dates and check any new employer buyout terms.", "Make a cash-flow plan; do not count on unconfirmed tax relief or funding."]} />
    <QuestionsToAsk id="questions" questions={["What clause applies to my planned last working day and why?", "Is repayment all-or-nothing, prorated or based on a different schedule?", "Is the amount due gross or net, and how will payroll report the repayment?", "Can you confirm the exact amount, due date and any written waiver or payment arrangement?", "Does a new employer contribution carry a separate commitment?"]} />
    <KeyTakeaways id="takeaways" items={["The written agreement, departure circumstances and applicable law determine the obligation, not a universal rule.", "Cliff and prorated schedules can produce very different estimates.", "Keep gross contractual repayment separate from tax treatment and actual cash available.", "Compare repayment avoided with compensation forgone before deciding whether to wait."]} />
    <Sources id="sources" sources={[{ title: "Publication 525 — Taxable and Nontaxable Income (Repayments)", publisher: "Internal Revenue Service", href: "https://www.irs.gov/publications/p525" }, { title: "Publication 15 — Employer's Tax Guide (Wage Repayments)", publisher: "Internal Revenue Service", href: "https://www.irs.gov/publications/p15" }, { title: "General Instructions for Forms W-2 and W-3 (Repayments)", publisher: "Internal Revenue Service", href: "https://www.irs.gov/instructions/iw2w3" }]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
