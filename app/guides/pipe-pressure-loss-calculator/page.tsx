import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="pipe-pressure-loss-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-pipe-pressure-loss-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Specify the pipe and flow"}, {"id": "detail-2", "label": "Select a valid Darcy friction factor"}, {"id": "detail-3", "label": "Separate dissipation from static pressure"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Specify the pipe and flow"}>
      <p className="[overflow-wrap:anywhere]">{"Enter the internal diameter, straight-pipe length, fluid density and dynamic viscosity at the actual operating conditions. Specify mean speed or volumetric L/min. All fitting coefficients must refer to the same reference velocity; separate segments when diameter or flow changes."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Select a valid Darcy friction factor"}>
      <p className="[overflow-wrap:anywhere]">{"Enter a Darcy friction factor from applicable evidence, not a Fanning factor (Darcy is four times Fanning). The optional laminar method uses 64/Re only below Re = 2,300 for developed circular Newtonian flow. For transitional or turbulent flow use an independently determined factor appropriate to Reynolds number and roughness. At zero speed the laminar factor is undefined but there is no modeled dissipative loss."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate dissipation from static pressure"}>
      <p className="[overflow-wrap:anywhere]">{"Major and fitting losses are positive mechanical energy losses per unit volume. In a horizontal constant-area segment they correspond to the pressure drop. Changes in elevation and velocity or additional machine work must be accounted for separately. The head result divides loss by density and gravity; it is metres of the actual fluid, not always metres of water."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Δp_loss = (f_D L/D + ΣK) ρv²/2; h_loss = Δp_loss/(ρg); P_loss = Q Δp_loss. For fully developed laminar flow, f_D = 64/Re and the straight-pipe term simplifies to 32 μ L v/D²."}</p>
      <p className="[overflow-wrap:anywhere]">{"With Darcy f = 0.02, length 10 m, diameter 0.05 m, density 1,000 kg/m³, speed 2 m/s and ΣK = 1, major loss is 8,000 Pa, fitting loss is 2,000 Pa and total loss is 10,000 Pa."}</p>
      <p className="[overflow-wrap:anywhere]">{"One circular constant-area segment, steady Newtonian incompressible flow, entered Darcy and fitting coefficients or developed laminar relation only. No turbulent factor solver, network model, compressibility, transient flow or piping selection/rating."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Specify the pipe and flow.", "Select a valid Darcy friction factor.", "Separate dissipation from static pressure."]} />
    <KeyTakeaways id="takeaways" items={["With Darcy f = 0.02, length 10 m, diameter 0.05 m, density 1,000 kg/m³, speed 2 m/s and ΣK = 1, major loss is 8,000 Pa, fitting loss is 2,000 Pa and total loss is 10,000 Pa.", "One circular constant-area segment, steady Newtonian incompressible flow, entered Darcy and fitting coefficients or developed laminar relation only. No turbulent factor solver, network model, compressibility, transient flow or piping selection/rating."]} />
    <Sources id="sources" sources={[{"title": "Viscous pipe flow, Reynolds ranges and losses", "publisher": "University of Illinois / Mechanics Reference", "href": "https://www.mechref.org/fluid/viscous_pipe_flow/?origin=sidebar"}, {"title": "Darcy-Weisbach friction factor", "publisher": "Sape A. Miedema / Engineering LibreTexts", "href": "https://eng.libretexts.org/Bookshelves/Civil_Engineering/Slurry_Transport_%28Miedema%29/03%253A_Pressure_Losses_with_Homogeneous_Liquid_Flow/3.02%253A_The_Darcy-Weisbach_Friction_Factor"}, {"title": "Energy loss in pipe fittings", "publisher": "Ahmari and Kabir / Engineering LibreTexts", "href": "https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Applied_Fluid_Mechanics_Lab_Manual_%28Ahmari_and_Kabir%29/01%3A_Lab_Manual/01.3%3A_Experiment_%233%3A_Energy_Loss_in_Pipe_Fittings"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
