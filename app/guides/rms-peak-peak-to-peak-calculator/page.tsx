import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="rms-peak-peak-to-peak-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-22";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-rms-peak-peak-to-peak-calculator", "label": "Interactive tool"}, {"id": "detail-1", "label": "Choose the known waveform quantity"}, {"id": "detail-2", "label": "Distinguish AC-only RMS and total RMS"}, {"id": "detail-3", "label": "Check limits of inverse conversion"}, {"id": "method", "label": "Calculation methodology"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Choose the known waveform quantity"}>
      <p className="[overflow-wrap:anywhere]">{"AC amplitude is measured from the mean to the positive or negative extreme of a symmetric waveform. Peak-to-peak is the difference between extrema; it is twice the amplitude even with an offset. Select the shape because the RMS multiplier depends on waveform shape."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish AC-only RMS and total RMS"}>
      <p className="[overflow-wrap:anywhere]">{"An ideal zero-mean sine has RMS amplitude divided by √2, a symmetric square wave equals its amplitude, and a symmetric triangle has RMS amplitude divided by √3. With constant DC offset, the mean-square terms add, so total RMS is the square root of AC RMS squared plus offset squared."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check limits of inverse conversion"}>
      <p className="[overflow-wrap:anywhere]">{"A total RMS smaller than the absolute offset is inconsistent. Equality implies zero AC amplitude. Minimum and maximum voltage equal the offset minus and plus the amplitude; absolute peak is the greater absolute extreme. Crest factor uses that absolute peak divided by total RMS, and is undefined for a zero waveform. No arbitrary pulse or distorted waveform is inferred."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p className="[overflow-wrap:anywhere]">{"A = Vpp/2. AC RMS = A/k, k = √2 (sine), 1 (symmetric square), √3 (symmetric triangle). Total RMS = √(AC RMS² + DC²). Vmin/max = DC ∓ A."}</p>
      <p className="[overflow-wrap:anywhere]">{"A 10 V sine amplitude gives 20 V peak-to-peak and 7.071068 V AC RMS; with a 5 V offset total RMS is 8.660254 V."}</p>
      <p className="[overflow-wrap:anywhere]">{"Ideal symmetric sine, 50% duty bipolar square or symmetric triangle plus constant offset. No distorted signal conversion, arbitrary duty cycle, measurement bandwidth or instrument safety rating."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Choose the known waveform quantity.", "Distinguish AC-only RMS and total RMS.", "Check limits of inverse conversion."]} />
    <KeyTakeaways id="takeaways" items={["A 10 V sine amplitude gives 20 V peak-to-peak and 7.071068 V AC RMS; with a 5 V offset total RMS is 8.660254 V.", "Ideal symmetric sine, 50% duty bipolar square or symmetric triangle plus constant offset. No distorted signal conversion, arbitrary duty cycle, measurement bandwidth or instrument safety rating."]} />
    <Sources id="sources" sources={[{"title": "RMS, peak and peak-to-peak concepts", "publisher": "All About Circuits", "href": "https://www.allaboutcircuits.com/textbook/alternating-current/chpt-1/measurements-ac-magnitude/"}, {"title": "RMS definition and waveform derivation", "publisher": "James M. Fiore / Engineering LibreTexts", "href": "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/AC_Electrical_Circuit_Analysis%253A_A_Practical_Approach_%28Fiore%29/01%253A_Fundamentals/1.2%253A_Sinusoidal_Waveforms"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
