import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="thermal-resistance-conduction-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-thermal-resistance-conduction-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter layers in physical order"}, {"id": "detail-2", "label": "Keep thermal resistance units distinct"}, {"id": "detail-3", "label": "Interpret the surface temperature profile"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter layers in physical order"}>
      <p className="[overflow-wrap:anywhere]">{"Use the common cross-sectional area in square metres and enter the matching thickness and conductivity lists in order from surface 1 to surface 2. For each layer, enter metres and W/(m·K); convert millimetres to metres first. All layers are in series, not parallel paths through framing or other bridges."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Keep thermal resistance units distinct"}>
      <p className="[overflow-wrap:anywhere]">{"The area-normalized resistance of a layer is its thickness divided by conductivity. Divide by the common area to obtain thermal resistance in K/W. The conduction-only U-value is the reciprocal of the summed area-normalized resistance, not the reciprocal of K/W. This is not a certified insulation or assembly rating."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Interpret the surface temperature profile"}>
      <p className="[overflow-wrap:anywhere]">{"The entered temperatures are the two material surfaces, not ambient air temperatures. Heat transfer is signed from side 1 to side 2. At steady state every layer carries the same heat flux and the temperature drop in a layer is proportional to its resistance. A large drop identifies a dominant resistance, but does not assess moisture or condensation risk."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"Rarea,i = Li/ki; Rtotal = ΣRarea,i / A; Ucond = 1/ΣRarea,i; q″ = (T1 − T2)/ΣRarea,i; heat rate = A q″; ΔTi = q″ Rarea,i."}</p>
      <p className="[overflow-wrap:anywhere]">{"A 0.1 m layer at k = 0.05 W/(m·K) has area-normalized resistance 2 m²·K/W. With area 2 m² and 20 K surface difference, Rtotal = 1 K/W and heat flow = 20 W."}</p>
      <p className="[overflow-wrap:anywhere]">{"Steady one-dimensional conduction through 1–20 planar layers with common area and constant positive properties; no surface convection, radiation, contact resistance, bridges, air leakage, moisture or code-compliant assembly rating."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter layers in physical order.", "Keep thermal resistance units distinct.", "Interpret the surface temperature profile."]} />
    <KeyTakeaways id="takeaways" items={["A 0.1 m layer at k = 0.05 W/(m·K) has area-normalized resistance 2 m²·K/W. With area 2 m² and 20 K surface difference, Rtotal = 1 K/W and heat flow = 20 W.", "Steady one-dimensional conduction through 1–20 planar layers with common area and constant positive properties; no surface convection, radiation, contact resistance, bridges, air leakage, moisture or code-compliant assembly rating."]} />
    <Sources id="sources" sources={[{"title": "Conduction through a planar slab", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/1-6-mechanisms-of-heat-transfer"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
