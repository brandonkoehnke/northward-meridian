import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="debt-consolidation-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-debt-consolidation-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use actual remaining schedules"},{"id":"detail-2","label":"Count all fees exactly once"},{"id":"detail-3","label":"Compare interest and remaining balance"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use actual remaining schedules"}>
      <p>{"Use current balances, note rates and remaining level terms. Revolving card minimums may change and need a separate model."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Count all fees exactly once"}>
      <p>{"A financed fee increases principal; a cash fee changes upfront spending. Both increase borrowing cost."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare interest and remaining balance"}>
      <p>{"A smaller payment can come from a longer term. Review cash paid, cost and remaining debt before concluding that a quote is less expensive."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Compare interest accrued on both existing balances with new interest plus cash and financed fees over identical months. Optional extra payment raises the new payment to at least the initial combined existing required payment. Include ending debt and total cash paid."}</p>
      <p>{"Two existing debts totaling $10,000 and a new loan financing $200 of fees give $10,200 in new principal. Add $100 cash fees, then compare interest and balances through the same horizon."}</p>
      <p>{"Two known-term fixed-rate debts and fixed-rate replacement only. Not a credit card minimum-payment prediction, loan eligibility or debt settlement recommendation. Optional continued payment targets initial monthly obligation, not a redistributed existing-debt strategy. No prepayment penalties unless entered in fees."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use actual remaining schedules.","Count all fees exactly once.","Compare interest and remaining balance."]} />
    <KeyTakeaways id="takeaways" items={["Two existing debts totaling $10,000 and a new loan financing $200 of fees give $10,200 in new principal. Add $100 cash fees, then compare interest and balances through the same horizon.","Two known-term fixed-rate debts and fixed-rate replacement only. Not a credit card minimum-payment prediction, loan eligibility or debt settlement recommendation. Optional continued payment targets initial monthly obligation, not a redistributed existing-debt strategy. No prepayment penalties unless entered in fees."]} />
    <Sources id="sources" sources={[{"title":"Debt consolidation costs and alternatives","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/what-do-i-need-to-know-if-im-thinking-about-consolidating-my-credit-card-debt-en-1861/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
