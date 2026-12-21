import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="sampling-aliasing-demonstrator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-sampling-aliasing-demonstrator","label":"Interactive tool"},{"id":"detail-1","label":"Find the Nyquist boundary"},{"id":"detail-2","label":"Compare sampled values, not just spectra"},{"id":"detail-3","label":"Allow practical filtering margin"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Find the Nyquist boundary"}>
      <p>{"The Nyquist frequency is half the sample rate. A single tone above this boundary can appear as a different, lower frequency in sampled data."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare sampled values, not just spectra"}>
      <p>{"A negative signed fold preserves the phase relationship with the original input at sample instants. The sign is not a negative physical frequency magnitude."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Allow practical filtering margin"}>
      <p>{"At exactly twice the tone frequency, phase can make the samples misleading. Real systems need a suitable filter and sampling margin based on the entire signal bandwidth."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Nyquist = fs/2. Signed fold = f modulo fs, shifted into [−fs/2, fs/2]; alias frequency is the magnitude. Sample at t = k/fs with phase included. A signed folded sine reproduces the discrete values."}</p>
      <p>{"A 700 Hz tone sampled at 1000 samples/s folds to 300 Hz (signed −300 Hz). A 30° phase makes the equal sample values visible without implying reconstruction of the original tone."}</p>
      <p>{"Ideal uniform samples of one sine wave. Exact Nyquist frequency is phase-sensitive; do not assume it preserves all information. No anti-alias filter, aperture, jitter, quantization or real sensor prediction. Dense waveforms above 12× sample rate are listed rather than plotted."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Find the Nyquist boundary.","Compare sampled values, not just spectra.","Allow practical filtering margin."]} />
    <KeyTakeaways id="takeaways" items={["A 700 Hz tone sampled at 1000 samples/s folds to 300 Hz (signed −300 Hz). A 30° phase makes the equal sample values visible without implying reconstruction of the original tone.","Ideal uniform samples of one sine wave. Exact Nyquist frequency is phase-sensitive; do not assume it preserves all information. No anti-alias filter, aperture, jitter, quantization or real sensor prediction. Dense waveforms above 12× sample rate are listed rather than plotted."]} />
    <Sources id="sources" sources={[{"title":"Aliasing and folded frequencies","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/glossary/aliasing.html"},{"title":"Sampling and quantization in data acquisition","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/analog-dialogue/articles/ac-and-dc-data-acquisition-signal-chains-made-easy.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
