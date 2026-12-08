import Link from "next/link";
import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";
const slug="uart-baud-rate-clock-tolerance-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-uart-baud-rate-clock-tolerance-checker", "label": "Interactive tool"}, {"id": "detail-1", "label": "Use the clock that reaches the peripheral"}, {"id": "detail-2", "label": "Compare the two directions of mismatch"}, {"id": "detail-3", "label": "Frame drift is an illustration"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use the clock that reaches the peripheral"}>
      <p>{"A UART receiver samples asynchronously, so both reference clock error and divider quantization contribute to mismatch. Enter the actual peripheral clock and effective divisor from each device. This model uses clock / (oversampling × divisor); some parts use fractional generators, prescalers or registers encoded as divisor minus one. Convert the register first using the device manual."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Compare the two directions of mismatch"}>
      <p>{"For nominal TX and RX rates, the signed mismatch is TX/RX − 1. The slow corner uses minimum TX and maximum RX; the fast corner uses maximum TX and minimum RX. Enter the receiver’s documented allowed incoming baud mismatch in this same ratio convention. If the datasheet specifies a different convention, convert or do not use the screen."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Frame drift is an illustration"}>
      <p>{"At 9.5 ideal receiver bit intervals, a 1% mismatch corresponds to roughly 0.095 transmitter bit of drift. Actual start-bit detection, sampling, majority voting, jitter, noise and frame format affect tolerance. Microchip documents that receiver operational range depends on mode and frame size. Measure real signals and consult both datasheets."}</p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/i2c-pull-up-resistor-range-checker">{"I²C pull-up resistor range"}</Link></p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Find peripheral clocks and exact effective dividers.", "Use documented oscillator tolerances over operating conditions.", "Compare receiver-specific directional limits and verify with a logic analyzer."]} />
    <KeyTakeaways id="takeaways" items={["Calculate the nominal and worst-case transmitter-to-receiver baud mismatch and idealized frame drift from two actual clock/divider settings and tolerances.", "Educational arithmetic only. Not a generic ±2% rule, automatic device configuration or communication reliability guarantee."]} />
    <Sources id="sources" sources={[{"title": "Baud rate tolerance", "publisher": "Microchip", "href": "https://onlinedocs.microchip.com/oxy/GUID-AE49E526-B7D4-4303-9402-2DE31CF372AD-en-US-2/GUID-ABC554FB-E5C5-4A66-8C64-695243B76E3B.html"}, {"title": "Receiver error tolerance", "publisher": "Microchip", "href": "https://onlinedocs.microchip.com/oxy/GUID-010260B4-17F3-4FE8-8E04-90F3705BF991-en-US-15/GUID-3FD21524-1116-412C-8139-B7FBEA62950A.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
