import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="voltage-divider-loading-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-voltage-divider-loading-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Treat the next circuit as a load"},{"id":"detail-2","label":"Use tolerance corners rather than nominal ratios"},{"id":"detail-3","label":"Check current and output resistance"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Treat the next circuit as a load"}>
      <p>{"A load to ground is in parallel with the lower divider resistor. High input resistance reduces loading, but a switched-capacitor ADC is not generally equivalent to a fixed load."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Use tolerance corners rather than nominal ratios"}>
      <p>{"The smallest output occurs with a larger upper resistor and smaller lower-leg resistance. The opposite corner gives the largest output."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check current and output resistance"}>
      <p>{"A high-resistance divider reduces supply current but has a higher unloaded output impedance. A buffer or lower impedance may be needed for a specific measurement."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Loaded lower leg = R2∥RL; Vout = Vin × lower/(R1 + lower). Minimum uses upper-high and lower/load-low; maximum uses upper-low and lower/load-high. Unloaded Thevenin resistance = R1∥R2."}</p>
      <p>{"5 V with two 10 kΩ resistors gives 2.5 V unloaded. A 10 kΩ load puts 5 kΩ in the lower leg, reducing output to 1.6667 V."}</p>
      <p>{"Fixed, nonnegative supply and positive linear resistors only. Does not model switched ADC input capacitance, source impedance, voltage coefficient, heating or transient settling. Verify voltage and power ratings independently."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Treat the next circuit as a load.","Use tolerance corners rather than nominal ratios.","Check current and output resistance."]} />
    <KeyTakeaways id="takeaways" items={["5 V with two 10 kΩ resistors gives 2.5 V unloaded. A 10 kΩ load puts 5 kΩ in the lower leg, reducing output to 1.6667 V.","Fixed, nonnegative supply and positive linear resistors only. Does not model switched ADC input capacitance, source impedance, voltage coefficient, heating or transient settling. Verify voltage and power ratings independently."]} />
    <Sources id="sources" sources={[{"title":"Voltage divider operation and loading","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/glossary/voltage-divider.html"},{"title":"ADC terminology and ideal conversion","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/technical-articles/types-of-adcs-and-dacs.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
