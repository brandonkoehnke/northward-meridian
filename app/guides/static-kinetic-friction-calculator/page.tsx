import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="static-kinetic-friction-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-static-kinetic-friction-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter the normal force"}, {"id": "detail-2", "label": "Check rest equilibrium before using kinetic friction"}, {"id": "detail-3", "label": "Specify sliding direction"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter the normal force"}>
      <p className="[overflow-wrap:anywhere]">{"Normal force is perpendicular to the contact interface. It is not always equal to weight. Enter it directly and supply coefficients for the actual contact conditions, rather than relying on a universal material lookup. This simplified model requires μk no greater than μs."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Check rest equilibrium before using kinetic friction"}>
      <p className="[overflow-wrap:anywhere]">{"Static friction matches the signed horizontal applied force in the opposite direction up to the limit μs N. A 25 N push with a 40 N limit needs only 25 N of friction. At the limit the rest solution is marginal; above it no static equilibrium exists."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Specify sliding direction"}>
      <p className="[overflow-wrap:anywhere]">{"When already sliding, kinetic friction opposes the specified motion, even if the applied force points the other way. The net force is the sum of the applied force and signed friction. A net force opposite motion may slow the object; the calculation does not predict stopping time or a transition back to rest."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Static bound = μs N. At rest, fs = −Fapplied only when |Fapplied| ≤ μs N. Sliding friction = −sign(velocity) μk N; net horizontal force = Fapplied + fk."}</p>
      <p className="[overflow-wrap:anywhere]">{"Normal force 100 N, μs = 0.4 and applied force +25 N: static friction −25 N, limit 40 N, net zero."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ideal Coulomb horizontal contact with known normal force and user-entered coefficients. No material lookup, vehicle braking, load securement, grip rating, rolling resistance or motion prediction."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter the normal force.", "Check rest equilibrium before using kinetic friction.", "Specify sliding direction."]} />
    <KeyTakeaways id="takeaways" items={["Normal force 100 N, μs = 0.4 and applied force +25 N: static friction −25 N, limit 40 N, net zero.", "Ideal Coulomb horizontal contact with known normal force and user-entered coefficients. No material lookup, vehicle braking, load securement, grip rating, rolling resistance or motion prediction."]} />
    <Sources id="sources" sources={[{"title": "Static and kinetic friction models", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-1/pages/6-2-friction"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
