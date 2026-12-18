import type { Metadata } from 'next';
import GuideLayout from '@/app/components/article/GuideLayout';
import GuideSection from '@/app/components/article/GuideSection';
import DecisionChecklist from '@/app/components/article/DecisionChecklist';
import KeyTakeaways from '@/app/components/article/KeyTakeaways';
import Sources from '@/app/components/article/Sources';
import RelatedDecisions from '@/app/components/article/RelatedDecisions';
import { getGuideBySlug } from '@/lib/guides';
import GuideTool from './GuideTool';
const slug = "mortgage-cash-flow-calculator";
const guide = (() => { const found = getGuideBySlug(slug); if (!found) throw new Error('Missing guide: ' + slug); return found; })();
const site = 'https://www.northwardmeridian.com', url = site + guide.href, published = '2026-12-18';
export const metadata: Metadata = { title: guide.title, description: guide.description, alternates: { canonical: url }, openGraph: { type: 'article', title: guide.title, description: guide.description, url, siteName: 'Northward Meridian', publishedTime: published, modifiedTime: guide.lastModified, locale: 'en_US' }, twitter: { card: 'summary', title: guide.title, description: guide.description } };
const structuredData = { '@context': 'https://schema.org', '@type': 'Article', headline: guide.title, description: guide.description, datePublished: published, dateModified: guide.lastModified, mainEntityOfPage: url, inLanguage: 'en', author: { '@type': 'Organization', name: 'Northward Meridian', url: site + '/about' }, publisher: { '@type': 'Organization', name: 'Northward Meridian', url: site } };
const sections = [
  {
    "id": "nm-mortgage-cash-flow-calculator",
    "label": "Interactive calculator"
  },
  {
    "id": "payment",
    "label": "Separate the loan from the housing budget"
  },
  {
    "id": "formula",
    "label": "How the fixed mortgage payment is calculated"
  },
  {
    "id": "costs",
    "label": "Why the entire cash requirement can change"
  },
  {
    "id": "pmi",
    "label": "PMI and extra principal"
  },
  {
    "id": "horizon",
    "label": "Compare housing cash before and after payoff"
  },
  {
    "id": "limits",
    "label": "What to verify before using the estimate"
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
    <GuideSection id="payment" eyebrow="Understand the comparison" title={"Separate the loan from the housing budget"}>
      <p>{"A fixed-rate mortgage payment of principal and interest repays the borrowed money and pays interest. Property taxes, homeowners insurance and mortgage insurance may be collected through escrow, while HOA dues may be billed separately. A housing budget should include these costs regardless of who collects them. A maintenance reserve is a separate cash allocation, not a bill or a prediction of repair costs."}</p>
      <p>{"Enter purchase price and down payment in dollars to calculate principal, or enter the remaining loan directly. A cash purchase or a zero current balance has no debt payment. For a purchase, initial cash includes the down payment and any other upfront cash you enter; for an existing balance, historical purchase cash is unknown and excluded. Use your Loan Estimate and actual tax and insurance quotes rather than assuming costs from the house price."}</p>
    </GuideSection>
    <GuideSection id="formula" eyebrow="Understand the comparison" title={"How the fixed mortgage payment is calculated"}>
      <p>{"For principal P, monthly note rate r (annual note rate divided by 12) and remaining term n in months, the scheduled payment is P × r / [1 − (1+r)^(-n)]. When the rate is zero, it is P/n. Do not substitute a borrowing APR that includes loan fees. The model accrues monthly interest on the opening balance and caps actual payments at the amount owed."}</p>
      <p>{"For a $240,000 loan at a 6% annual note rate over 360 months, the unrounded regular payment is approximately $1,438.92126. Adding $300 monthly property tax, $100 insurance, $75 mortgage insurance and $50 HOA gives $1,963.92 before reserves or extra principal. This is an illustrative premium, not an assertion that PMI is owed on a particular loan."}</p>
    </GuideSection>
    <GuideSection id="costs" eyebrow="Understand the comparison" title={"Why the entire cash requirement can change"}>
      <p>{"Annual property tax and homeowners insurance are divided by twelve for a smooth monthly budget. Actual bills may arrive on a different schedule; an escrow shortage can change the amount due to a servicer independently of this projection. HOA and reserve inputs are monthly amounts. Enter zero for costs that do not apply. Do not enter the same expense twice."}</p>
      <p>{"Advanced assumptions let you change tax, insurance, HOA and reserve costs separately once each twelve-month block is complete. Month 13 is the first changed month. The rates are assumptions, including the possibility of lower costs, not inflation or property-tax forecasts. The annual schedule groups monthly values; a partial final year is explicitly identified."}</p>
    </GuideSection>
    <GuideSection id="pmi" eyebrow="Understand the comparison" title={"PMI and extra principal"}>
      <p>{"The entered monthly mortgage insurance premium is charged through the selected last month or the payoff month, whichever comes first. A last month of zero means no premium. This is only a cash-flow assumption; the calculator does not infer statutory cancellation rights or eligibility from equity, appreciation or loan-to-value. See the related PMI threshold guide for a narrower decision."}</p>
      <p>{"Extra principal is applied after the regular payment and capped at remaining debt plus interest. Regular principal and interest are not recast after extra payments. Check that your servicer applies additional cash to principal, and check prepayment terms. Taxes, insurance, HOA and reserve allocations never reduce principal."}</p>
    </GuideSection>
    <GuideSection id="horizon" eyebrow="Understand the comparison" title={"Compare housing cash before and after payoff"}>
      <p>{"The projection horizon is separate from the mortgage term. Once debt is cleared, scheduled debt cash and modeled mortgage insurance stop, while property taxes, insurance, HOA and reserve continue. The first-month cash requirement may therefore differ substantially from later months. A cash purchase still has ongoing ownership expenses."}</p>
      <p>{"Cumulative principal repaid is not a borrowing expense, and maintenance reserves are not assumed to have been spent. The model shows recurring outflow before reserves, reserves, total housing cash requirement and initial cash separately. The cumulative expense measure contains interest and entered recurring costs, excluding principal, upfront costs and reserves. No property resale or home equity projection is implied."}</p>
    </GuideSection>
    <GuideSection id="limits" eyebrow="Method and scope" title={"What to verify before using the estimate"}>
      <p>{"This is a fixed-rate monthly model, not a lender statement, escrow analysis or mortgage underwriting tool. It excludes variable-rate resets, balloon payments, daily interest, taxes on transactions, closing costs you do not enter, utilities, repairs you do not model, penalties, refinancing and tax deductions. A smooth modeled cash schedule is not a guarantee of what a lender will collect."}</p>
      <p>{"Check the actual loan terms, local tax assessment, insurance quote, mortgage insurance rules and HOA documents. Consider separately available emergency savings and repair risk. Use the loan planner for detailed one-off extra payments, the mortgage points guide for quote comparisons and the extra mortgage payment versus investment calculator for matched-budget alternatives."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use a fixed note interest rate and a remaining term consistent with the loan quote.", "Enter taxes and homeowners insurance annually; enter PMI, HOA and reserves monthly.", "Set a manual PMI stop only if appropriate for the scenario and check actual servicer requirements.", "Compare initial cash, recurring cash and recurring expense separately over a realistic horizon."]} />
    <KeyTakeaways id="takeaways" items={["The scheduled P&I payment is not the entire housing budget.", "Ownership costs continue after payoff, and principal and reserve allocations are distinct from expenses.", "Modeled expense changes and PMI stop dates are assumptions, not contract or eligibility determinations."]} />
    <Sources id="sources" sources={[
  {
    "title": "Principal and interest versus total monthly mortgage payment",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/on-a-mortgage-whats-the-difference-between-my-principal-and-interest-payment-and-my-total-monthly-payment-en-1941/"
  },
  {
    "title": "How mortgage lenders calculate monthly payments",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/how-do-mortgage-lenders-calculate-monthly-payments-en-1965/"
  },
  {
    "title": "Costs that come with taking out a mortgage",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/what-costs-come-with-taking-out-a-mortgage-en-153/"
  },
  {
    "title": "What is a prepayment penalty?",
    "publisher": "Consumer Financial Protection Bureau",
    "href": "https://www.consumerfinance.gov/ask-cfpb/what-is-a-prepayment-penalty-en-1957/"
  }
]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
