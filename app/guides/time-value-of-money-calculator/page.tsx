import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "time-value-of-money-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-time-value-of-money-calculator",
    "label": "Interactive calculator"
  },
  {
    "id": "concept",
    "label": "Present and future value"
  },
  {
    "id": "payments",
    "label": "Ordinary payments and payments due"
  },
  {
    "id": "inverse",
    "label": "Solve the unknown payment or balance"
  },
  {
    "id": "rate",
    "label": "Required rate versus a return prediction"
  },
  {
    "id": "term",
    "label": "Find the first whole period"
  },
  {
    "id": "limits",
    "label": "Use the result within its assumptions"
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
    <GuideSection id="concept" eyebrow="One equation, five unknowns." title="Present and future value">
      <p>{"Present value is the balance at the start of a modeled timeline; future value is its balance at the end. Compounding moves an amount forward, while discounting moves it backward. Use the same rate basis and cadence for every part of the equation."}</p>
      <p>{"With no regular payments, FV = PV × (1 + r)^n. Here r is the effective rate per period and n is the number of whole periods. PV = FV / (1 + r)^n. For a future $10,000 in five years at 5% per year, the equivalent present balance is $7,835.26. This is a mathematical discounting assumption, not a market valuation."}</p>
    </GuideSection>
    <GuideSection id="payments" eyebrow="Timing changes the answer." title="Ordinary payments and payments due">
      <p>{"With constant signed periodic payments, FV = PV × (1 + r)^n + PMT × A. For ordinary end-of-period payments, A = ((1 + r)^n − 1) / r. For beginning payments multiply A by (1 + r). At zero interest A = n. OpenStax distinguishes these two regular annuity conventions."}</p>
      <p>{"This calculator uses balances in the same direction: positive PMT adds to the balance and negative PMT withdraws. This is different from the sign convention on some financial calculators, which require cash paid and cash received to have opposite signs. The chosen convention is displayed in the tool."}</p>
    </GuideSection>
    <GuideSection id="inverse" eyebrow="Verify the forward result." title="Solve the unknown payment or balance">
      <p>{"To solve PV, subtract the future value of payments from the target balance and divide by the growth factor. To solve PMT, subtract the grown starting balance from the target and divide by A. A negative solved PMT means a withdrawal. The schedule must still remain nonnegative."}</p>
      <p>{"At zero return, $1,000 today with a target of $2,200 after twelve months requires a $100 monthly deposit. At period zero, a periodic payment cannot be identified: the ending and starting balances must agree regardless of PMT."}</p>
    </GuideSection>
    <GuideSection id="rate" eyebrow="A bounded, unique rate solution." title="Required rate versus a return prediction">
      <p>{"The rate mode finds the constant effective annual return that satisfies the known cash flows and ending target. For nonnegative deposits and at least one growth-exposed dollar, the modeled future value increases with the rate. The solver brackets a unique solution between −99% and 100% annual return and checks the resulting forward balance."}</p>
      <p>{"An all-zero balance or a lone end payment with no initial balance does not identify a growth rate. A signed withdrawal stream can require more careful root analysis. Rate inversion with negative regular payments is intentionally unsupported rather than reporting an arbitrary root."}</p>
    </GuideSection>
    <GuideSection id="term" eyebrow="Choose the direction explicitly." title="Find the first whole period">
      <p>{"Select at least the target for accumulation, or at most the target for a declining balance. The tool checks the starting balance and scans whole periods up to the entered search limit. It reports the first valid crossing; it does not interpolate a fractional deposit. If a balance becomes negative, the modeled account is outside scope."}</p>
      <p>{"Annual and monthly cadences are supported for up to 50 years. Switching cadence changes the unit of the entered period count, not its numeric value. For a monthly calculation the effective annual return is converted using (1 + annual return)^(1/12) − 1. A zero horizon leaves the starting balance unchanged."}</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Know what the workbench leaves out." title="Use the result within its assumptions">
      <p>{"Regular cash flows are constant, and the rate is an effective annual assumption. There are no irregular fees, changing rates, variable deposits, account taxes, leverage or a negative account balance. A balance that exceeds the supported numerical limit is not displayed. Inverse calculations are verified using the forward schedule; severely ill-conditioned inputs may be rejected."}</p>
      <p>{"Investor.gov illustrates compounding and contributions, and OpenStax explains lump sums and regular annuities. For a dated savings plan with one-off deposits use the savings planner. For a loan with interest charged on remaining principal use the loan planner. These are different models; a general TVM answer does not determine actual loan terms."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use a common horizon and rate convention.", "Review every cash flow and the resulting schedule.", "Try more than one assumption; verify actual contract and account terms.", "Check the model limits before using the result."]} />
    <KeyTakeaways id="takeaways" items={["Time and cash-flow timing affect financial comparisons.", "Use the same units and distinguish principal, growth and the resulting balance.", "Mathematical projections are not forecasts or individual financial guidance."]} />
    <Sources id="sources" sources={[
  {
    "title": "Time Value of Money (TVM) Basics",
    "publisher": "OpenStax, Principles of Finance",
    "href": "https://openstax.org/books/principles-finance/pages/7-2-time-value-of-money-tvm-basics"
  },
  {
    "title": "Annuities: ordinary and due",
    "publisher": "OpenStax, Principles of Finance",
    "href": "https://openstax.org/books/principles-finance/pages/8-2-annuities"
  },
  {
    "title": "Compound Interest Calculator",
    "publisher": "Investor.gov (U.S. Securities and Exchange Commission)",
    "href": "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
