import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="audio-pcm-storage-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-audio-pcm-storage-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Separate valid depth from stored width"},{"id":"detail-2","label":"Duration and sample frames determine payload"},{"id":"detail-3","label":"Check the container and recording application"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Separate valid depth from stored width"}>
      <p>{"A 24-bit signal may be stored in a packed three-byte field or a padded four-byte field. Use the actual container sample width. Channel count multiplies the size."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Duration and sample frames determine payload"}>
      <p>{"Each sample frame contains one sample per channel. The calculator rounds the requested duration to a whole frame and counts bytes, not bits. Sample rate affects time resolution, not compression."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Check the container and recording application"}>
      <p>{"WAV headers and metadata are variable, and traditional RIFF size fields can limit large files. A storage-budget estimate does not guarantee that a single file of that length can be recorded or opened."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Bytes per frame = stored bits/8 × channels. Frames = round(sample rate × seconds). File bytes = frames × bytes/frame + entered overhead; multiply by file count."}</p>
      <p>{"48 kHz, stereo, packed 24-bit PCM uses 288,000 bytes per second. One hour requires 1,036.8 MB of payload; a 44-byte example header adds 44 bytes."}</p>
      <p>{"Uncompressed PCM only; no MP3, AAC, FLAC or codec overhead prediction. Header allowance is user-entered, not always 44 bytes. RIFF/WAV size limits, alignment, RF64, metadata, floating-point encoding and application maximums require separate checks."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Separate valid depth from stored width.","Duration and sample frames determine payload.","Check the container and recording application."]} />
    <KeyTakeaways id="takeaways" items={["48 kHz, stereo, packed 24-bit PCM uses 288,000 bytes per second. One hour requires 1,036.8 MB of payload; a 44-byte example header adds 44 bytes.","Uncompressed PCM only; no MP3, AAC, FLAC or codec overhead prediction. Header allowance is user-entered, not always 44 bytes. RIFF/WAV size limits, alignment, RF64, metadata, floating-point encoding and application maximums require separate checks."]} />
    <Sources id="sources" sources={[{"title":"Sample format and bit depth","publisher":"Audacity Manual","href":"https://manual.audacityteam.org/man/digital_audio.html"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
