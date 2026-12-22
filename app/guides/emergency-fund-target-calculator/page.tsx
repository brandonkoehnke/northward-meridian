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

const slug="emergency-fund-target-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-emergency-fund-target-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use essential rather than normal spending"},{"id":"detail-2","label":"Stress-test income assumptions"},{"id":"detail-3","label":"Choose a separate shock allowance"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use essential rather than normal spending"}>
      <p>{"Include minimum contractual obligations, insurance and irregular costs normalized to a month."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Stress-test income assumptions"}>
      <p>{"Use only dependable net income during the disruption; rerun with zero income if it could disappear."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Choose a separate shock allowance"}>
      <p>{"Set a cash buffer for one-time costs and choose low and high runway targets based on your household risks rather than a universal threshold."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Essential costs = sum of entered essentials. Net monthly cash burn = max(0, essentials − reliable income). Reserve target = one-time shock amount + burn × target months. Runway = remaining cash after shock reserve / positive burn; savings months are rounded up."}</p>
      <p>{"At $3,000 of essential monthly costs, no continuing income and $2,000 reserved for a separate shock, a six-month target is $20,000. $12,000 in cash covers the shock reserve and about 3.33 months of ongoing expenses."}</p>
      <p>{"No universal reserve requirement, benefits forecast, investment recommendation or guarantee. Count only liquid available cash and reliably available after-tax income; other earmarked savings are excluded. One-time reserve must not duplicate monthly costs."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use essential rather than normal spending.","Stress-test income assumptions.","Choose a separate shock allowance."]} />
    <KeyTakeaways id="takeaways" items={["At $3,000 of essential monthly costs, no continuing income and $2,000 reserved for a separate shock, a six-month target is $20,000. $12,000 in cash covers the shock reserve and about 3.33 months of ongoing expenses.","No universal reserve requirement, benefits forecast, investment recommendation or guarantee. Count only liquid available cash and reliably available after-tax income; other earmarked savings are excluded. One-time reserve must not duplicate monthly costs."]} />
    <Sources id="sources" sources={[{"title":"Building an emergency fund","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
