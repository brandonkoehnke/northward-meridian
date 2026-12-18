import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "real-return-purchasing-power-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-real-return-purchasing-power-calculator",
    "label": "Interactive calculator"
  },
  {
    "id": "real-rate",
    "label": "Nominal returns versus real returns"
  },
  {
    "id": "worked-example",
    "label": "Convert future dollars to start-period dollars"
  },
  {
    "id": "cash",
    "label": "Future purchasing power and future cost"
  },
  {
    "id": "required",
    "label": "What nominal return would meet a real target?"
  },
  {
    "id": "scenarios",
    "label": "Inflation sensitivity, deflation and losses"
  },
  {
    "id": "limits",
    "label": "Forward assumptions are not historical CPI data"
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
    <GuideSection id="real-rate" eyebrow="Use the exact relationship" title="Nominal returns versus real returns">
      <p>{"A nominal return describes the change in the number of dollars. A real return describes the change in purchasing power after the assumed change in prices. Use the ratio of the growth factors: real annual return = (1 + nominal annual return) / (1 + annual inflation) − 1. Rates must be expressed as decimal fractions in this equation."}</p>
      <p>{"Subtracting inflation from nominal return is a rough approximation at modest rates. The ratio is the exact relationship under the model. With 6% nominal annual growth and 3% inflation, simple subtraction gives 3%; the exact real return is 2.912621%. A positive nominal gain can still represent a real loss when prices rise faster."}</p>
    </GuideSection>
    <GuideSection id="worked-example" eyebrow="Worked example" title="Convert future dollars to start-period dollars">
      <p>{"Begin with $10,000, assume constant effective 6% nominal growth and 3% inflation, and hold the money for one year with no cash flows. The nominal ending balance is $10,600. Divide it by 1.03 to express the balance in the purchasing power of the starting period: $10,291.26. The real gain is $291.26, not the $600 nominal gain."}</p>
      <p>{"For multiple years, the nominal balance is the starting amount multiplied by (1 + nominal return)^years. Divide that balance by (1 + inflation)^years. The monthly projection applies fractional years of the same effective annual rates; it does not assume a different nominal monthly quote or simulate unpredictable monthly prices. The chart and schedule show nominal and real values separately."}</p>
    </GuideSection>
    <GuideSection id="cash" eyebrow="Two directions" title="Future purchasing power and future cost">
      <p>{"If you have a fixed amount of future cash, divide that amount by the cumulative price factor to estimate what it could purchase in start-period dollars. Conversely, multiply a current cost by the same price factor to estimate the future amount needed to preserve its purchasing power. Those two directions answer different questions."}</p>
      <p>{"For example, with 3% constant assumed inflation over ten years, $10,000 of fixed future cash is equivalent to approximately $7,440.94 of start-period purchasing power. If instead you want to preserve $10,000 of current spending, the corresponding future amount is approximately $13,439.16. Neither figure predicts the actual cost of a particular basket of goods."}</p>
    </GuideSection>
    <GuideSection id="required" eyebrow="Solve the reverse problem" title="What nominal return would meet a real target?">
      <p>{"To solve for a required effective nominal rate, multiply (1 + desired real return) by (1 + assumed inflation) and subtract one. A real target of 3% with 2% inflation requires 5.06% nominal growth, not 5%. The inverse result is a mathematical hurdle, not an investment forecast or a suggested investment."}</p>
      <p>{"If you want to model a return net of taxes or fees, enter your own net effective annual rate rather than a gross rate. This calculator does not compute taxes, expenses or individual investment risk. An implied nominal hurdle can exceed the supported input range of the forward mode; the inverse still displays its arithmetic result if the monetary projection is within the supported balance limit."}</p>
    </GuideSection>
    <GuideSection id="scenarios" eyebrow="Explore uncertainty" title="Inflation sensitivity, deflation and losses">
      <p>{"Use the advanced spread to compare lower, base and higher assumed inflation rates while holding the nominal return fixed. The spread is in percentage points, not relative percentage change, and is clipped at the supported rate limits. In required-return mode, the solved nominal rate stays fixed for the comparison so you can see what changing inflation would do to the original target."}</p>
      <p>{"Negative inflation means a falling modeled price level; the same nominal dollars then have greater purchasing power than otherwise. Negative nominal returns represent modeled losses. Rates of −100% or below are not supported because the price or growth factor would be zero or negative. Horizon zero leaves the starting amount unchanged; the annual rate remains a hypothetical one-year measure. A zero starting amount stays zero. Extreme long-horizon outcomes can exceed the balance ceiling; unsupported alternatives are identified rather than displayed as infinite amounts."}</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Know the scope" title="Forward assumptions are not historical CPI data">
      <p>{"The U.S. Bureau of Labor Statistics explains purchasing power in relation to the change in consumer prices and publishes a historical CPI Inflation Calculator. Use that official tool for comparisons between actual historical dates. This calculator uses only the assumptions you enter; it does not fetch CPI readings or predict future inflation. CPI is a broad price index and your personal cost changes may differ from it."}</p>
      <p>{"No recurring deposits, withdrawals, portfolio volatility, taxes, transaction costs or changing inflation paths are modeled. Use the related savings planner for contribution schedules. Inputs stay in page memory, not a personal account. Explicit exports contain your figures, but shareable examples contain only fixed public identifiers."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose whether to compare growth, fixed future cash or a real-return target.", "Enter a constant effective nominal return and assumed price change on the same annual basis.", "Compare start-period purchasing power with the nominal balance and test more than one inflation assumption.", "Use BLS for historical inflation and actual contract or investment terms for fees and risks."]} />
    <KeyTakeaways id="takeaways" items={["Exact real return is the ratio of nominal and inflation growth factors minus one.", "Future purchasing power and the future cost of current spending are inverse operations.", "Constant assumptions are illustrative, not predictions or individualized investment guidance."]} />
    <Sources id="sources" sources={[
  {
    "title": "CPI Inflation Calculator",
    "publisher": "U.S. Bureau of Labor Statistics",
    "href": "https://www.bls.gov/data/inflation_calculator.htm"
  },
  {
    "title": "CPI frequently asked questions: purchasing power and interpretation",
    "publisher": "U.S. Bureau of Labor Statistics",
    "href": "https://www.bls.gov/cpi/questions-and-answers.htm"
  },
  {
    "title": "Income and the Consumer Price Index: real income formula",
    "publisher": "U.S. Bureau of Labor Statistics",
    "href": "https://www.bls.gov/cpi/factsheets/income.htm"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
