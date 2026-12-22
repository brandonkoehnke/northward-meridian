import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="auto-loan-term-comparison-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-auto-loan-term-comparison-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Compare three written offers"},{"id":"detail-2","label":"Consider both payment and lifetime cost"},{"id":"detail-3","label":"Check equity separately"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare three written offers"}>
      <p>{"The annual note rate may differ by term. The disclosed APR includes certain fees, so do not substitute it for a different note rate."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Consider both payment and lifetime cost"}>
      <p>{"A lower monthly payment can leave debt outstanding for longer. Inspect debt at your expected sale date."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check equity separately"}>
      <p>{"Use an entered resale estimate at the same month. Negative equity is a potential cash requirement, not a predicted value."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"The existing level-payment schedule computes monthly installment, total interest and ending principal; horizon equity = entered resale − balance. Lifetime and horizon cash flows are separate."}</p>
      <p>{"At a 6% annual note rate on $25,200, monthly payments are about $487.19, $417.64 and $368.14 for 60, 72 and 84 months. Lifetime interest rises from $4,031.20 to $5,723.39."}</p>
      <p>{"Enter contractual annual note rates, not fee-inclusive APR unless identical. No daily accrual, financed-fee estimation, rounding to lender installments, credit qualification or guaranteed resale. All examples are synthetic."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare three written offers.","Consider both payment and lifetime cost.","Check equity separately."]} />
    <KeyTakeaways id="takeaways" items={["At a 6% annual note rate on $25,200, monthly payments are about $487.19, $417.64 and $368.14 for 60, 72 and 84 months. Lifetime interest rises from $4,031.20 to $5,723.39.","Enter contractual annual note rates, not fee-inclusive APR unless identical. No daily accrual, financed-fee estimation, rounding to lender installments, credit qualification or guaranteed resale. All examples are synthetic."]} />
    <Sources id="sources" sources={[{"title":"Compare auto loan offers and total costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"},{"title":"Down payment and amount financed","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-does-a-down-payment-affect-my-auto-loan-en-773/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
