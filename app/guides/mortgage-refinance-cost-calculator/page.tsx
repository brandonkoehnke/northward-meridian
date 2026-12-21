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

const slug="mortgage-refinance-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-mortgage-refinance-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Compare the payoff and fee treatment"},{"id":"detail-2","label":"Choose your expected holding horizon"},{"id":"detail-3","label":"Check cost crossover and liquidity"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare the payoff and fee treatment"}>
      <p>{"Distinguish nonrecoverable points and origination costs from escrow deposits or prepayments; avoid counting the same fee both in cash and in principal."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose your expected holding horizon"}>
      <p>{"A longer term can lower payment but leave more debt. Compare interest and fees through the anticipated sale or refinance month."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check cost crossover and liquidity"}>
      <p>{"The first crossover may occur later than the cash-payment break-even. Upfront cash requirements and monthly cash flow are separate considerations."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Use level-payment amortization at each quoted note rate. Borrowing cost through the horizon = interest accrued + nonrecoverable refinance fees; cash paid plus ending balance minus starting principal reconciles to this cost. Find the first month cumulative refinance interest savings cover both fee types, if any."}</p>
      <p>{"For $200,000 outstanding, $3,000 cash fees and $2,000 rolled fees, the refinance starts with $202,000 principal and $5,000 total fees. Compare actual accrued interest and unpaid principal at the same horizon, not payment savings alone."}</p>
      <p>{"Fixed-rate monthly end-period schedules only; no cash-out, escrow refunds, mortgage insurance changes, taxes, rate prediction or lender approval. Use payoff quote and only incremental nonrecoverable fees. Break-even is first modeled cost crossover, not a guarantee it remains favorable."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare the payoff and fee treatment.","Choose your expected holding horizon.","Check cost crossover and liquidity."]} />
    <KeyTakeaways id="takeaways" items={["For $200,000 outstanding, $3,000 cash fees and $2,000 rolled fees, the refinance starts with $202,000 principal and $5,000 total fees. Compare actual accrued interest and unpaid principal at the same horizon, not payment savings alone.","Fixed-rate monthly end-period schedules only; no cash-out, escrow refunds, mortgage insurance changes, taxes, rate prediction or lender approval. Use payoff quote and only incremental nonrecoverable fees. Break-even is first modeled cost crossover, not a guarantee it remains favorable."]} />
    <Sources id="sources" sources={[{"title":"Compare loan estimates and borrowing costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/owning-a-home/compare/compare-loan-estimates/"},{"title":"Determine your down payment and cash to close","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/owning-a-home/prepare/determine-your-down-payment/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
