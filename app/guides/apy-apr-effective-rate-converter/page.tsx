import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "apy-apr-effective-rate-converter";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-apy-apr-effective-rate-converter",
    "label": "Interactive calculator"
  },
  {
    "id": "rate-basis",
    "label": "Nominal interest and effective annual yield are different"
  },
  {
    "id": "worked-example",
    "label": "Convert in both directions"
  },
  {
    "id": "frequency",
    "label": "Compounding frequency and a one-year balance"
  },
  {
    "id": "borrowing",
    "label": "Why APR is not just a compound-interest conversion"
  },
  {
    "id": "boundaries",
    "label": "What the converter includes and excludes"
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
    <GuideSection id="rate-basis" eyebrow="Understand the units" title="Nominal interest and effective annual yield are different">
      <p>{"A nominal annual rate is the interest rate before accounting for reinvestment within the year. For equal compounding periods, divide the nominal annual rate by the number of periods, then apply that periodic rate repeatedly. An effective annual yield expresses the resulting growth over one full year. The two measures agree when interest compounds annually or the rate is zero."}</p>
      <p>{"The Consumer Financial Protection Bureau’s Regulation DD appendix explains how deposit APY reflects interest earned and annualization. Actual account disclosures can use term length, day-count rules and specific assumptions. The converter is the simplified equal-period case, not a reconstruction of every bank disclosure. For a deposit, check the published APY, account fees, balance requirements and whether rates may change."}</p>
    </GuideSection>
    <GuideSection id="worked-example" eyebrow="Worked example" title="Convert in both directions">
      <p>{"With a synthetic nominal annual rate of 12% compounded monthly, the monthly rate is 0.12 / 12 = 0.01. The effective annual yield is (1.01)^12 − 1, or approximately 12.682503%. A $10,000 balance retained at that rate for one year grows to $11,268.25. No additions, withdrawals, fees or taxes are included."}</p>
      <p>{"In reverse, if the effective annual yield is known, take the nth root of one plus the yield, subtract one, and multiply by n to recover the nominal annual rate under the selected frequency. For example, an effective 5% yield with quarterly compounding implies a nominal annual rate of approximately 4.908894%. That nominal rate is conditional on four equal compounding periods, not a borrowing APR."}</p>
    </GuideSection>
    <GuideSection id="frequency" eyebrow="Compare the same nominal rate" title="Compounding frequency and a one-year balance">
      <p>{"The comparison table holds the nominal rate fixed while changing the number of equal periods per year: annual, semiannual, quarterly, monthly, weekly or daily on a 365-period basis. It answers what the same nominal rate would imply under different mathematical compounding conventions. If you entered an effective yield, the converter first derives its nominal counterpart at the selected frequency, then holds that nominal rate fixed for the table."}</p>
      <p>{"Comparing two advertised APYs normally does not require converting both to nominal rates. They already express annualized yield under their disclosure assumptions. However, fees, introductory rates, maximum eligible balances and withdrawal restrictions can affect actual dollars earned. Use the account terms rather than interpreting the highest modeled compounding frequency as an available offer."}</p>
    </GuideSection>
    <GuideSection id="borrowing" eyebrow="Separate borrowing costs" title="Why APR is not just a compound-interest conversion">
      <p>{"For a loan, the stated interest rate applies to the debt under its contract. CFPB explains that a disclosed annual percentage rate also reflects additional charges under applicable disclosure rules. The exact treatment of fees, payment dates and types of credit can vary. Do not treat a quoted loan APR as the note rate or automatically transform it into a deposit APY."}</p>
      <p>{"The borrowing mode here solves the yield of one positive initial net receipt followed by equal positive end-of-month payments. This is a simplified time-value-of-money calculation. A fee paid at origination reduces net proceeds; a financed fee instead increases the modeled loan balance. In the financed case, enter the full payment including repayment of the financed fee. The model does not infer a lender’s fee classification, statutory APR or daily interest convention."}</p>
      <p>{"Take $1,200 before fees and twelve $100 payments. Without a fee, total payments equal net proceeds and the modeled yield is zero. With a $60 upfront cash fee, net proceeds are $1,140 while scheduled payments remain $1,200. The implied monthly yield is positive. If that $60 fee is financed instead, the modeled debt balance is $1,260 and the initial net receipt remains $1,200; the entered payments must account for the larger balance."}</p>
    </GuideSection>
    <GuideSection id="boundaries" eyebrow="Use the result carefully" title="What the converter includes and excludes">
      <p>{"For equal positive payments, discounted present value decreases as the monthly yield increases. The calculator searches the bounded interval from zero to 100% per month and verifies the answer by discounting the same payments back to the entered net receipt. If the payment stream cannot cover the modeled face balance, net proceeds are nonpositive or the yield is outside the supported range, no result is displayed. The result is an annualized modeled borrowing yield, never a legally disclosed APR."}</p>
      <p>{"Use the loan amortization planner for a contractual repayment schedule and extra payments, and the savings goal planner for recurring deposits. For interest rates on a real account or loan, use the actual disclosures and terms. No live rates, tiered deposits, fees in deposit mode, variable interest, tax treatment, irregular installments or balloon payments are modeled."}</p>
      <p>{"All inputs stay in browser page memory. Fixed public example links carry only an approved identifier; explicit downloads, copies and prints contain the figures you enter. Nominal-rate inputs are bounded to 0–100% and effective-yield inputs to 0–200%; the inverse or frequency comparison may yield a rate outside the other mode’s input range. Amounts and rates are rounded for display; exported numeric values retain model precision."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Identify whether the quoted number is a nominal rate, effective APY or disclosed borrowing APR.", "For the equal-period conversion, select the frequency and compare on a common basis.", "For borrowing, enter actual net receipt assumptions and equal payments including any financed fee.", "Check real product disclosures; do not use the modeled yield as a statutory APR."]} />
    <KeyTakeaways id="takeaways" items={["Nominal rates and effective yields are not interchangeable without compounding assumptions.", "The same nominal rate can imply different effective yields at different compounding frequencies.", "Modeled equal-payment borrowing yield includes the entered cash flows but is not a statutory APR."]} />
    <Sources id="sources" sources={[
  {
    "title": "CFPB Regulation DD Appendix A: Annual Percentage Yield Calculation",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/rules-policy/regulations/1030/a/"
  },
  {
    "title": "CFPB: Difference between a loan interest rate and APR",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/what-is-the-difference-between-a-loan-interest-rate-and-the-apr-en-733/"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
