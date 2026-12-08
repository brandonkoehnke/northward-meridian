import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="mortgage-discount-points-break-even";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-mortgage-discount-points-break-even", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use actual lender quotes, not a points-to-rate rule"}, {"id": "detail-2", "label": "Compare the cost if you leave before maturity"}, {"id": "detail-3", "label": "Consider uncertain time horizons"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use actual lender quotes, not a points-to-rate rule"}>
      <p>{"A discount point equals one percent of the loan amount. CFPB explains that points can buy a lower rate and lender credits can reduce upfront costs in exchange for a higher rate. The rate reduction per point is not fixed; compare actual Loan Estimates for the same loan amount, structure, term and date."}</p>
      <p>{"Include relevant cash-paid nonrefundable costs, minus lender credits. Exclude identical prepaid taxes, insurance and escrow deposits from the comparison or reconcile them separately. If points are financed, the balances differ and this particular model is not appropriate."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare the cost if you leave before maturity"}>
      <p>{"The simple monthly-payment crossover divides the extra cash upfront by the payment reduction; it ignores different principal balances. A common exit date compares upfront costs plus interest paid through that month. Principal paid builds equity; counting the remaining principal at payoff is equivalent to this interest-only cost comparison for the same initial balance."}</p>
      <p>{"For example, a $200,000 fixed-rate loan at 6% versus 5.5% has about a $63.52 monthly principal-and-interest difference. Paying $4,000 extra therefore has an approximately 63-month payment-only break-even, but the common-exit cost can differ because amortization changes."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Consider uncertain time horizons"}>
      <p>{"Compare short, likely and long holding periods. The model ignores tax effects, time value of money, extra principal, changes to mortgage insurance and refinance costs. Ask for an updated quote if the rate or lender credits change."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Request same-day comparable quotes.", "Compare cash costs and balances at your likely exit.", "Repeat for shorter and longer holding periods."]} />
    <KeyTakeaways id="takeaways" items={["Compare the actual rate and net cash costs of two same-structure quotes at your likely exit date, including the difference in remaining principal.", "Same loan principal and term, cash-paid costs, fixed rates, on-time monthly payments, no taxes, prepayments or discounting. Signed savings favor B when positive."]} />
    <Sources id="sources" sources={[{"title": "How should I use lender credits and points?", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/ask-cfpb/how-should-i-use-lender-credits-and-points-also-called-discount-points-en-136/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
