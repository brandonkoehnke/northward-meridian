import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="15-vs-30-year-mortgage-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-15-vs-30-year-mortgage-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Compare rates from the same quote period"},{"id":"detail-2","label":"Separate required payment from voluntary extra"},{"id":"detail-3","label":"Compare debt at the same future date"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare rates from the same quote period"}>
      <p>{"A 15-year note may have a different rate. Use both quotes rather than assuming equal rates."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate required payment from voluntary extra"}>
      <p>{"The required payment is a contractual obligation; an extra payment on the longer loan can be optional if permitted."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare debt at the same future date"}>
      <p>{"Use a likely holding period and compare remaining balances. Lifetime interest is only realized if the loan remains in place until payoff."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Compute contractual level payments over 180 and 360 months. In matched mode add recurring extra principal to the lower-payment loan until both use the higher initial required payment while outstanding. Compare total interest, balance at the chosen month and payoff time."}</p>
      <p>{"At zero interest, a $240,000 mortgage has required payments of $1,333.33 over 15 years and $666.67 over 30 years. Matching the larger payment would clear either zero-rate loan in 180 months."}</p>
      <p>{"Fixed-rate end-of-month principal and interest only; excludes taxes, insurance, fees, PMI, prepayment penalties and investment returns. Extra payments assume immediate principal application. Once either loan is paid off, unused cash is not modeled as investment growth."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare rates from the same quote period.","Separate required payment from voluntary extra.","Compare debt at the same future date."]} />
    <KeyTakeaways id="takeaways" items={["At zero interest, a $240,000 mortgage has required payments of $1,333.33 over 15 years and $666.67 over 30 years. Matching the larger payment would clear either zero-rate loan in 180 months.","Fixed-rate end-of-month principal and interest only; excludes taxes, insurance, fees, PMI, prepayment penalties and investment returns. Extra payments assume immediate principal application. Once either loan is paid off, unused cash is not modeled as investment growth."]} />
    <Sources id="sources" sources={[{"title":"Compare loan estimates and borrowing costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/owning-a-home/compare/compare-loan-estimates/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
