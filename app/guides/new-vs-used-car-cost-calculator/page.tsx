import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="new-vs-used-car-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-new-vs-used-car-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Compare vehicles in similar use"},{"id":"detail-2","label":"Account for depreciation and debt"},{"id":"detail-3","label":"Inspect used vehicles independently"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare vehicles in similar use"}>
      <p>{"A lower sticker price may come with different maintenance, insurance or expected resale. Use actual quotes."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Account for depreciation and debt"}>
      <p>{"Resale is an entered estimate, not a forecast. Any remaining balance must be repaid at sale."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Inspect used vehicles independently"}>
      <p>{"Condition, warranty terms, service history and an independent inspection are not captured by a cost model."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Cost for each = down + scheduled cash paid + balance at horizon + annual running costs × months/12 + extra repairs − ending resale. Financing model uses fixed monthly note rate."}</p>
      <p>{"With zero interest, the four-year example costs $21,000 new versus $20,600 used, even though the used purchase price is $12,000 lower."}</p>
      <p>{"No default depreciation curve, warranty coverage, repair probability, or vehicle-quality assessment. Enter net prices including taxes and fees. Repair allowances are additional to regular running costs."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Compare vehicles in similar use.","Account for depreciation and debt.","Inspect used vehicles independently."]} />
    <KeyTakeaways id="takeaways" items={["With zero interest, the four-year example costs $21,000 new versus $20,600 used, even though the used purchase price is $12,000 lower.","No default depreciation curve, warranty coverage, repair probability, or vehicle-quality assessment. Enter net prices including taxes and fees. Repair allowances are additional to regular running costs."]} />
    <Sources id="sources" sources={[{"title":"Used-car purchase and inspection guidance","publisher":"Federal Trade Commission","href":"https://consumer.ftc.gov/articles/buying-used-car-dealer"},{"title":"Compare auto loan offers and total costs","publisher":"Consumer Financial Protection Bureau","href":"https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
