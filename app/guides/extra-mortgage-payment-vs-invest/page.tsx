import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "extra-mortgage-payment-vs-invest";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-extra-mortgage-payment-vs-invest",
    "label": "Interactive calculator"
  },
  {
    "id": "budget",
    "label": "Start with an equal budget"
  },
  {
    "id": "allocation",
    "label": "Allocate every available dollar"
  },
  {
    "id": "example",
    "label": "A simple check on equal-budget logic"
  },
  {
    "id": "crossover",
    "label": "Calculate the mathematical break-even return"
  },
  {
    "id": "risk",
    "label": "Compare the net position and accessible cash"
  },
  {
    "id": "limits",
    "label": "Check the contract and practical alternatives"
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
    <GuideSection id="budget" eyebrow="Understand the comparison" title={"Start with an equal budget"}>
      <p>{"An accelerated mortgage payment lowers debt, while investing the same money may build a separate asset. Compare the same starting loan, regular principal and interest payment, available monthly surplus and horizon. Both incremental portfolios start at zero, and the model holds the same property in both strategies, so home value cancels from the comparison."}</p>
      <p>{"The regular payment is derived from remaining balance, fixed note rate and remaining term, using a monthly schedule. Taxes, insurance, HOA and other housing costs are assumed identical and omitted from both alternatives. If those costs differ because of PMI cancellation or another loan condition, this simplified comparison does not capture that advantage."}</p>
    </GuideSection>
    <GuideSection id="allocation" eyebrow="Understand the comparison" title={"Allocate every available dollar"}>
      <p>{"In pay-first, make the regular payment and apply the surplus and entered one-off cash to the remaining debt. If the balance plus interest is smaller than the available payment, invest the unused cash. After payoff, invest the entire regular payment plus surplus. In invest-first, make the regular mortgage payment and invest the rest of the available cash. Both strategies receive each entered windfall in the same month."}</p>
      <p>{"The assumed effective annual investment return is converted to a monthly rate using (1 + return)^(1/12) − 1. The opening portfolio earns that month’s growth; new contributions arrive at month end. No contributions disappear when the mortgage is repaid. The schedule and CSV show debt cash and investment cash separately so you can check that the sum equals the available budget."}</p>
    </GuideSection>
    <GuideSection id="example" eyebrow="Worked example" title={"A simple check on equal-budget logic"}>
      <p>{"Take a $1,200 zero-interest loan over 12 months with a $100 regular payment and a $100 monthly surplus. In pay-first, $200 goes to the loan until it clears in six months. Then $200 goes to investments in months 7 through 12. In invest-first, $100 goes to the loan and $100 goes to investments each month."}</p>
      <p>{"At zero investment return, both finish month 12 with zero remaining debt and $1,200 invested. At month six, pay-first has no debt and no incremental investments, while invest-first has $600 invested and $600 of debt. Both have the same net position, but the amount held in the portfolio is different. This simple case demonstrates why comparing only interest saved or only investments can mislead."}</p>
    </GuideSection>
    <GuideSection id="crossover" eyebrow="Understand the comparison" title={"Calculate the mathematical break-even return"}>
      <p>{"Under the stated no-fee, fixed-rate assumptions, the crossover occurs when the effective monthly investment return equals the monthly loan rate. A 6% annual note rate therefore corresponds to an effective annual hurdle of (1 + 0.06/12)^12 − 1, approximately 6.167781%. An annual nominal mortgage rate and an effective annual investment rate are not identical conventions."}</p>
      <p>{"The difference in net positions each month is the previous difference compounded at the investment rate plus the difference between the investment and loan rates multiplied by the preceding difference in debt balances. With nonnegative extra payments, the accelerated loan balance never exceeds the regular loan balance. Thus the crossover is unique if an earlier debt difference affects later months. If the horizon ends before any such difference can earn or avoid interest, or if no extra debt payment occurs, the strategies tie for all modeled returns. The hurdle is not a forecast or a recommendation."}</p>
    </GuideSection>
    <GuideSection id="risk" eyebrow="Understand the comparison" title={"Compare the net position and accessible cash"}>
      <p>{"At the end of the selected horizon, compare each investment balance minus its remaining debt. Negative values are possible while the mortgage is outstanding; the difference is a relative comparison, not a household net-worth statement. Deflating both net positions by the same assumed price factor expresses them in start-period dollars. Lower and higher net-return scenarios show how sensitive the result is to the constant-return assumption."}</p>
      <p>{"Mortgage prepayments reduce available cash and typically cannot be withdrawn without another transaction or borrowing arrangement. An investment portfolio may fluctuate in value, incur taxes or fees, be restricted, or lose money. Investor.gov explains that investing involves risk. Use a net return that reflects your chosen fee and tax assumptions; this tool does not calculate those taxes or guarantee returns. A smooth projection is not a risk-adjusted or probability-weighted comparison."}</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Method and scope" title={"Check the contract and practical alternatives"}>
      <p>{"Confirm the mortgage note rate, outstanding balance, remaining term, prepayment conditions and how extra cash is applied. Some mortgages have prepayment penalties or other requirements. If your lender recasts a payment, charges fees, changes insurance costs or uses a materially different interest convention, the equal-budget model may not match those cash flows."}</p>
      <p>{"The model excludes mortgage interest deductions, investment tax timing, actual market volatility, transaction costs, loan recasting, refinancing, property sale and differences in mortgage insurance. Consider emergency liquidity, other high-cost debt and your time horizon separately. The calculator illustrates arithmetic under entered assumptions; it does not tell you whether to buy investments or prepay your particular mortgage."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use the same remaining loan and comparison horizon for both strategies.", "Enter only surplus beyond regular principal and interest and keep windfall timing identical.", "Compare ending debt, portfolio assets and net position; check lower and negative net returns.", "Review liquidity, loan restrictions, tax assumptions and investment risks outside the model."]} />
    <KeyTakeaways id="takeaways" items={["Use the same budget, including freed payments after early payoff.", "Compare the ending portfolio less remaining debt, not one measure alone.", "The break-even return is a mathematical hurdle under fixed assumptions, not a promised return or individualized recommendation."]} />
    <Sources id="sources" sources={[
  {
    "title": "How paying down a mortgage works",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/how-does-paying-down-a-mortgage-work-en-1943/"
  },
  {
    "title": "What is a prepayment penalty?",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/what-is-a-prepayment-penalty-en-1957/"
  },
  {
    "title": "Introduction to investing: risk, compounding and time horizon",
    "publisher": "U.S. Securities and Exchange Commission Investor.gov",
    "href": "https://www.investor.gov/introduction-investing"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
