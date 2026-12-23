import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="engineering-unit-conversion-workbench";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-engineering-unit-conversion-workbench", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose the physical quantity before the unit"}, {"id": "detail-2", "label": "Identify customary definitions"}, {"id": "detail-3", "label": "Separate temperature readings from changes"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the physical quantity before the unit"}>
      <p className="[overflow-wrap:anywhere]">{"Length, area, volume, pressure, mass, force, power, energy, torque, flow and speed use separate groups. Equal dimensional exponents do not imply that energy and torque are interchangeable physical quantities."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Identify customary definitions"}>
      <p className="[overflow-wrap:anywhere]">{"The international foot is exactly 0.3048 m and the inch is 0.0254 m. Area and volume factors follow from squaring or cubing length factors. The US liquid gallon is 231 cubic inches, while the Imperial gallon is 4.54609 liters."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate temperature readings from changes"}>
      <p className="[overflow-wrap:anywhere]">{"The offsets in Celsius and Fahrenheit matter when converting a thermometer reading. For a temperature difference the offsets cancel, so a change of 18 degrees Fahrenheit is 10 kelvin. Mechanical horsepower and pound-force use standard definitions, not local gravity measurements."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"For linear quantities, output = input * source canonical factor / destination factor. Absolute K = deg C + 273.15 or (deg F - 32)*5/9 + 273.15. Temperature differences use only scale factors."}</p>
      <p className="[overflow-wrap:anywhere]">{"1 international inch = 25.4 mm; 1 square foot = 0.09290304 m^2; 32 deg F = 0 deg C, while a difference of 18 deg F = 10 K."}</p>
      <p className="[overflow-wrap:anywhere]">{"Curated unit groups only, international foot and mile, US liquid gallon versus Imperial gallon, mechanical horsepower. No cross-quantity conversion, mass-force mixing, energy-torque mixing, custom parser or absolute temperature below zero kelvin."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the physical quantity before the unit.", "Identify customary definitions.", "Separate temperature readings from changes."]} />
    <KeyTakeaways id="takeaways" items={["1 international inch = 25.4 mm; 1 square foot = 0.09290304 m^2; 32 deg F = 0 deg C, while a difference of 18 deg F = 10 K.", "Curated unit groups only, international foot and mile, US liquid gallon versus Imperial gallon, mechanical horsepower. No cross-quantity conversion, mass-force mixing, energy-torque mixing, custom parser or absolute temperature below zero kelvin."]} />
    <Sources id="sources" sources={[{"title": "SI conversion factors, Appendix B", "publisher": "NIST", "href": "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors"}, {"title": "SI base and derived units", "publisher": "NIST", "href": "https://www.nist.gov/pml/owm/metric-si/si-units"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
