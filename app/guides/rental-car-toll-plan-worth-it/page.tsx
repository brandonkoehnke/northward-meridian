import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="rental-car-toll-plan-worth-it";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-rental-car-toll-plan-worth-it", "label": "Interactive tool"}, {"id": "detail-1", "label": "Read the actual rental agreement"}, {"id": "detail-2", "label": "Separate tolls from service fees"}, {"id": "detail-3", "label": "Check your own payment option"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Read the actual rental agreement"}>
      <p>{"An all-inclusive plan may charge for every rental day, while another product may add convenience charges to tolls. The exact fee trigger and cap depend on the rental location and program. National describes regional differences in its TollPass service."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Separate tolls from service fees"}>
      <p>{"Use the inclusive rate times charged rental days, plus anything excluded. For pay-per-use, enter the number of days that trigger charges and the actual toll estimates. The service-fee cap is distinct from the tolls themselves; use zero only when there is no cap."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check your own payment option"}>
      <p>{"Do not assume your transponder, plate registration or post-payment method works with a rental. Confirm permission and the toll authority’s process; avoid duplicate billing. An unauthorized or unconfirmed option is excluded from the lowest-cost screen. No routes or toll prices are supplied by this tool."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the location-specific rental terms.", "Estimate actual toll days, tolls and all fees.", "Confirm personal payment compatibility before relying on it."]} />
    <KeyTakeaways id="takeaways" items={["Compare an all-inclusive toll quote, pay-per-use service charges and an authorized personal payment option for your actual rental.", "No rental-provider fee database or route calculation. Quotes, contract and toll authority control."]} />
    <Sources id="sources" sources={[{"title": "TollPass options", "publisher": "National Car Rental", "href": "https://www.nationalcar.com/en/support/car-rental-faqs/use-toll-lanes.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
