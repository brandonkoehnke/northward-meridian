import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="fuel-economy-consumption-converter";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-fuel-economy-consumption-converter", "label": "Interactive tool"}, {"id": "detail-1", "label": "Identify which gallon is used"}, {"id": "detail-2", "label": "Convert economy to consumption"}, {"id": "detail-3", "label": "Estimate fuel for a distance"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Identify which gallon is used"}>
      <p className="[overflow-wrap:anywhere]">{"US mpg and Imperial mpg are not interchangeable because the gallon definitions differ. Enter the unit as reported by the vehicle or reference. The mile-to-kilometer factor is the same for both."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Convert economy to consumption"}>
      <p className="[overflow-wrap:anywhere]">{"Distance per fuel volume increases when economy improves; fuel volume per distance decreases. This is a reciprocal relationship, not a fixed multiplier. A common internal km/L basis allows conversion to all four representations."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Estimate fuel for a distance"}>
      <p className="[overflow-wrap:anywhere]">{"Enter miles or kilometers. The result uses the entered economy for the whole distance, so it does not account for changes in speed, weather, idling or payload. To aggregate several trips, sum distance and fuel first and divide using a consistent unit."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"km/L = mpg * 1.609344 / gallons-in-liters, or 100/(L/100 km). Trip liters = distance_km/(km/L). US gallon = 3.785411784 L; Imperial gallon = 4.54609 L."}</p>
      <p className="[overflow-wrap:anywhere]">{"25 US mpg is about 9.408583 L/100 km; a 100-mile trip at that economy uses 4 US liquid gallons."}</p>
      <p className="[overflow-wrap:anywhere]">{"Positive finite economy only; no zero/infinite reciprocal case, fuel prices, EV equivalence or assumed driving conditions. Distance may be zero. Combine trips using total fuel and distance, not arithmetic mean mpg."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Identify which gallon is used.", "Convert economy to consumption.", "Estimate fuel for a distance."]} />
    <KeyTakeaways id="takeaways" items={["25 US mpg is about 9.408583 L/100 km; a 100-mile trip at that economy uses 4 US liquid gallons.", "Positive finite economy only; no zero/infinite reciprocal case, fuel prices, EV equivalence or assumed driving conditions. Distance may be zero. Combine trips using total fuel and distance, not arithmetic mean mpg."]} />
    <Sources id="sources" sources={[{"title": "SI conversion factors, Appendix B", "publisher": "NIST", "href": "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
