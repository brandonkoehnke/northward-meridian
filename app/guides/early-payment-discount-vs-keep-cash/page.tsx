import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="early-payment-discount-vs-keep-cash";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-early-payment-discount-vs-keep-cash", "label": "Interactive tool"}, {"id": "detail-1", "label": "Translate the invoice terms"}, {"id": "detail-2", "label": "Compare the actual funding interval"}, {"id": "detail-3", "label": "Liquidity can override a discount"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Translate the invoice terms"}>
      <p>{"2/10 net 30 commonly means 2% off if paid by day 10, otherwise the full amount by day 30. The discount is calculated on the invoice amount; the implied return on paying early is the discount divided by the discounted payment, annualized on a 365-day simple basis. That annualized figure is not a guaranteed investment return."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare the actual funding interval"}>
      <p>{"If the discounted invoice is $9,800 and you pay 20 days early, calculate the opportunity cost of cash used and any short-term borrowing needed to preserve your buffer. Include actual fixed funding fees. This model assumes constant simple rates and repayment at the original due date."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Liquidity can override a discount"}>
      <p>{"A positive modeled benefit does not make a payment feasible if it prevents payroll or other obligations. Use a cash forecast, confirm the discount eligibility and available credit, and account for other liabilities. This is an invoice scenario, not a lending or investment recommendation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Verify the exact payment terms and dates.", "Enter actual cash available, required reserve and financing terms.", "Confirm the supplier applies the discount before paying."]} />
    <KeyTakeaways id="takeaways" items={["Compare invoice discount savings, the implied annualized rate, funding costs and the business’s minimum cash buffer.", "Illustrative simple-interest comparison; does not model taxes, compounding, cash-flow forecasts or credit eligibility."]} />
    <Sources id="sources" sources={[{"title": "Effective annual rate on cash discounts", "publisher": "Journal of Accounting Education", "href": "https://doi.org/10.1016/S0748-5751(00)00005-1"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
