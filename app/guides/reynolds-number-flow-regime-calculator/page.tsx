import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="reynolds-number-flow-regime-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-reynolds-number-flow-regime-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use internal diameter and average flow speed"}, {"id": "detail-2", "label": "Choose the viscosity convention"}, {"id": "detail-3", "label": "Treat regime boundaries as approximate"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use internal diameter and average flow speed"}>
      <p className="[overflow-wrap:anywhere]">{"Use the fluid passage diameter, not the outside dimension or nominal pipe size. Enter the cross-sectional mean speed in m/s, or enter L/min for a circular pipe and let the tool divide the converted flow by the area. Zero flow is reported separately as at rest."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Choose the viscosity convention"}>
      <p className="[overflow-wrap:anywhere]">{"Dynamic viscosity measures resistance to shear and is in Pa·s; kinematic viscosity divides dynamic viscosity by density and is in m²/s. One centipoise is 0.001 Pa·s and one centistoke is 0.000001 m²/s. Use properties at the operating temperature and composition, not a default for every fluid."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Treat regime boundaries as approximate"}>
      <p className="[overflow-wrap:anywhere]">{"For Newtonian internal circular-pipe flow, this tool labels positive Reynolds numbers below 2,300 as laminar range, from 2,300 to below 4,000 as transitional, and 4,000 or above as turbulent range. Actual transition depends on disturbances and entry conditions. A regime label does not establish that flow is fully developed or supply a friction factor."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"A = πD²/4; v = Q/A (Q in m³/s); ν = μ/ρ; Re = ρvD/μ = vD/ν. Divide L/min by 60,000 to obtain m³/s."}</p>
      <p className="[overflow-wrap:anywhere]">{"At density 1,000 kg/m³, mean speed 0.2 m/s, internal diameter 0.05 m and dynamic viscosity 0.001 Pa·s, Re = 10,000 (turbulent range)."}</p>
      <p className="[overflow-wrap:anywhere]">{"Steady Newtonian flow, circular internal passage, entered positive properties, mean speed magnitude. Regime ranges are descriptive; no non-Newtonian, compressible, external-flow or developing-flow certification."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use internal diameter and average flow speed.", "Choose the viscosity convention.", "Treat regime boundaries as approximate."]} />
    <KeyTakeaways id="takeaways" items={["At density 1,000 kg/m³, mean speed 0.2 m/s, internal diameter 0.05 m and dynamic viscosity 0.001 Pa·s, Re = 10,000 (turbulent range).", "Steady Newtonian flow, circular internal passage, entered positive properties, mean speed magnitude. Regime ranges are descriptive; no non-Newtonian, compressible, external-flow or developing-flow certification."]} />
    <Sources id="sources" sources={[{"title": "Viscous pipe flow, Reynolds ranges and losses", "publisher": "University of Illinois / Mechanics Reference", "href": "https://www.mechref.org/fluid/viscous_pipe_flow/?origin=sidebar"}, {"title": "Fluid dynamics and continuity", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/14-5-fluid-dynamics"}, {"title": "Darcy-Weisbach friction factor", "publisher": "Sape A. Miedema / Engineering LibreTexts", "href": "https://eng.libretexts.org/Bookshelves/Civil_Engineering/Slurry_Transport_%28Miedema%29/03%253A_Pressure_Losses_with_Homogeneous_Liquid_Flow/3.02%253A_The_Darcy-Weisbach_Friction_Factor"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
