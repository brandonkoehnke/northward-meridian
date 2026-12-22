import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import { localeAlternates } from "@/lib/locales";
import GuideTool from "./GuideTool";
const slug="foreign-transaction-atm-fee-comparison";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-foreign-transaction-atm-fee-comparison", "label": "Interactive tool"}, {"id": "detail-1", "label": "Start from the same reference amount"}, {"id": "detail-2", "label": "Separate percentage and fixed fees"}, {"id": "detail-3", "label": "Check cash-advance terms"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Start from the same reference amount"}>
      <p>{"Convert the local-currency amount to a common USD reference before comparing. Different reference exchange rates make fee percentages misleading."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate percentage and fixed fees"}>
      <p>{"Include bank and ATM operator charges after only confirmed rebates. For dynamic currency conversion compare the effective markup against the same reference rate."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check cash-advance terms"}>
      <p>{"Credit card cash advances can have separate fees and interest. Those charges are not modeled; use debit-like withdrawal quotes or compare such costs separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Additional fees = reference purchase value × purchase markup + reference cash value × cash markup + withdrawal count × net fixed ATM fees. Compare methods using the same reference exchange rate and principal amounts."}</p>
      <p>{"For $800 in purchases and $200 cash over two withdrawals, method A at 3% on both plus $5 per withdrawal costs $40 extra; method B at 0% purchases, 1% cash and $2 per withdrawal costs $6 extra."}</p>
      <p>{"Enter effective total markups relative to a single reference rate, including currency conversion and card percentage fees without double counting. Fixed fees net of confirmed rebates only. No live FX, card cash-advance interest, exchange guarantee, credit eligibility or card recommendation. For cash use a method without unmodeled cash-advance charges."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Start from the same reference amount.", "Separate percentage and fixed fees.", "Check cash-advance terms."]} />
    <KeyTakeaways id="takeaways" items={["For $800 in purchases and $200 cash over two withdrawals, method A at 3% on both plus $5 per withdrawal costs $40 extra; method B at 0% purchases, 1% cash and $2 per withdrawal costs $6 extra.", "Enter effective total markups relative to a single reference rate, including currency conversion and card percentage fees without double counting. Fixed fees net of confirmed rebates only. No live FX, card cash-advance interest, exchange guarantee, credit eligibility or card recommendation. For cash use a method without unmodeled cash-advance charges."]} />
    <Sources id="sources" sources={[{"title": "ATM operator and account-provider fees", "publisher": "CFPB", "href": "https://www.consumerfinance.gov/ask-cfpb/how-do-i-avoid-atm-fees-en-981/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
