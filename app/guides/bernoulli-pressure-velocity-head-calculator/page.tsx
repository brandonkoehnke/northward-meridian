import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="bernoulli-pressure-velocity-head-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-bernoulli-pressure-velocity-head-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use one consistent reference"}, {"id": "detail-2", "label": "Solve the missing quantity"}, {"id": "detail-3", "label": "Account separately for real energy changes"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use one consistent reference"}>
      <p className="[overflow-wrap:anywhere]">{"Choose either gauge or absolute pressure for both points, in kPa, and one common elevation datum in metres. Speeds are nonnegative magnitudes. The pressure change is signed point 2 minus point 1. Gauge pressure can be negative, while a calculated negative absolute pressure is rejected."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Solve the missing quantity"}>
      <p className="[overflow-wrap:anywhere]">{"For pressure mode, enter both speeds and elevations. For speed mode, enter both pressures and elevations; a negative calculated speed squared is inconsistent with this ideal scenario. Elevation mode solves the missing height. For the circular-area option, the tool first finds the second speed from constant volumetric flow and the two internal diameters, then solves the second pressure. In the other modes the equation alone does not enforce continuity."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Account separately for real energy changes"}>
      <p className="[overflow-wrap:anywhere]">{"The pressure, kinetic and elevation terms are mechanical energy per unit volume. Their ideal sum is conserved along a streamline under steady incompressible frictionless conditions. Friction, local losses, pumps and turbines change that relationship. Check absolute pressure and fluid vapor pressure independently; this result cannot determine cavitation margin, a pressure rating or a feasible operating point."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"p1 + ρv1²/2 + ρgz1 = p2 + ρv2²/2 + ρgz2, with pressure in Pa and g = 9.80665 m/s². Head = p/(ρg) + v²/(2g) + z. Optional continuity: v2 = v1 (D1/D2)²."}</p>
      <p className="[overflow-wrap:anywhere]">{"At equal elevations, density 1,000 kg/m³ and speeds 1 and 3 m/s, the ideal pressure change is −4 kPa. An initial 100 kPa gauge pressure becomes 96 kPa gauge."}</p>
      <p className="[overflow-wrap:anywhere]">{"Steady incompressible frictionless same-streamline flow, fixed gravity, consistent references. No pump work, turbine work, losses, compressibility, pressure rating, vapor-pressure or cavitation approval."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use one consistent reference.", "Solve the missing quantity.", "Account separately for real energy changes."]} />
    <KeyTakeaways id="takeaways" items={["At equal elevations, density 1,000 kg/m³ and speeds 1 and 3 m/s, the ideal pressure change is −4 kPa. An initial 100 kPa gauge pressure becomes 96 kPa gauge.", "Steady incompressible frictionless same-streamline flow, fixed gravity, consistent references. No pump work, turbine work, losses, compressibility, pressure rating, vapor-pressure or cavitation approval."]} />
    <Sources id="sources" sources={[{"title": "Bernoulli’s equation", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/14-6-bernoullis-equation"}, {"title": "Fluid dynamics and continuity", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/14-5-fluid-dynamics"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
