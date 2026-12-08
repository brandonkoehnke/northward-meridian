import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import { InformationCard } from "@/app/components/article/GuidePrimitives";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import RsuExitCalculator from "./RsuExitCalculator";

const slug = "leave-job-before-rsus-vest";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error(`Missing guide: ${slug}`); return found; })();
const site = "https://www.northwardmeridian.com";
const url = `${site}${guide.href}`;
const published = "2026-12-08";
const seoTitle = "Leave Before RSUs Vest? Exit Timing Calculator";
export const metadata: Metadata = { title: seoTitle, description: guide.description, alternates: { canonical: url }, openGraph: { type: "article", title: seoTitle, description: guide.description, url, siteName: "Northward Meridian", publishedTime: published, modifiedTime: guide.lastModified }, twitter: { card: "summary", title: seoTitle, description: guide.description } };
const structuredData = { "@context": "https://schema.org", "@type": "Article", headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: "en", author: { "@type": "Organization", name: "Northward Meridian", url: `${site}/about` }, publisher: { "@type": "Organization", name: "Northward Meridian", url: site } };
const sections = [
  { id: "rsu-exit-calculator", label: "Interactive calculator" },
  { id: "agreement", label: "Check vesting terms" },
  { id: "model", label: "Compare the two departure dates" },
  { id: "examples", label: "Worked examples" },
  { id: "tax", label: "Gross value versus money available" },
  { id: "offer", label: "Check the offer and other obligations" },
  { id: "checklist", label: "Decision checklist" },
  { id: "takeaways", label: "Key takeaways" },
  { id: "sources", label: "Sources" },
 ] as const;

export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <RsuExitCalculator />
    <GuideSection id="agreement" eyebrow="Start with the grant" title="Do not assume the date on a dashboard is the only condition.">
      <p>Restricted stock units represent a promise of shares or equivalent value when the applicable award conditions are met. Unvested units are commonly forfeited on voluntary departure, but the plan and grant agreement control the outcome. Retirement, termination, performance conditions or a change of control can have different treatment.</p>
      <p>Confirm the actual last eligible working day, how the plan defines continuous service, whether a notice period counts, and whether vesting and settlement happen at the same time. Ask the stock plan administrator for the expected units on each date. Do not assume you must wait until an arbitrary annual anniversary or that your full remaining grant is at risk in a single decision.</p>
      <p><a className="font-semibold text-[var(--accent)] underline" href="https://www.fidelity.com/stock-plan-services/restricted-stock-units">Fidelity&apos;s RSU overview</a> and <a className="font-semibold text-[var(--accent)] underline" href="https://www.schwab.com/learn/story/what-happens-to-equity-compensation-if-i-leave">Schwab&apos;s departure guide</a> describe typical vesting and forfeiture treatment. Your agreement takes precedence over these examples.</p>
    </GuideSection>
    <GuideSection id="model" eyebrow="The calculation" title="Use a common horizon, not two different lengths of employment.">
      <p>Suppose you can leave today or in 90 days, after an additional vest. Compare incremental gross compensation over the same horizon that includes the later departure. If the new job is available in both paths and its ongoing compensation is otherwise unchanged, the pay difference during those 90 days is what you forgo by waiting.</p>
      <div className="rounded-2xl border border-[var(--border)] bg-white p-5 text-base leading-7"><p className="font-semibold">Advantage of waiting</p><p className="mt-2">Additional units × assumed share price + other compensation earned by waiting − other compensation earned by leaving now − (annual cash compensation difference × waiting days ÷ 365)</p><p className="mt-3 text-sm text-[var(--muted)]">Positive favors waiting on the entered gross assumptions; negative favors the earlier exit. All amounts must use the same currency and comparable gross treatment.</p></div>
      <p>Include only the units that would vest in the interval and otherwise be lost. If several tranches vest at different times, the simple model uses one assumed price for the combined units. Do not include previously vested units, speculative future refresh grants, or awards that remain unvested at both exit dates.</p>
      <p>For the cash difference, compare recurring compensation that would change during the wait, using a realistic annualized figure. The model uses calendar days divided by 365; actual payroll accrual may differ. For one-time amounts, enter only what is actually expected to be earned under each path by the same comparison horizon.</p>
    </GuideSection>
    <GuideSection id="examples" eyebrow="Timing and sensitivity" title="A large vest is not automatically worth waiting for.">
      <div className="space-y-4"><InformationCard title="Example: a $10,000 vest in 90 days"><p>200 units at an assumed $50 each are worth $10,000 gross. A $20,000 annual cash improvement is about $4,931.51 over 90 days. With no other difference, waiting has a modeled $5,068.49 advantage. The break-even annual cash improvement is about $40,555.56.</p></InformationCard><InformationCard title="Example: a make-whole offer"><p>If leaving now also earns a confirmed $6,000 one-time payment that would not be earned if you wait, the modeled advantage becomes −$931.51. Avoid double-counting the same signing payment if it is available in both paths.</p></InformationCard><InformationCard title="Example: a lower share price"><p>At $40 instead of $50, the 200-unit vest is worth $8,000. With the same cash difference and no one-time payment, the modeled advantage falls to $3,068.49. This is a scenario, not a prediction of the share price.</p></InformationCard></div>
    </GuideSection>
    <GuideSection id="tax" eyebrow="Important limitations" title="Tax and liquidity can change what you receive.">
      <p>For typical U.S. public-company RSUs, vesting and delivery often trigger compensation income and withholding. The taxable event can differ if distribution is deferred or the award has additional conditions. Subsequent sale can create a separate gain or loss. Withholding is not necessarily your final tax liability.</p>
      <p>This calculator deliberately compares gross compensation only. It does not estimate after-tax proceeds, model options, private-company liquidity events, taxes, price probabilities, dividend equivalents, legal enforceability or the investment outcome of holding shares. If your award has those features, use plan-specific advice and a fuller analysis.</p>
      <p>Do not treat the gross vest amount as money available today. Consider the settlement schedule, trading restrictions, and whether you could finance the transition without selling the award.</p>
    </GuideSection>
    <GuideSection id="offer" eyebrow="Before choosing" title="A new job offer must be realistic on both dates.">
      <p>A later start could be unavailable or change the offer. Confirm start-date flexibility, the effect on new-job vesting and any written make-whole offer. A replacement grant that will not vest within the comparison horizon is not a cash buyout. If waiting changes the new-job equity schedule materially, this simple comparison is incomplete.</p>
      <p>Use the <a className="font-semibold text-[var(--accent)] underline" href="/guides/how-much-raise-changing-jobs-worth-it">changing-jobs raise calculator</a> for broader differences in benefits and expenses. Check <a className="font-semibold text-[var(--accent)] underline" href="/guides/sign-on-bonus-repayment-calculator">sign-on bonus repayment</a> or <a className="font-semibold text-[var(--accent)] underline" href="/guides/leave-job-repay-tuition-reimbursement">tuition repayment</a> separately if leaving triggers obligations. Include those effects once in a complete comparison, rather than adding the outputs of overlapping models without reconciliation.</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Verify the actual eligible departure dates and additional units expected to vest.", "Confirm the later start is realistically available and whether bonuses or awards change.", "Compare gross amounts on a common horizon; avoid counting any award twice.", "Try lower and higher assumed share prices without assigning invented probabilities.", "Get plan-specific tax and settlement guidance before treating gross equity as cash."]} />
    <KeyTakeaways id="takeaways" items={["Unvested RSUs are often forfeited on departure; the agreement controls.", "Compare the incremental vest, not the entire outstanding grant.", "A delayed departure has an opportunity cost when the new job pays more.", "The result is a gross compensation scenario, not investment, tax or legal advice."]} />
    <Sources id="sources" sources={[
      { title: "A guide to restricted stock units", publisher: "Fidelity Stock Plan Services", href: "https://www.fidelity.com/stock-plan-services/restricted-stock-units" },
      { title: "Restricted stock units — vesting and distribution rules", publisher: "Fidelity stock plan help", href: "https://www.fidelity.com/webcontent/ap002390-mlo-content/18.09/help/learn_rsus.shtml" },
      { title: "What happens to my equity compensation if I leave the company?", publisher: "Charles Schwab", href: "https://www.schwab.com/learn/story/what-happens-to-equity-compensation-if-i-leave" },
    ]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
