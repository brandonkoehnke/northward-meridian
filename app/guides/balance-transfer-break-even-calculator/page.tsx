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

const slug="balance-transfer-break-even-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-balance-transfer-break-even-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read the transfer terms"},{"id":"detail-2","label":"Plan for the promotional deadline"},{"id":"detail-3","label":"Compare equal payment budgets"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the transfer terms"}>
      <p>{"Check whether the fee is financed and whether a minimum fee applies. Enter the promotional rate and exact months."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Plan for the promotional deadline"}>
      <p>{"An offer with no retroactive interest differs from deferred-interest financing; this calculator only models the former."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare equal payment budgets"}>
      <p>{"A transfer may still have a balance after the promotion. Review the required payoff payment and the post-promotion exposure."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Transfer fee = greater of minimum fee or balance × fee percent. Add fee to transferred balance; use promotional rate for entered months, then post-promotion rate on remaining balance. Compare interest plus fee and ending balances with existing debt at the same payment and horizon."}</p>
      <p>{"A 3% fee on $6,000 is $180. At 0% for twelve months, $515/month clears $6,180 within the promotion; $500/month leaves $180 before the post-promotion rate begins."}</p>
      <p>{"Genuine introductory interest rate, not deferred-interest financing. Monthly interest approximation, constant payments at month-end, no new purchases, penalties, credit approval, grace period or daily-balance billing. Check actual fee terms, timing and minimum payments. Positive savings is a modeled cost difference, not a directive."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the transfer terms.","Plan for the promotional deadline.","Compare equal payment budgets."]} />
    <KeyTakeaways id="takeaways" items={["A 3% fee on $6,000 is $180. At 0% for twelve months, $515/month clears $6,180 within the promotion; $500/month leaves $180 before the post-promotion rate begins.","Genuine introductory interest rate, not deferred-interest financing. Monthly interest approximation, constant payments at month-end, no new purchases, penalties, credit approval, grace period or daily-balance billing. Check actual fee terms, timing and minimum payments. Positive savings is a modeled cost difference, not a directive."]} />
    <Sources id="sources" sources={[{"title":"Debt consolidation costs and alternatives","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/what-do-i-need-to-know-if-im-thinking-about-consolidating-my-credit-card-debt-en-1861/"},{"title":"Balance transfer fees, including zero-rate offers","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/what-is-a-balance-transfer-fee-can-a-balance-transfer-fee-be-charged-on-a-zero-percent-interest-rate-offer-en-53/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
