import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "debt-payoff-strategy-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-debt-payoff-strategy-calculator",
    "label": "Interactive calculator"
  },
  {
    "id": "single-debt",
    "label": "Calculate a single debt payoff before building a strategy"
  },
  {
    "id": "strategies",
    "label": "Avalanche, snowball and custom order"
  },
  {
    "id": "worked-example",
    "label": "Worked example: two debts at zero interest"
  },
  {
    "id": "methodology",
    "label": "Monthly interest, capped minimums and payment allocation"
  },
  {
    "id": "compare",
    "label": "Compare cost and progress at the same horizon"
  },
  {
    "id": "limits",
    "label": "Check the assumptions against your actual agreements"
  },
  {
    "id": "checklist",
    "label": "Before acting"
  },
  {
    "id": "takeaways",
    "label": "Key takeaways"
  },
  {
    "id": "sources",
    "label": "Sources"
  }
] as const;
export default function GuidePage() {
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData} leadTool={<GuideTool />}>
    <GuideSection id="single-debt" eyebrow="Start with one balance" title="Calculate a single debt payoff before building a strategy">
      <p>{"Enter the outstanding balance, fixed annual interest rate and total monthly cash you can put toward that balance. With one debt, all three strategy names produce the same allocation. Use the actual interest rate for that debt, not a fee-inclusive loan APR, and leave the fixed minimum at zero only when you are intentionally modeling a payment without a minimum constraint."}</p>
      <p>{"Add separate debts only when you need to compare repayment priorities. Enter the fixed minimum you intend to maintain, and set the total monthly budget to include every minimum rather than adding them a second time. If the recurring cash cannot cover the capped minimums, the planner stops instead of choosing which payment to miss. A one-off windfall does not fix a recurring shortfall."}</p>
    </GuideSection>
    <GuideSection id="strategies" eyebrow="Compare like for like" title="Avalanche, snowball and custom order">
      <p>{"The avalanche strategy assigns extra cash to the highest-rate open debt. The snowball strategy ranks the smallest amount still due after that month’s minimum payments. A custom strategy follows the order you set with the move buttons. For equal rates or equal remaining amounts, the planner breaks ties using the stable debt ID. It re-evaluates priorities after accruing interest and satisfying minimums each month."}</p>
      <p>{"The CFPB describes both highest-interest-first and smallest-balance-first approaches, including the tradeoff between reducing interest cost and seeing smaller debts disappear sooner. This tool does not designate a universally best approach. A custom order can reflect priorities outside the math, but the tool cannot establish legal priority, account delinquency consequences or affordable payments."}</p>
    </GuideSection>
    <GuideSection id="worked-example" eyebrow="Trace the cash" title="Worked example: two debts at zero interest">
      <p>{"Suppose Debt 1 is $100 and Debt 2 is $200. Both have a $50 fixed minimum, the annual rates are zero, and the total budget is $150 a month. In month 1, the planner first applies $50 to each debt. The remaining $50 clears Debt 1 when it has priority. Debt 2 ends the month at $150."}</p>
      <p>{"In month 2, Debt 1 has no outstanding balance, so its minimum is no longer paid. All $150 goes to Debt 2, clearing it. Total cash paid is $300, interest is zero and the debt-free month is 2. This illustrates how freed minimums remain in the budget and how any leftover amount rolls to the next eligible debt within the same month."}</p>
      <p>{"Try the Two debts and windfall public example for a positive-rate comparison. The windfall is additional to the regular budget in its entered month; cash is capped at the debt due. Windfalls planned after complete payoff remain unused and are not counted as debt payments."}</p>
    </GuideSection>
    <GuideSection id="methodology" eyebrow="Understand the calculation" title="Monthly interest, capped minimums and payment allocation">
      <p>{"For each open debt, the monthly model calculates interest as opening balance × annual interest rate / 12. The amount due is opening balance plus interest. Pay fixed minimums first, each capped at its amount due. Allocate the remaining monthly budget and any scheduled windfall in priority order, capping extra cash at each remaining amount due. The closing balance is amount due minus actual cash paid."}</p>
      <p>{"Cash first covers that debt’s accrued interest. If a payment is smaller than accrued interest, the model adds the shortfall to debt and charges later monthly interest on it. A balance can therefore grow even if some cash is paid. Check the unpaid-interest column instead of assuming every extra dollar is principal."}</p>
      <p>{"Many credit-card issuers use daily interest or average daily balances, and an account may contain several rates or grace-period rules. The CFPB explains these daily periodic rate conventions. Our uniform monthly model is not a card statement calculator, payoff quote or description of the issuer’s payment-allocation contract."}</p>
    </GuideSection>
    <GuideSection id="compare" eyebrow="Read the result" title="Compare cost and progress at the same horizon">
      <p>{"Review the first-debt-cleared date alongside the all-debts-paid date, total interest accrued, cash paid and remaining balances. The full comparison holds all opening balances, rates, minimums, monthly budget and windfalls constant. If a strategy is unfinished, its accrued interest is through the selected cap, not its lifetime cost; a lower interest number may simply mean more debt remains."}</p>
      <p>{"The selected monthly schedule can show total cash or one debt’s allocation. The CSV contains all three strategies, with separate aggregate and account rows. Do not add the aggregate row to its account rows. The cash ledger uses high-precision decimal arithmetic; rounding displayed row values to cents can change their sum. A positive sub-cent balance remains outstanding. Initial zero-balance debts do not count as the first new payoff."}</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Before using the result" title="Check the assumptions against your actual agreements">
      <p>{"Actual minimums may vary with the balance; interest can be daily or variable; fees, grace periods, late payment consequences and promotional expiration can change the outcome. This planner holds rates and minimums fixed, assumes no new purchases and models at most 600 months. Use statements and the creditor’s current terms for an actual payoff amount. For a single amortizing loan with an existing term or irregular extra principal, use the related loan planner."}</p>
      <p>{"Financial information stays in browser memory. Generic debt IDs are sufficient. Public links only load synthetic examples; explicit copies, prints and downloads include your entered information. Keep those exports private if necessary."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Check each starting balance, rate, minimum and your recurring budget against the statement.", "Choose a projection horizon and add only realistic windfalls.", "Compare remaining balances and first-debt timing as well as interest.", "Review account-specific allocation, daily interest, fees and affordability before acting."]} />
    <KeyTakeaways id="takeaways" items={["All strategies use the same modeled cash budget; only priority changes.", "A windfall cannot replace sustainable recurring minimum payments.", "Remaining debt and accrued interest must be interpreted together when payoff is not reached."]} />
    <Sources id="sources" sources={[
  {
    "title": "CFPB: How to reduce your debt",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/archive/blog/how-reduce-your-debt/"
  },
  {
    "title": "CFPB: Daily periodic rate on a credit card",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/what-is-a-daily-periodic-rate-on-a-credit-card-en-46/"
  },
  {
    "title": "CFPB: Credit card interest calculation",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/how-does-my-credit-card-company-calculate-the-amount-of-interest-i-owe-en-51/"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
