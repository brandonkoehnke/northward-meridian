import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="series-rlc-impedance-resonance-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-series-rlc-impedance-resonance-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Enter series component values"}, {"id": "detail-2", "label": "Examine net reactance and phase"}, {"id": "detail-3", "label": "Inspect the resonance region"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Enter series component values"}>
      <p className="[overflow-wrap:anywhere]">{"Enter positive series resistance in ohms, inductance in millihenries, capacitance in microfarads, and frequency in hertz. Resistance includes the modeled series loss. The applied voltage is RMS, so calculated current and power are RMS-based and average power respectively."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Examine net reactance and phase"}>
      <p className="[overflow-wrap:anywhere]">{"Inductive reactance increases with frequency while capacitive reactance magnitude decreases. Subtract the capacitive magnitude from the inductive value. A positive angle means the current lags the voltage; a negative angle means it leads. Magnitude is the hypotenuse of resistance and net reactance."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Inspect the resonance region"}>
      <p className="[overflow-wrap:anywhere]">{"At ideal series resonance the reactances cancel, impedance is minimized at the series resistance, and current magnitude is maximized for a fixed RMS source. The log-spaced sweep covers two decades on either side of the ideal resonance and is a comparison, not a claim about real components. Quality factor describes this ideal circuit only."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"XL = 2πfL; XC = 1/(2πfC); Z = √(R² + (XL − XC)²); φ = atan2(XL − XC,R); f₀ = 1/(2π√(LC)); Q = 2πf₀L/R."}</p>
      <p className="[overflow-wrap:anywhere]">{"10 mH and 1 µF give ideal resonance at 1,591.549431 Hz. With 10 Ω series resistance the minimum ideal impedance is 10 Ω."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ideal linear series RLC, positive series resistance and positive frequency, steady sinusoidal source only. No saturation, parasitics, component voltage rating, mains or safe-frequency design."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Enter series component values.", "Examine net reactance and phase.", "Inspect the resonance region."]} />
    <KeyTakeaways id="takeaways" items={["10 mH and 1 µF give ideal resonance at 1,591.549431 Hz. With 10 Ω series resistance the minimum ideal impedance is 10 Ω.", "Ideal linear series RLC, positive series resistance and positive frequency, steady sinusoidal source only. No saturation, parasitics, component voltage rating, mains or safe-frequency design."]} />
    <Sources id="sources" sources={[{"title": "Series RLC circuits", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/15-3-rlc-series-circuits-with-ac"}, {"title": "Resonance in an AC circuit", "publisher": "OpenStax", "href": "https://openstax.org/books/university-physics-volume-2/pages/15-5-resonance-in-an-ac-circuit"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
