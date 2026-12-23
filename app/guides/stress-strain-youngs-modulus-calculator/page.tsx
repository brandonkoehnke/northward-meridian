import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="stress-strain-youngs-modulus-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-stress-strain-youngs-modulus-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Define the gauge section"}, {"id": "detail-2", "label": "Choose the known quantities"}, {"id": "detail-3", "label": "Separate stiffness from strength"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Define the gauge section"}>
      <p className="[overflow-wrap:anywhere]">{"Enter the original loaded cross-sectional area in mm², gauge length in mm, and a known Young’s modulus in GPa. Force is in newtons. Tension is positive and compression is negative. Nominal stress uses the original area, not the area after deformation."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose the known quantities"}>
      <p className="[overflow-wrap:anywhere]">{"Use deformation from force for a material with known stiffness, force from deformation for the inverse calculation, or modulus from measured force and length change for an elastic test. A zero deformation cannot uniquely identify modulus; the signs must be consistent for positive stiffness."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate stiffness from strength"}>
      <p className="[overflow-wrap:anywhere]">{"Stress and modulus are not interchangeable. High stiffness is not evidence of high yield strength. The simple law assumes uniform uniaxial loading and small elastic strain; the 1% warning is a model review prompt, not an elastic limit. Compression requires separate stability and buckling analysis."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"σ = F / A; ε = ΔL / L; σ = E ε. With N and mm², stress is in MPa; multiply GPa by 1,000 to obtain MPa."}</p>
      <p className="[overflow-wrap:anywhere]">{"1,000 N on 100 mm² at 200 GPa over 1,000 mm gives 10 MPa, 50 µε and 0.05 mm elongation."}</p>
      <p className="[overflow-wrap:anywhere]">{"Uniform axial, small-strain linear-elastic model. No proof of allowable load, yield margin, connection strength or buckling. Enter material-specific data."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Define the gauge section.", "Choose the known quantities.", "Separate stiffness from strength."]} />
    <KeyTakeaways id="takeaways" items={["1,000 N on 100 mm² at 200 GPa over 1,000 mm gives 10 MPa, 50 µε and 0.05 mm elongation.", "Uniform axial, small-strain linear-elastic model. No proof of allowable load, yield margin, connection strength or buckling. Enter material-specific data."]} />
    <Sources id="sources" sources={[{"title": "Stress, strain and elastic modulus", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/12-3-stress-strain-and-elastic-modulus"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
