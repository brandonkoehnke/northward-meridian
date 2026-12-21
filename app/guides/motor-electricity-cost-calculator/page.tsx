import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="motor-electricity-cost-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-motor-electricity-cost-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Prefer measured real power"},{"id":"detail-2","label":"Use the correct phase convention"},{"id":"detail-3","label":"Separate duty periods"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Prefer measured real power"}>
      <p>{"A motor nameplate kW or horsepower is usually a shaft output rating, not actual input power. Use power readings at a defined electrical boundary where possible."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use the correct phase convention"}>
      <p>{"Single-phase uses RMS voltage across the load. Balanced three-phase uses line-to-line voltage and line current. Power factor is a fraction from zero to one; it is not motor efficiency."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Separate duty periods"}>
      <p>{"Running and idle hours cannot overlap. Enter separate measured idle power and include only the applicable marginal energy price. Demand and fixed charges are outside this estimate."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Single-phase real input kW = V×I×PF/1000; balanced three-phase kW = sqrt(3)×line-line V×line A×PF/1000. Annual kWh = running kW×run hours + idle kW×idle hours. Energy cost = kWh×tariff."}</p>
      <p>{"Measured running power of 7.5 kW for 2,000 h plus 0.5 kW for 500 idle hours consumes 15,250 kWh/year, costing $1,830 at $0.12/kWh."}</p>
      <p>{"Electrical input only; shaft output, load factor and motor efficiency are not inferred. Sinusoidal balanced estimate only; VFD outputs, harmonics, unbalanced systems and transients require suitable metering. No electrical installation or protective-device sizing."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Prefer measured real power.","Use the correct phase convention.","Separate duty periods."]} />
    <KeyTakeaways id="takeaways" items={["Measured running power of 7.5 kW for 2,000 h plus 0.5 kW for 500 idle hours consumes 15,250 kWh/year, costing $1,830 at $0.12/kWh.","Electrical input only; shaft output, load factor and motor efficiency are not inferred. Sinusoidal balanced estimate only; VFD outputs, harmonics, unbalanced systems and transients require suitable metering. No electrical installation or protective-device sizing."]} />
    <Sources id="sources" sources={[{"title":"Industrial motor energy and input power","publisher":"U.S. Department of Energy","href":"https://www.energy.gov/sites/default/files/2014/04/f15/amo_motors_handbook_web.pdf"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
