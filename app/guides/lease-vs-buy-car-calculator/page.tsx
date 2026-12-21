import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="lease-vs-buy-car-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-lease-vs-buy-car-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Read the due-at-signing breakdown"},{"id":"detail-2","label":"Use total mileage for the term"},{"id":"detail-3","label":"Account for the loan at return date"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the due-at-signing breakdown"}>
      <p>{"First payment and refundable security deposits are different from nonrefundable fees. Enter the full periodic payment separately."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use total mileage for the term"}>
      <p>{"Do not compare a three-year expected mileage with a one-year allowance. Include disposition and estimated excess wear."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Account for the loan at return date"}>
      <p>{"A purchased vehicle has resale proceeds and may still have a loan. Subtract equity, not gross resale without debt."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Lease cost = nonrefundable upfront + every scheduled payment + excess miles × fee + disposition/wear + running costs. Purchase cost = down + paid installments + outstanding loan + running costs − resale."}</p>
      <p>{"36 payments of $350 plus $2,000 upfront, $1,500 mileage and $500 return fees give $16,600 before operating costs. The purchase example costs $10,000 before operating costs."}</p>
      <p>{"One completed lease and equal purchase horizon only. Enter all taxes and fees; exclude refundable deposit and the first payment from upfront to avoid double counting. Excludes early termination, buyout and financing qualification."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the due-at-signing breakdown.","Use total mileage for the term.","Account for the loan at return date."]} />
    <KeyTakeaways id="takeaways" items={["36 payments of $350 plus $2,000 upfront, $1,500 mileage and $500 return fees give $16,600 before operating costs. The purchase example costs $10,000 before operating costs.","One completed lease and equal purchase horizon only. Enter all taxes and fees; exclude refundable deposit and the first payment from upfront to avoid double counting. Excludes early termination, buyout and financing qualification."]} />
    <Sources id="sources" sources={[{"title":"Financing and leasing contract considerations","publisher":"Federal Trade Commission","href":"https://consumer.ftc.gov/articles/financing-or-leasing-car"},{"title":"Compare auto loan offers and total costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
