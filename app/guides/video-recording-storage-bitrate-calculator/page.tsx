import type { Metadata } from "next";
import GuideLayout from "@/app/components/article/GuideLayout";
import GuideSection from "@/app/components/article/GuideSection";
import DecisionChecklist from "@/app/components/article/DecisionChecklist";
import KeyTakeaways from "@/app/components/article/KeyTakeaways";
import Sources from "@/app/components/article/Sources";
import RelatedDecisions from "@/app/components/article/RelatedDecisions";
import { getGuideBySlug } from "@/lib/guides";
import GuideTool from "./GuideTool";

const slug="video-recording-storage-bitrate-calculator";
const guide=(()=>{const found=getGuideBySlug(slug);if(!found)throw new Error(`Missing guide: ${slug}`);return found;})();
const site="https://www.northwardmeridian.com",url=`${site}${guide.href}`,published="2026-12-21";
export const metadata:Metadata={title:guide.title,description:guide.description,alternates:{canonical:url},openGraph:{type:"article",title:guide.title,description:guide.description,url,siteName:"Northward Meridian",publishedTime:published,modifiedTime:guide.lastModified},twitter:{card:"summary",title:guide.title,description:guide.description}};
const structuredData={"@context":"https://schema.org","@type":"Article",headline:guide.title,description:guide.description,datePublished:published,dateModified:guide.lastModified,mainEntityOfPage:url,inLanguage:"en",author:{"@type":"Organization",name:"Northward Meridian",url:`${site}/about`},publisher:{"@type":"Organization",name:"Northward Meridian",url:site}};
const sections=[{"id":"nm-video-recording-storage-bitrate-calculator","label":"Interactive tool"},{"id":"detail-1","label":"Use average recorded bitrate"},{"id":"detail-2","label":"Count stream hours, not clock hours alone"},{"id":"detail-3","label":"Reserve room for actual retention policy"},{"id":"method","label":"Calculation methodology"},{"id":"checklist","label":"Decision checklist"},{"id":"takeaways","label":"Key takeaways"},{"id":"sources","label":"Sources"}] as const;
export default function GuidePage(){
  return <GuideLayout category={guide.category} title={guide.title} description={guide.description} updated={guide.updated} readingTime={guide.readingTime} recommendedFor={guide.recommendedFor} bottomLine={guide.bottomLine} sections={sections} structuredData={structuredData}>
    <GuideTool />
    <GuideSection id="detail-1" eyebrow="Step 1" title={"Use average recorded bitrate"}>
      <p>{"Resolution and frame rate alone do not determine a compressed video file size. Codec, motion, scene complexity and rate-control mode change bitrate. Use a measured average or a configured target with a margin."}</p>
    </GuideSection>
    <GuideSection id="detail-2" eyebrow="Step 2" title={"Count stream hours, not clock hours alone"}>
      <p>{"Four cameras recording twelve hours each produce forty-eight stream-hours daily. If event-based recording is used, estimate average active hours per stream; heterogeneous streams can be totaled separately."}</p>
    </GuideSection>
    <GuideSection id="detail-3" eyebrow="Step 3" title={"Reserve room for actual retention policy"}>
      <p>{"The model uses the requested days at a steady average. Actual retention can depend on rotation, protected events, indexes and filesystem headroom. Compare observed daily stored bytes before depending on a retention guarantee."}</p>
    </GuideSection>
    <GuideSection id="method" eyebrow="Worked example" title="Calculation methodology">
      <p>{"Daily GB = streams × (video Mbps + audio kbps/1,000) × hours/day × 3,600 / 8,000 × (1 + allowance). Multiply by retention days."}</p>
      <p>{"Four streams at 8 Mbps video plus 128 kbps audio, 12 hours per day, with 10% allowance require 193.12128 GB/day, or 5,793.6384 GB for 30 days."}</p>
      <p>{"Constant measured/estimated average rates and daily recording duration. Variable bitrate, event duty cycle, container/index overhead, filesystem capacity, recording policy, deletion behavior and redundant copies are not automatically modeled. No camera-specific codec or image-quality estimates."}</p>
    </GuideSection>
    <DecisionChecklist id="checklist" items={["Use average recorded bitrate.","Count stream hours, not clock hours alone.","Reserve room for actual retention policy."]} />
    <KeyTakeaways id="takeaways" items={["Four streams at 8 Mbps video plus 128 kbps audio, 12 hours per day, with 10% allowance require 193.12128 GB/day, or 5,793.6384 GB for 30 days.","Constant measured/estimated average rates and daily recording duration. Variable bitrate, event duty cycle, container/index overhead, filesystem capacity, recording policy, deletion behavior and redundant copies are not automatically modeled. No camera-specific codec or image-quality estimates."]} />
    <Sources id="sources" sources={[{"title":"Bitrate control for IP video","publisher":"Axis Communications","href":"https://whitepapers.axis.com/en-us/bitrate-control-for-ip-video"},{"title":"Binary prefixes and bytes","publisher":"NIST","href":"https://physics.nist.gov/cuu/Units/binary.html"}]} />
    <RelatedDecisions currentSlug={slug} />
  </GuideLayout>;
}
