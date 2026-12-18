import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "effective-compensation-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-effective-compensation-calculator",
    "label": "Interactive calculator"
  },
  {
    "id": "conversion",
    "label": "Salary to hourly and hourly to annual salary"
  },
  {
    "id": "paid-vs-worked",
    "label": "Paid hours are not always hours worked"
  },
  {
    "id": "worked-example",
    "label": "Base pay, cash and benefits are different measures"
  },
  {
    "id": "overtime",
    "label": "Hourly overtime without double-counting time"
  },
  {
    "id": "compare",
    "label": "Use compensation metrics without treating benefits as cash"
  },
  {
    "id": "limits",
    "label": "What this calculator does not include"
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
    <GuideSection id="conversion" eyebrow="Start with base pay" title="Salary to hourly and hourly to annual salary">
      <p>{"A standard salary-to-hourly calculation divides annual base salary by paid regular hours per year. At 40 hours a week and 52 paid weeks, the divisor is 2,080. A $52,000 annual salary corresponds to $25 per paid hour. In the opposite direction, multiply an hourly rate by the number of paid regular hours in the modeled year."}</p>
      <p>{"Use the schedule that matches the pay figure. For hourly work, reducing paid weeks for unpaid time directly reduces modeled base earnings. For salary, enter the annual base cash you expect to receive after any unpaid-leave adjustment; the calculator does not prorate that salary again. A fractional paid week is allowed. The 52-week year is a planning convention, not an exact payroll calendar."}</p>
    </GuideSection>
    <GuideSection id="paid-vs-worked" eyebrow="Separate time from pay" title="Paid hours are not always hours worked">
      <p>{"Paid weeks include PTO and other paid nonworking time represented in the leave assumption. Actual worked weeks equal paid weeks minus paid time off expressed in weeks. Actual annual worked hours equal worked weeks multiplied by actual hours per worked week, plus separately modeled additional overtime hours in hourly mode."}</p>
      <p>{"Leave the actual-hours override blank if regular actual hours match regular paid hours. For salary, include extra working hours in the actual-hours entry without adding hypothetical overtime pay. The effective cash rate is annual gross cash divided by hours actually worked. This is a time-normalized comparison, not the contractual rate on a paycheck."}</p>
      <p>{"If no hours were actually worked in the modeled period, the per-worked-hour ratio is undefined. Annual cash and the paid-hour conversion may still be meaningful. The planner displays that distinction rather than reporting zero or an infinite hourly rate."}</p>
    </GuideSection>
    <GuideSection id="worked-example" eyebrow="Worked example" title="Base pay, cash and benefits are different measures">
      <p>{"Take a $52,000 salary, 40 regular paid hours each week and 52 paid weeks. Two weeks of PTO leave 50 worked weeks, or 2,000 actual hours at 40 hours each. With a $2,000 cash bonus, total gross annual cash is $54,000. The effective cash rate is $27 per worked hour."}</p>
      <p>{"If you also value separate employer-paid benefits at $6,000, modeled annual compensation is $60,000, or $30 per worked hour. The base hourly equivalent remains $25. The $6,000 benefit estimate is not additional take-home cash. Do not add the paid-leave value again; it is already reflected in base salary and the difference between paid and worked hours."}</p>
      <p>{"BLS uses compensation per employee hour worked to describe employer costs for wages, salaries and benefits. Its statistical benefit categories include paid leave and supplemental pay. Our calculator instead takes those cash amounts as already included in base pay or explicit bonus/overtime entries, so the user-entered benefit estimate must exclude them. BLS averages do not determine the value of your individual package."}</p>
    </GuideSection>
    <GuideSection id="overtime" eyebrow="Model additional hours" title="Hourly overtime without double-counting time">
      <p>{"In hourly mode, the base is the hourly rate multiplied by regular paid hours and paid weeks. If you explicitly enter additional overtime hours, their modeled earnings are overtime hours per worked week × worked weeks × base hourly rate × the entered whole pay multiplier. For example, 1.5 means one and a half times the entire base hourly rate, not an additional 1.5 times on top of pay already counted."}</p>
      <p>{"Additional overtime belongs in neither regular paid hours nor actual regular worked hours. It occurs only on worked weeks, not the paid leave weeks. At $25 per hour, 50 paid weeks, two weeks of PTO, 40 paid regular hours and five additional overtime hours at a 1.5 multiplier, the base is $50,000; additional cash is $9,000; actual worked hours are 2,160. Effective cash is about $27.31 per worked hour before any bonus."}</p>
      <p>{"The multiplier and hours are explicit user assumptions. This is not a determination of overtime eligibility, exemption status, minimum wage, legal pay requirements, or how a particular employer must treat leave. Use your actual compensation terms."}</p>
    </GuideSection>
    <GuideSection id="compare" eyebrow="Make comparisons" title="Use compensation metrics without treating benefits as cash">
      <p>{"Employer retirement contributions and insurance costs can be relevant to comparing offers, but the amount you personally value may differ from what the employer pays. Enter only a defensible annual estimate of additional noncash employer benefits, excluding deductions you fund yourself and cash already counted. Bonus amounts can be uncertain; test alternatives rather than treating them as guaranteed."}</p>
      <p>{"The actual-hours sensitivity table holds annual cash, benefit value and overtime fixed while varying regular hours actually worked. It illustrates a denominator effect, not a prediction of earnings if the paid schedule changes. For job changes, also compare commuting costs, remote-work value, vesting and PTO policies using the related decision guides."}</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Before using the result" title="What this calculator does not include">
      <p>{"The model is gross annual compensation in US dollars. It does not calculate take-home pay, withholding, taxes, insurance deductions, freelance costs, legal overtime requirements or the probability of earning a bonus. PTO, workweeks and actual hours are simplified averages. Benefits may be subject to vesting or eligibility. Inspect the assumptions against the offer and pay records."}</p>
      <p>{"Inputs are processed locally in page memory. The tool does not create a personal payroll account or upload a compensation scenario. Fixed public example links share no private salary. Copies, prints and downloads contain the entered figures only when you request them."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the salary or hourly mode and enter base pay excluding separate bonus and overtime.", "Enter paid weeks including PTO, and distinguish paid hours from actual work.", "Include only additional overtime and separate noncash benefits to avoid double counting.", "Compare gross cash, total value and hours worked with actual employment terms."]} />
    <KeyTakeaways id="takeaways" items={["Base hourly equivalent uses paid regular hours, not actual hours.", "Effective cash and total compensation per worked hour answer different questions.", "Salary already includes paid leave; do not add it again as compensation."]} />
    <Sources id="sources" sources={[
  {
    "title": "BLS Employer Costs for Employee Compensation: concepts",
    "publisher": "U.S. Bureau of Labor Statistics",
    "href": "https://www.bls.gov/opub/hom/ecec/concepts.htm"
  },
  {
    "title": "BLS Employer Costs for Employee Compensation",
    "publisher": "U.S. Bureau of Labor Statistics",
    "href": "https://www.bls.gov/ecec/home.htm"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
