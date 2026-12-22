import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="euler-column-buckling-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-euler-column-buckling-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Specify the ideal restraint"}, {"id": "detail-2", "label": "Use the weakest applicable axis"}, {"id": "detail-3", "label": "Check elastic applicability"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Specify the ideal restraint"}>
      <p className="[overflow-wrap:anywhere]">{"The effective length KL represents the ideal mode of lateral buckling. K = 1 is ideal pinned–pinned, 2 fixed–free and 0.5 fixed–fixed. Real joint restraint, bracing and frame behavior can differ; select a justified factor, not a favorable one."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the weakest applicable axis"}>
      <p className="[overflow-wrap:anywhere]">{"The entered second moment of area is in mm⁴ about the relevant buckling axis, not mass inertia. Radius of gyration is sqrt(I/A); effective length and radius must share length units in the slenderness ratio. Increasing effective length by two reduces ideal critical load to one quarter."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check elastic applicability"}>
      <p className="[overflow-wrap:anywhere]">{"The Euler formula predicts ideal elastic instability. Comparing calculated critical stress with entered yield stress is a warning screen: if stress reaches yield, the purely elastic prediction is unsuitable. Even stress below yield does not prove elastic buckling validity or code compliance. Initial crookedness, eccentricity and inelastic behavior matter."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Le = K L; r = √(I/A); λ = Le/r; Pcr = π² E I / Le²; σcr = Pcr/A."}</p>
      <p className="[overflow-wrap:anywhere]">{"Pinned ideal column, L = 2 m, E = 200 GPa, I = 1,000,000 mm⁴: Pcr = 493,480.22 N. With A = 2,000 mm², σcr = 246.74 MPa."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ideal straight slender elastic column; assumed constant section and axial compression. Yield comparison is not a code curve or safety factor; no allowable working load or structural design approval."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Specify the ideal restraint.", "Use the weakest applicable axis.", "Check elastic applicability."]} />
    <KeyTakeaways id="takeaways" items={["Pinned ideal column, L = 2 m, E = 200 GPa, I = 1,000,000 mm⁴: Pcr = 493,480.22 N. With A = 2,000 mm², σcr = 246.74 MPa.", "Ideal straight slender elastic column; assumed constant section and axial compression. Yield comparison is not a code curve or safety factor; no allowable working load or structural design approval."]} />
    <Sources id="sources" sources={[{"title": "Effective length, elastic critical load and stress", "publisher": "Engineering LibreTexts", "href": "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Strength_of_Materials/15%3A_Columns"}, {"title": "Beam bending, buckling and torsion derivations", "publisher": "Cal Poly Humboldt / Engineering LibreTexts", "href": "https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Mechanical_Behavior_of_Material/Chapter_8%3A_Beam_Bending%2C_Buckling%2C_and_Torsion"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
