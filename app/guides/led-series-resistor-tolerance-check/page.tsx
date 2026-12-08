import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="led-series-resistor-tolerance-check";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
const seoTitle=guide.title;
export const metadata:Metadata={title:seoTitle,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:seoTitle,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:seoTitle,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-led-series-resistor-tolerance-check", "label": "Interactive tool"}, {"id": "detail-1", "label": "A single nominal result can hide the worst case"}, {"id": "detail-2", "label": "Compare resistance tolerance and dissipation"}, {"id": "detail-3", "label": "Verify against real parts"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"A single nominal result can hide the worst case"}>
      <p>{"For a simple low-voltage DC circuit with series LEDs and one resistor, the approximate current is the positive voltage remaining across the resistor divided by its resistance. Use the sum of forward voltages for series-connected LEDs. The DigiKey resistor calculator explains the nominal relation; this tool compares entered voltage and tolerance extremes for a chosen resistor."}</p>
      <p>{"The highest modeled current occurs at maximum supply, minimum forward voltage and minimum resistance. Lowest current uses the opposite extremes and is clamped to zero if the source does not exceed the entered LED voltage. Actual LED forward voltage varies with current, temperature and individual device characteristics."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare resistance tolerance and dissipation"}>
      <p>{"For a 220-ohm resistor at 5% tolerance, minimum resistance is 209 ohms. At 5.25 V supply and 1.8 V forward voltage, maximum modeled current is 3.45/209 A, about 16.51 mA. Power is voltage drop squared divided by resistance, approximately 0.057 W."}</p>
      <p>{"Compare that with the resistor’s derated allowable continuous dissipation at the actual ambient temperature. Use an LED operating current limit appropriate to its datasheet. A resistor that meets nominal current can still exceed a current or thermal limit at the extremes."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Verify against real parts"}>
      <p>{"This is an educational steady-state screening model for small indicator LEDs, not an LED driver, mains circuit, high-power lighting design or safety validation. It does not model thermal feedback, transients, PWM, parallel current sharing, supply current limits or semiconductor tolerances beyond the entered range. Confirm with the actual component datasheets and appropriate low-voltage test equipment."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read actual forward-voltage and operating-current specifications.", "Use resistor tolerance and derated allowable power.", "Verify the circuit under appropriate low-voltage test conditions."]} />
    <KeyTakeaways id="takeaways" items={["Check maximum supply, minimum LED forward voltage and minimum resistor tolerance for maximum modeled current and power. Verify actual component ratings and derating.", "Low-voltage DC indicator LED string only; no mains, high-power LED or thermal design. Passing entered bounds does not establish circuit safety or reliability."]} />
    <Sources id="sources" sources={[{"title": "LED series resistor formula and power rating", "publisher": "DigiKey", "href": "https://www.digikey.com/en/resources/conversion-calculators/conversion-calculator-led-series-resistor"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
