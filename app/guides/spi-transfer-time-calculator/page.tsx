import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="spi-transfer-time-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-spi-transfer-time-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Count the entire clocked frame"},{"id":"detail-2","label":"Include gaps between frames"},{"id":"detail-3","label":"Compare payload throughput with the requirement"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Count the entire clocked frame"}>
      <p>{"Command, address, dummy and payload bits all consume clocks. Count the longer simultaneous direction if transmit and receive share those clocks."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Include gaps between frames"}>
      <p>{"Chip-select setup, software delays and device wait time can dominate short transactions. Enter a measured combined gap; this model counts gaps only between frames."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare payload throughput with the requirement"}>
      <p>{"Clock frequency is not payload throughput. Use the effective result to estimate a workload and verify permissible clock and timing in the datasheet."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Clocked bits per transaction = payload bytes × 8 + overhead bits. Duration = transactions × bits/clock + (transactions−1) × gap. Effective throughput = payload bits / duration."}</p>
      <p>{"At 8 MHz, 16 payload bytes plus 16 overhead bits take 18 µs. A hundred transactions with 99 gaps of 5 µs take 2.295 ms."}</p>
      <p>{"Single-data-rate, one-bit-per-clock SPI model. Full-duplex simultaneous shifts are not added twice. Excludes dual/quad/octal SPI, DMA setup, device delays unless entered, and device timing or signal-integrity guarantees."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Count the entire clocked frame.","Include gaps between frames.","Compare payload throughput with the requirement."]} />
    <KeyTakeaways id="takeaways" items={["At 8 MHz, 16 payload bytes plus 16 overhead bits take 18 µs. A hundred transactions with 99 gaps of 5 µs take 2.295 ms.","Single-data-rate, one-bit-per-clock SPI model. Full-duplex simultaneous shifts are not added twice. Excludes dual/quad/octal SPI, DMA setup, device delays unless entered, and device timing or signal-integrity guarantees."]} />
    <Sources id="sources" sources={[{"title":"SPI clocked transfer overview","publisher":"Microchip","href":"https://www.microchip.com/en-us/products/microcontrollers/8-bit-mcus/peripherals/communication-connectivity/spi"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
