import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="daq-sample-rate-storage-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-daq-sample-rate-storage-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use per-channel sample rate"},{"id":"detail-2","label":"Distinguish ADC resolution from stored width"},{"id":"detail-3","label":"Compare sustained throughput with capacity"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use per-channel sample rate"}>
      <p>{"A device may advertise aggregate rather than per-channel throughput. Convert the intended acquisition to complete channel frames per second before calculating storage."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Distinguish ADC resolution from stored width"}>
      <p>{"A 12-bit converter may store each result in two bytes or a padded field. Use actual stored width; add per-frame timestamps and other metadata explicitly."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Compare sustained throughput with capacity"}>
      <p>{"Byte rate describes the nominal data stream. A storage budget divides by this rate for an approximate recording duration; verify actual transfer and file-system limitations."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Frame bytes = channels × stored bits/8 + timestamp bytes + other frame bytes. Frames = nearest whole (per-channel sample rate × seconds). Byte rate = frame bytes × rate. Storage = frames × frame bytes; GB=10^9 bytes, GiB=2^30 bytes."}</p>
      <p>{"Eight channels at 10,000 samples/s each with packed 16-bit samples and an eight-byte timestamp per frame use 24 bytes/frame, 240,000 B/s and 0.864 GB/hour."}</p>
      <p>{"Uncompressed fixed-width, synchronous frame model. Does not account for file headers, packet padding, per-channel timestamps unless entered as overhead, buffering, file rollover or recording system capability. Nominal ADC bits are not measurement accuracy."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use per-channel sample rate.","Distinguish ADC resolution from stored width.","Compare sustained throughput with capacity."]} />
    <KeyTakeaways id="takeaways" items={["Eight channels at 10,000 samples/s each with packed 16-bit samples and an eight-byte timestamp per frame use 24 bytes/frame, 240,000 B/s and 0.864 GB/hour.","Uncompressed fixed-width, synchronous frame model. Does not account for file headers, packet padding, per-channel timestamps unless entered as overhead, buffering, file rollover or recording system capability. Nominal ADC bits are not measurement accuracy."]} />
    <Sources id="sources" sources={[{"title":"Sampling and quantization in data acquisition","publisher":"Analog Devices","href":"https://www.analog.com/en/resources/analog-dialogue/articles/ac-and-dc-data-acquisition-signal-chains-made-easy.html"},{"title":"Binary prefixes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
