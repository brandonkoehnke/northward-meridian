import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="car-down-payment-vs-cash-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-car-down-payment-vs-cash-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Set a reserve target first"},{"id":"detail-2","label":"Get actual rate quotes"},{"id":"detail-3","label":"Compare interest with liquidity"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Set a reserve target first"}>
      <p>{"Include the cash you want to retain for other obligations, repairs and emergencies. The target is not selected by the calculator."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Get actual rate quotes"}>
      <p>{"Down payment may affect the offered rate; enter it separately for each scenario."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare interest with liquidity"}>
      <p>{"A larger payment today reduces principal, but also reduces available cash. Payment affordability and cash reserves are distinct questions."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Remaining cash = available cash − down payment. Loan amount = price − down payment. Compute full fixed-term monthly payment and total interest for each entered rate."}</p>
      <p>{"On a $30,000 car with $18,000 available, a $5,000 down payment leaves $13,000 cash; $12,000 down leaves $6,000, below a $10,000 reserve target. With the illustrative 6% and 5.5% note rates, lifetime interest is about $3,999 and $2,629 respectively."}</p>
      <p>{"No investment return, assumed rate discount, loan approval or reserve recommendation. Negative remaining cash means the stated scenario requires additional funds; the reserve target is your own."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Set a reserve target first.","Get actual rate quotes.","Compare interest with liquidity."]} />
    <KeyTakeaways id="takeaways" items={["On a $30,000 car with $18,000 available, a $5,000 down payment leaves $13,000 cash; $12,000 down leaves $6,000, below a $10,000 reserve target. With the illustrative 6% and 5.5% note rates, lifetime interest is about $3,999 and $2,629 respectively.","No investment return, assumed rate discount, loan approval or reserve recommendation. Negative remaining cash means the stated scenario requires additional funds; the reserve target is your own."]} />
    <Sources id="sources" sources={[{"title":"Down payment and amount financed","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-does-a-down-payment-affect-my-auto-loan-en-773/"},{"title":"Compare auto loan offers and total costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
