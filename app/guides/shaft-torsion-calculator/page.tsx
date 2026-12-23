import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="shaft-torsion-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-shaft-torsion-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Describe circular geometry"}, {"id": "detail-2", "label": "Specify the torque and shear modulus"}, {"id": "detail-3", "label": "Keep stress and twist distinct"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Describe circular geometry"}>
      <p className="[overflow-wrap:anywhere]">{"Use the actual outer diameter and select solid or concentric hollow circular geometry. The hollow shaft needs a smaller positive inner diameter. Convert mm to m before calculating J in m⁴. This formula is not appropriate for a rectangular shaft."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Specify the torque and shear modulus"}>
      <p className="[overflow-wrap:anywhere]">{"Enter signed torque about a chosen axis, shaft length and shear modulus G in GPa. The highest nominal shear stress magnitude is at the outer radius. G affects angular twist, not the nominal stress for a given torque and section."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Keep stress and twist distinct"}>
      <p className="[overflow-wrap:anywhere]">{"Increasing length increases twist but does not increase the nominal shear stress of a uniform shaft under the same torque. A hollow shaft of equal outer diameter is less torsionally stiff than the solid shaft. Examine allowable stress, fatigue, deflection requirements, keyways and shaft dynamics separately."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"J = π(Do⁴ − Di⁴)/32; τ = T (Do/2)/J; θ = T L/(G J). θ is in radians; convert to degrees with 180/π."}</p>
      <p className="[overflow-wrap:anywhere]">{"A solid 40 mm shaft, 100 N·m torque, 1 m length and G = 80 GPa gives outer shear magnitude 7.957747 MPa and twist 0.004974 rad."}</p>
      <p className="[overflow-wrap:anywhere]">{"Uniform circular or concentric annular elastic section under pure torque. No yielding, combined bending, fatigue, keyway, notch, critical speed or shaft sizing approval."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Describe circular geometry.", "Specify the torque and shear modulus.", "Keep stress and twist distinct."]} />
    <KeyTakeaways id="takeaways" items={["A solid 40 mm shaft, 100 N·m torque, 1 m length and G = 80 GPa gives outer shear magnitude 7.957747 MPa and twist 0.004974 rad.", "Uniform circular or concentric annular elastic section under pure torque. No yielding, combined bending, fatigue, keyway, notch, critical speed or shaft sizing approval."]} />
    <Sources id="sources" sources={[{"title": "Beam bending, buckling and torsion derivations", "publisher": "Cal Poly Humboldt / Engineering LibreTexts", "href": "https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Mechanical_Behavior_of_Material/Chapter_8%3A_Beam_Bending%2C_Buckling%2C_and_Torsion"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
