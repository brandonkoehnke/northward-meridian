import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="relocation-package-value-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-relocation-package-value-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read the actual relocation agreement"},{"id":"detail-2","label":"Estimate net payment with payroll guidance"},{"id":"detail-3","label":"Compare recurring household budgets"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the actual relocation agreement"}>
      <p>{"Check payment timing, eligible costs, reimbursements versus direct vendor payments and repayment conditions. Enter amounts that affect your cash only."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Estimate net payment with payroll guidance"}>
      <p>{"Use the employer’s verified treatment and effective tax cost; an additional gross-up entered here must be net after its own tax."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare recurring household budgets"}>
      <p>{"Use take-home income changes and ongoing cost changes over the same period. Test the contractual repayment exposure separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Net reimbursement = gross payment − gross × taxable share × entered tax cost + verified net gross-up. Initial net cash = net reimbursement − moving costs. Recurring net change = income difference − expense difference; horizon value = initial net cash + monthly change × months. Repayment scenario subtracts entered repayment amount."}</p>
      <p>{"A $10,000 taxable reimbursement with a 25% entered tax cost yields $7,500 before gross-up. Against $9,000 moving costs, upfront net cash is −$1,500; a $400 monthly surplus gives $3,300 at twelve months."}</p>
      <p>{"All tax treatment and gross-up inputs are user verified; no tax-year deduction, relocation eligibility, clawback legality or actual tax liability determination. Payment is assumed received upfront, reimbursement costs entered once, no investment return. Repayment scenario is conditional and does not assume a tax refund or probability."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the actual relocation agreement.","Estimate net payment with payroll guidance.","Compare recurring household budgets."]} />
    <KeyTakeaways id="takeaways" items={["A $10,000 taxable reimbursement with a 25% entered tax cost yields $7,500 before gross-up. Against $9,000 moving costs, upfront net cash is −$1,500; a $400 monthly surplus gives $3,300 at twelve months.","All tax treatment and gross-up inputs are user verified; no tax-year deduction, relocation eligibility, clawback legality or actual tax liability determination. Payment is assumed received upfront, reimbursement costs entered once, no investment return. Repayment scenario is conditional and does not assume a tax refund or probability."]} />
    <Sources id="sources" sources={[{"title":"Employer tax guide to fringe benefits, Publication 15-B","publisher":"Internal Revenue Service","href":"https://www.irs.gov/publications/p15b"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
