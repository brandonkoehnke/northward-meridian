import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="prepay-lease-miles-vs-overage";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-prepay-lease-miles-vs-overage", "label": "Interactive tool"}, {"id": "detail-1", "label": "Forecast miles under the lease"}, {"id": "detail-2", "label": "Compare prepaid miles and overage"}, {"id": "detail-3", "label": "Check lease-end conditions"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Forecast miles under the lease"}>
      <p>{"Use miles driven since lease start, not the odometer reading if the vehicle was delivered with existing miles. Add expected remaining monthly driving and compare with the total contractual allowance. The projection is not a mileage guarantee."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare prepaid miles and overage"}>
      <p>{"If you buy 3,000 miles for $0.15 each and use only 2,000, a nonrefundable $450 prepayment can still be cheaper than a $500 overage at $0.25 per mile. Unused-mile refunds can shift the crossover. The screen assumes excess beyond prepaid miles is billed at the entered overage rate. The crossover is the first whole excess mile where prepayment is strictly cheaper; equal cost is not counted as a saving."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check lease-end conditions"}>
      <p>{"Prepaid packages, eligibility deadlines, refunds and lease-end buyouts depend on the contract. Only select the waived-charge buyout scenario when you have confirmed it; the model does not compare purchase price or assume refunds on buyout unless entered."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use contracted allowance and actual mileage.", "Confirm prepaid-mile rate, unused-mile refund and deadlines.", "Check lease-end return or buyout conditions."]} />
    <KeyTakeaways id="takeaways" items={["Compare a contract-specific prepaid-mile quote with projected mileage charges, unused-mile refunds and a lease-end purchase scenario.", "Contract-specific scenario, not a lease interpretation or buyout recommendation."]} />
    <Sources id="sources" sources={[{"title": "Consumer leasing resources", "publisher": "Federal Reserve", "href": "https://www.federalreserve.gov/pubs/leasing/"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
