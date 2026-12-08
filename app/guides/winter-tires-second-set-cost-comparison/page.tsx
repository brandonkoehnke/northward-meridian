import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="winter-tires-second-set-cost-comparison";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-winter-tires-second-set-cost-comparison", "label": "Interactive tool"}, {"id": "detail-1", "label": "Compare consumption, not just purchases"}, {"id": "detail-2", "label": "Account for the calendar limit"}, {"id": "detail-3", "label": "Keep safety separate"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Compare consumption, not just purchases"}>
      <p>{"A second set may extend the mileage life of the first set because winter miles shift to the winter tires. Model the replacement cost of each set spread over the shorter of its assumed mileage life or calendar life. These are cost allocations, not exact cash purchases or forecasts of usable tread."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Account for the calendar limit"}>
      <p>{"In the example, 12,000 miles a year at 40% winter use gives 7,200 all-season and 4,800 winter miles. With six-year calendar limits, both sets can age before consuming their modeled mileage life. Wheels, sensors, mounting, balancing and storage are additional cash expenses."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Keep safety separate"}>
      <p>{"The financial comparison does not decide what tire is appropriate for your winter roads. NHTSA discusses winter preparation; follow vehicle and tire manufacturer requirements, local rules, inspection results and road conditions. Do not use the entered life as a replacement interval recommendation."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use actual installed quotes and seasonal expenses.", "Enter realistic mileage and calendar assumptions.", "Verify tire suitability and condition independently."]} />
    <KeyTakeaways id="takeaways" items={["Compare modeled annual tire wear and calendar replacement, seasonal swaps, storage, and second-wheel setup over a chosen ownership horizon.", "Economics only. Not a tread-life prediction, safety determination or tire replacement schedule."]} />
    <Sources id="sources" sources={[{"title": "Winter driving tips", "publisher": "NHTSA", "href": "https://www.nhtsa.gov/winter-driving-tips"}, {"title": "Tires", "publisher": "NHTSA", "href": "https://www.nhtsa.gov/vehicle-safety/tires"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
