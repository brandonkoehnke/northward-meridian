import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="credit-card-interest-after-paying-off-balance";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-credit-card-interest-after-paying-off-balance", "label": "Interactive tool"}, {"id": "detail-1", "label": "Why interest can appear after paying the statement balance"}, {"id": "detail-2", "label": "Model only the constant-balance interval"}, {"id": "detail-3", "label": "Ask for the exact payoff and grace-period terms"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Why interest can appear after paying the statement balance"}>
      <p>{"If you were carrying an interest-bearing balance, interest may continue accruing after the statement closing date until the payment posts. Paying the last statement balance may therefore leave unbilled interest that appears on a later statement. CFPB explains that many issuers calculate interest using daily balances and may charge different APRs for purchases, cash advances and other categories."}</p>
      <p>{"A purchase grace period changes whether interest accrues at all. Do not use this calculator for a balance known to retain its grace period or for a zero-interest promotion. Check the issuer’s agreement and billing statement."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Model only the constant-balance interval"}>
      <p>{"Divide APR as a decimal by the issuer’s daily-rate divisor, multiply by the interest-bearing principal and then by the elapsed days. For $2,000 at 24% APR using 365 days, fifteen days produces an estimated $19.73. This deliberately simple model does not compound daily interest or handle partial payments, new purchases or multiple APR buckets."}</p>
      <p>{"Use payment posting rather than the date you clicked pay. The sensitivity shows how the estimate changes if the posting interval differs by the number of days entered; it is not a guaranteed range."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Ask for the exact payoff and grace-period terms"}>
      <p>{"Request the actual current payoff amount from the issuer and ask when any residual interest will post. Check the next statement even if your online account shows zero today. If a charge is unexplained, contact the issuer promptly using the billing-dispute instructions on the statement."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Confirm the interest-bearing balance and applicable APR.", "Read the actual posting date and daily rate basis.", "Request the issuer payoff amount and review the next statement."]} />
    <KeyTakeaways id="takeaways" items={["A previously interest-bearing balance can accrue unbilled interest between statement close and payment posting. Estimate it using the issuer’s daily rate and confirm the actual payoff.", "Simple noncompounding estimate for one constant interest-bearing balance. Excludes fees, new transactions, compounding, issuer methods and grace-period determination."]} />
    <Sources id="sources" sources={[{"title": "How credit card interest is calculated", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/ask-cfpb/how-does-my-credit-card-company-calculate-the-amount-of-interest-i-owe-en-51/"}, {"title": "Credit card grace periods", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/ask-cfpb/what-is-a-grace-period-for-a-credit-card-en-47/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
