import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="cash-vs-finance-car-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-cash-vs-finance-car-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Enter actual cash and finance prices"},{"id":"detail-2","label":"Compare all cash flows at a common date"},{"id":"detail-3","label":"Stress-test the return"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter actual cash and finance prices"}>
      <p>{"Some deals have different rebates or fees. Enter the quotes independently rather than assuming the same purchase price."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare all cash flows at a common date"}>
      <p>{"Cash retained at signing may earn a return; financing payments reduce that retained cash. Remaining debt is settled at the horizon."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Stress-test the return"}>
      <p>{"Do not treat an uncertain investment return as a guaranteed interest saving. Check a zero or negative return scenario and preserve adequate reserves."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Terminal finance advantage = (cash price − down − upfront fees) × growth factor − sum of installments accumulated from their end-month dates − ending loan balance. Compare the same vehicle; resale cancels."}</p>
      <p>{"With a $30,000 cash price, $10,000 down, a 6% note rate and zero assumed cash return, the 36-month financing scenario is about $2,643.69 more costly, including the remaining debt."}</p>
      <p>{"Opportunity return is a scenario, not a guarantee; rate may be negative. Same vehicle, equal running costs, constant return, no credit qualification, investment advice, daily accrual or tax estimate. The financing branch must still have enough actual liquidity."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter actual cash and finance prices.","Compare all cash flows at a common date.","Stress-test the return."]} />
    <KeyTakeaways id="takeaways" items={["With a $30,000 cash price, $10,000 down, a 6% note rate and zero assumed cash return, the 36-month financing scenario is about $2,643.69 more costly, including the remaining debt.","Opportunity return is a scenario, not a guarantee; rate may be negative. Same vehicle, equal running costs, constant return, no credit qualification, investment advice, daily accrual or tax estimate. The financing branch must still have enough actual liquidity."]} />
    <Sources id="sources" sources={[{"title":"Compare auto loan offers and total costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"},{"title":"Financing and leasing contract considerations","publisher":"Federal Trade Commission","href":"https://consumer.ftc.gov/articles/financing-or-leasing-car"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
