import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="area-volume-surface-area-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-area-volume-surface-area-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Select shape and measurement convention"}, {"id": "detail-2", "label": "Choose which surfaces count"}, {"id": "detail-3", "label": "Convert dimensions before taking powers"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Select shape and measurement convention"}>
      <p>{"Use radius rather than diameter, perpendicular height rather than slant height, and consistent inside dimensions for capacity. Select the input and result length units independently."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose which surfaces count"}>
      <p>{"A cylinder with radius 2 and height 3 has volume 12π and lateral area 12π. Two circular ends add 8π. Open boxes and cylinders can exclude one or both base faces; a cone can exclude its single base."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Convert dimensions before taking powers"}>
      <p>{"One foot is exactly 0.3048 m. Areas scale by the square of the conversion factor and volumes by its cube. Calculated surface area excludes seams, thickness, overlap, scrap and material selection."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Rectangle A=lw; circle A=πr²; box V=lwh; cylinder V=πr²h; sphere V=4πr³/3 and S=4πr²; cone V=πr²h/3 and lateral S=πr√(r²+h²)."}</p>
      <p>{"Cylinder r=2,h=3 -> volume 12pi, closed surface 20pi."}</p>
      <p>{"Positive finite geometry; no implicit waste, wall thickness, pressure capacity or irregular packing."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Select shape and measurement convention.", "Choose which surfaces count.", "Convert dimensions before taking powers."]} />
    <KeyTakeaways id="takeaways" items={["Cylinder r=2,h=3 -> volume 12pi, closed surface 20pi.", "Positive finite geometry; no implicit waste, wall thickness, pressure capacity or irregular packing."]} />
    <Sources id="sources" sources={[{"title": "Geometry formula reference", "publisher": "OpenStax", "href": "https://openstax.org/books/prealgebra-2e/pages/9-key-concepts"}, {"title": "Exact international foot conversion", "publisher": "NIST", "href": "https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors"}, {"title": "Cone lateral area and volume formulas", "publisher": "CalculatorSoup", "href": "https://www.calculatorsoup.com/calculators/geometry-solids/cone.php"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
