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

const slug="lease-buyout-vs-return-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:localeAlternates(guide.href),openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-lease-buyout-vs-return-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Request an all-in buyout quote"},{"id":"detail-2","label":"Separate past and future costs"},{"id":"detail-3","label":"Compare alternative transportation"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Request an all-in buyout quote"}>
      <p>{"The residual alone may not include purchase option fees, taxes or other contractual charges."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate past and future costs"}>
      <p>{"Past lease payments are not recoverable. Count mileage, wear and disposition costs only if the return quote actually requires them."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare alternative transportation"}>
      <p>{"Returning a leased vehicle does not eliminate the need for transportation; enter a realistic replacement and resale scenario."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Buyout quote = residual + taxes/fees. Forward cost = down + installments + ending balance + operating costs − resale. Return option includes separately entered return charges plus replacement forward cost."}</p>
      <p>{"A $19,000 residual plus $1,000 fees gives a $20,000 buyout. At 36 months the illustrative buyout costs $14,000 versus $15,600 for return and replacement."}</p>
      <p>{"Only enter return fees actually avoided by buying. Prior lease payments are sunk. No third-party buyout rights, tax eligibility, vehicle inspection or payoff verification. Return scenario assumes a replacement is acquired immediately."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Request an all-in buyout quote.","Separate past and future costs.","Compare alternative transportation."]} />
    <KeyTakeaways id="takeaways" items={["A $19,000 residual plus $1,000 fees gives a $20,000 buyout. At 36 months the illustrative buyout costs $14,000 versus $15,600 for return and replacement.","Only enter return fees actually avoided by buying. Prior lease payments are sunk. No third-party buyout rights, tax eligibility, vehicle inspection or payoff verification. Return scenario assumes a replacement is acquired immediately."]} />
    <Sources id="sources" sources={[{"title":"Financing and leasing contract considerations","publisher":"Federal Trade Commission","href":"https://consumer.ftc.gov/articles/financing-or-leasing-car"},{"title":"Compare auto loan offers and total costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
