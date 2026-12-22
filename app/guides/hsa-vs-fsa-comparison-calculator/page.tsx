import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="hsa-vs-fsa-comparison-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-hsa-vs-fsa-comparison-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Verify actual eligibility and limits"},{"id":"detail-2","label":"Enter effective tax savings separately"},{"id":"detail-3","label":"Treat unused balances differently"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Verify actual eligibility and limits"}>
      <p>{"Consult IRS Publication 969 for the applicable year and employer plan documents. Other coverage and account type can affect HSA eligibility; this tool cannot determine it."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Enter effective tax savings separately"}>
      <p>{"Payroll and direct contributions may receive different treatment. Use your estimated combined marginal savings only where applicable; employer funding is not an employee deduction."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat unused balances differently"}>
      <p>{"HSA funds remain in the account; an FSA may allow limited future use under plan rules. Count only unused funds you expect to use and are permitted to retain; the rest is modeled forfeiture."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Tax savings = employee contribution × entered effective marginal savings rate. Qualified reimbursement = min(spending, funded account). Cash cost = employee contribution − tax savings + unreimbursed spending. Economic cost = cash cost − remaining HSA balance or verified usable FSA carryover. Unused FSA funds not verified usable are modeled as forfeited."}</p>
      <p>{"With $2,000 spending, a $2,000 HSA employee contribution and $500 employer contribution, $500 remains in the HSA after reimbursement. At 25% entered tax savings, cash cost is $1,500 and modeled net economic cost is $1,000."}</p>
      <p>{"Alternative eligible accounts only, not simultaneous general-purpose FSA and HSA enrollment advice. Confirm eligibility, contribution limits, employer funding, payroll versus direct tax treatment and plan carryover/grace rules for the entered tax year. Limits are user-entered, illustrative defaults are not statutory limits. No investment returns, taxes on distributions, state rules, tax filing or legal determination. HSA and usable FSA balances are restricted assets, not ordinary cash."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Verify actual eligibility and limits.","Enter effective tax savings separately.","Treat unused balances differently."]} />
    <KeyTakeaways id="takeaways" items={["With $2,000 spending, a $2,000 HSA employee contribution and $500 employer contribution, $500 remains in the HSA after reimbursement. At 25% entered tax savings, cash cost is $1,500 and modeled net economic cost is $1,000.","Alternative eligible accounts only, not simultaneous general-purpose FSA and HSA enrollment advice. Confirm eligibility, contribution limits, employer funding, payroll versus direct tax treatment and plan carryover/grace rules for the entered tax year. Limits are user-entered, illustrative defaults are not statutory limits. No investment returns, taxes on distributions, state rules, tax filing or legal determination. HSA and usable FSA balances are restricted assets, not ordinary cash."]} />
    <Sources id="sources" sources={[{"title":"Health savings accounts and other tax-favored health plans, Publication 969","publisher":"Internal Revenue Service","href":"https://www.irs.gov/publications/p969"},{"title":"Employer tax guide to fringe benefits, Publication 15-B","publisher":"Internal Revenue Service","href":"https://www.irs.gov/publications/p15b"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
