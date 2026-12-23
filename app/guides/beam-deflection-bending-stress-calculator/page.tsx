import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="beam-deflection-bending-stress-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-beam-deflection-bending-stress-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Identify the support and load"}, {"id": "detail-2", "label": "Enter stiffness about the bending axis"}, {"id": "detail-3", "label": "Interpret stress and displacement separately"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Identify the support and load"}>
      <p className="[overflow-wrap:anywhere]">{"Choose simply supported with a center point load or full-span uniformly distributed load, or cantilever with tip point load or full-span distributed load. The point load is in N; distributed load is in N/m, so total distributed load equals intensity multiplied by span. Loads act downward."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Enter stiffness about the bending axis"}>
      <p className="[overflow-wrap:anywhere]">{"Young’s modulus is in GPa, span in m, second moment of area in mm⁴, and extreme fiber distance in mm. A stronger-looking section can still deflect more about its weak axis. Use the area moment calculator to obtain the appropriate axis value; the model uses 10⁻¹² m⁴ per mm⁴."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret stress and displacement separately"}>
      <p className="[overflow-wrap:anywhere]">{"For a central point load on a simply supported beam, each support carries half the load and maximum moment occurs at the midpoint. Cantilever maxima occur at the fixed end for stress and at the free end for displacement. The curve is magnified, and the table gives actual displacement. Loads, support reactions and the section properties must represent the same physical model."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Maximum δ: simple point PL³/(48 EI), simple uniform 5wL⁴/(384 EI), cantilever point PL³/(3 EI), cantilever uniform wL⁴/(8 EI). Maximum |M|: PL/4, wL²/8, PL, wL²/2 respectively. Maximum |σ| = |M| c / I."}</p>
      <p className="[overflow-wrap:anywhere]">{"A 2 m simply supported beam with center load 1,000 N, E = 200 GPa, I = 1,000,000 mm⁴ and c = 50 mm gives 0.833333 mm and 25 MPa."}</p>
      <p className="[overflow-wrap:anywhere]">{"Uniform prismatic Euler–Bernoulli beam, constant E and I, ideal supports, one static downward load pattern and small elastic deflection. Excludes shear deformation, self-weight unless included in the load, combined loading, support flexibility and structural code checks. No safe working load; 5% span warning is only an applicability prompt."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Identify the support and load.", "Enter stiffness about the bending axis.", "Interpret stress and displacement separately."]} />
    <KeyTakeaways id="takeaways" items={["A 2 m simply supported beam with center load 1,000 N, E = 200 GPa, I = 1,000,000 mm⁴ and c = 50 mm gives 0.833333 mm and 25 MPa.", "Uniform prismatic Euler–Bernoulli beam, constant E and I, ideal supports, one static downward load pattern and small elastic deflection. Excludes shear deformation, self-weight unless included in the load, combined loading, support flexibility and structural code checks. No safe working load; 5% span warning is only an applicability prompt."]} />
    <Sources id="sources" sources={[{"title": "Beam displacements and four standard configurations", "publisher": "David Roylance / Engineering LibreTexts", "href": "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Mechanics_of_Materials_%28Roylance%29/04%253A_Bending/4.03%253A_Beam_Displacements"}, {"title": "Beam bending, buckling and torsion derivations", "publisher": "Cal Poly Humboldt / Engineering LibreTexts", "href": "https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Mechanical_Behavior_of_Material/Chapter_8%3A_Beam_Bending%2C_Buckling%2C_and_Torsion"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
