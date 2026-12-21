import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="oscilloscope-probe-loading-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-oscilloscope-probe-loading-checker","label":"Interactive tool"},{"id":"detail-1","label":"Copy tip specifications"},{"id":"detail-2","label":"Distinguish DC and frequency-dependent loading"},{"id":"detail-3","label":"Check ratings independently"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Copy tip specifications"}>
      <p>{"Use the compensated probe’s effective tip resistance and capacitance, not merely the bare scope input. A 10× probe can behave differently from a 1× probe."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish DC and frequency-dependent loading"}>
      <p>{"Source impedance and probe capacitance form a low-pass pole. The measured signal may be attenuated even when the probe’s advertised bandwidth is much higher."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check ratings independently"}>
      <p>{"A loading estimate is not electrical isolation or safety approval. Verify the probe/scope combination and use a suitable measurement arrangement."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"DC gain = Rp/(Rs+Rp); effective resistance at the node = Rs∥Rp; τ = (Rs∥Rp)Cp. Relative pole gain = 1/sqrt(1+(2πfτ)^2). Multiply by DC gain; rated probe bandwidth is shown separately."}</p>
      <p>{"A 10 kΩ source, 10 MΩ probe and 15 pF input give DC gain about 0.999 and a loading pole near 1.062 MHz. At 1 MHz the ideal loading model predicts about 72.8% of the unloaded signal."}</p>
      <p>{"Lumped Thevenin source and shunt R/C only. Probe compensation, lead inductance, transmission lines, active probes, scope response and voltage/category limits are not modeled. Never infer safe probing from this result."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Copy tip specifications.","Distinguish DC and frequency-dependent loading.","Check ratings independently."]} />
    <KeyTakeaways id="takeaways" items={["A 10 kΩ source, 10 MΩ probe and 15 pF input give DC gain about 0.999 and a loading pole near 1.062 MHz. At 1 MHz the ideal loading model predicts about 72.8% of the unloaded signal.","Lumped Thevenin source and shunt R/C only. Probe compensation, lead inductance, transmission lines, active probes, scope response and voltage/category limits are not modeled. Never infer safe probing from this result."]} />
    <Sources id="sources" sources={[{"title":"How oscilloscope probes affect measurements","publisher":"Tektronix","href":"https://www.tek.com/en/documents/application-note/how-oscilloscope-probes-affect-your-measurement"},{"title":"First-order settling-time method","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/app-notes/an-1024.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
