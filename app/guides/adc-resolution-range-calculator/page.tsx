import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="adc-resolution-range-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-adc-resolution-range-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use actual full-scale input span"},{"id":"detail-2","label":"Do not confuse endpoints and code bins"},{"id":"detail-3","label":"Include real measurement limitations"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use actual full-scale input span"}>
      <p>{"A ±5 V converter and a 0–10 V converter have the same 10 V span. Reference voltage is not always the full-scale input span."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Do not confuse endpoints and code bins"}>
      <p>{"There are 4096 distinct 12-bit codes, from 0 through 4095. Dividing by 4095 instead of 4096 describes spacing in an endpoint-mapped display, not ideal ADC bin width."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Include real measurement limitations"}>
      <p>{"Compare the effective resolution or noise from the data sheet with your signal change. Quantization, gain error, offset, input settling and reference uncertainty are separate."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Number of codes = 2^N; ideal LSB = span/2^N; endpoint spacing = span/(2^N−1). Ideal interior quantization error is half an LSB for centered bins. Example code uses floor((V−low)/LSB) with saturation; effective step = span/2^ENOB."}</p>
      <p>{"A 12-bit ADC over 0–10 V has 4096 codes and 2.44140625 mV per ideal bin. At 5 V the illustrated lower-edge bin index is 2048."}</p>
      <p>{"Illustrative uniform bins, not a device transfer curve. Datasheets can use offset, two’s complement, mid-tread/mid-rise or other conventions. Effective bits are entered estimates, not accuracy or guaranteed noise-free bits."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use actual full-scale input span.","Do not confuse endpoints and code bins.","Include real measurement limitations."]} />
    <KeyTakeaways id="takeaways" items={["A 12-bit ADC over 0–10 V has 4096 codes and 2.44140625 mV per ideal bin. At 5 V the illustrated lower-edge bin index is 2048.","Illustrative uniform bins, not a device transfer curve. Datasheets can use offset, two’s complement, mid-tread/mid-rise or other conventions. Effective bits are entered estimates, not accuracy or guaranteed noise-free bits."]} />
    <Sources id="sources" sources={[{"title":"ADC terminology and ideal conversion","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/technical-articles/types-of-adcs-and-dacs.html"},{"title":"Sampling and quantization in data acquisition","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/analog-dialogue/articles/ac-and-dc-data-acquisition-signal-chains-made-easy.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
