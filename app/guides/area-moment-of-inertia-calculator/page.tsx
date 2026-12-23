import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="area-moment-of-inertia-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-area-moment-of-inertia-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose the cross section and axes"}, {"id": "detail-2", "label": "Subtract the void about the same centroid"}, {"id": "detail-3", "label": "Distinguish area, section modulus and torsion"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the cross section and axes"}>
      <p className="[overflow-wrap:anywhere]">{"For a rectangle or concentric rectangular tube enter outer width along horizontal x and height along vertical y. Circular sections use diameters, not radii. The x moment integrates squared vertical distance and the y moment squared horizontal distance."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Subtract the void about the same centroid"}>
      <p className="[overflow-wrap:anywhere]">{"The rectangular tube is idealized with sharp corners and centered inner dimensions. An annulus also has concentric inner and outer diameters. Both inner dimensions must be smaller than their corresponding outer dimensions. Rounded corners or off-center cutouts require section properties from the actual geometry."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Distinguish area, section modulus and torsion"}>
      <p className="[overflow-wrap:anywhere]">{"I has units mm⁴; S = I/c has units mm³ and uses the centroidal extreme-fiber distance for these symmetric shapes. Shifted moments apply I + A d², not the centroidal section modulus. The polar area moment equals Ix + Iy but is not the torsion constant for a noncircular shape."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Rectangle: Ix = b h³/12, Iy = h b³/12. Circle: Ix = Iy = πD⁴/64. Subtract a concentric void; Sx = Ix/(h/2), Sy = Iy/(b/2) (circle: c = D/2). Parallel axis I′ = Ic + A d²."}</p>
      <p className="[overflow-wrap:anywhere]">{"A 20 mm wide by 40 mm high solid rectangle gives Ix = 106,666.6667 mm⁴ and Sx = 5,333.3333 mm³."}</p>
      <p className="[overflow-wrap:anywhere]">{"Symmetric solid or concentric hollow ideal sections; no corner radii, composite materials, plastic section modulus or section rating. Mass moments of inertia are a different quantity."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the cross section and axes.", "Subtract the void about the same centroid.", "Distinguish area, section modulus and torsion."]} />
    <KeyTakeaways id="takeaways" items={["A 20 mm wide by 40 mm high solid rectangle gives Ix = 106,666.6667 mm⁴ and Sx = 5,333.3333 mm³.", "Symmetric solid or concentric hollow ideal sections; no corner radii, composite materials, plastic section modulus or section rating. Mass moments of inertia are a different quantity."]} />
    <Sources id="sources" sources={[{"title": "Centroidal area moments for standard shapes", "publisher": "Engineering Statics", "href": "https://engineeringstatics.org/MOI-common-shapes.html"}, {"title": "Parallel-axis theorem for areas", "publisher": "Engineering Statics", "href": "https://engineeringstatics.org/parallel-axis-theorem-section.html"}, {"title": "Beam bending, buckling and torsion derivations", "publisher": "Cal Poly Humboldt / Engineering LibreTexts", "href": "https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Mechanical_Behavior_of_Material/Chapter_8%3A_Beam_Bending%2C_Buckling%2C_and_Torsion"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
