import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="mass-moment-of-inertia-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-mass-moment-of-inertia-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose geometry and rotation axis"}, {"id": "detail-2", "label": "Shift to a parallel axis only"}, {"id": "detail-3", "label": "Convert angular speed before energy"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose geometry and rotation axis"}>
      <p className="[overflow-wrap:anywhere]">{"A disk or solid cylinder uses its symmetry axis; a thin ring also uses the symmetry axis. A solid sphere uses a diameter. A slender rod uses a perpendicular axis through its center. These formulas assume uniform mass distributions; a thick-walled annular cylinder is not a thin ring."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Shift to a parallel axis only"}>
      <p className="[overflow-wrap:anywhere]">{"The distance d is perpendicular to the two parallel axes. Adding m d² yields the mass inertia about the shifted axis. For a slender rod, offset L/2 models rotation about the end. This does not handle an arbitrary tilted axis or multiple parts."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Convert angular speed before energy"}>
      <p className="[overflow-wrap:anywhere]">{"Select rad/s or rpm; one revolution is 2π radians. Rotational energy is one half of I times squared angular speed. Doubling angular speed quadruples stored energy at fixed inertia. The calculation is not a rotor-speed or burst-energy safety assessment."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Centroidal I: disk/cylinder mR²/2, thin ring mR², solid sphere 2mR²/5, slender rod mL²/12. I = Ic + m d²; energy = I ω²/2."}</p>
      <p className="[overflow-wrap:anywhere]">{"Uniform disk m = 10 kg, R = 0.2 m, zero axis shift, ω = 10 rad/s: I = 0.2 kg·m² and energy = 10 J."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ideal uniform mass and named axis. No arbitrary CAD geometry, balancing, vibration, stress, shaft capacity or rotational safety limit. Do not confuse kg·m² mass inertia with mm⁴ area inertia."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose geometry and rotation axis.", "Shift to a parallel axis only.", "Convert angular speed before energy."]} />
    <KeyTakeaways id="takeaways" items={["Uniform disk m = 10 kg, R = 0.2 m, zero axis shift, ω = 10 rad/s: I = 0.2 kg·m² and energy = 10 J.", "Ideal uniform mass and named axis. No arbitrary CAD geometry, balancing, vibration, stress, shaft capacity or rotational safety limit. Do not confuse kg·m² mass inertia with mm⁴ area inertia."]} />
    <Sources id="sources" sources={[{"title": "Moment of inertia and rotational kinetic energy", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/10-4-moment-of-inertia-and-rotational-kinetic-energy"}, {"title": "Moments of inertia and parallel-axis theorem", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/10-5-calculating-moments-of-inertia"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
