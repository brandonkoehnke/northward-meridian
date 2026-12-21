import type { Metadata } from "next";
import { localeAlternates } from "@/lib/locales";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="job-offer-total-compensation-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-job-offer-total-compensation-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Separate cash and benefits"},{"id":"detail-2","label":"Count time consistently"},{"id":"detail-3","label":"Account for out-of-pocket work expenses"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Separate cash and benefits"}>
      <p>{"Use the offer letter and plan terms, value employer benefits consistently, and treat discretionary bonus as a scenario."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Count time consistently"}>
      <p>{"Enter paid weeks including paid leave; subtract paid days off only from working time. Use actual round-trip time on commuting days averaged across workdays."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Account for out-of-pocket work expenses"}>
      <p>{"Enter annual commuting, parking or other incremental costs. The gross-value-per-hour metric is not after-tax take-home pay."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Hourly annual base = hourly rate × paid hours/week × paid weeks. Assume five equal workdays per paid week; actual worked hours = weekly hours × (paid weeks − paid days off / 5). Total time includes round-trip commute on actual workdays. Gross compensation = base + bonus + entered employer benefit value; subtract work expenses for modeled value."}</p>
      <p>{"An $85,000 salary with $5,000 bonus and $5,000 employer benefit value has $95,000 of modeled gross compensation before $3,000 in work expenses. Paid days off reduce time worked, not the salary again."}</p>
      <p>{"Five-day regular workweek, no overtime classification, tax calculation, statutory benefits, vesting or job guarantee. Salary is the actual annual base for entered schedule; hourly pay assumes entered hours are paid at the stated blended rate including any overtime allowance. Employer benefits are not spendable cash. Enter one comparable value for each benefit; do not count paid leave as extra salary."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Separate cash and benefits.","Count time consistently.","Account for out-of-pocket work expenses."]} />
    <KeyTakeaways id="takeaways" items={["An $85,000 salary with $5,000 bonus and $5,000 employer benefit value has $95,000 of modeled gross compensation before $3,000 in work expenses. Paid days off reduce time worked, not the salary again.","Five-day regular workweek, no overtime classification, tax calculation, statutory benefits, vesting or job guarantee. Salary is the actual annual base for entered schedule; hourly pay assumes entered hours are paid at the stated blended rate including any overtime allowance. Employer benefits are not spendable cash. Enter one comparable value for each benefit; do not count paid leave as extra salary."]} />
    <Sources id="sources" sources={[{"title":"Employer Costs for Employee Compensation; wage and benefit categories","publisher":"U.S. Bureau of Labor Statistics","href":"https://www.bls.gov/ecec/home.htm"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
