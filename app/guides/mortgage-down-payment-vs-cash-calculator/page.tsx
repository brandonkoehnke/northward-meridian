import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="mortgage-down-payment-vs-cash-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-mortgage-down-payment-vs-cash-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Compare the same property and quoted terms"},{"id":"detail-2","label":"Check cash left after closing"},{"id":"detail-3","label":"Compare total borrowing cost and equity"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare the same property and quoted terms"}>
      <p>{"Rates, fees and insurance can differ by loan-to-value ratio; use actual quotes, not a universal PMI rule."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Check cash left after closing"}>
      <p>{"Include closing costs and a reserve floor. A negative cash balance is a funding shortfall, not an automatically financed amount."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare total borrowing cost and equity"}>
      <p>{"A bigger down payment is not itself an expense; it reduces principal. Compare interest, fees, insurance and remaining loan separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Each loan principal = price − down payment. Cash after closing = available cash − down payment − closing costs. Horizon borrowing cost = interest + closing costs + mortgage insurance paid during the lesser of entered duration, term and horizon. Compare remaining debt and liquidity separately."}</p>
      <p>{"On a $300,000 home, $30,000 and $60,000 down payments leave $52,000 and $22,000 of the entered cash after $8,000 closing costs each. The lower down payment retains $30,000 more liquid cash before financing effects."}</p>
      <p>{"Fixed-rate schedules and entered flat mortgage insurance amounts/durations only. No PMI cancellation or approval determination; distinguish nonrecoverable fees from refundable/prepaid escrow funds when entering closing costs. No tax, appreciation, savings yield, investment advice or other housing costs; they are outside this comparison."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare the same property and quoted terms.","Check cash left after closing.","Compare total borrowing cost and equity."]} />
    <KeyTakeaways id="takeaways" items={["On a $300,000 home, $30,000 and $60,000 down payments leave $52,000 and $22,000 of the entered cash after $8,000 closing costs each. The lower down payment retains $30,000 more liquid cash before financing effects.","Fixed-rate schedules and entered flat mortgage insurance amounts/durations only. No PMI cancellation or approval determination; distinguish nonrecoverable fees from refundable/prepaid escrow funds when entering closing costs. No tax, appreciation, savings yield, investment advice or other housing costs; they are outside this comparison."]} />
    <Sources id="sources" sources={[{"title":"Determine your down payment and cash to close","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/owning-a-home/prepare/determine-your-down-payment/"},{"title":"Compare loan estimates and borrowing costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/owning-a-home/compare/compare-loan-estimates/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
