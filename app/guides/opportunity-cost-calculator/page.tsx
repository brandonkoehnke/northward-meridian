import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "opportunity-cost-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-opportunity-cost-calculator",
    "label": "Interactive calculator"
  },
  {
    "id": "what",
    "label": "Compare the alternatives, not just the purchase price"
  },
  {
    "id": "example",
    "label": "Worked example: the future cost of spending"
  },
  {
    "id": "recurring",
    "label": "What if the expense happens every month?"
  },
  {
    "id": "debt",
    "label": "Compare cash with paying down fixed-rate debt"
  },
  {
    "id": "debt-example",
    "label": "Worked example: equal budget, zero interest"
  },
  {
    "id": "limits",
    "label": "What this comparison cannot decide"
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
    <GuideSection id="what" eyebrow="The same resources have alternative uses." title="Compare the alternatives, not just the purchase price">
      <p>{"A purchase uses cash that could otherwise stay liquid, be invested or reduce a debt balance. Opportunity cost is the value of a foregone alternative, not a fee on the purchase. The calculator compares financial positions only; it cannot quantify the benefit of the item, time saved, comfort or resale value."}</p>
      <p>{"Start with the amount available now and the same horizon for all choices. Enter a hypothetical effective annual investment return. Without debt, spending leaves no modeled asset; retaining cash uses its entered annual cash return, and investing uses the entered net investment return."}</p>
    </GuideSection>
    <GuideSection id="example" eyebrow="Separate principal and growth." title="Worked example: the future cost of spending">
      <p>{"At 5% effective annual growth, $1,000 retained in an investment for five years becomes $1,276.28. Spending it instead gives up that modeled future balance. The $276.28 difference above the original $1,000 is foregone growth. The full $1,276.28 is not an extra bill paid today."}</p>
      <p>{"At zero growth, the ending amount equals the original amount. With a negative assumed return the ending investment is smaller than the original amount. Negative foregone growth is a valid result, not an error. An entered return is not a prediction."}</p>
    </GuideSection>
    <GuideSection id="recurring" eyebrow="Model when cash is available." title="What if the expense happens every month?">
      <p>{"Monthly discretionary cash occurs at month end. The opening investment earns its modeled monthly return before the new cash is added. Convert an effective annual rate to a monthly rate using (1 + annual rate)^(1/12) − 1, rather than dividing an effective annual yield by twelve."}</p>
      <p>{"For example, $100 now plus $100 at each month end for twelve months is $1,300 of total discretionary cash. At zero growth both retention and investment reach $1,300. A constant inflation assumption converts each terminal net position back to start-period dollars."}</p>
    </GuideSection>
    <GuideSection id="debt" eyebrow="Hold the original loan payment constant." title="Compare cash with paying down fixed-rate debt">
      <p>{"If debt is included, enter the current balance, fixed note interest rate and remaining term. A level monthly scheduled payment is calculated from these inputs. The same starting liability and the same scheduled cash budget apply to every alternative. Pay-debt-first reduces principal immediately with the cash available now, then uses recurring discretionary cash after each scheduled payment."}</p>
      <p>{"When the debt is cleared, unused cash and freed scheduled payments are invested at the entered net investment rate in every alternative. Retain-cash keeps discretionary cash in a separate cash account. Spend uses that discretionary cash for the purchase or consumption. Comparing ending assets less remaining debt avoids counting debt reduction twice."}</p>
    </GuideSection>
    <GuideSection id="debt-example" eyebrow="Check the allocation before interpreting differences." title="Worked example: equal budget, zero interest">
      <p>{"With a $1,200 zero-interest loan over twelve months, the scheduled payment is $100. Suppose $600 is available now and $100 more is available each month. Pay-debt-first starts by reducing the debt by $600, then pays $200 monthly until the loan is cleared in month three. It invests the freed cash thereafter."}</p>
      <p>{"At zero cash and investment returns, investing the discretionary amounts and paying the debt first both finish month twelve with $1,800 of assets and no debt. Retaining the same cash also produces $1,800. Spending the discretionary funds leaves zero assets and no debt. This comparison assumes all unused cash is retained and does not assign a value to consumption."}</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Liquidity, risk and nonfinancial value still matter." title="What this comparison cannot decide">
      <p>{"An investment may lose value, while repayment changes contractual liabilities and may reduce available liquidity. The model does not calculate taxes, account restrictions, fees, early-repayment penalties, changes in loan terms, or unpredictable market returns. Use a net effective rate if you want to incorporate your own fee or tax assumption."}</p>
      <p>{"The CFPB explains the distinction between interest and principal in amortization. Investor.gov provides educational compound-growth examples. This tool uses your own assumptions and no live rates. It is not a recommendation to spend, borrow, invest or repay. Use actual terms and consider emergency cash needs before acting."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use a common horizon and rate convention.", "Review every cash flow and the resulting schedule.", "Try more than one assumption; verify actual contract and account terms.", "Check the model limits before using the result."]} />
    <KeyTakeaways id="takeaways" items={["Time and cash-flow timing affect financial comparisons.", "Use the same units and distinguish principal, growth and the resulting balance.", "Mathematical projections are not forecasts or individual financial guidance."]} />
    <Sources id="sources" sources={[
  {
    "title": "Compound Interest Calculator",
    "publisher": "Investor.gov (U.S. Securities and Exchange Commission)",
    "href": "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator"
  },
  {
    "title": "What is amortization and how could it affect my auto loan?",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/"
  },
  {
    "title": "Time Value of Money (TVM) Basics",
    "publisher": "OpenStax, Principles of Finance",
    "href": "https://openstax.org/books/principles-finance/pages/7-2-time-value-of-money-tvm-basics"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
