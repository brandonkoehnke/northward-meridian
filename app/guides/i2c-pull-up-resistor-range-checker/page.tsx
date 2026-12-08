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
const slug="i2c-pull-up-resistor-range-checker";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-08";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified,locale:"en_US"},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id": "nm-i2c-pull-up-resistor-range-checker", "label": "Interactive tool"}, {"id": "detail-1", "label": "Start with the weakest device"}, {"id": "detail-2", "label": "Combine every installed pull-up"}, {"id": "detail-3", "label": "A feasible interval is not a working bus guarantee"}, {"id": "checklist", "label": "Decision checklist"}, {"id": "takeaways", "label": "Key takeaways"}, {"id": "sources", "label": "Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>

    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Start with the weakest device"}>
      <p>{"For a passive open-drain, single-voltage bus, TI derives the lower limit as (VCC − VOL(max)) / IOL and upper limit from the permitted 30–70% rise time: tr / (0.8473 × Cb). Use maximum rail voltage and maximum capacitance, and the guaranteed sink current at the specified VOL for the weakest participating device. Use the mode and datasheet limits that actually apply."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Combine every installed pull-up"}>
      <p>{"Modules can include their own pull-up resistors. Two resistors in parallel have equivalent R = 1/(1/R1 + 1/R2). Evaluate minimum and maximum resistance at the tolerance endpoints; the smallest equivalent value is the worst low-level current case, and the largest is the worst modeled rise time. Enter the second equivalent pull-up as zero only if none is present."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"A feasible interval is not a working bus guarantee"}>
      <p>{"An empty interval means no passive resistance can meet both entered constraints. Verify actual voltage compatibility, timing, input thresholds, device loading and waveforms against the datasheets. This simple RC model excludes active pull-ups, mixed rails, translators, cable transmission effects and nonideal edges."}</p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/led-series-resistor-tolerance-check">{"LED series resistor tolerance"}</Link></p><p><Link className="font-semibold text-[var(--accent)] underline" href="/guides/uart-baud-rate-clock-tolerance-checker">{"UART clock tolerance"}</Link></p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Read the weakest device sink specification and the selected bus-mode timing.", "Account for all parallel pull-ups and worst-case capacitance.", "Measure rise time and low level on the actual low-voltage lab circuit."]} />
    <KeyTakeaways id="takeaways" items={["Screen a single-voltage passive I²C line using maximum bus capacitance, pull-up tolerance, parallel module resistors and the weakest device sink specification.", "Educational low-voltage passive RC screen only; not a wiring or safety approval. No mixed-voltage, active-pull-up or industrial safety applications."]} />
    <Sources id="sources" sources={[{"title": "I²C bus pull-up resistor calculation", "publisher": "Texas Instruments", "href": "https://www.ti.com/lit/an/slva689a/slva689a.pdf"}, {"title": "I²C pull-up resistor calculation", "publisher": "Silicon Labs", "href": "https://community.silabs.com/s/article/i2c-pull-up-resistor-calculation?language=en_US"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
