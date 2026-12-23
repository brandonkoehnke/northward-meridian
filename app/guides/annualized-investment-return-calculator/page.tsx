import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="annualized-investment-return-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-annualized-investment-return-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose comparable starting and ending values"}, {"id": "detail-2", "label": "Interpret the compound annual rate"}, {"id": "detail-3", "label": "Know when an inverse has no unique answer"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose comparable starting and ending values"}>
      <p className="[overflow-wrap:anywhere]">{"Use values of the same investment with no external deposits or withdrawals. Include distributions in the ending value only if that matches the return convention; do not add already reinvested dividends twice."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Interpret the compound annual rate"}>
      <p className="[overflow-wrap:anywhere]">{"CAGR is the constant annual compound rate that would connect two endpoints over the stated interval. It is not the arithmetic average of annual returns and says nothing about interim price fluctuations or drawdowns."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Know when an inverse has no unique answer"}>
      <p className="[overflow-wrap:anywhere]">{"With zero annual growth, equal endpoints cannot determine how many years elapsed. An ending value of zero gives total loss but cannot identify a unique elapsed duration. Use cash-flow-aware methods when there are external contributions or withdrawals."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"CAGR = expm1[ln(end/start)/years]; total return = end/start - 1. End = start*(1+r)^years; years = ln(end/start)/ln(1+r) when uniquely positive."}</p>
      <p className="[overflow-wrap:anywhere]">{"Growth from $1,000 to $1,210 over two years equals a 21% total return and a 10% compound annualized return."}</p>
      <p className="[overflow-wrap:anywhere]">{"Positive start, nonnegative end, positive time. Total loss is handled separately; inverse duration rejects zero return, equal endpoints and incompatible signs. No external cash flows, volatility, future prediction or investment recommendation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose comparable starting and ending values.", "Interpret the compound annual rate.", "Know when an inverse has no unique answer."]} />
    <KeyTakeaways id="takeaways" items={["Growth from $1,000 to $1,210 over two years equals a 21% total return and a 10% compound annualized return.", "Positive start, nonnegative end, positive time. Total loss is handled separately; inverse duration rejects zero return, equal endpoints and incompatible signs. No external cash flows, volatility, future prediction or investment recommendation."]} />
    <Sources id="sources" sources={[{"title": "Time value of money basics", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance/pages/7-2-time-value-of-money-tvm-basics"}, {"title": "Methods for solving time value of money problems", "publisher": "OpenStax", "href": "https://openstax.org/books/principles-finance-2e/pages/7-3-methods-for-solving-time-value-of-money-problems"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
