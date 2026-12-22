import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="comfortable-home-affordability-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-comfortable-home-affordability-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Start with net household income"},{"id":"detail-2","label":"Set the reserve before the down payment"},{"id":"detail-3","label":"Iterate on the actual house quote"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Start with net household income"}>
      <p>{"Use reliable after-tax income and include nonhousing obligations, irregular spending and savings commitments."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Set the reserve before the down payment"}>
      <p>{"Subtract closing and moving expenses plus money you intend to retain. Do not count earmarked funds twice."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Iterate on the actual house quote"}>
      <p>{"Property-specific tax, insurance and PMI may increase with price; a model using fixed inputs is not an appraisal or loan eligibility calculation."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Housing budget = take-home income − non-housing expenses − savings buffer. Principal-and-interest room = housing budget − entered other housing costs. Affordable principal = payment room / level-payment factor for the quoted term and note rate. Add available down payment after retaining reserve and closing cash."}</p>
      <p>{"With $2,500 of monthly housing room and $700 of other housing costs, $1,800 remains for principal and interest. At zero interest for 240 months, this finances $432,000; a $40,000 available down payment gives a $472,000 illustrative ceiling."}</p>
      <p>{"Budget estimate, not underwriting, lender approval, DTI or purchase recommendation. Property tax, insurance, PMI and maintenance are fixed inputs; update them for the actual property and quote. Cash shortfalls and monthly deficits are flagged separately. No assumed tax deduction, appreciation or rate forecast."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Start with net household income.","Set the reserve before the down payment.","Iterate on the actual house quote."]} />
    <KeyTakeaways id="takeaways" items={["With $2,500 of monthly housing room and $700 of other housing costs, $1,800 remains for principal and interest. At zero interest for 240 months, this finances $432,000; a $40,000 available down payment gives a $472,000 illustrative ceiling.","Budget estimate, not underwriting, lender approval, DTI or purchase recommendation. Property tax, insurance, PMI and maintenance are fixed inputs; update them for the actual property and quote. Cash shortfalls and monthly deficits are flagged separately. No assumed tax deduction, appreciation or rate forecast."]} />
    <Sources id="sources" sources={[{"title":"Decide how much to spend on a home","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/owning-a-home/prepare/decide-how-much-you-want-spend/"},{"title":"Determine your down payment and cash to close","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/owning-a-home/prepare/determine-your-down-payment/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
