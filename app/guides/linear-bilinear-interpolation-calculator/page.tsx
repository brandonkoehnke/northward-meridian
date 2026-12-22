import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="linear-bilinear-interpolation-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-linear-bilinear-interpolation-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Identify the correct interval"}, {"id": "detail-2", "label": "Use four corners for two dimensions"}, {"id": "detail-3", "label": "Separate interpolation and extrapolation"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Identify the correct interval"}>
      <p>{"Enter ordered lower and upper coordinates and values at those coordinates. Linear interpolation blends values using the target coordinate fraction. Repeated coordinates are invalid."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use four corners for two dimensions"}>
      <p>{"For the rectangular cell, interpolate the two horizontal edges at the same x fraction, then interpolate those two results at the y fraction. Keep the four corner labels aligned with the table or datasheet."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate interpolation and extrapolation"}>
      <p>{"Targets inside a cell use nonnegative weights that sum to one. Outside targets are rejected unless explicitly enabled; the resulting estimate is not evidence of physical behavior beyond the source grid."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Linear f=(1−t)f₀+t f₁, t=(x−x₀)/(x₁−x₀). Bilinear f=(1−u)[(1−t)f₀₀+t f₁₀]+u[(1−t)f₀₁+t f₁₁], u=(y−y₀)/(y₁−y₀)."}</p>
      <p>{"Corners 0,10,20,30 at (0.25,0.5) on unit square -> 12.5."}</p>
      <p>{"Reject coincident coordinates; explicit extrapolation opt-in and warning; no irregular grids or claim of calibration accuracy."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Identify the correct interval.", "Use four corners for two dimensions.", "Separate interpolation and extrapolation."]} />
    <KeyTakeaways id="takeaways" items={["Corners 0,10,20,30 at (0.25,0.5) on unit square -> 12.5.", "Reject coincident coordinates; explicit extrapolation opt-in and warning; no irregular grids or claim of calibration accuracy."]} />
    <Sources id="sources" sources={[{"title": "Mathematical Foundations, section 1.A.12: Interpolation", "publisher": "Engineering LibreTexts (Michael Steer)", "href": "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/Microwave_and_RF_Design_II_-_Transmission_Lines_%28Steer%29/01%253A_Introduction_to_Distributed_Microwave_Circuits/1.A%253A_Appendix-_Mathematical_Foundations"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
