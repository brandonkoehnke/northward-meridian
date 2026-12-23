import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="ohms-law-power-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-ohms-law-power-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose two known quantities"}, {"id": "detail-2", "label": "Check zero and inverse cases"}, {"id": "detail-3", "label": "Separate dissipation from component rating"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose two known quantities"}>
      <p className="[overflow-wrap:anywhere]">{"All values are magnitudes for one ideal linear resistor. Choose a pair that you actually know; the other two are calculated, not separately entered. The six choices cover every pair of V, I, R and P."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Check zero and inverse cases"}>
      <p className="[overflow-wrap:anywhere]">{"Zero voltage, current or power is valid when resistance is known and positive. Inferring resistance from two zero values is underdetermined, while one zero and one positive in a pair requiring positive power and current is incompatible with this model. An ideal short or open circuit is not a finite positive resistor."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate dissipation from component rating"}>
      <p className="[overflow-wrap:anywhere]">{"The calculated watts represent modeled heat generation. A component’s continuous and pulse ratings depend on its temperature, mounting, construction and manufacturer derating data. The calculation does not identify a suitable component or supply."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"V = IR; P = VI = I²R = V²/R. From P and R, I = √(P/R); from P and V, I = P/V; from P and I, V = P/I."}</p>
      <p className="[overflow-wrap:anywhere]">{"12 V across a 6 Ω resistor produces 2 A and 24 W in the ideal model."}</p>
      <p className="[overflow-wrap:anywhere]">{"Positive finite linear resistance; nonnegative DC magnitudes. No open/short, nonlinear device, AC impedance, heat dissipation rating or safety approval."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose two known quantities.", "Check zero and inverse cases.", "Separate dissipation from component rating."]} />
    <KeyTakeaways id="takeaways" items={["12 V across a 6 Ω resistor produces 2 A and 24 W in the ideal model.", "Positive finite linear resistance; nonnegative DC magnitudes. No open/short, nonlinear device, AC impedance, heat dissipation rating or safety approval."]} />
    <Sources id="sources" sources={[{"title": "Ohm’s law", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/9-4-ohms-law"}, {"title": "Electrical energy and power", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
