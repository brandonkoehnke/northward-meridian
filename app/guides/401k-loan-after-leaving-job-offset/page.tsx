import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="401k-loan-after-leaving-job-offset";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-401k-loan-after-leaving-job-offset", "label": "Interactive tool"}, {"id": "detail-1", "label": "A plan loan is not automatically due everywhere when you leave"}, {"id": "detail-2", "label": "Qualified plan loan offset rules have additional conditions"}, {"id": "detail-3", "label": "Plan the cash replacement separately"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"A plan loan is not automatically due everywhere when you leave"}>
      <p>{"The repayment rules are set by the plan. Some plans permit continued payments after employment ends; others may accelerate repayment or offset the account. Ask for the loan agreement, repayment options and any actual distribution date. A balance remaining on the loan is not itself proof of a taxable distribution."}</p>
      <p>{"IRS distinguishes a plan loan offset, where the account is reduced to repay the loan, from a deemed distribution resulting from loan-rule failures. The latter generally cannot be rolled over. An eligible ordinary offset generally follows the usual 60-day rollover window."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Qualified plan loan offset rules have additional conditions"}>
      <p>{"A qualified plan loan offset (QPLO) must satisfy the statutory conditions, including a compliant loan immediately before the relevant event and offset due to plan termination or failure to meet repayment terms because of employment severance; in the severance case the offset must occur within the period ending on the first anniversary. Do not infer QPLO status solely from leaving a job."}</p>
      <p>{"A confirmed QPLO generally allows replacement through the tax-return filing due date, including applicable extensions, for the taxable year of the offset. The tool uses a confirmed due date from your administrator/tax professional; it does not calculate filing extensions, tax-year rules or disaster relief."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Plan the cash replacement separately"}>
      <p>{"If a $5,000 eligible offset occurs and you have $3,000 available, the modeled cash shortfall is $2,000. An offset does not hand you $5,000 in cash to roll over. Confirm the eligible amount and receiving account. Taxes and withholding on simultaneous cash distributions, after-tax basis and additional tax exceptions require separate advice."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Request written repayment and offset terms.", "Confirm ordinary vs qualified offset classification.", "Verify applicable deadline and rollover receipt."]} />
    <KeyTakeaways id="takeaways" items={["Ask whether payments can continue and whether the plan has actually offset the account. Only a confirmed eligible offset can be modeled for cash replacement; the qualified deadline must be verified.", "Documentary scenario screen only; no determination of tax status, withholding, statutory extension, eligibility or final tax. Confirm all terms with administrator and tax professional."]} />
    <Sources id="sources" sources={[{"title": "Plan loan offsets and qualified offsets", "publisher": "IRS", "href": "https://www.irs.gov/retirement-plans/plan-loan-offsets"}, {"title": "Rollovers of retirement plan distributions", "publisher": "IRS", "href": "https://www.irs.gov/retirement-plans/plan-participant-employee/rollovers-of-retirement-plan-and-ira-distributions"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
