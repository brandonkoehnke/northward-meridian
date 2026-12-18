import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "savings-goal-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-17';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-savings-goal-calculator",
    "label": "Interactive calculator"
  },
  {
    "id": "choose-mode",
    "label": "Choose the question before changing assumptions"
  },
  {
    "id": "rate-timing",
    "label": "An annual yield is not a monthly rate"
  },
  {
    "id": "worked-example",
    "label": "Separate money contributed from modeled growth"
  },
  {
    "id": "scenarios",
    "label": "Change contributions or the date before relying on a higher return"
  },
  {
    "id": "purchasing-power",
    "label": "A future-dollar goal and a purchasing-power goal are different"
  },
  {
    "id": "limits",
    "label": "What the plan does not establish"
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
    <GuideSection id="choose-mode" eyebrow="Start here" title="Choose the question before changing assumptions">
      <p>{"Use Monthly savings to solve the regular deposit needed for a target and horizon. Use Balance growth for a straightforward compound-interest calculation. Target month searches the entered whole-month horizon, including month zero. Required return asks what constant effective annual rate would make the entered deposits reach a fixed target; it does not identify a suitable investment."}</p>
      <p>{"Investor.gov provides both savings-goal and compound-growth calculators. This planner adds month-specific deposits, timing choices, inverse calculations and exportable schedules. The public examples are fixed illustrations, while your edited numbers remain in the current page."} {" "}<a className="underline" href="https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator" target="_blank" rel="noopener noreferrer">{"Investor.gov savings-goal calculator"}</a>.</p>
    </GuideSection>
    <GuideSection id="rate-timing" eyebrow="Model the timing" title="An annual yield is not a monthly rate">
      <p>{"An effective annual growth rate already includes compounding. The planner converts it to a monthly equivalent using r = (1 + annual growth)^(1/12) - 1. It does not divide an effective annual yield by 12. Deposit APY also reflects compounding, but a constant monthly equivalent is still a simplification of an actual account with daily balances, changing rates or special terms."} {" "}<a className="underline" href="https://www.consumerfinance.gov/rules-policy/regulations/1030/a/" target="_blank" rel="noopener noreferrer">{"CFPB explanation of annual percentage yield"}</a>.</p>
      <p>{"Regular deposits default to month end, after that month's growth. Beginning-month deposits earn one additional month of growth. One-off entries always arrive at the end of the selected month, regardless of the regular-deposit timing. The optional first month labels the schedule; it does not change the mathematics or introduce a daily interest convention."} {" "}<a className="underline" href="https://openstax.org/books/principles-finance-2e/pages/8-2-annuities" target="_blank" rel="noopener noreferrer">{"OpenStax: annuities and payment timing"}</a>.</p>
    </GuideSection>
    <GuideSection id="worked-example" eyebrow="Worked example" title="Separate money contributed from modeled growth">
      <p>{"Start with $1,000 and deposit $100 at each month end for 12 months. At a synthetic 1% monthly rate, equivalent to 12.6825030132% effective annually, the balance is $2,395.08. Of that amount, $2,200 came from the starting balance and deposits; $195.08 is modeled growth. With beginning-month deposits the balance is $2,407.76. These are independently calculated arithmetic examples, not expected returns."}</p>
      <p>{"For a $3,000 target under the same end-month assumptions, the exact regular contribution is approximately $147.697577. The planner displays $147.70, rounds upward rather than downward, and reruns the schedule to check that it reaches the target. Real account rounding, fees, taxes and variable returns are outside this calculation."}</p>
    </GuideSection>
    <GuideSection id="scenarios" eyebrow="Compare alternatives" title="Change contributions or the date before relying on a higher return">
      <p>{"The lower/base/higher table varies only the assumed effective annual rate. Its balance column keeps the monthly deposit, one-off contributions and horizon fixed. The required-deposit column solves the savings goal again at each rate. The contribution table separately compares 75%, 100% and 125% of the modeled recurring amount. Neither table assigns a probability to any outcome."}</p>
      <p>{"A negative growth assumption is allowed, and a target may never be reached within the entered horizon. A required return outside the -99% to 100% supported range is unavailable rather than forced to a boundary. When no money earns growth before the target date, a return cannot be uniquely inferred. The tool states that ambiguity instead of displaying a misleading zero."}</p>
    </GuideSection>
    <GuideSection id="purchasing-power" eyebrow="Keep dollars comparable" title="A future-dollar goal and a purchasing-power goal are different">
      <p>{"For a target in today's dollars, the planner increases or decreases the goal with the entered annual inflation assumption: future target = current purchasing-power goal * (1 + inflation)^(months/12). The target-month search recalculates that amount at each candidate month, rather than using an inflated end-of-horizon goal for every date."}</p>
      <p>{"BLS distinguishes nominal amounts from inflation-adjusted purchasing power. This planner uses your forward assumption, not historical CPI observations and not an inflation forecast. Reaching an inflation-adjusted goal once does not guarantee that the balance will continue to keep pace afterward."} {" "}<a className="underline" href="https://www.bls.gov/cpi/factsheets/income.htm" target="_blank" rel="noopener noreferrer">{"BLS: income and purchasing power"}</a>.</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Before using the result" title="What the plan does not establish">
      <p>{"All calculations run locally in page memory. Public example links carry predefined scenario identifiers, never your current balance, deposits or results. Favorites and optional recent-tool history store public tool identifiers, not the financial scenario. Explicit CSV, text, clipboard and print exports contain your values, so inspect them before sharing."}</p>
      <p>{"This is a bounded monthly accumulation model: no withdrawals, stochastic returns, taxes, account fees, contribution limits or product eligibility. A deposit or balance cannot silently exceed the stated numerical limits. The displayed cents are a presentation convention, not a guarantee of future purchasing power or account performance. Use actual account documents and your own cash-flow constraints before acting."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose a nominal-dollar or purchasing-power goal and a whole-month horizon.", "Confirm whether your rate is an effective annual yield; use scenarios rather than a promised return.", "Place each one-off deposit in the intended month and review the downloadable schedule.", "Check affordability, account terms, taxes and fees outside the model."]} />
    <KeyTakeaways id="takeaways" items={["Contribution timing changes growth; one-off deposits always occur at month end here.", "Required returns and target dates are conditional mathematical results, not forecasts.", "Compare assumptions before sharing or using a private schedule."]} />
    <Sources id="sources" sources={[
  {
    "title": "Investor.gov savings-goal calculator",
    "publisher": "U.S. Securities and Exchange Commission",
    "href": "https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator"
  },
  {
    "title": "CFPB explanation of annual percentage yield",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/rules-policy/regulations/1030/a/"
  },
  {
    "title": "OpenStax: annuities and payment timing",
    "publisher": "OpenStax / Rice University",
    "href": "https://openstax.org/books/principles-finance-2e/pages/8-2-annuities"
  },
  {
    "title": "BLS: income and purchasing power",
    "publisher": "U.S. Bureau of Labor Statistics",
    "href": "https://www.bls.gov/cpi/factsheets/income.htm"
  },
  {
    "title": "Investor.gov: compound-interest calculator",
    "publisher": "U.S. Securities and Exchange Commission",
    "href": "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
